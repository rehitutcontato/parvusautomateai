import https from 'node:https';
import http from 'node:http';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * ============================================================================
 * PARVUS INTELLIGENCE — GERENCIADOR CENTRAL DE CONNECTION POOLING & RESILIÊNCIA
 * Arquitetura de Conexões Otimizada para Ambientes Serverless (Vercel) e Node.js
 * ============================================================================
 *
 * Resolve o gargalo clássico:
 * "Seu SaaS não vai cair com 10.000 usuários cadastrados, vai cair quando 30
 * usuários clicarem simultaneamente no mesmo botão que executa uma ação pesada".
 *
 * Pilares implementados:
 * 1. Singleton Supabase Client com reuso de instâncias em containers warm.
 * 2. HTTP Connection Pooling com Keep-Alive, maxSockets e reaproveitamento de TLS.
 * 3. Cache LRU de clientes autenticados por token JWT com TTL defensivo.
 * 4. Normalizador de PgBouncer / Supavisor na porta 6543 (Transaction Mode).
 * 5. Coleta proativa e destruição de conexões ociosas (idle socket reaper).
 * 6. Timeouts defensivos (fail-fast) para nunca deixar requisições penduradas por 60s.
 */

// ----------------------------------------------------------------------------
// 1. DETECÇÃO DE AMBIENTE
// ----------------------------------------------------------------------------
export const isServerlessEnvironment = (): boolean => {
  return Boolean(
    process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.LAMBDA_TASK_ROOT ||
    process.env.NETLIFY ||
    process.env.K_SERVICE
  );
};

// ----------------------------------------------------------------------------
// 2. CONFIGURAÇÃO DO POOL HTTP / HTTPS
// ----------------------------------------------------------------------------
export interface HttpPoolConfig {
  keepAlive: boolean;
  keepAliveMsecs: number;
  maxSockets: number;
  maxFreeSockets: number;
  timeoutMs: number;
}

export function getHttpPoolConfig(): HttpPoolConfig {
  const isServerless = isServerlessEnvironment();
  return {
    keepAlive: true,
    // Em serverless, manter o socket aberto por 5s cobre rajadas de cliques da mesma sessão
    // Em Node fixo (Render/Docker), 30s evita recriação de handshake TLS
    keepAliveMsecs: isServerless ? 5000 : 30000,
    // Limite de conexões ativas por instância para nunca saturar o gateway da Supabase
    maxSockets: isServerless ? 10 : 25,
    maxFreeSockets: isServerless ? 3 : 10,
    // Timeout fail-fast de 12 segundos: se o DB travar, não segura a requisição por 60s
    timeoutMs: 12000
  };
}

let pooledHttpsAgent: https.Agent | null = null;
let pooledHttpAgent: http.Agent | null = null;

export function getPooledHttpsAgent(): https.Agent {
  if (!pooledHttpsAgent) {
    const config = getHttpPoolConfig();
    pooledHttpsAgent = new https.Agent({
      keepAlive: config.keepAlive,
      keepAliveMsecs: config.keepAliveMsecs,
      maxSockets: config.maxSockets,
      maxFreeSockets: config.maxFreeSockets,
      timeout: config.timeoutMs
    });
  }
  return pooledHttpsAgent;
}

export function getPooledHttpAgent(): http.Agent {
  if (!pooledHttpAgent) {
    const config = getHttpPoolConfig();
    pooledHttpAgent = new http.Agent({
      keepAlive: config.keepAlive,
      keepAliveMsecs: config.keepAliveMsecs,
      maxSockets: config.maxSockets,
      maxFreeSockets: config.maxFreeSockets,
      timeout: config.timeoutMs
    });
  }
  return pooledHttpAgent;
}

/**
 * Cria wrapper de fetch customizado que utiliza o pool de conexões HTTP (Agent)
 * e aplica timeout defensivo estrito (fail-fast).
 */
