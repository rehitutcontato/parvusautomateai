// ============================================================================
// PARVUS INTELLIGENCE V2.0 - MONETIZATION & CHECKOUT SERVICE
// Suporte nativo a Mercado Pago PIX Real + Simulação/Mock Offline
// Paywall Server-side, Webhooks, e Métricas Executivas para Admin
// ============================================================================

import crypto from "crypto";
import JSZip from "jszip";
import { generate1ClickLaunchers, sanitizeAndRepairPackageJson, sanitizeAndRepairServerJs } from "./serverSanitizer";
import { generateDockerFiles } from "./dockerGenerator";
import { injectIotPackageToZip } from "./iotPackageExporter";
import { generatePlatformioIni, detectDeviceCategory } from "./iotRepairHelper";
import { sanitizeLauncherSafeName } from "./promptSecurityGuard";
import { PRICING_CONFIG, type CheckoutOfferType } from "./pricing";
import {
  getSupabaseAdminClient,
  getSupabaseUserClient,
  getPoolMetrics,
  drainDatabaseConnections,
  pruneIdleSockets
} from "./dbPool";

export { getPoolMetrics, drainDatabaseConnections, pruneIdleSockets };

// In-Memory Fallback Stores (Apenas dev/testes — em produção checkout/webhook exigem PostgreSQL via P0-05)
export interface TransactionRecord {
  id: string;
  user_id: string;
  project_id?: string;
  mp_payment_id: string;
  mp_preference_id?: string;
  mp_preapproval_id?: string;
  tipo: CheckoutOfferType | string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'refunded' | 'charged_back' | 'expired';
  valor: number;
  ciclo?: 'monthly' | 'annual';
  qr_code: string;
  qr_code_base64: string;
  user_name?: string;
  user_email?: string;
  user_phone?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface SecurityAuditRecord {
  id: string;
  user_id?: string;
  event_type: string;
  ip_address?: string;
  user_agent?: string;
  payload?: any;
  created_at: string;
}

export interface WebhookLogRecord {
  id: string;
  source: 'mercadopago' | 'simulated';
  event_type: string;
  payment_id?: string;
  status: string;
  latency_ms: number;
  received_at: string;
  payload: any;
}

export interface ProjectRecord {
  id: string;
  user_id: string;
  titulo: string;
  tipo: string;
  complexidade?: string;
  preview_metadata: any;
  full_source_payload: any;
  is_unlocked: boolean;
  exportavel?: boolean;
  is_showroom?: boolean;
  unlocked_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfileRecord {
  id: string;
  email: string;
  nome: string;
  plano: string;
  subscription_status?: string;
  role?: string;
  geracoes_usadas_mes?: number;
  geracoes_limite?: number;
  creditos_hardware_limite?: number;
  creditos_hardware_usados?: number;
  creditos_software_limite?: number;
  creditos_software_usados?: number;
  exportacoes_limite?: number;
  exportacoes_usadas?: number;
  plano_expira_em?: string | null;
  empresa_assentos?: number;
  is_whitelabel?: boolean;
  is_admin?: boolean;
  whatsapp_contato?: string;
  mp_preapproval_id?: string | null;
  mp_preapproval_status?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LaunchCampaignRecord {
  id: string;
  nome: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
  free_hardware_credits?: number;
  free_software_credits?: number;
  free_export_credits?: number;
  free_generations_hardware?: number;
  free_generations_software?: number;
  free_exports?: number;
  created_at: string;
  updated_at: string;
}

export interface PromotionalCouponRecord {
  id: string;
  code: string;
  tipo: 'package' | 'trial_plan' | 'discount' | 'generation_package' | 'discount_percent';
  beneficio_detalhes: {
    hardware_credits?: number;
    software_credits?: number;
    export_credits?: number;
    plan?: string;
    trial_days?: number;
    discount_percent?: number;
    is_whitelabel?: boolean;
    empresa_assentos?: number;
    description?: string;
  };
  max_uses: number;
  current_uses: number;
  expires_at?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const inMemoryTransactions = new Map<string, TransactionRecord>();
export const inMemoryAuditLogs: SecurityAuditRecord[] = [];
export const inMemoryWebhookLogs: WebhookLogRecord[] = [];
export const inMemoryProjects = new Map<string, ProjectRecord>();
export const inMemoryProfiles = new Map<string, UserProfileRecord>();
export const inMemoryCoupons = new Map<string, PromotionalCouponRecord>([
  [
    'VIP-LINKEDIN-LAUNCH',
    {
      id: '00000000-0000-4000-8000-000000000001',
      code: 'VIP-LINKEDIN-LAUNCH',
      tipo: 'package',
      beneficio_detalhes: {
        hardware_credits: 3,
        software_credits: 3,
        export_credits: 3,
        description: 'Pacote VIP LinkedIn: 3 gerações completas e 3 exportações gratuitas liberadas'
      },
      max_uses: 500,
      current_uses: 0,
      expires_at: new Date(Date.now() + 30 * 86400000).toISOString(),
      is_active: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  [
    'STUDIO-30DIAS-VIP',
    {
      id: '00000000-0000-4000-8000-000000000002',
      code: 'STUDIO-30DIAS-VIP',
      tipo: 'trial_plan',
      beneficio_detalhes: {
        plan: 'studio',
        trial_days: 30,
        hardware_credits: PRICING_CONFIG.studio.totalGenerationsPool,
        software_credits: PRICING_CONFIG.studio.totalGenerationsPool,
        export_credits: PRICING_CONFIG.studio.exports,
        description: `Degustação Executiva VIP: 30 dias de acesso completo ao ${PRICING_CONFIG.studio.name}`
      },
      max_uses: 50,
      current_uses: 0,
      expires_at: new Date(Date.now() + 60 * 86400000).toISOString(),
      is_active: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ]
]);
export const inMemoryCouponRedemptions = new Set<string>(); // "couponCode:user:userId", "couponCode:email:email", "couponCode:ip:ip"
export let inMemoryLaunchCampaign: LaunchCampaignRecord = {
  id: 'campaign_default',
  nome: 'Campanha Oficial de Lançamento LinkedIn',
  is_active: false,
  start_date: new Date().toISOString(),
  end_date: new Date(Date.now() + 14 * 86400000).toISOString(),
  free_hardware_credits: 3,
  free_software_credits: 3,
  free_export_credits: 3,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

export function setInMemoryLaunchCampaign(campaign: LaunchCampaignRecord) {
  inMemoryLaunchCampaign = campaign;
}

// Mantém estruturas em memória limpas (sem usuários ou transações fictícias)
function initializeSeedData() {
  // Nenhum dado fake é injetado em produção.
  // Todos os usuários, projetos e transações vêm do banco de dados real (Supabase).
}

initializeSeedData();

let warnedMissingServiceRole = false;

/**
 * Cria/retorna cliente admin Supabase via Connection Pooling centralizado (dbPool).
 * Reutiliza instâncias em containers warm (Serverless/Node.js) e pools de conexões HTTP (Keep-Alive),
 * evitando o esgotamento de conexões quando dezenas de usuários realizam ações simultâneas.
 */
export async function getSupabaseAdmin(requireServiceRole = false, userToken?: string) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!serviceRoleKey && !warnedMissingServiceRole) {
    warnedMissingServiceRole = true;
    console.warn('[SECURITY M8] SUPABASE_SERVICE_ROLE_KEY não configurada. Operações administrativas exigem Service Role Key em produção.');
  }

  if (requireServiceRole && process.env.NODE_ENV === 'production' && !serviceRoleKey) {
    return null;
  }

  // 1. Service role key tem prioridade máxima (acesso de superusuário que bypassa RLS)
  if (serviceRoleKey && url) {
    return getSupabaseAdminClient(requireServiceRole);
  }

  // 2. Fallback com chave anônima (repassa token JWT do Master Admin quando fornecido)
  if (userToken && url) {
    return getSupabaseUserClient(userToken);
  }

  // 3. Fallback anônimo padrão (singleton) — bloqueado em produção quando requireServiceRole=true
  return getSupabaseAdminClient(requireServiceRole);
}

/** Produção exige persistência real: os Maps em memória não sobrevivem a deploy/cold start. */
export function isProductionEnv(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Cliente de banco para ESCRITA de vendas (P0-05).
 * Em produção exige Service Role (fail-closed): retorna null se faltar,
 * e o chamador DEVE responder HTTP 503 em vez de seguir só em memória.
 */
export async function getPersistentWriteDb() {
  const requireService = isProductionEnv();
  return await getSupabaseAdmin(requireService);
}

export const PERSISTENCE_UNAVAILABLE_MESSAGE =
  'Serviço de pagamentos temporariamente indisponível (banco de dados não configurado). Nenhuma cobrança foi realizada.';

/** Grava o webhook bruto em public.webhook_events (histórico sobrevive a deploys). Nunca lança. */
export async function persistWebhookEvent(rec: {
  event_type?: string;
  payment_id?: string;
  status?: string;
  signature_ok?: boolean | null;
  latency_ms?: number;
  payload?: any;
  processed?: boolean;
}) {
  try {
    const sb = await getSupabaseAdmin(isProductionEnv());
    if (!sb) return;
    await sb.from('webhook_events').insert({
      source: 'mercadopago',
      event_type: rec.event_type || null,
      mp_payment_id: rec.payment_id || null,
      signature_ok: rec.signature_ok ?? null,
      result: rec.status || null,
      latency_ms: rec.latency_ms ?? null,
      payload: rec.payload ?? {},
      processed_at: rec.processed ? new Date().toISOString() : null
    });
  } catch (e: any) {
    console.warn('[WEBHOOK_EVENTS] Falha ao persistir evento:', e?.message);
  }
}

/**
 * Registra log de auditoria de segurança
 */
export async function logSecurityEvent(
  eventType: string,
  userId?: string,
  ipAddress?: string,
  userAgent?: string,
  payload?: any
) {
  const record: SecurityAuditRecord = {
    id: 'audit_' + crypto.randomUUID().substring(0, 8),
    user_id: userId,
    event_type: eventType,
    ip_address: ipAddress || '127.0.0.1',
    user_agent: userAgent || 'ParvusClient',
    payload: payload || {},
    created_at: new Date().toISOString()
  };

  inMemoryAuditLogs.unshift(record);
  if (inMemoryAuditLogs.length > 200) inMemoryAuditLogs.pop();

  const sb = await getSupabaseAdmin();
  if (sb) {
    try {
      await sb.from('security_audit_logs').insert({
        user_id: userId || null,
        event_type: eventType,
        ip_address: ipAddress,
        user_agent: userAgent,
        payload
      });
    } catch {
      // Ignora falha de DB defensivamente
    }
  }
}

/**
 * Gera um SVG de QR Code vetorial puro (cores hex explícitas para funcionar dentro de <img src="data:image/svg+xml,...">)
 */
export function generateQrCodeSvg(text: string, size = 280): string {
  const hash = crypto.createHash('sha256').update(text).digest();
  const gridSize = 25;
  const cellSize = size / gridSize;

  const matrix: boolean[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(false));

  function markFinder(rStart: number, cStart: number) {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[rStart + r][cStart + c] = isBorder || isCenter;
      }
    }
  }

  markFinder(0, 0);
  markFinder(0, gridSize - 7);
  markFinder(gridSize - 7, 0);

  let byteIdx = 0;
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= gridSize - 8;
      const inBottomLeft = r >= gridSize - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      const byte = hash[byteIdx % hash.length];
      const bit = (byte >> ((r * gridSize + c) % 8)) & 1;
      matrix[r][c] = bit === 1;
      byteIdx++;
    }
  }

  const accentHex = '#3ecf8e';
  let rects = '';
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (matrix[r][c]) {
        const x = c * cellSize;
        const y = r * cellSize;
        rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize.toFixed(1)}" height="${cellSize.toFixed(1)}" fill="${accentHex}" />\n`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" fill="#0a0a0a" rx="16" />
    <g transform="translate(10, 10) scale(${(size - 20) / size})">
      ${rects}
      <rect x="${(size / 2 - 24).toFixed(1)}" y="${(size / 2 - 24).toFixed(1)}" width="48" height="48" rx="10" fill="#0a0a0a" stroke="${accentHex}" stroke-width="2" />
      <text x="${(size / 2).toFixed(1)}" y="${(size / 2 + 6).toFixed(1)}" fill="${accentHex}" font-family="monospace" font-size="16" font-weight="900" text-anchor="middle">PIX</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Trunca o código em 15 linhas + aviso de paywall para usuários Free (P1-05: valores de PRICING_CONFIG)
 */
export function applyServerPaywall(code?: string, maxLines = 15): string {
  if (!code) return '';
  const lines = code.split('\n');
  if (lines.length <= maxLines) return code;

  const visible = lines.slice(0, maxLines).join('\n');
  const paywallNotice = `
// ============================================================================
// [CONTEÚDO TRUNCADO PELO PAYWALL PARVUS INTELLIGENCE V2.0]
// ============================================================================
// Este arquivo possui ${lines.length} linhas de código-fonte profissional.
// Apenas as primeiras ${maxLines} linhas estão visíveis no modo preview técnico.
//
// Para desbloquear o código completo, compilar o firmware ESP32 e baixar o
// pacote ZIP integral com Docker e Wokwi Simulator:
//   -> ${PRICING_CONFIG.starter.name} (R$ ${PRICING_CONFIG.starter.priceMonthly}/mês — ${PRICING_CONFIG.starter.totalGenerationsPool} gerações + .ZIP)
//   -> ${PRICING_CONFIG.pro.name} (R$ ${PRICING_CONFIG.pro.priceMonthly}/mês — ${PRICING_CONFIG.pro.totalGenerationsPool} gerações)
//   -> ${PRICING_CONFIG.studio.name} (R$ ${PRICING_CONFIG.studio.priceMonthly}/mês — ${PRICING_CONFIG.studio.totalGenerationsPool} gerações + White-Label)
// ============================================================================`;

  return `${visible}\n${paywallNotice}`;
}

/**
 * Gera pacote ZIP completo no backend para exportação segura (suporte White-Label P1-02)
 */
export async function buildCompleteProjectZipBuffer(
  projectData: any,
  options?: { whiteLabel?: boolean; brandName?: string }
): Promise<Buffer> {
  const zip = new JSZip();
  const isWhiteLabel = Boolean(options?.whiteLabel);
  const rawTitle = projectData.titulo || 'parvus-project';
  const safeName = rawTitle.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-');
  const node = projectData.full_source_payload?.nodeGerado || projectData.nodeGerado || {};
  const html = projectData.full_source_payload?.htmlGerado || projectData.htmlGerado || '<!DOCTYPE html><html><body><h1>System App</h1></body></html>';

  const isIot = projectData.tipo === 'iot' ||
                Boolean(node.codigo_placa) ||
                Boolean(projectData.full_source_payload?.placa) ||
                Boolean(projectData.full_source_payload?.simulation_and_telemetry_contract) ||
                Boolean(projectData.full_source_payload?.componentes);

  if (isIot) {
    // 1. Pacote Canônico de Hardware & IoT Industrial (Zero Duplicação)
    const iotSource = projectData.full_source_payload || projectData;
    injectIotPackageToZip(
      zip,
      {
        ...iotSource,
        titulo: rawTitle,
        codigo: {
          ...(iotSource.codigo || {}),
          codigo_completo: node.codigo_placa || iotSource.codigo?.codigo_completo || ''
        }
      },
      undefined,
      { whiteLabel: isWhiteLabel, brandName: options?.brandName }
    );
  } else {
    // 2. Aplicação Web / Software Full-Stack Convencional
    zip.file('index.html', html);
    const src = zip.folder('src');
    if (src) src.file('index.html', html);

    const serverJs = sanitizeAndRepairServerJs(node.server_js || '', { projectName: rawTitle });
    const packageJson = sanitizeAndRepairPackageJson(node.package_json, serverJs, safeName);
    zip.file('server.js', serverJs);
    zip.file('package.json', packageJson);

    const safeLauncherTitle = sanitizeLauncherSafeName(rawTitle, 'SystemApp');
    const launchers = generate1ClickLaunchers(safeLauncherTitle);
    zip.file('start.bat', launchers.startBat || launchers.batLauncher);
    zip.file('start.sh', launchers.startSh || launchers.shLauncher);
    zip.file('INICIAR_SISTEMA.bat', launchers.batLauncher);
    zip.file('iniciar.sh', launchers.shLauncher);
    zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat', launchers.desktopShortcutBat);
    zip.file('COMO_EXECUTAR_LEIA_ME.txt', launchers.readmeTxt);
    zip.file('desktop_shortcut_instructions.txt', launchers.desktopInstructionsTxt);
    zip.file('data/database.json', launchers.initialDatabaseJson);
    const readmeHeader = isWhiteLabel
      ? `# ${rawTitle}\n\n> Documentação e Pacote Full-Stack — ${options?.brandName || 'Entrega Técnica'}`
      : `# ${rawTitle}\n\n> Sistema Full-Stack gerado pela Parvus Intelligence V2.0`;
    zip.file('README.md', `${readmeHeader}\n\n## Como Executar em 1 Clique:\n- No Windows: Dê 2 cliques em \`INICIAR_SISTEMA.bat\` ou \`start.bat\`\n- No Linux ou macOS: \`chmod +x start.sh && ./start.sh\`\n- Acesse no navegador: http://localhost:3000\n`);
    zip.file('schema.sql', node.schema_sql || `-- Schema SQL gerado para ${rawTitle}\nCREATE TABLE IF NOT EXISTS records (id SERIAL PRIMARY KEY, payload JSONB, created_at TIMESTAMPTZ DEFAULT now());\n`);
    zip.file('.env.example', 'PORT=3000\nNODE_ENV=production\n');

    const docker = generateDockerFiles({ projectName: safeName, port: 3000, includeMqtt: false });
    zip.file('Dockerfile', docker.dockerfile);
    zip.file('docker-compose.yml', docker.dockerCompose);
    zip.file('.dockerignore', docker.dockerignore);
    zip.file('README_DOCKER.md', docker.readmeDeploy);

    if (node.codigo_placa) {
      const fwFolder = zip.folder('firmware');
      if (fwFolder) {
        fwFolder.file('main.cpp', node.codigo_placa);
        const cat = detectDeviceCategory(projectData);
        fwFolder.file('platformio.ini', generatePlatformioIni('ESP32 WROOM-32', cat));
      }
    }
  }

  return await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
