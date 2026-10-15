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

// In-Memory Fallback Stores (Garante funcionamento 100% mesmo se Supabase offline)
export interface TransactionRecord {
  id: string;
  user_id: string;
  project_id?: string;
  mp_payment_id: string;
  mp_preference_id?: string;
  tipo: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  valor: number;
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
  unlocked_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfileRecord {
  id: string;
  email: string;
  nome: string;
  plano: string;
  role: string;
  geracoes_usadas_mes: number;
  geracoes_limite: number;
  is_admin: boolean;
  whatsapp_contato?: string;
  created_at: string;
  updated_at: string;
}

export const inMemoryTransactions = new Map<string, TransactionRecord>();
export const inMemoryAuditLogs: SecurityAuditRecord[] = [];
export const inMemoryWebhookLogs: WebhookLogRecord[] = [];
export const inMemoryProjects = new Map<string, ProjectRecord>();
export const inMemoryProfiles = new Map<string, UserProfileRecord>();

// Popula dados iniciais realistas para o Painel Admin não começar zerado
function initializeSeedData() {
  if (inMemoryAuditLogs.length === 0) {
    inMemoryAuditLogs.push({
      id: 'audit_01',
      user_id: 'user_master_01',
      event_type: 'SYSTEM_BOOT',
      ip_address: '127.0.0.1',
      user_agent: 'Parvus InTelligence Core V2.0',
      payload: { version: '2.0.0', status: 'ready' },
      created_at: new Date(Date.now() - 3600000).toISOString()
    });
  }

  if (inMemoryProfiles.size === 0) {
    const profMaster: UserProfileRecord = {
      id: 'user_master_01',
      email: 'rehitutcontato@gmail.com',
      nome: 'Pablo Rehitut (Admin Master)',
      plano: 'admin',
      role: 'admin',
      is_admin: true,
      geracoes_limite: 999999,
      geracoes_usadas_mes: 42,
      whatsapp_contato: '(19) 99465-6845',
      created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
      updated_at: new Date().toISOString()
    };
    const prof1: UserProfileRecord = {
      id: 'user_demo_01',
      email: 'carlos.mendes@agroind.com.br',
      nome: 'Carlos Mendes',
      plano: 'single_project',
      role: 'user',
      is_admin: false,
      geracoes_limite: 1,
      geracoes_usadas_mes: 1,
      whatsapp_contato: '(19) 99876-5432',
      created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
      updated_at: new Date().toISOString()
    };
    const prof2: UserProfileRecord = {
      id: 'user_demo_02',
      email: 'mariana.duarte@automacao.com.br',
      nome: 'Mariana Duarte',
      plano: 'free',
      role: 'user',
      is_admin: false,
      geracoes_limite: 1,
      geracoes_usadas_mes: 0,
      whatsapp_contato: '(19) 99123-4567',
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      updated_at: new Date().toISOString()
    };
    const prof3: UserProfileRecord = {
      id: 'user_demo_03',
      email: 'felipe.maker@iotlabs.io',
      nome: 'Felipe Alcantara',
      plano: 'pro',
      role: 'user',
      is_admin: false,
      geracoes_limite: 25,
      geracoes_usadas_mes: 14,
      whatsapp_contato: '(11) 98888-7777',
      created_at: new Date(Date.now() - 86400000 * 18).toISOString(),
      updated_at: new Date().toISOString()
    };
    inMemoryProfiles.set(profMaster.id, profMaster);
    inMemoryProfiles.set(prof1.id, prof1);
    inMemoryProfiles.set(prof2.id, prof2);
    inMemoryProfiles.set(prof3.id, prof3);
  }

  if (inMemoryTransactions.size === 0) {
    // Transação aprovada inicial
    const seed1: TransactionRecord = {
      id: 'txn_seed_01',
      user_id: 'user_demo_01',
      project_id: 'proj_scale_esp32',
      mp_payment_id: 'mp_pay_seed_101',
      tipo: 'single_project_unlock',
      status: 'approved',
      valor: 97.00,
      qr_code: '00020126580014br.gov.bcb.pix0136parvus-pix52040000530398654097.005802BR5913PARVUS6009CAMPINAS62070503***6304SEED',
      qr_code_base64: '',
      user_name: 'Carlos Mendes',
      user_email: 'carlos.mendes@agroind.com.br',
      user_phone: '19998765432',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 2).toISOString()
    };
    inMemoryTransactions.set(seed1.mp_payment_id, seed1);

    // Transação pendente (carrinho abandonado para teste do botão WhatsApp)
    const seed2: TransactionRecord = {
      id: 'txn_seed_02',
      user_id: 'user_demo_02',
      project_id: 'proj_weather_station',
      mp_payment_id: 'mp_pay_seed_102',
      tipo: 'single_project_unlock',
      status: 'pending',
      valor: 97.00,
      qr_code: '00020126580014br.gov.bcb.pix0136parvus-pix52040000530398654097.005802BR5913PARVUS6009CAMPINAS62070503***6304PEND',
      qr_code_base64: '',
      user_name: 'Mariana Duarte',
      user_email: 'mariana.duarte@automacao.com.br',
      user_phone: '19991234567',
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 4).toISOString()
    };
    inMemoryTransactions.set(seed2.mp_payment_id, seed2);