export const createPooledFetch = (agent: https.Agent | http.Agent): typeof fetch => {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort(new Error('DATABASE_CONNECTION_TIMEOUT: Chamada ao banco de dados excedeu limite de 12s.'));
    }, 12000);

    let signal: AbortSignal = controller.signal;
    if (init?.signal) {
      if (typeof AbortSignal !== 'undefined' && 'any' in AbortSignal && typeof (AbortSignal as any).any === 'function') {
        signal = (AbortSignal as any).any([init.signal, controller.signal]);
      } else {
        const userSignal = init.signal;
        if (userSignal.aborted) {
          clearTimeout(timeoutId);
          throw userSignal.reason || new Error('Aborted');
        }
        userSignal.addEventListener('abort', () => controller.abort(userSignal.reason), { once: true });
      }
    }

    const options: any = {
      ...init,
      signal,
      agent
    };

    try {
      return await globalThis.fetch(input, options);
    } finally {
      clearTimeout(timeoutId);
    }
  };
};

// ----------------------------------------------------------------------------
// 3. SINGLETONS E CACHE LRU DE CLIENTES SUPABASE
// ----------------------------------------------------------------------------
let adminClientSingleton: SupabaseClient | null = null;
let anonClientSingleton: SupabaseClient | null = null;
let warnedMissingServiceRoleOnce = false;

interface CachedUserClient {
  client: SupabaseClient;
  expiresAt: number;
}
const userClientCache = new Map<string, CachedUserClient>();
const MAX_USER_CLIENT_CACHE = 100;
const USER_CLIENT_TTL_MS = 5 * 60 * 1000; // 5 minutos

let totalRequestsServicedCount = 0;

/**
 * Retorna o cliente administrativo Supabase (Service Role) como Singleton.
 * Se reutilizado entre invocações em um container warm, economiza dezenas de conexões.
 */
export function getSupabaseAdminClient(requireServiceRole = false): SupabaseClient | null {
  totalRequestsServicedCount++;
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const fallbackAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!serviceRoleKey && !warnedMissingServiceRoleOnce) {
    warnedMissingServiceRoleOnce = true;
    console.warn('[SECURITY M8] SUPABASE_SERVICE_ROLE_KEY não configurada. Operações administrativas exigem Service Role Key em produção.');
  }

  if (requireServiceRole && process.env.NODE_ENV === 'production' && !serviceRoleKey) {
    return null;
  }

  // 1. Service Role Key tem prioridade máxima (acesso administrativo que bypassa RLS)
  if (serviceRoleKey && url) {
    if (adminClientSingleton) {
      return adminClientSingleton;
    }
    const agent = url.startsWith('http://') ? getPooledHttpAgent() : getPooledHttpsAgent();
    adminClientSingleton = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      },
      global: {
        fetch: createPooledFetch(agent)
      }
    });
    return adminClientSingleton;
  }

  // 2. Fallback com chave anônima
  if (fallbackAnonKey && url) {
    if (anonClientSingleton) {
      return anonClientSingleton;
    }
    const agent = url.startsWith('http://') ? getPooledHttpAgent() : getPooledHttpsAgent();
    anonClientSingleton = createClient(url, fallbackAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      },
      global: {
        fetch: createPooledFetch(agent)
      }
    });
    return anonClientSingleton;
  }

  return null;
}

/**
 * Retorna cliente Supabase autenticado no escopo do token JWT do usuário,
 * utilizando cache em memória (LRU) para evitar recriação contínua da mesma sessão.
 */
