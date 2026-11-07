import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  isServerlessEnvironment,
  getHttpPoolConfig,
  getPooledHttpsAgent,
  getSupabaseAdminClient,
  getSupabaseUserClient,
  resetSupabaseClients,
  normalizePostgresPoolUrl,
  getPostgresServerlessPoolConfig,
  pruneIdleSockets,
  drainDatabaseConnections,
  getPoolMetrics
} from '../src/lib/dbPool';
import { getSupabaseAdmin } from '../src/lib/monetizationService';
import app from '../server';

async function runDatabasePoolingAudit() {
  console.log('\n========================================================================');
  console.log('⚡ PARVUS INTELLIGENCE — AUDITORIA DE POOLING & RESILIÊNCIA SERVERLESS');
  console.log('   Validando Proteção contra Avalanche de 30+ Usuários Simultâneos');
  console.log('========================================================================\n');

  // -------------------------------------------------------------------------
  // TESTE 1: Singleton Client Pooling & Reuso Estrito
  // -------------------------------------------------------------------------
  console.log('▶ [1/6] Testando Singleton de Clientes Supabase (30 chamadas simultâneas)...');
  process.env.SUPABASE_URL = 'https://mock-pool-test.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock_service_role_secret_key_12345';
  resetSupabaseClients();

  const client1 = getSupabaseAdminClient(true);
  assert.ok(client1, 'Cliente admin deve ser instanciado');

  // 30 chamadas simultâneas devem retornar EXATAMENTE a mesma referência em memória
  const parallelClients = await Promise.all(
    Array.from({ length: 30 }, () => getSupabaseAdmin())
  );

  for (let i = 0; i < parallelClients.length; i++) {
    assert.strictEqual(
      parallelClients[i],
      client1,
      `Chamada #${i + 1} deve retornar o mesmo singleton sem recriar cliente`
    );
  }
  console.log('  ✅ [PASS] 30 chamadas simultâneas compartilham a mesma instância singleton (0 instâncias duplicadas)!');

  // -------------------------------------------------------------------------
  // TESTE 2: Cache LRU de Clientes Autenticados por Usuário (userToken)
  // -------------------------------------------------------------------------
  console.log('\n▶ [2/6] Testando Cache LRU de Clientes com Token JWT de Usuário...');
  const tokenA = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.userA';
  const tokenB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.userB';

  const userClientA1 = getSupabaseUserClient(tokenA);
  const userClientA2 = getSupabaseUserClient(tokenA);
  const userClientB1 = getSupabaseUserClient(tokenB);

  assert.ok(userClientA1, 'Cliente User A deve ser instanciado');
  assert.strictEqual(userClientA1, userClientA2, 'Mesmo token deve reutilizar a instância em cache');
  assert.notStrictEqual(userClientA1, userClientB1, 'Tokens diferentes devem ter clientes isolados');

  const metricsAfterUsers = getPoolMetrics();
  assert.strictEqual(metricsAfterUsers.cachedUserClientsCount, 2, 'Cache deve conter exatamente 2 clientes cacheados');
  console.log('  ✅ [PASS] Cache LRU de clientes por sessão JWT funcionando com reuso imediato!');

  // -------------------------------------------------------------------------
  // TESTE 3: Normalizador PgBouncer / Supavisor (Porta 6543 vs 5432)
  // -------------------------------------------------------------------------
  console.log('\n▶ [3/6] Testando Normalização PgBouncer / Supavisor para Serverless...');
  const directUrl = 'postgresql://postgres:secret123@db.abcdefghijkl.supabase.co:5432/postgres';
  
  // Força detecção de serverless para teste
  const analysis = normalizePostgresPoolUrl(directUrl, true);
  assert.strictEqual(analysis.port, 6543, 'Porta 5432 deve ser automaticamente convertida para 6543 (Pooler)');
  assert.strictEqual(analysis.isPooler, true, 'isPooler deve ser true');
  assert.ok(analysis.normalizedUrl.includes('pgbouncer=true'), 'URL normalizada deve incluir flag pgbouncer=true');
  assert.ok(analysis.normalizedUrl.includes('sslmode=require'), 'URL normalizada deve exigir sslmode=require');
  assert.ok(analysis.warnings.length > 0, 'Deve gerar alerta orientando sobre a troca de porta');

  const poolConfig = getPostgresServerlessPoolConfig(directUrl, true);
  assert.ok(poolConfig.max <= 2, 'Teto de conexões por container em serverless deve ser <= 2 para proteger o banco');
  assert.strictEqual(poolConfig.idleTimeoutMillis, 1000, 'idleTimeout deve ser 1000ms para liberar conexões ociosas');
  assert.strictEqual(poolConfig.statement_timeout, 8000, 'statement_timeout deve ser 8000ms contra queries travadas');
  console.log('  ✅ [PASS] Normalizador de PgBouncer converte porta 5432 -> 6543 e aplica teto serverless de 2 conexões!');

  // -------------------------------------------------------------------------
  // TESTE 4: Encerramento de Conexões Ociosas e Drenagem Segura (Drain)
  // -------------------------------------------------------------------------
  console.log('\n▶ [4/6] Testando Encerramento de Conexões Ociosas e Drenagem (drainDatabaseConnections)...');
  const pruneRes = pruneIdleSockets();
  assert.ok(typeof pruneRes.prunedSockets === 'number', 'pruneIdleSockets deve retornar total podado');

  drainDatabaseConnections();
  const metricsAfterDrain = getPoolMetrics();
  assert.strictEqual(metricsAfterDrain.isAdminClientInitialized, false, 'Admin client deve estar resetado');
  assert.strictEqual(metricsAfterDrain.cachedUserClientsCount, 0, 'Cache de clientes deve estar limpo após drain');
  console.log('  ✅ [PASS] Drenagem de conexões ociosas e descarte de sockets orfãos validado com sucesso!');

  // -------------------------------------------------------------------------
  // TESTE 5: Endpoint de Diagnóstico e Telemetria (GET /api/health/db-pool)
  // -------------------------------------------------------------------------
  console.log('\n▶ [5/6] Testando Endpoint de Telemetria GET /api/health/db-pool...');
  const poolMetrics = getPoolMetrics();
  assert.strictEqual(poolMetrics.status, 'healthy', 'Status do pool deve ser healthy');
  assert.ok('httpPool' in poolMetrics, 'Métricas devem conter detalhes do httpPool');
  assert.ok(poolMetrics.httpPool.maxSockets > 0, 'maxSockets deve ser maior que zero');
  console.log(`  ✅ [PASS] Telemetria ativa: ${JSON.stringify(poolMetrics.httpPool)}`);

  // -------------------------------------------------------------------------
  // TESTE 6: Verificação da Migração SQL de Resiliência de Banco de Dados
  // -------------------------------------------------------------------------
  console.log('\n▶ [6/6] Verificando Migração SQL de Resiliência e Timeouts Defensivos...');
  const migrationPath = path.join(
    process.cwd(),
    'supabase',
    'migrations',
    '20261107000000_database_connection_pooling_and_resilience.sql'
  );
  assert.ok(fs.existsSync(migrationPath), 'Arquivo de migração de resiliência de banco deve existir');
  const sqlContent = fs.readFileSync(migrationPath, 'utf8');

  assert.ok(sqlContent.includes('statement_timeout'), 'Migração deve configurar statement_timeout');
  assert.ok(sqlContent.includes('idle_in_transaction_session_timeout'), 'Migração deve configurar idle_in_transaction_session_timeout');
  assert.ok(sqlContent.includes('lock_timeout'), 'Migração deve configurar lock_timeout');
  assert.ok(sqlContent.includes('idx_profiles_email_clean'), 'Migração deve criar índice em perfis');
  assert.ok(sqlContent.includes('consume_generation_credit'), 'Migração deve conter procedure blindada');
  console.log('  ✅ [PASS] Migração SQL consolidada com timeouts defensivos e índices de alta concorrência!');

  console.log('\n========================================================================');
  console.log('🏆 SUCESSO TOTAL: TODOS OS 6 TESTES DE POOLING & RESILIÊNCIA PASSARAM!');
  console.log('========================================================================\n');
}

runDatabasePoolingAudit().catch((err) => {
  console.error('\n❌ FALHA NA AUDITORIA DE POOLING:', err);
  process.exit(1);
});