    // Assinatura Pro Aprovada
    const seed3: TransactionRecord = {
      id: 'txn_seed_03',
      user_id: 'user_demo_03',
      mp_payment_id: 'mp_pay_seed_103',
      tipo: 'plan_pro',
      status: 'approved',
      valor: 297.00,
      qr_code: '00020126580014br.gov.bcb.pix0136parvus-pix520400005303986540297.005802BR5913PARVUS6009CAMPINAS62070503***6304PRO',
      qr_code_base64: '',
      user_name: 'Felipe Alcantara',
      user_email: 'felipe.maker@iotlabs.io',
      user_phone: '11988887777',
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 5).toISOString()
    };
    inMemoryTransactions.set(seed3.mp_payment_id, seed3);
  }
}

initializeSeedData();

/**
 * Cria cliente admin Supabase se variáveis configuradas
 */
export async function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  } catch {
    return null;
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
    } catch (err) {
      // Ignora falha de DB defensivamente
    }
  }
}

/**
 * Gera um SVG de QR Code de alta fidelidade visual (vetorial puro)
 */
export function generateQrCodeSvg(text: string, size = 280): string {
  // Gera grid determinístico pseudo-QR baseado no hash do texto
  const hash = crypto.createHash('sha256').update(text).digest();
  const gridSize = 25;
  const cellSize = size / gridSize;

  // Matriz de pontos
  const matrix: boolean[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(false));

  // Marca os 3 marcadores de posição (top-left, top-right, bottom-left)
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

  // Preenche dados pseudo-aleatórios consistentes com o hash
  let byteIdx = 0;
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      // Pula as áreas dos finders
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

  // Gera elementos SVG <rect>
  let rects = '';
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (matrix[r][c]) {
        const x = c * cellSize;
        const y = r * cellSize;
        rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize.toFixed(1)}" height="${cellSize.toFixed(1)}" fill="#00ff88" />\n`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" fill="#0b0c10" rx="16" />
    <g transform="translate(10, 10) scale(${(size - 20) / size})">
      ${rects}
      <!-- Emblema Central Parvus Space -->
      <rect x="${(size / 2 - 24).toFixed(1)}" y="${(size / 2 - 24).toFixed(1)}" width="48" height="48" rx="10" fill="#0b0c10" stroke="#00ff88" stroke-width="2" />
      <text x="${(size / 2).toFixed(1)}" y="${(size / 2 + 6).toFixed(1)}" fill="#00ff88" font-family="monospace" font-size="16" font-weight="900" text-anchor="middle">PIX</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Trunca o código em 15 linhas + aviso de paywall para usuários Free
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
// Apenas as primeiras ${maxLines} linhas estão visíveis no modo Free Trial.
//
// Para desbloquear o código completo, compilar o firmware ESP32 e baixar o
// pacote ZIP integral com Docker e Wokwi Simulator:
//   -> Adquira o Passe de Projeto Avulso por R$ 97,00 (Desbloqueio Imediato)
//   -> Ou assine o Plano Pro Maker (R$ 297/mês) para downloads ilimitados
// ============================================================================`;

  return `${visible}\n${paywallNotice}`;
}