export function getSupabaseUserClient(userToken: string): SupabaseClient | null {
  totalRequestsServicedCount++;
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !userToken) return null;

  const now = Date.now();
  const cached = userClientCache.get(userToken);
  if (cached && cached.expiresAt > now) {
    return cached.client;
  }

  // Despeja entradas expiradas ou antigas se estourar o limite
  if (userClientCache.size >= MAX_USER_CLIENT_CACHE) {
    for (const [k, val] of userClientCache.entries()) {
      if (val.expiresAt <= now || userClientCache.size >= MAX_USER_CLIENT_CACHE) {
        userClientCache.delete(k);
      }
    }
  }

  const agent = url.startsWith('http://') ? getPooledHttpAgent() : getPooledHttpsAgent();
  const client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      fetch: createPooledFetch(agent),
      headers: {
        Authorization: `Bearer ${userToken}`
      }
    }
  });

  userClientCache.set(userToken, {
    client,
    expiresAt: now + USER_CLIENT_TTL_MS
  });

  return client;
}

// ----------------------------------------------------------------------------
// 4. NORMALIZADOR DE PGBOUNCER / SUPAVISOR (PORTA 6543 vs 5432)
// ----------------------------------------------------------------------------
export interface PostgresPoolUrlAnalysis {
  normalizedUrl: string;
  originalUrl: string;
  isPooler: boolean;
  port: number;
  isServerless: boolean;
  warnings: string[];
  recommendations: string[];
}

/**
 * Analisa e normaliza a URL do PostgreSQL para ambientes Serverless.
 * Se detectar que está conectando diretamente na porta 5432 no Supabase,
 * converte automaticamente para a porta 6543 (Supavisor Transaction Pooler)
 * e adiciona o parâmetro ?pgbouncer=true para evitar colapso de max_connections.
 */