/**
 * Gera pacote ZIP completo no backend para exportação segura
 */
export async function buildCompleteProjectZipBuffer(projectData: any): Promise<Buffer> {
  const zip = new JSZip();
  const rawTitle = projectData.titulo || 'parvus-project';
  const safeName = rawTitle.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-');
  const node = projectData.full_source_payload?.nodeGerado || projectData.nodeGerado || {};
  const html = projectData.full_source_payload?.htmlGerado || projectData.htmlGerado || '<!DOCTYPE html><html><body><h1>Parvus App</h1></body></html>';

  const isIot = projectData.tipo === 'iot' || 
                Boolean(node.codigo_placa) || 
                Boolean(projectData.full_source_payload?.placa) || 
                Boolean(projectData.full_source_payload?.simulation_and_telemetry_contract) ||
                Boolean(projectData.full_source_payload?.componentes);

  if (isIot) {
    // 1. Pacote Canônico de Hardware & IoT Industrial (Zero Duplicação)
    const iotSource = projectData.full_source_payload || projectData;
    injectIotPackageToZip(zip, {
      ...iotSource,
      titulo: rawTitle,
      codigo: {
        ...(iotSource.codigo || {}),
        codigo_completo: node.codigo_placa || iotSource.codigo?.codigo_completo || ''
      }
    });
  } else {
    // 2. Aplicação Web / Software Full-Stack Convencional
    // Frontend SPA
    zip.file('index.html', html);
    const src = zip.folder('src');
    if (src) src.file('index.html', html);

    // Backend Node.js
    const serverJs = sanitizeAndRepairServerJs(node.server_js || '', { projectName: rawTitle });
    const packageJson = sanitizeAndRepairPackageJson(node.package_json, serverJs, safeName);
    zip.file('server.js', serverJs);
    zip.file('package.json', packageJson);

    // Launchers 1-clique e Scripts de Inicialização
    const launchers = generate1ClickLaunchers(rawTitle);
    zip.file('start.bat', launchers.startBat || launchers.batLauncher);
    zip.file('start.sh', launchers.startSh || launchers.shLauncher);
    zip.file('INICIAR_SISTEMA.bat', launchers.batLauncher);
    zip.file('iniciar.sh', launchers.shLauncher);
    zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat', launchers.desktopShortcutBat);
    zip.file('COMO_EXECUTAR_LEIA_ME.txt', launchers.readmeTxt);
    zip.file('desktop_shortcut_instructions.txt', launchers.desktopInstructionsTxt);
    zip.file('data/database.json', launchers.initialDatabaseJson);
    zip.file('README.md', `# ${rawTitle}\n\n> Sistema Full-Stack gerado pelo Parvus InTelligence Enterprise V2.0\n\n## ⚡ Como Executar em 1 Clique:\n- No Windows: Dê 2 cliques em \`INICIAR_SISTEMA.bat\` ou \`start.bat\`\n- No Linux ou macOS: \`chmod +x start.sh && ./start.sh\`\n- Acesse no navegador: http://localhost:3000\n`);
    zip.file('schema.sql', node.schema_sql || `-- Schema SQL gerado para ${rawTitle}\nCREATE TABLE IF NOT EXISTS records (id SERIAL PRIMARY KEY, payload JSONB, created_at TIMESTAMPTZ DEFAULT now());\n`);
    zip.file('.env', 'PORT=3000\nNODE_ENV=development\n');
    zip.file('.env.example', 'PORT=3000\nNODE_ENV=production\n');

    // Docker & Mosquitto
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

  // Gera o buffer nativo do Node
  return await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