export function normalizePostgresPoolUrl(rawUrl?: string, forcePooler = false): PostgresPoolUrlAnalysis {
  const isServerless = isServerlessEnvironment();
  const warnings: string[] = [];
  const recommendations: string[] = [];

  if (!rawUrl || !rawUrl.trim()) {
    return {
      normalizedUrl: '',
      originalUrl: '',
      isPooler: false,
      port: 0,
      isServerless,
      warnings: ['DATABASE_URL não informada.'],
      recommendations: ['Configure DATABASE_URL apontando para a porta 6543 (Supavisor Transaction Pooler) para ambientes serverless.']
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch (err) {
    warnings.push('Formato de DATABASE_URL inválido: ' + (err as Error).message);
    return {
      normalizedUrl: rawUrl,
      originalUrl: rawUrl,
      isPooler: false,
      port: 0,
      isServerless,
      warnings,
      recommendations
    };
  }

  const port = parseInt(parsed.port || '5432', 10);
  const isSupabaseHost = parsed.hostname.includes('supabase.co') || parsed.hostname.includes('pooler.supabase.com');
  const isPooler = port === 6543 || parsed.searchParams.get('pgbouncer') === 'true';

  // Se estiver em ambiente serverless e usando porta 5432 no Supabase
  if (isSupabaseHost && port === 5432 && (isServerless || forcePooler)) {
    warnings.push(
      'ALERTA DE INFRAESTRUTURA: Conexão direta na porta 5432 detectada em ambiente Serverless. ' +
      '30 usuários simultâneos esgotarão o limite max_connections do PostgreSQL. ' +
      'Reescrevendo conexão para porta 6543 (Supavisor Transaction Pooler) com pgbouncer=true.'
    );
    parsed.port = '6543';
    parsed.searchParams.set('pgbouncer', 'true');
    recommendations.push('Atualize a variável DATABASE_URL no painel da Vercel para a porta 6543.');
  }

  // Parâmetros obrigatórios de segurança e desempenho em nuvem
  if (!parsed.searchParams.has('sslmode') && isSupabaseHost) {
    parsed.searchParams.set('sslmode', 'require');
  }
  if (!parsed.searchParams.has('connection_limit') && isServerless) {
    parsed.searchParams.set('connection_limit', '2');
  }

  return {
    normalizedUrl: parsed.toString(),
    originalUrl: rawUrl,
    isPooler: isPooler || parsed.port === '6543',
    port: parseInt(parsed.port, 10),
    isServerless,
    warnings,
    recommendations
  };
}

/**
 * Retorna as configurações recomendadas para drivers PostgreSQL (pg, Prisma, Drizzle)
 * ajustadas estritamente para não derrubar o banco em ambientes Serverless.
 */
export function getPostgresServerlessPoolConfig(connectionString?: string, forceServerless = false) {
  const isServerless = forceServerless || isServerlessEnvironment();
  const rawUrl = connectionString || process.env.DATABASE_URL || '';
  const analysis = normalizePostgresPoolUrl(rawUrl, forceServerless);

  return {
    connectionString: analysis.normalizedUrl || rawUrl,
    // Em serverless, cada container lida com 1 requisição concorrente.
    // max: 2 por container é o padrão da indústria (30 lambdas = no máximo 60 conexões no pooler)
    max: isServerless ? 2 : 10,
    min: 0,
    // Encerra conexões ociosas em 1s no serverless para liberar o slot imediatamente
    idleTimeoutMillis: isServerless ? 1000 : 15000,
    // Falha em 5s se não houver conexão disponível em vez de enfileirar indefinidamente
    connectionTimeoutMillis: 5000,
    // Timeout de 8s para queries para nunca segurar transações travadas
    statement_timeout: 8000,
    query_timeout: 8000,
    application_name: `parvus_${isServerless ? 'serverless' : 'node'}_pool`
  };
}

// ----------------------------------------------------------------------------
// 5. LIMPEZA DE CONEXÕES OCIOSAS & DRENAGEM SEGURA (SHUTDOWN)
// ----------------------------------------------------------------------------
export function pruneIdleSockets(): { prunedSockets: number } {
  let pruned = 0;
  for (const agent of [pooledHttpsAgent, pooledHttpAgent]) {
    if (agent && (agent as any).freeSockets) {
      const free = (agent as any).freeSockets;
      for (const host in free) {
        const socketArr = free[host];
        if (Array.isArray(socketArr)) {
          while (socketArr.length > 0) {
            const sock = socketArr.pop();
            try {
              sock?.destroy();
              pruned++;
            } catch {
              // Ignora erro de socket já destruído
            }
          }
        }
      }
    }
  }
  return { prunedSockets: pruned };
}

export function resetSupabaseClients(): void {
  adminClientSingleton = null;
  anonClientSingleton = null;
  userClientCache.clear();
}

export function drainDatabaseConnections(): void {
  pruneIdleSockets();
  if (pooledHttpsAgent) {
    pooledHttpsAgent.destroy();
    pooledHttpsAgent = null;
  }
  if (pooledHttpAgent) {
    pooledHttpAgent.destroy();
    pooledHttpAgent = null;
  }
  resetSupabaseClients();
}

// ----------------------------------------------------------------------------
// 6. TELEMETRIA E DIAGNÓSTICO DO POOL
// ----------------------------------------------------------------------------
export function getPoolMetrics() {
  const httpsAgent = pooledHttpsAgent;
  const activeSocketsCount = httpsAgent && (httpsAgent as any).sockets
    ? Object.values((httpsAgent as any).sockets).reduce((acc: number, arr: any) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
    : 0;
  const freeSocketsCount = httpsAgent && (httpsAgent as any).freeSockets
    ? Object.values((httpsAgent as any).freeSockets).reduce((acc: number, arr: any) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
    : 0;

  return {
    status: 'healthy',
    isServerless: isServerlessEnvironment(),
    isAdminClientInitialized: Boolean(adminClientSingleton),
    isAnonClientInitialized: Boolean(anonClientSingleton),
    cachedUserClientsCount: userClientCache.size,
    httpPool: {
      activeSockets: activeSocketsCount,
      freeSockets: freeSocketsCount,
      maxSockets: getHttpPoolConfig().maxSockets,
      keepAliveMsecs: getHttpPoolConfig().keepAliveMsecs,
      timeoutMs: getHttpPoolConfig().timeoutMs
    },
    totalClientRequestsServiced: totalRequestsServicedCount,
    timestamp: new Date().toISOString()
  };
}
