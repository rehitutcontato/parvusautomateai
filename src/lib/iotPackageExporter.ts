// ============================================================================
// PARVUS INTELLIGENCE - IOT COMPLETE PRODUCTION STARTER KIT EXPORTER
// Exporta a infraestrutura completa desacoplada, firmware dual-link,
// manual de campo GUIA_MONTAGEM_REAL.md, diagramas de hardware e companion bridge.
// ============================================================================

import JSZip from 'jszip';
import { 
  detectDeviceCategory, 
  generatePlatformioIni, 
  generateHardwareConfigH, 
  generatePinoutCsv, 
  generateFieldManualMd,
  repairIncompleteIotProject,
  ensureSimulationContract
} from './iotRepairHelper';
import { 
  performIndustrialFeasibilityStudy, 
  generateIndustrialFeasibilityStudyMd 
} from './industrialSizingEngine';
import { generateWokwiDiagram } from './wokwiHelper';
import { renderCyberSchematicSvg } from './schematicSvgHelper';
import { 
  auditIotProjectConsistency,
  runPreDeliverySystemTesterAndHeal, 
  generateAuditReportMd, 
  generateAuditReportJson,
  verifyAndAutoCorrectProjectPackage
} from './iotAuditorHelper';
import { 
  runIndustrialThinkerReflectionAndHealing, 
  generateIndustrialThinkerMarkdown 
} from './industrialThinker';
import { generateSystemDocumentationPdf } from './pdfDocumentationHelper';
import { toShortProjectSlug, formatProjectShortSlug } from './serverSanitizer';
import { sanitizeLauncherSafeName, sanitizeZipEntryPath } from './promptSecurityGuard';

export interface IotPackageExportResult {
  zipBlob: Blob;
  fileName: string;
}

export interface IotPackageExportOptions {
  whiteLabel?: boolean;
  brandName?: string;
}

/**
 * Injeta todos os arquivos do pacote IoT dentro de uma instância existente do JSZip
 */
export function injectIotPackageToZip(
  zip: JSZip,
  rawProject: any,
  _legacyReserved?: any,
  options?: IotPackageExportOptions
): void {
  const isWhiteLabel = Boolean(options?.whiteLabel);
  const brandName = options?.brandName;
  const verified = verifyAndAutoCorrectProjectPackage(repairIncompleteIotProject(rawProject));
  const thinkerResult = runIndustrialThinkerReflectionAndHealing(verified.project);
  const project = thinkerResult.project;
  const category = detectDeviceCategory(project);
  const placa = project.placa || 'ESP32 WROOM-32';
  const titulo = project.titulo || 'Projeto IoT';
  const rawCode = project.codigo?.codigo_completo || '';

  // 1. PASTA FIRMWARE/
  const firmwareFolder = zip.folder('firmware');
  if (firmwareFolder) {
    const srcFolder = firmwareFolder.folder('src');
    if (srcFolder) {
      srcFolder.file('main.cpp', rawCode);
    }
    const includeFolder = firmwareFolder.folder('include');
    if (includeFolder) {
      includeFolder.file('config.h', generateHardwareConfigH(project));
    }
    firmwareFolder.file('platformio.ini', generatePlatformioIni(placa, category, project));
    if (project.codigo?.instrucoes_upload) {
      firmwareFolder.file('INSTRUCOES_UPLOAD.md', project.codigo.instrucoes_upload);
    }
  }

  // 2. PASTA HARDWARE/
  const hardwareFolder = zip.folder('hardware');
  if (hardwareFolder) {
    const svgContent = renderCyberSchematicSvg(project, { whiteLabel: isWhiteLabel, brandName });
    if (svgContent) {
      hardwareFolder.file('esquema.svg', svgContent);
    }
    hardwareFolder.file('tabela_pinagem.csv', generatePinoutCsv(project));

    try {
      const wokwiBundle = generateWokwiDiagram(project);
      hardwareFolder.file('diagram.json', wokwiBundle.diagramJson);
      hardwareFolder.file('wokwi.toml', wokwiBundle.wokwiToml);
      if (wokwiBundle.librariesTxt) {
        hardwareFolder.file('libraries.txt', wokwiBundle.librariesTxt);
      }
    } catch (e) {
      console.warn('Wokwi diagram bundle generation warning:', e);
    }

    if (project.esquema_ligacao?.descricao_textual) {
      hardwareFolder.file('LIGACOES.md', project.esquema_ligacao.descricao_textual);
    }

    // Injeta o Estudo de Viabilidade e Dimensionamento Industrial Completo
    const estudo = project.estudo_viabilidade_industrial || performIndustrialFeasibilityStudy(
      project.descricao_tecnica || project.titulo,
      project.placa,
      project
    );
    hardwareFolder.file('ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md', generateIndustrialFeasibilityStudyMd(estudo));
  }

  // 2.5 PASTA APP_MOBILE/ (se presente)
  if (project.aplicativo?.codigo) {
    const appFolder = zip.folder('app_mobile');
    if (appFolder) {
      const rawFileName = project.aplicativo.arquivo_principal || 'App.js';
      const appFileName = sanitizeZipEntryPath(rawFileName);
      appFolder.file(appFileName, project.aplicativo.codigo);
      if (project.aplicativo.instrucoes) {
        appFolder.file('INSTRUCOES_APP.md', project.aplicativo.instrucoes);
      }
    }
  }

  // 3. PASTA SERVER/ (Infraestrutura Independente Zero-Lock-In)
  const serverFolder = zip.folder('server');
  const serverJsContent = generateIndependentServerJs(project);
  const packageJsonContent = generateIndependentServerPackageJson(project);
  const dockerComposeContent = generateIndependentDockerCompose(project);
  const dockerfileContent = generateIndependentServerDockerfile();
  const mosquittoConfContent = generateIndependentMosquittoConf();
  const envExampleContent = generateIndependentEnvExample(project);

  if (serverFolder) {
    serverFolder.file('server.js', serverJsContent);
    serverFolder.file('package.json', packageJsonContent);
    serverFolder.file('Dockerfile', dockerfileContent);
    serverFolder.file('docker-compose.yml', dockerComposeContent);
    serverFolder.file('mosquitto.conf', mosquittoConfContent);
    serverFolder.file('.env.example', envExampleContent);
  }

  // 4. PASTA COMPANION_BRIDGE/ (Ponte Local Serial/USB e Rede)
  const companionFolder = zip.folder('companion_bridge');
  const companionPyContent = generateCompanionPy(project);
  const companionJsContent = generateCompanionJs(project);
  const companionReadme = generateCompanionReadme(project);
  const companionBat = generateCompanionBat();
  const companionSh = generateCompanionSh();

  if (companionFolder) {
    companionFolder.file('companion_bridge.py', companionPyContent);
    companionFolder.file('companion_bridge.js', companionJsContent);
    companionFolder.file('requirements.txt', 'pyserial>=3.5\nrequests>=2.31.0\n');
    companionFolder.file('package.json', JSON.stringify({
      name: 'parvus-hardware-companion',
      version: '1.0.0',
      description: 'Local Hardware Bridge for USB Serial and Network telemetry',
      main: 'companion_bridge.js',
      scripts: { start: 'node companion_bridge.js' },
      dependencies: { 
        serialport: '^12.0.0',
        '@serialport/parser-readline': '^12.0.0'
      }
    }, null, 2));
    companionFolder.file('README.md', companionReadme);
    companionFolder.file('INICIAR_COMPANION.bat', companionBat);
    companionFolder.file('iniciar_companion.sh', companionSh);
  }

  // 4.5 PASTA DASHBOARD_WEB/ (Dashboard Standalone WebSerial 115200 + Loopback)
  const dashboardFolder = zip.folder('dashboard_web');
  const dashboardHtml = generateStandaloneWebDashboardHtml(project);
  if (dashboardFolder) {
    dashboardFolder.file('index.html', dashboardHtml);
  }

  // 5. DOCUMENTAÇÃO DE CAMPO & GUIA DE MONTAGEM (Árvore Canônica na Raiz)
  const fieldManual = generateFieldManualMd(project);
  zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.md', fieldManual);

  // 5.2 AUDITORIA TÉCNICA E GATEKEEPER DE QUALIDADE (RELATÓRIO OFICIAL)
  const auditReport = auditIotProjectConsistency(project);
  const auditMd = generateAuditReportMd(auditReport, project);
  const auditJson = generateAuditReportJson(auditReport, project);
  zip.file('AUDITORIA_TECNICA.md', auditMd);
  zip.file('auditoria.json', auditJson);

  // 5.2.1 PENSAMENTO DE ENGENHARIA INDUSTRIAL (PARECER COGNITIVO DO PENSADOR)
  const thinkerMd = generateIndustrialThinkerMarkdown(thinkerResult.verdict, project);
  zip.file('PENSAMENTO_DE_ENGENHARIA_INDUSTRIAL.md', thinkerMd);

  // 5.3 DOCUMENTAÇÃO EM PDF PROFISSIONAL (3 DOCUMENTOS DISTINTOS E INDEPENDENTES)
  try {
    // 1. Manual de Engenharia e Montagem
    const manualPdfBytes = generateSystemDocumentationPdf({
      title: titulo,
      subtitle: 'Manual de Engenharia, Montagem e Calibração de Hardware',
      version: '3.0.0',
      whiteLabel: isWhiteLabel,
      brandName,
      markdownContents: [
        { title: 'MANUAL DE ENGENHARIA E MONTAGEM', markdown: fieldManual }
      ]
    });
    zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.pdf', manualPdfBytes);

    // 2. Relatório Oficial de Auditoria Técnica
    const auditPdfBytes = generateSystemDocumentationPdf({
      title: titulo,
      subtitle: 'Relatório Técnico de Auditoria e Gatekeeper de Qualidade',
      version: '3.0.0',
      whiteLabel: isWhiteLabel,
      brandName,
      markdownContents: [
        { title: 'AUDITORIA TÉCNICA E GATEKEEPER', markdown: auditMd }
      ]
    });
    zip.file('AUDITORIA_TECNICA.pdf', auditPdfBytes);

    // 3. Documentação Geral do Sistema e Servidores
    const sysDocMd = `# Documentação de Arquitetura e Sistema: ${titulo}\n\n` +
      `## 1. Visão Geral do Hardware\n` +
      `- **Placa:** ${placa}\n` +
      `- **Categoria:** ${category}\n` +
      `- **Comunicação:** Dual-Link (USB Serial 115200 + Wi-Fi MQTT)\n\n` +
      `## 2. Parecer do Pensador Industrial\n\n` + thinkerMd + '\n\n' +
      `## 3. Instruções da Ponte Companion Local\n\n` + companionReadme;

    const sysPdfBytes = generateSystemDocumentationPdf({
      title: titulo,
      subtitle: 'Especificação do Sistema, Dual-Link e Arquitetura de Servidor',
      version: '3.0.0',
      whiteLabel: isWhiteLabel,
      brandName,
      markdownContents: [
        { title: 'DOCUMENTAÇÃO DO SISTEMA', markdown: sysDocMd }
      ]
    });
    zip.file('DOCUMENTACAO_DO_SISTEMA.pdf', sysPdfBytes);
  } catch (pdfErr) {
    console.warn('[PDF EXPORTER] Falha ao gerar PDFs distintos de hardware, mantendo apenas Markdown:', pdfErr);
  }

  // 5.5 MANUAL INTERATIVO OFFLINE (HTML com Blueprint SVG e Tabela Filtrável)
  const interactiveManualHtml = generateInteractiveManualHtml(project);
  zip.file('MANUAL_INTERATIVO.html', interactiveManualHtml);

  // 6. LAUNCHERS 1-CLIQUE NA RAIZ DO PROJETO
  zip.file('INICIAR_COMPANION.bat', companionBat);
  zip.file('iniciar_companion.sh', companionSh);
  zip.file('INICIAR_SERVIDOR.bat', generateServerBat());
  zip.file('iniciar_servidor.sh', generateServerSh());
  zip.file('ABRIR_DASHBOARD.bat', generateOpenDashboardBat());
  zip.file('ABRIR_MANUAL.bat', generateOpenManualBat());
  zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat', generateIotDesktopShortcutBat(titulo));

  // 7. INFORMAÇÕES DO PROJETO & README.md
  zip.file('projeto.json', JSON.stringify(project, null, 2));
  const readmeSubtitle = isWhiteLabel
    ? `> **Starter Kit de Produção de Hardware & IoT — ${brandName || 'Entrega Técnica'}**`
    : `> **Starter Kit de Produção de Hardware & IoT — Parvus Intelligence V3.0**`;
  const auditBrandText = isWhiteLabel
    ? 'conforme as diretrizes técnicas de engenharia embarcada'
    : 'conforme as Diretrizes de Qualidade da Parvus Intelligence';
  zip.file('README.md', `# ${titulo}
${readmeSubtitle}

Este pacote foi gerado com **Zero Lock-In**: todos os esquemas, firmwares compiláveis, infraestrutura de servidor, dashboard WebSerial e pontes locais pertencem a você.

---

## 🛡️ AUDITORIA TÉCNICA PRÉ-ENTREGA (GATEKEEPER DE QUALIDADE)
Este pacote passou por auditoria técnica completa ${auditBrandText}:
- **Status de Prontidão:** \`${auditReport.estado_prontidao}\`
- **Quality Score:** \`${auditReport.score}/100\` (${auditReport.aprovado ? 'APROVADO PARA PRODUÇÃO' : 'AUDITADO COM REVISÃO'})
- **Conformidade de Pinagem (SSOT):** ${auditReport.conformidade_pinagem ? '✅ 100% Validada' : '⚠️ Divergência identificada'}
- **Regra Zero-Mock (Anti-Mock):** ${auditReport.zero_mock_aprovado ? '✅ Aprovada (Sem dados fictícios)' : '❌ Leituras fictícias detectadas'}
- **Segurança de Rede:** ${auditReport.seguranca_rede_aprovada ? '✅ Aprovada (Sem loopback 127.0.0.1 em firmware)' : '❌ Loopback detectado'}
- **Relatório Completo:** Consulte 👉 **\`AUDITORIA_TECNICA.md\`** e **\`auditoria.json\`**

---

## ⚡ COMO COMEÇAR EM 1 CLIQUE

### 1. Dashboard WebSerial Direto no Navegador (Sem Instalação!):
- Abra **\`dashboard_web/index.html\`** no Chrome ou Edge.
- Conecte sua placa (**${placa}**) via cabo USB e clique em **"Conectar USB"** a 115200 baud!
- Ou clique em **"Modo Loopback"** para testar sem nenhuma placa conectada.

### 2. Manual Interativo de Engenharia e Montagem:
- Abra o arquivo: 👉 **\`MANUAL_INTERATIVO.html\`** ou **\`MANUAL_DE_ENGENHARIA_E_MONTAGEM.md\`**
- Contém o esquema eletrônico determinístico ortogonal (90°), lista de peças (BOM) com valores em R$, tabela de pinagem com busca instantânea e instruções passo a passo.

### 3. Teste de Bancada via Linha de Comando (Companion Bridge):
1. Conecte sua placa via cabo USB.
2. Dê dois cliques em **\`INICIAR_COMPANION.bat\`** (Windows) ou execute \`./iniciar_companion.sh\` (Linux/Mac).
3. A telemetria real começará a ser capturada e salva em **\`telemetria_bancada.csv\`**!

### 4. Iniciar Servidor Próprio & Broker MQTT Local:
1. Dê dois cliques em **\`INICIAR_SERVIDOR.bat\`**.
2. O broker Mosquitto e o servidor REST/MQTT iniciarão na porta 3000 e 1883.

---

## 📁 ESTRUTURA CANÔNICA DO PACOTE
- \`AUDITORIA_TECNICA.md\`: Relatório oficial de auditoria técnica pré-entrega e conformidade de engenharia.
- \`auditoria.json\`: Metadados estruturados da auditoria, inventário de módulos e matriz de testes.
- \`dashboard_web/index.html\`: Interface gráfica HTML/JS standalone com WebSerial API 115200 baud.
- \`MANUAL_INTERATIVO.html\`: Manual gráfico com blueprint eletrônico SVG e busca de pinos.
- \`MANUAL_DE_ENGENHARIA_E_MONTAGEM.md\`: Manual técnico completo em Markdown.
- \`firmware/\`: Código C++ profissional com timers \`millis()\`, FSM, watchdog e dual-link.
  - \`src/main.cpp\`: Código principal de produção.
  - \`include/config.h\`: Arquivo de credenciais e constantes editável.
  - \`platformio.ini\`: Configuração de 1-clique para VS Code / PlatformIO.
- \`hardware/\`:
  - \`esquema.svg\`: Diagrama esquemático em estilo blueprint ortogonal.
  - \`tabela_pinagem.csv\`: Planilha de pinos, tensões e cuidados elétricos.
  - \`diagram.json\` e \`wokwi.toml\`: Simulação no Wokwi Simulator.
- \`server/\`: Backend próprio em Node.js com ingestão de telemetria e \`docker-compose.yml\` com Eclipse Mosquitto MQTT.
- \`companion_bridge/\`: Scripts Python e Node.js para conectar a placa via porta USB serial.
`);
}


/**
 * Constrói o arquivo ZIP completo do projeto IoT e retorna como Blob
 */
export async function buildIotPackageZip(
  rawProject: any,
  options?: IotPackageExportOptions
): Promise<IotPackageExportResult> {
  const zip = new JSZip();
  injectIotPackageToZip(zip, rawProject, undefined, options);

  const titulo = rawProject?.titulo || 'projeto_iot';
  const safeName = titulo.toLowerCase().replace(/[^a-z0-9_-]/g, '_').replace(/_+/g, '_');
  const fileName = `${safeName}_starter_kit.zip`;

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  return { zipBlob, fileName };
}

// ============================================================================
// GERADORES DE CÓDIGO AUXILIARES (ZERO-LOCK-IN)
// ============================================================================

function generateIndependentServerJs(project: any): string {
  const titulo = project?.titulo || 'Servidor IoT Parvus';
  return `// ============================================================================
// PARVUS INTELLIGENCE - SERVIDOR DE INGESTÃO E TELEMETRIA IOT INDEPENDENTE
// Projeto: ${titulo}
// Zero-Lock-In: Roda na sua máquina local, Raspberry Pi ou VPS
// ============================================================================

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'telemetry_store.json');

app.use(cors());
app.use(express.json());

// 0. Servir o Dashboard WebSerial e o Manual Interativo
const dashboardCandidates = [
  path.join(__dirname, '..', 'dashboard_web'),
  path.join(__dirname, 'dashboard_web'),
  path.join(process.cwd(), 'dashboard_web'),
  path.join(process.cwd(), '..', 'dashboard_web')
];
let servedDashboard = false;
for (const cand of dashboardCandidates) {
  if (fs.existsSync(cand)) {
    app.use(express.static(cand));
    servedDashboard = true;
    break;
  }
}

const manualCandidates = [
  path.join(__dirname, '..', 'MANUAL_INTERATIVO.html'),
  path.join(__dirname, 'MANUAL_INTERATIVO.html'),
  path.join(process.cwd(), 'MANUAL_INTERATIVO.html'),
  path.join(process.cwd(), '..', 'MANUAL_INTERATIVO.html')
];
for (const mCand of manualCandidates) {
  if (fs.existsSync(mCand)) {
    app.get(['/manual', '/manual.html'], (req, res) => res.sendFile(mCand));
    break;
  }
}

// Inicializa banco de dados JSON local
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ devices: {}, history: [] }, null, 2));
}

function saveTelemetryPacket(packet) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const db = JSON.parse(raw);
    const devId = packet.device_id || 'esp32_device';
    db.devices[devId] = {
      last_seen: new Date().toISOString(),
      latest_data: packet
    };
    db.history.push({
      received_at: new Date().toISOString(),
      ...packet
    });
    if (db.history.length > 500) {
      db.history = db.history.slice(-500);
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('[STORAGE ERROR]', err.message);
  }
}

// 1. Endpoint de Ingestão de Telemetria (HTTP POST)
app.post('/api/v1/telemetry', (req, res) => {
  const packet = req.body;
  console.log('[TELEMETRIA RECEBIDA HTTP]', JSON.stringify(packet));
  saveTelemetryPacket(packet);
  res.json({ status: 'ok', received_at: new Date().toISOString() });
});

// 2. Consulta de Histórico de Telemetria
app.get('/api/v1/telemetry', (req, res) => {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const db = JSON.parse(raw);
    const devKeys = Object.keys(db.devices || {});
    const latestDevice = devKeys.length > 0 ? db.devices[devKeys[devKeys.length - 1]] : null;
    const latestHistory = db.history && db.history.length > 0 ? db.history[db.history.length - 1] : null;
    const recent = latestDevice?.latest_data || latestHistory || null;
    res.json({
      status: 'ok',
      recent,
      devices: db.devices,
      history_count: (db.history || []).length
    });
  } catch (e) {
    res.status(500).json({ error: 'Falha ao recuperar dados', details: e.message });
  }
});

// 3. Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'online', uptime: process.uptime() });
});

// Fallback caso dashboard_web nao seja estatico
if (!servedDashboard) {
  app.get('/', (req, res) => {
    res.send('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Parvus IoT Server</title><style>body{font-family:sans-serif;background:#0b0f19;color:#fff;padding:40px;text-align:center;}a{color:var(--fg-1);}</style></head><body><h1>Parvus IoT Local Telemetry Server</h1><p>Servidor online e recebendo telemetria na porta ' + PORT + '</p><p><a href="/api/v1/telemetry">Ver Dados de Telemetria (JSON)</a> | <a href="/health">Health Check</a></p></body></html>');
  });
}

// 4. Ingestão Integrada via Broker MQTT (Mosquitto Local / Docker)
try {
  const mqtt = require('mqtt');
  const MQTT_HOST = process.env.MQTT_BROKER_IP || '127.0.0.1';
  const MQTT_PORT = process.env.MQTT_PORT || 1883;
  const mqttClient = mqtt.connect('mqtt://' + MQTT_HOST + ':' + MQTT_PORT);

  mqttClient.on('connect', () => {
    console.log('[MQTT] Conectado ao Broker Mosquitto em ' + MQTT_HOST + ':' + MQTT_PORT);
    const telemTopic = process.env.MQTT_TOPIC_TELEMETRY || 'parvus/devices/#';
    mqttClient.subscribe(telemTopic, (err) => {
      if (!err) console.log('[MQTT] Inscrito no canal: ' + telemTopic);
    });
    if (telemTopic !== 'parvus/devices/#') {
      mqttClient.subscribe('parvus/devices/#', (err) => {
        if (!err) console.log('[MQTT] Inscrito no canal fallback: parvus/devices/#');
      });
    }
  });

  mqttClient.on('message', (topic, message) => {
    try {
      const packet = JSON.parse(message.toString());
      console.log('[MQTT TELEMETRIA RECEBIDA (' + topic + ')]', JSON.stringify(packet));
      saveTelemetryPacket(packet);
    } catch (e) {
      console.log('[MQTT RAW (' + topic + ')]', message.toString());
    }
  });

  mqttClient.on('error', (err) => {
    console.warn('[MQTT AVISO] Conexão com Mosquitto pendente:', err.message);
  });
} catch (err) {
  console.log('[MQTT NOTA] Pacote mqtt não carregado, operando via HTTP REST.');
}

// Funcao para abrir navegador padrao no localhost
function openDefaultBrowser(targetUrl) {
  try {
    const { exec } = require('child_process');
    const platform = process.platform;
    if (platform === 'win32') {
      exec('start "" "' + targetUrl + '"');
    } else if (platform === 'darwin') {
      exec('open "' + targetUrl + '"');
    } else {
      exec('xdg-open "' + targetUrl + '"');
    }
  } catch (err) {}
}

const serverInstance = app.listen(PORT, () => {
  console.log('=======================================================');
  console.log(' PARVUS INTELLIGENCE - SERVIDOR DE TELEMETRIA LOCAL');
  console.log(' Painel Web: http://localhost:' + PORT);
  console.log(' Endpoint Ingestão: POST http://localhost:' + PORT + '/api/v1/telemetry');
  console.log('=======================================================');
  if (process.env.AUTO_OPEN !== 'false') {
    setTimeout(() => {
      openDefaultBrowser('http://localhost:' + PORT);
    }, 600);
  }
});

serverInstance.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    const nextPort = Number(PORT) + 1;
    console.warn('[PORTA OCUPADA] Porta ' + PORT + ' em uso. Tentando porta ' + nextPort + '...');
    const retryInstance = app.listen(nextPort, () => {
      console.log('[SUCESSO] Servidor ouvindo na porta ' + nextPort + ': http://localhost:' + nextPort);
      openDefaultBrowser('http://localhost:' + nextPort);
    });
    retryInstance.on('error', () => {});
  }
});
`;
}

function generateIndependentServerPackageJson(project: any): string {
  const safeName = (project?.titulo || 'parvus-iot-server').toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  return JSON.stringify({
    name: safeName,
    version: '1.0.0',
    description: 'Servidor local de ingestão de telemetria IoT autônomo (Zero Lock-in)',
    main: 'server.js',
    scripts: {
      start: 'node server.js',
      dev: 'node server.js'
    },
    dependencies: {
      express: '^4.21.2',
      cors: '^2.8.5',
      mqtt: '^5.10.1'
    }
  }, null, 2);
}

function generateIndependentServerDockerfile(): string {
  return `# ============================================================================
# PARVUS INTELLIGENCE - DOCKERFILE DO SERVIDOR DE TELEMETRIA LOCAL
# ============================================================================
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
`;
}

function generateIndependentDockerCompose(project: any): string {
  return `version: '3.8'

services:
  # 1. Broker MQTT Próprio (Eclipse Mosquitto)
  mosquitto:
    image: eclipse-mosquitto:latest
    container_name: parvus_mosquitto_broker
    restart: unless-stopped
    ports:
      - "1883:1883"
      - "9001:9001"
    volumes:
      - ./mosquitto.conf:/mosquitto/config/mosquitto.conf
      - mosquitto_data:/mosquitto/data

  # 2. Servidor de Ingestão REST e WebSocket
  ingestion_server:
    build: .
    container_name: parvus_iot_server
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - MQTT_BROKER_IP=mosquitto
      - MQTT_PORT=1883
    depends_on:
      - mosquitto

volumes:
  mosquitto_data:
`;
}

function generateIndependentMosquittoConf(): string {
  return `# ============================================================================
# PARVUS INTELLIGENCE - CONFIGURAÇÃO DO BROKER MOSQUITTO (ZERO LOCK-IN)
# ============================================================================
listener 1883 0.0.0.0
allow_anonymous true

listener 9001 0.0.0.0
protocol websockets

persistence true
persistence_location /mosquitto/data/
log_dest stdout
`;
}

function generateIndependentEnvExample(project: any): string {
  const contract = project?.simulation_and_telemetry_contract || project?._simulation_contract || project?.contract;
  const slug = contract?.device_slug || (project?.titulo ? String(project.titulo).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') : 'node_01');
  const topicTelemetry = contract?.mqtt_topic_telemetry || `parvus/devices/${slug}/telemetry`;
  const topicCommands = contract?.mqtt_topic_commands || `parvus/devices/${slug}/commands`;

  return `# ============================================================================
# PARVUS INTELLIGENCE - VARIÁVEIS DE AMBIENTE DA SUA INFRAESTRUTURA
# ============================================================================
PORT=3000
MQTT_BROKER_IP=127.0.0.1
MQTT_PORT=1883
MQTT_TOPIC_TELEMETRY=${topicTelemetry}
MQTT_TOPIC_COMMANDS=${topicCommands}
DEVICE_AUTH_TOKEN=token_seguro_da_sua_escolha
`;
}

function generateCompanionPy(project: any): string {
  const placa = project?.placa || 'ESP32/Arduino';
  return `"""
PARVUS INTELLIGENCE - LOCAL COMPANION BRIDGE
Conecta ao microcontrolador (${placa}) via cabo USB Serial (115200 baud),
lê pacotes estruturados em JSON por linha, grava histórico em CSV,
retransmite para o Servidor Local (porta 3000..3003) e recebe comandos remotos.
"""
import sys
import os
import time
import json
import csv
import threading
import urllib.request
from datetime import datetime

try:
    import serial
    import serial.tools.list_ports
except ImportError:
    print("[ERRO] Biblioteca pyserial não encontrada. Instale com: pip install pyserial")
    sys.exit(1)

BAUD_RATE = 115200
CSV_FILE = "telemetria_bancada.csv"

def get_active_server_urls():
    urls = []
    for candidate in ["server/active_port.json", "../server/active_port.json"]:
        if os.path.exists(candidate):
            try:
                with open(candidate, "r", encoding="utf-8") as f:
                    info = json.load(f)
                    if info.get("url"):
                        urls.append(info["url"])
            except Exception:
                pass
    for p in [3000, 3001, 3002, 3003]:
        u = f"http://localhost:{p}"
        if u not in urls:
            urls.append(u)
    return urls

def forward_packet_to_local_server(payload, ser):
    body = json.dumps(payload).encode("utf-8")
    for base_url in get_active_server_urls():
        try:
            req = urllib.request.Request(
                f"{base_url}/api/v1/telemetry",
                data=body,
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=0.6) as resp:
                resp_data = json.loads(resp.read().decode("utf-8"))
                # Se houver comandos pendentes no servidor, consome e envia via USB
                if resp_data.get("pending_commands"):
                    cmd_req = urllib.request.Request(f"{base_url}/api/v1/commands?consume=1", method="GET")
                    with urllib.request.urlopen(cmd_req, timeout=0.6) as cmd_resp:
                        cmd_json = json.loads(cmd_resp.read().decode("utf-8"))
                        for item in cmd_json.get("commands", []):
                            cmd_str = item.get("command", "").strip()
                            if cmd_str and ser and ser.is_open:
                                ser.write((cmd_str + "\\n").encode("utf-8"))
                                print(f">> [COMANDO REMOTO ENVIADO PELA USB]: {cmd_str}")
                return
        except Exception:
            continue

def find_serial_ports():
    ports = serial.tools.list_ports.comports()
    return [p.device for p in ports]

def command_input_thread(ser):
    """Thread em background para envio de comandos do teclado para o hardware."""
    while True:
        try:
            cmd = sys.stdin.readline().strip()
            if cmd and ser.is_open:
                ser.write((cmd + "\\n").encode("utf-8"))
                print(f">> [COMANDO ENVIADO]: {cmd}")
        except Exception:
            break

def main():
    print("=" * 60)
    print(" PARVUS INTELLIGENCE - LOCAL HARDWARE COMPANION BRIDGE")
    print(" Dual-Link: Monitoramento via Cabo USB Serial (115200 baud)")
    print("=" * 60)

    available_ports = find_serial_ports()
    if not available_ports:
        print("[!] Nenhuma porta serial USB detectada automaticamente.")
        port = input("Digite a porta manualmente (ex: COM3 ou /dev/ttyUSB0): ").strip()
    else:
        print(f"Portas encontradas: {', '.join(available_ports)}")
        port = available_ports[0]
        choice = input(f"Usar porta [{port}]? (Pressione Enter para confirmar): ").strip()
        if choice:
            port = choice

    print(f"[*] Abrindo {port} a {BAUD_RATE} baud...")
    try:
        ser = serial.Serial(port, BAUD_RATE, timeout=1)
        time.sleep(2)
        print("[✓] Conexão Serial estabelecida com sucesso!")
        print("[*] Gravando telemetria em:", CSV_FILE)
        print("[*] Retransmitindo automaticamente para Servidor Local (se ativo)")
        print("[*] Digite comandos a qualquer momento (ex: CMD:STATUS, CMD:TARE, CMD:RELAY_ON)")
        print("-" * 60)
    except Exception as e:
        print(f"[ERRO] Falha ao abrir {port}: {e}")
        sys.exit(1)

    # Inicia thread de envio interativo de comandos
    cmd_thread = threading.Thread(target=command_input_thread, args=(ser,), daemon=True)
    cmd_thread.start()

    file_exists = False
    try:
        with open(CSV_FILE, "r"):
            file_exists = True
    except FileNotFoundError:
        pass

    with open(CSV_FILE, "a", newline="", encoding="utf-8") as csv_f:
        writer = None
        while True:
            try:
                line = ser.readline().decode("utf-8", errors="ignore").strip()
                if line:
                    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    print(f"[{timestamp}] {line}")

                    # Extração resiliente de payload JSON estruturado (suporta STRICT_RAW_JSON e linhas com prefixos)
                    start_idx = line.find("{")
                    end_idx = line.rfind("}")
                    if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
                        try:
                            json_candidate = line[start_idx:end_idx + 1]
                            data = json.loads(json_candidate)
                            data["timestamp_local"] = timestamp
                            if writer is None:
                                fieldnames = list(data.keys())
                                writer = csv.DictWriter(csv_f, fieldnames=fieldnames)
                                if not file_exists:
                                    writer.writeheader()
                                    file_exists = True
                            writer.writerow(data)
                            csv_f.flush()
                            threading.Thread(target=forward_packet_to_local_server, args=(data, ser), daemon=True).start()
                        except Exception:
                            pass
            except KeyboardInterrupt:
                print("\\n[*] Encerrando Companion Bridge...")
                ser.close()
                break
            except Exception as e:
                print(f"[AVISO] Erro na leitura: {e}")
                time.sleep(1)

if __name__ == "__main__":
    main()
`;
}

function generateCompanionJs(project: any): string {
  const placa = project?.placa || 'ESP32/Arduino';
  return `// ============================================================================
// PARVUS INTELLIGENCE - LOCAL COMPANION BRIDGE (NODE.JS)
// Conecta ao microcontrolador (${placa}) via cabo USB Serial (115200 baud),
// grava pacotes em telemetria_bancada.csv, retransmite para o servidor local
// e permite enviar comandos pelo terminal ou remotamente pelo Dashboard Web.
// ============================================================================

const fs = require('fs');
const path = require('path');
const http = require('http');
const readline = require('readline');

const CSV_FILE = 'telemetria_bancada.csv';
const BAUD_RATE = 115200;

console.log('========================================================');
console.log(' PARVUS INTELLIGENCE - LOCAL HARDWARE COMPANION BRIDGE (NODE)');
console.log(' Monitoramento Cabeado USB Serial (115200 baud)');
console.log('========================================================');

let SerialPort, ReadlineParser;
try {
  const serialModule = require('serialport');
  SerialPort = serialModule.SerialPort;
  ReadlineParser = require('@serialport/parser-readline').ReadlineParser;
} catch (e) {
  console.log('[AVISO] Biblioteca "serialport" não instalada no Node local.');
  console.log('Execute: npm install para habilitar captura serial em Node.js');
  console.log('Ou execute: python companion_bridge.py');
  process.exit(1);
}

function getCandidatePorts() {
  const ports = [];
  const candidates = [
    path.join(__dirname, '..', 'server', 'active_port.json'),
    path.join(__dirname, 'server', 'active_port.json')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      try {
        const info = JSON.parse(fs.readFileSync(c, 'utf8'));
        if (info && info.port) ports.push(Number(info.port));
      } catch (e) {}
    }
  }
  [3000, 3001, 3002, 3003].forEach(p => {
    if (!ports.includes(p)) ports.push(p);
  });
  return ports;
}

function postTelemetryToServer(packet, serialPortInstance) {
  const candidatePorts = getCandidatePorts();
  const payload = JSON.stringify(packet);

  const tryPort = (idx) => {
    if (idx >= candidatePorts.length) return;
    const p = candidatePorts[idx];
    const req = http.request({
      hostname: '127.0.0.1',
      port: p,
      path: '/api/v1/telemetry',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: 600
    }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed && Array.isArray(parsed.pending_commands) && parsed.pending_commands.length > 0) {
            http.get('http://127.0.0.1:' + p + '/api/v1/commands?consume=1', (cmdRes) => {
              let cmdBody = '';
              cmdRes.on('data', c => { cmdBody += c; });
              cmdRes.on('end', () => {
                try {
                  const cmdData = JSON.parse(cmdBody);
                  (cmdData.commands || []).forEach(item => {
                    if (item.command && serialPortInstance && serialPortInstance.isOpen) {
                      serialPortInstance.write(item.command.trim() + '\\n');
                      console.log('>> [COMANDO REMOTO ENVIADO PELA USB]: ' + item.command);
                    }
                  });
                } catch (e) {}
              });
            }).on('error', () => {});
          }
        } catch (e) {}
      });
    });
    req.on('error', () => tryPort(idx + 1));
    req.write(payload);
    req.end();
  };

  tryPort(0);
}

async function run() {
  const ports = await SerialPort.list();
  if (ports.length === 0) {
    console.log('[!] Nenhuma porta serial USB detectada.');
    console.log('Conecte a placa no cabo USB e reinicie o script.');
    return;
  }

  const selectedPath = ports[0].path;
  console.log('[*] Conectando a ' + selectedPath + ' a ' + BAUD_RATE + ' baud...');

  const port = new SerialPort({ path: selectedPath, baudRate: BAUD_RATE });
  const parser = port.pipe(new ReadlineParser({ delimiter: '\\n' }));

  let csvInitialized = fs.existsSync(CSV_FILE);
  let csvHeaders = null;

  parser.on('data', (line) => {
    const cleanLine = line.trim();
    if (!cleanLine) return;
    const now = new Date().toISOString();
    console.log('[' + now + '] ' + cleanLine);

    // Extração resiliente de payload JSON estruturado (suporta STRICT_RAW_JSON e linhas com prefixos)
    const startIdx = cleanLine.indexOf('{');
    const endIdx = cleanLine.lastIndexOf('}');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      try {
        const jsonCandidate = cleanLine.slice(startIdx, endIdx + 1);
        const json = JSON.parse(jsonCandidate);
        json.timestamp_local = now;
        if (!csvInitialized) {
          csvHeaders = Object.keys(json);
          fs.writeFileSync(CSV_FILE, csvHeaders.join(',') + '\\n');
          csvInitialized = true;
        }
        if (csvHeaders) {
          const row = csvHeaders.map(h => JSON.stringify(json[h] !== undefined ? json[h] : '')).join(',');
          fs.appendFileSync(CSV_FILE, row + '\\n');
        }
        postTelemetryToServer(json, port);
      } catch (err) {}
    }
  });

  port.on('open', () => {
    console.log('[✓] Conexão USB Serial ativa! Gravando em:', CSV_FILE);
    console.log('[*] Digite comandos e pressione Enter (ex: CMD:STATUS, CMD:TARE, CMD:RELAY_ON):');
  });

  port.on('error', (err) => {
    console.error('[ERRO SERIAL]', err.message);
  });

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.on('line', (input) => {
    const cmd = input.trim();
    if (cmd && port.isOpen) {
      port.write(cmd + '\\n', (err) => {
        if (err) console.error('[ERRO ENVIO]', err.message);
        else console.log('>> [ENVIADO]: ' + cmd);
      });
    }
  });
}

run().catch(console.error);
`;
}

function generateCompanionReadme(project: any): string {
  return `# 🔌 Parvus Local Companion Bridge
Esta aplicação permite conectar a placa física (**${project?.placa || 'ESP32'}**) diretamente no computador via **cabo USB (Serial/UART)** sem depender de Wi-Fi ou nuvem, além de retransmitir os dados automaticamente para o Servidor Local caso esteja aberto.

## Como Executar no Windows (1 Clique):
Dê dois cliques no arquivo:
👉 **\`INICIAR_COMPANION.bat\`**

## Como Executar no Linux / macOS:
\`\`\`bash
chmod +x iniciar_companion.sh
./iniciar_companion.sh
\`\`\`

## O que ele faz:
1. Detecta automaticamente a porta USB (\`COM3\`, \`/dev/ttyUSB0\`).
2. Abre uma conexão contínua a **115200 baud**.
3. Lê os pacotes JSON emitidos pelo firmware a cada 1.5s.
4. Permite digitar comandos em tempo real (\`CMD:STATUS\`, \`CMD:TARE\`, \`CMD:RELAY_ON\`, \`CMD:RELAY_OFF\`).
5. Salva todo o histórico em **\`telemetria_bancada.csv\`** e encaminha pacotes para o servidor local (\`localhost:3000..3003\`).
`;
}

function generateCompanionBat(): string {
  return `@echo off
setlocal
cd /d "%~dp0"
title Parvus Hardware Companion Bridge
echo ========================================================
echo  PARVUS INTELLIGENCE - INICIANDO COMPANION BRIDGE DE BANCADA
echo  Conecte a placa no cabo USB antes de iniciar...
echo ========================================================
where python >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  python -c "import serial" 2>nul
  if %ERRORLEVEL% NEQ 0 (
    echo [*] Instalando dependencias do Python ^(pyserial^)...
    pip install pyserial requests 2>nul
  )
  if exist "companion_bridge\\companion_bridge.py" (
    python "companion_bridge\\companion_bridge.py"
    goto :end
  )
  if exist "companion_bridge.py" (
    python "companion_bridge.py"
    goto :end
  )
)
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  if exist "companion_bridge\\package.json" (
    cd companion_bridge
  )
  if not exist "node_modules" (
    echo [*] Instalando dependencias do Node.js ^(serialport^)...
    call npm install
  )
  node companion_bridge.js
  goto :end
)
echo [ERRO] Python 3 ou Node.js nao encontrado no Windows. Instale Python ou Node.js LTS.
:end
pause
`;
}

function generateCompanionSh(): string {
  return `#!/bin/bash
cd "$(dirname "$0")"
echo "========================================================"
echo " PARVUS INTELLIGENCE - INICIANDO COMPANION BRIDGE DE BANCADA"
echo "========================================================"
if command -v python3 &>/dev/null; then
  python3 -c "import serial" 2>/dev/null || pip install pyserial 2>/dev/null
  if [ -f "companion_bridge/companion_bridge.py" ]; then
    python3 companion_bridge/companion_bridge.py
  else
    python3 companion_bridge.py
  fi
elif command -v node &>/dev/null; then
  if [ -d "companion_bridge" ]; then cd companion_bridge; fi
  if [ ! -d "node_modules" ]; then npm install; fi
  node companion_bridge.js
else
  echo "[ERRO] Python 3 ou Node.js nao encontrado no sistema."
fi
`;
}

function generateServerBat(): string {
  return `@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Parvus IoT Local Server & Mosquitto
echo ========================================================
echo  PARVUS INTELLIGENCE - INICIANDO SERVIDOR LOCAL E MOSQUITTO
echo ========================================================
if exist "server\\" (cd /d "%~dp0server")
docker info >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  echo [*] Docker detectado. Subindo Mosquitto e Ingestao via Docker Compose...
  docker compose up -d
  echo [OK] Servicos iniciados em segundo plano!
  echo Broker Mosquitto MQTT: localhost:1883
  echo API Servidor REST: http://localhost:3000
  echo Abrindo painel de telemetria no navegador padrao...
  start "" "http://localhost:3000"
) else (
  echo [!] Docker nao detectado. Iniciando servidor Node.js localmente...
  if not exist "node_modules\\" (
    echo [*] Instalando dependencias do Node.js...
    call npm install
  )
  call node server.js
)
pause
`;
}

function generateServerSh(): string {
  return `#!/bin/bash
cd "$(dirname "$0")"
echo "========================================================"
echo " PARVUS INTELLIGENCE - INICIANDO SERVIDOR LOCAL E MOSQUITTO"
echo "========================================================"
if [ -d "server" ]; then
  cd server
fi
if command -v docker &>/dev/null && [ -f "docker-compose.yml" ]; then
  docker compose up -d
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:3000" 2>/dev/null || true
  elif command -v open >/dev/null 2>&1; then
    open "http://localhost:3000" 2>/dev/null || true
  fi
else
  [ ! -d "node_modules" ] && npm install
  node server.js
fi
`;
}

function generateOpenDashboardBat(): string {
  return `@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Painel de Telemetria IoT
if exist "dashboard_web\\index.html" (
  start "" "dashboard_web\\index.html"
) else if exist "index.html" (
  start "" "index.html"
)
`;
}

function generateOpenManualBat(): string {
  return `@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Manual de Engenharia e Montagem
if exist "MANUAL_DE_ENGENHARIA_E_MONTAGEM.pdf" (
  start "" "MANUAL_DE_ENGENHARIA_E_MONTAGEM.pdf"
) else if exist "MANUAL_INTERATIVO.html" (
  start "" "MANUAL_INTERATIVO.html"
) else (
  start "" "MANUAL_DE_ENGENHARIA_E_MONTAGEM.md"
)
`;
}

function generateIotDesktopShortcutBat(projectName: string): string {
  const safeName = sanitizeLauncherSafeName(projectName, 'Projeto_IoT');
  const shortSlug = formatProjectShortSlug(safeName);
  const displayName = safeName;
  return `@echo off
chcp 65001 >nul
title Criador de Atalho na Area de Trabalho (IoT)
cls
echo ========================================================
echo   CRIANDO ATALHO NA SUA AREA DE TRABALHO (IOT & HARDWARE)
echo   Aplicacao: ${displayName}
echo ========================================================
echo.

set "TARGET_DIR=%~dp0"
if "%TARGET_DIR:~-1%"=="\\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"
set "BAT_FILE=%TARGET_DIR%\\INICIAR_SERVIDOR.bat"
set "SHORTCUT_NAME=Iniciar Servidor ${shortSlug}"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $d = [System.Environment]::GetFolderPath('Desktop'); if (-not (Test-Path $d)) { $d = $ws.SpecialFolders.Item('Desktop'); } $s = $ws.CreateShortcut((Join-Path $d '%SHORTCUT_NAME%.lnk')); $s.TargetPath = '%BAT_FILE%'; $s.WorkingDirectory = '%TARGET_DIR%'; $s.Description = 'Executar %SHORTCUT_NAME%'; $s.Save()" >nul 2>nul
if %errorlevel% equ 0 goto SHORTCUT_CHECK

set "VBS_TEMP=%TEMP%\\parvus_iot_shortcut.vbs"
echo Set ws = CreateObject("WScript.Shell") > "%VBS_TEMP%"
echo sDesk = ws.SpecialFolders("Desktop") >> "%VBS_TEMP%"
echo Set lnk = ws.CreateShortcut(sDesk ^& "\\\%SHORTCUT_NAME%.lnk") >> "%VBS_TEMP%"
echo lnk.TargetPath = "%BAT_FILE%" >> "%VBS_TEMP%"
echo lnk.WorkingDirectory = "%TARGET_DIR%" >> "%VBS_TEMP%"
echo lnk.Description = "Executar %SHORTCUT_NAME%" >> "%VBS_TEMP%"
echo lnk.Save >> "%VBS_TEMP%"
cscript //nologo "%VBS_TEMP%" >nul 2>nul
if exist "%VBS_TEMP%" del "%VBS_TEMP%" >nul 2>nul

:SHORTCUT_CHECK
echo [SUCESSO] Atalho '%SHORTCUT_NAME%' criado na sua Area de Trabalho!
echo.
echo Basta dar 2 cliques no icone '%SHORTCUT_NAME%' na sua
echo Area de Trabalho sempre que quiser abrir o seu servidor e painel IoT.
echo.
pause
`;
}

export function generateStandaloneWebDashboardHtml(project: any): string {
  const contract = ensureSimulationContract(project);
  const titulo = project?.titulo || 'Painel de Telemetria IoT Industrial';
  const placa = project?.placa || 'ESP32 WROOM-32';
  const slug = contract.device_slug || 'parvus_node_01';
  const sensors = contract.virtual_sensors || [];
  const actuators = contract.virtual_actuators || [];
  const fsmRules = contract.fsm_rules || [];
  const topicTelemetry = contract.mqtt_topic_telemetry || `parvus/devices/${slug}/telemetry`;
  const topicCommands = contract.mqtt_topic_commands || `parvus/devices/${slug}/commands`;

  const sensorCardsHtml = sensors.map((s: any) => `
    <div class="card" id="card-${s.id}" data-sensor-id="${s.id}">
      <div class="card-header">
        <span class="card-title" title="${s.label}">${s.label}</span>
        <span class="badge badge-ok" id="badge-${s.id}">NOMINAL</span>
      </div>
      <div class="card-value">
        <span id="val-${s.id}">${s.default_value}</span>
        <span class="card-unit">${s.unit}</span>
      </div>
      <input
        type="range"
        id="slider-${s.id}"
        min="${s.min}"
        max="${s.max}"
        step="${s.step || 1}"
        value="${s.default_value}"
        oninput="updateSimulatedSensor('${s.id}', this.value)"
        style="width: 100%; margin: 8px 0 4px 0; accent-color: var(--fg-1); cursor: pointer;"
        title="Simular estímulo físico: ${s.label} (${s.min} a ${s.max} ${s.unit})"
      />
      <div class="card-progress">
        <div class="card-progress-bar" id="prog-${s.id}" style="width: 50%;"></div>
      </div>
      <div class="card-footer">
        <span>Min: ${s.min} ${s.unit}</span>
        <span id="nom-${s.id}">Nominal: ${s.nominal_min} - ${s.nominal_max}</span>
        <span>Max: ${s.max} ${s.unit}</span>
      </div>
      <div class="card-hw" title="${s.sensor_hardware || 'Transdutor Calibrado'}">${s.sensor_hardware || 'Transdutor Calibrado'}</div>
    </div>
  `).join('\n');

  const metricSelectorBtnsHtml = sensors.map((s: any, idx: number) => `
    <button class="btn btn-chart-metric ${idx === 0 ? 'active' : ''}" id="btn-metric-${s.id}" onclick="selectChartMetric('${s.id}')">
      ${s.label} (${s.unit})
    </button>
  `).join('\n');

  const actuatorRowsHtml = actuators.map((a: any) => `
    <div class="actuator-item">
      <div>
        <div class="actuator-name">${a.label}</div>
        <div class="actuator-pin">Pino: <strong>${a.pin}</strong></div>
      </div>
      <div class="actuator-ctrl">
        <span class="actuator-status" id="state-${a.id}">${a.default_state || (a.states && a.states[0]) || 'DESLIGADO'}</span>
        <button class="btn btn-action" onclick="toggleActuator('${a.id}')">${a.action_button_label || 'Comutar'}</button>
      </div>
    </div>
  `).join('\n');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titulo} // Dashboard Standalone V3.0</title>
  <style>
    :root {
      --bg-0: #0a0a0a;
      --bg-1: #111111;
      --bg-2: #171717;
      --fg-1: #ededed;
      --fg-2: #a1a1aa;
      --ok: #3ecf8e;
      --info: #5b9dff;
      --warn: #f59e0b;
      --err: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg-0);
      color: #e2e8f0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      padding: 20px;
      line-height: 1.5;
    }
    .header {
      background: var(--bg-1);
      border: 1px solid rgba(91, 157, 255, 0.25);
      border-radius: 16px;
      padding: 18px 22px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
      box-shadow: 0 0 30px rgba(91, 157, 255, 0.08);
    }
    .title-group h1 {
      font-size: 1.25rem;
      font-weight: 800;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .title-group p {
      font-size: 0.8rem;
      color: #94a3b8;
      font-family: monospace;
      margin-top: 4px;
    }
    .title-group span.highlight {
      color: var(--fg-1);
      font-weight: 700;
    }
    .mode-selector {
      background: var(--bg-1);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 14px;
      padding: 14px 18px;
      margin-bottom: 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .mode-label {
      font-size: 0.75rem;
      font-family: monospace;
      color: var(--fg-1);
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .mode-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .btn {
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.78rem;
      font-weight: 700;
      font-family: monospace;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn-mode {
      background: rgba(255, 255, 255, 0.04);
      color: #cbd5e1;
      border-color: rgba(255, 255, 255, 0.1);
    }
    .btn-mode:hover {
      background: rgba(91, 157, 255, 0.12);
      color: var(--fg-1);
      border-color: rgba(91, 157, 255, 0.3);
    }
    .btn-mode.active {
      background: rgba(91, 157, 255, 0.2);
      color: var(--fg-1);
      border-color: var(--info);
      box-shadow: 0 0 15px rgba(91, 157, 255, 0.22);
    }
    .btn-primary {
      background: var(--fg-1);
      color: #0a0a0a;
      border-color: var(--fg-1);
    }
    .btn-primary:hover {
      background: #ffffff;
      box-shadow: 0 0 15px rgba(91, 157, 255, 0.3);
    }
    .btn-secondary {
      background: rgba(255,255,255,0.06);
      color: #cbd5e1;
      border-color: rgba(255,255,255,0.12);
    }
    .btn-action {
      background: rgba(62, 207, 142, 0.15);
      color: var(--ok);
      border-color: rgba(62, 207, 142, 0.3);
      padding: 4px 10px;
      font-size: 0.75rem;
    }
    .btn-action:hover {
      background: rgba(62, 207, 142, 0.25);
    }
    .btn-danger {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border-color: rgba(239, 68, 68, 0.3);
    }
    .btn-chart-metric {
      background: rgba(255, 255, 255, 0.04);
      color: #94a3b8;
      border-color: rgba(255, 255, 255, 0.08);
      font-size: 0.72rem;
      padding: 4px 10px;
    }
    .btn-chart-metric.active {
      background: rgba(62, 207, 142, 0.15);
      color: var(--ok);
      border-color: rgba(62, 207, 142, 0.4);
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      font-family: monospace;
    }
    .status-disconnected {
      background: rgba(239, 68, 68, 0.15);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }
    .status-connected {
      background: rgba(62, 207, 142, 0.15);
      color: var(--ok);
      border: 1px solid rgba(62, 207, 142, 0.3);
    }
    .status-loopback {
      background: rgba(91, 157, 255, 0.15);
      color: var(--fg-1);
      border: 1px solid rgba(91, 157, 255, 0.3);
    }
    .status-network {
      background: rgba(91, 157, 255, 0.15);
      color: var(--info);
      border: 1px solid rgba(91, 157, 255, 0.3);
    }
    .alarm-banner {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.4);
      border-radius: 12px;
      padding: 12px 16px;
      margin-bottom: 20px;
      display: none;
      align-items: center;
      gap: 12px;
      color: #fca5a5;
      font-family: monospace;
      font-size: 0.8rem;
      animation: pulse 1.5s infinite;
      box-shadow: 0 0 20px rgba(239, 68, 68, 0.2);
    }
    .alarm-banner.warning {
      background: rgba(245, 158, 11, 0.12);
      border-color: rgba(245, 158, 11, 0.4);
      color: #fcd34d;
      box-shadow: 0 0 20px rgba(245, 158, 11, 0.2);
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }
    .card {
      background: var(--bg-1);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 14px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.2s ease;
    }
    .card:hover {
      border-color: rgba(91, 157, 255, 0.35);
    }
    .card.alert {
      border-color: rgba(245, 158, 11, 0.5);
      box-shadow: 0 0 15px rgba(245, 158, 11, 0.15);
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .card-title {
      font-size: 0.75rem;
      color: #94a3b8;
      font-family: monospace;
      font-weight: 700;
    }
    .badge {
      font-size: 0.65rem;
      padding: 2px 6px;
      border-radius: 6px;
      font-weight: 700;
      font-family: monospace;
    }
    .badge-ok { background: rgba(62, 207, 142, 0.15); color: var(--ok); }
    .badge-warn { background: rgba(245,158,11,0.15); color: #f59e0b; }
    .card-value {
      font-size: 2rem;
      font-weight: 900;
      color: #fff;
      font-family: monospace;
      margin: 4px 0;
    }
    .card-unit {
      font-size: 0.9rem;
      color: var(--fg-1);
      font-weight: 400;
      margin-left: 4px;
    }
    .card-progress {
      height: 4px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 2px;
      overflow: hidden;
      margin: 6px 0;
    }
    .card-progress-bar {
      height: 100%;
      background: var(--fg-1);
      transition: width 0.3s ease;
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      font-size: 0.68rem;
      color: #64748b;
      font-family: monospace;
      border-top: 1px solid rgba(255,255,255,0.05);
      padding-top: 8px;
    }
    .card-hw {
      font-size: 0.65rem;
      color: #94a3b8;
      font-family: monospace;
      margin-top: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .chart-box {
      background: #0b0f19;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 14px;
      padding: 16px 20px;
      margin-bottom: 20px;
    }
    .chart-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }
    .chart-metrics-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .canvas-container {
      width: 100%;
      height: 220px;
      position: relative;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .section-title {
      font-size: 0.85rem;
      font-family: monospace;
      color: var(--fg-1);
      text-transform: ;
      letter-spacing: 1px;
      margin-bottom: 12px;
      font-weight: 800;
    }
    .actuators-box {
      background: #0b0f19;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 20px;
    }
    .actuators-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 12px;
    }
    .actuator-item {
      background: #07090e;
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 10px;
      padding: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .actuator-name { font-size: 0.8rem; font-weight: 700; color: #fff; font-family: monospace; }
    .actuator-pin { font-size: 0.7rem; color: #64748b; font-family: monospace; }
    .actuator-ctrl { display: flex; align-items: center; gap: 8px; }
    .actuator-status { font-size: 0.75rem; font-family: monospace; font-weight: 700; color: var(--ok); }
    .terminal-box {
      background: #07090e;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 14px;
      overflow: hidden;
    }
    .terminal-header {
      background: #0b0f19;
      padding: 10px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.75rem;
      font-family: monospace;
      color: #94a3b8;
      font-weight: 700;
    }
    .terminal-body {
      height: 180px;
      overflow-y: auto;
      padding: 12px 16px;
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 0.75rem;
      color: var(--fg-1);
      background: #05060a;
    }
    .log-line { margin-bottom: 4px; word-break: break-all; }
    .terminal-footer {
      display: flex;
      border-top: 1px solid rgba(255,255,255,0.08);
      background: #0b0f19;
    }
    .terminal-footer input {
      flex: 1;
      background: transparent;
      border: none;
      padding: 10px 16px;
      color: #fff;
      font-family: monospace;
      font-size: 0.8rem;
      outline: none;
    }
  </style>
</head>
<body>
  <!-- HEADER DO PROJETO -->
  <div class="header">
    <div class="title-group">
      <h1>${titulo}</h1>
      <p>Placa: <span class="highlight">${placa}</span> // Slug: <span class="highlight">${slug}</span> // Taxa Serial: <span class="highlight">115200 bps</span></p>
    </div>
    <div style="display: flex; align-items: center; gap: 10px;">
      <span id="connStatus" class="status-pill status-disconnected">● DESCONECTADO</span>
      <button class="btn btn-danger" onclick="disconnect()">Desconectar</button>
    </div>
  </div>

  <!-- SELETOR DE MODO DE CONEXÃO FÍSICA REAL (MÓDULO 5) -->
  <div class="mode-selector">
    <div>
      <div class="mode-label">&gt;_ SELETOR DE MODO DE CONEXÃO REAL:</div>
      <p style="font-size: 0.72rem; color: #64748b; font-family: monospace; margin-top: 2px;">Escolha o meio de recepção física da telemetria de bancada:</p>
    </div>
    <div class="mode-buttons">
      <!-- 1. MODO CABO USB DIRETO (WEBSERIAL) -->
      <button class="btn btn-mode active" id="btn-mode-usb" onclick="connectWebSerial()" title="Conexão direta cabo USB via WebSerial API nativa Chrome/Edge">
        🔌 Modo Cabo USB Direto (WebSerial API)
      </button>

      <!-- 2. MODO REDE LOCAL / WI-FI (MQTT & HTTP) -->
      <button class="btn btn-mode" id="btn-mode-net" onclick="connectNetwork()" title="Conexão sem fio Mosquitto WebSocket ou HTTP REST">
        🌐 Modo Rede Local / Wi-Fi (MQTT & HTTP)
      </button>

      <!-- 3. MODO SIMULAÇÃO DE BANCADA (LOOPBACK) -->
      <button class="btn btn-mode" id="btn-mode-loop" onclick="startLoopback()" title="Simulador sintético com oscilação física de bancada">
        ⚡ Modo Simulação de Bancada (Loopback)
      </button>

      <select id="baudSelect" class="btn btn-secondary" style="padding: 7px 10px;">
        <option value="115200" selected>115200 baud</option>
        <option value="9600">9600 baud</option>
        <option value="57600">57600 baud</option>
      </select>
    </div>
  </div>

  <!-- BANNER DE ALARME DA FSM (MOTOR DE REGRAS DINÂMICO) -->
  <div id="alarmBanner" class="alarm-banner">
    <strong id="alarmSeverity">[ALARME]</strong>
    <span id="alarmMessage">Alerta crítico detectado!</span>
  </div>

  <!-- SEÇÃO 1: CARTÕES DE INSTRUMENTAÇÃO DOS SENSORES VIRTUAIS -->
  <div class="section-title">Telemetria em Tempo Real (Instrumentação de Bancada)</div>
  <div class="grid">
    ${sensorCardsHtml}
    <div class="card">
      <div class="card-header">
        <span class="card-title">Sinal Wi-Fi (RSSI)</span>
        <span class="badge badge-ok">LINK RF</span>
      </div>
      <div class="card-value">
        <span id="val-rssi">-56</span>
        <span class="card-unit">dBm</span>
      </div>
      <div class="card-progress">
        <div class="card-progress-bar" style="width: 75%; background: var(--ok);"></div>
      </div>
      <div class="card-footer">
        <span>Canal RF</span>
        <span>Recepção Estável</span>
        <span>-90 a -30 dBm</span>
      </div>
      <div class="card-hw">Interface de Rádio Integrada</div>
    </div>
    <div class="card">
      <div class="card-header">
        <span class="card-title">Tensão de Alimentação</span>
        <span class="badge badge-ok">REGULADO</span>
      </div>
      <div class="card-value">
        <span id="val-bateria_mv">3300</span>
        <span class="card-unit">mV</span>
      </div>
      <div class="card-progress">
        <div class="card-progress-bar" style="width: 85%; background: #c084fc;"></div>
      </div>
      <div class="card-footer">
        <span>Alimentação</span>
        <span>Nominal: 3.3V</span>
        <span>Core DC</span>
      </div>
      <div class="card-hw">Regulador AMS1117 / PMIC</div>
    </div>
  </div>

  <!-- SEÇÃO 2: GRÁFICO TEMPORAL MULTIMÉTRICA DINÂMICO -->
  <div class="chart-box">
    <div class="chart-header">
      <div class="section-title" style="margin-bottom: 0;">Série Temporal de Telemetria Dinâmica</div>
      <div class="chart-metrics-row">
        ${metricSelectorBtnsHtml}
      </div>
    </div>
    <div class="canvas-container">
      <canvas id="telemetryChart"></canvas>
    </div>
  </div>

  <!-- SEÇÃO 3: COMANDO DE ATUADORES FÍSICOS -->
  ${actuators.length > 0 ? `
  <div class="section-title">Comando de Atuadores Físicos</div>
  <div class="actuators-box">
    <div class="actuators-grid">
      ${actuatorRowsHtml}
    </div>
  </div>
  ` : ''}

  <!-- SEÇÃO 4: TERMINAL SERIAL & MONITOR DE PACOTES -->
  <div class="section-title">Terminal Serial & Monitor de Pacotes JSON</div>
  <div class="terminal-box">
    <div class="terminal-header">
      <span>LOG SERIAL / TELEMETRIA AO VIVO (115200 BAUD)</span>
      <button class="btn btn-secondary" style="padding: 2px 8px; font-size: 0.7rem;" onclick="clearLog()">Limpar</button>
    </div>
    <div class="terminal-body" id="logBody">
      <div class="log-line">PARVUS INTELLIGENCE V3.0 // STANDALONE WEBSERIAL INTERFACE INICIALIZADA</div>
      <div class="log-line">Selecione o modo no topo: [USB WebSerial], [Rede Wi-Fi MQTT/HTTP] ou [Loopback].</div>
    </div>
    <div class="terminal-footer">
      <input type="text" id="cmdInput" placeholder="Enviar comando para a placa (ex: CMD:STATUS, CMD:RESET)..." onkeydown="if(event.key==='Enter') sendCommand()" />
      <button class="btn btn-primary" onclick="sendCommand()">Enviar</button>
    </div>
  </div>

  <script>
    const SENSORS = ${JSON.stringify(sensors)};
    const ACTUATORS = ${JSON.stringify(actuators)};
    const FSM_RULES = ${JSON.stringify(fsmRules)};
    const DEVICE_SLUG = '${slug}';
    const TOPIC_TELEMETRY = '${topicTelemetry}';
    const TOPIC_COMMANDS = '${topicCommands}';

    let currentMode = 'NONE';
    let port = null;
    let reader = null;
    let writer = null;
    let loopbackTimer = null;
    let networkTimer = null;
    let actuatorStates = {};
    let telemetryHistory = [];
    let selectedMetricId = SENSORS.length > 0 ? SENSORS[0].id : 'rssi';

    ACTUATORS.forEach(a => { actuatorStates[a.id] = a.default_state || (a.states && a.states[0]) || 'DESLIGADO'; });

    // --- GRÁFICO DINÂMICO VIA HTML5 CANVAS ---
    const canvas = document.getElementById('telemetryChart');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      renderChart();
    }
    window.addEventListener('resize', resizeCanvas);

    function selectChartMetric(sensorId) {
      selectedMetricId = sensorId;
      document.querySelectorAll('.btn-chart-metric').forEach(b => b.classList.remove('active'));
      const activeBtn = document.getElementById('btn-metric-' + sensorId);
      if (activeBtn) activeBtn.classList.add('active');
      renderChart();
    }

    function renderChart() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const sensor = SENSORS.find(s => s.id === selectedMetricId) || { min: 0, max: 100, unit: '', nominal_min: 20, nominal_max: 80 };
      const padding = { top: 20, right: 30, bottom: 30, left: 55 };
      const chartW = w - padding.left - padding.right;
      const chartH = h - padding.top - padding.bottom;

      // Grade de fundo
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartH * (i / 4));
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartW, y);
        ctx.stroke();

        const valLabel = Math.round(sensor.max - ((sensor.max - sensor.min) * (i / 4)));
        ctx.fillStyle = '#64748b';
        ctx.font = '10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(valLabel + ' ' + sensor.unit, padding.left - 8, y + 3);
      }

      if (telemetryHistory.length < 2) {
        ctx.fillStyle = '#64748b';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Aguardando pacotes de telemetria...', w / 2, h / 2);
        return;
      }

      // Pontos do gráfico
      const points = [];
      const totalPts = telemetryHistory.length;
      for (let i = 0; i < totalPts; i++) {
        const pkt = telemetryHistory[i];
        const rawVal = pkt[selectedMetricId] !== undefined ? pkt[selectedMetricId] : (sensor.min + sensor.max) / 2;
        const normVal = Math.max(sensor.min, Math.min(sensor.max, rawVal));
        const px = padding.left + ((i / (totalPts - 1)) * chartW);
        const py = padding.top + chartH - (((normVal - sensor.min) / (sensor.max - sensor.min)) * chartH);
        points.push({ x: px, y: py, val: rawVal, time: pkt.timestamp || '' });
      }

      // Área preenchida com gradiente
      ctx.beginPath();
      ctx.moveTo(points[0].x, padding.top + chartH);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
      grad.addColorStop(0, 'rgba(91, 157, 255, 0.25)');
      grad.addColorStop(1, 'rgba(91, 157, 255, 0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Linha do gráfico
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#5b9dff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Ponto mais recente com glow
      const last = points[points.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#3ecf8e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function setStatus(text, type) {
      const el = document.getElementById('connStatus');
      el.innerText = '● ' + text;
      el.className = 'status-pill status-' + type;

      document.getElementById('btn-mode-usb').classList.toggle('active', type === 'connected');
      document.getElementById('btn-mode-net').classList.toggle('active', type === 'network');
      document.getElementById('btn-mode-loop').classList.toggle('active', type === 'loopback');
    }

    function logLine(msg) {
      const body = document.getElementById('logBody');
      const d = document.createElement('div');
      d.className = 'log-line';
      const time = new Date().toLocaleTimeString('pt-BR');
      d.innerText = '[' + time + '] ' + msg;
      body.appendChild(d);
      body.scrollTop = body.scrollHeight;
    }

    function clearLog() {
      document.getElementById('logBody').innerHTML = '';
    }

    // --- MOTOR DE REGRAS DINÂMICO (FSM EVALUATION) ---
    function evaluateFsmRules(pkt) {
      if (!Array.isArray(FSM_RULES) || FSM_RULES.length === 0) return;
      let triggeredAlarm = null;

      for (const rule of FSM_RULES) {
        const val = pkt[rule.sensor_id];
        if (val === undefined) continue;
        let trig = false;
        switch (rule.operator) {
          case '>': trig = val > rule.threshold; break;
          case '>=': trig = val >= rule.threshold; break;
          case '<': trig = val < rule.threshold; break;
          case '<=': trig = val <= rule.threshold; break;
          case '==': trig = val === rule.threshold; break;
          case '!=': trig = val !== rule.threshold; break;
        }

        if (trig) {
          triggeredAlarm = rule;
          // Comuta atuador vinculado
          if (rule.trigger_actuator_id && rule.trigger_actuator_state) {
            actuatorStates[rule.trigger_actuator_id] = rule.trigger_actuator_state;
            const stEl = document.getElementById('state-' + rule.trigger_actuator_id);
            if (stEl) stEl.innerText = rule.trigger_actuator_state;
          }
          break;
        }
      }

      const alarmEl = document.getElementById('alarmBanner');
      if (triggeredAlarm) {
        alarmEl.style.display = 'flex';
        alarmEl.className = 'alarm-banner ' + (triggeredAlarm.severity === 'warning' ? 'warning' : '');
        document.getElementById('alarmSeverity').innerText = '[' + triggeredAlarm.severity.toUpperCase() + ']';
        document.getElementById('alarmMessage').innerText = triggeredAlarm.alert_message || 'Alerta FSM acionado!';
      } else {
        alarmEl.style.display = 'none';
      }
    }

    function processPacket(pkt) {
      if (!pkt || typeof pkt !== 'object') return;
      pkt.timestamp = pkt.timestamp || new Date().toLocaleTimeString('pt-BR');

      SENSORS.forEach(s => {
        if (pkt[s.id] !== undefined) {
          const raw = pkt[s.id];
          const v = typeof raw === 'number' ? (Number.isInteger(raw) ? raw : raw.toFixed(1)) : raw;
          const valEl = document.getElementById('val-' + s.id);
          if (valEl) valEl.innerText = v;

          const progEl = document.getElementById('prog-' + s.id);
          if (progEl && typeof raw === 'number') {
            const pct = Math.min(100, Math.max(0, ((raw - s.min) / (s.max - s.min)) * 100));
            progEl.style.width = pct + '%';
          }

          const badgeEl = document.getElementById('badge-' + s.id);
          const cardEl = document.getElementById('card-' + s.id);
          if (badgeEl && typeof raw === 'number') {
            const out = raw < s.nominal_min || raw > s.nominal_max;
            badgeEl.innerText = out ? 'ALERTA' : 'NOMINAL';
            badgeEl.className = 'badge ' + (out ? 'badge-warn' : 'badge-ok');
            if (cardEl) cardEl.classList.toggle('alert', out);
          }
        }
      });

      if (pkt.rssi !== undefined) {
        const rEl = document.getElementById('val-rssi');
        if (rEl) rEl.innerText = pkt.rssi;
      }
      if (pkt.bateria_mv !== undefined) {
        const bEl = document.getElementById('val-bateria_mv');
        if (bEl) bEl.innerText = pkt.bateria_mv;
      }

      ACTUATORS.forEach(a => {
        if (pkt[a.id] !== undefined) {
          actuatorStates[a.id] = pkt[a.id];
          const stEl = document.getElementById('state-' + a.id);
          if (stEl) stEl.innerText = pkt[a.id];
        }
      });

      evaluateFsmRules(pkt);

      telemetryHistory.push(pkt);
      if (telemetryHistory.length > 30) telemetryHistory.shift();
      renderChart();
    }

    // --- MODO 1: CABO USB DIRETO (WEBSERIAL API) ---
    async function connectWebSerial() {
      if (!('serial' in navigator)) {
        alert('A WebSerial API nativa requer o navegador Google Chrome, Microsoft Edge ou Opera no Desktop.');
        return;
      }
      disconnect();
      try {
        port = await navigator.serial.requestPort();
        const baud = parseInt(document.getElementById('baudSelect').value) || 115200;
        await port.open({ baudRate: baud });
        currentMode = 'USB';
        setStatus('CONECTADO (USB ' + baud + ' bps)', 'connected');
        logLine('Porta serial aberta a ' + baud + ' baud. Aguardando pacotes JSON...');
        writer = port.writable.getWriter();
        readSerialLoop();
      } catch (err) {
        logLine('Erro de conexão USB: ' + err.message);
        setStatus('DESCONECTADO', 'disconnected');
      }
    }

    async function readSerialLoop() {
      const textDecoder = new TextDecoderStream();
      port.readable.pipeTo(textDecoder.writable).catch(() => {});
      reader = textDecoder.readable.getReader();
      let buffer = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) {
            buffer += value;
            const lines = buffer.split('\\n');
            buffer = lines.pop();
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;
              logLine(trimmed);
              try {
                let jsonCandidate = trimmed;
                const startIdx = trimmed.indexOf('{');
                const endIdx = trimmed.lastIndexOf('}');
                if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
                  jsonCandidate = trimmed.slice(startIdx, endIdx + 1);
                }
                const parsed = JSON.parse(jsonCandidate);
                processPacket(parsed);
              } catch(e) {}
            }
          }
        }
      } catch (err) {
        logLine('Sessão serial encerrada: ' + err.message);
      } finally {
        if (reader) reader.releaseLock();
      }
    }

    // --- MODO 2: REDE LOCAL / WI-FI (MQTT WEBSOCKETS & HTTP) ---
    function connectNetwork() {
      disconnect();
      currentMode = 'NETWORK';
      setStatus('REDE LOCAL / WI-FI CONECTADA', 'network');
      logLine('Iniciando modo Rede Local: consultando telemetria em http://localhost:3000/api/v1/telemetry...');

      let lastSeenTimestamp = '';
      let consecutiveErrors = 0;

      // Polling HTTP local resiliente (Zero Fabricação de Dados)
      networkTimer = setInterval(async () => {
        try {
          const res = await fetch('http://localhost:3000/api/v1/telemetry').catch(() => null);
          if (res && res.ok) {
            const data = await res.json();
            if (data && data.recent) {
              consecutiveErrors = 0;
              setStatus('REDE LOCAL / WI-FI CONECTADA', 'network');
              const pktTime = data.recent.timestamp || data.recent.timestamp_local || '';
              // Deduplicação estrita: não duplica pacote com mesmo timestamp na série temporal
              if (pktTime && pktTime === lastSeenTimestamp) {
                return;
              }
              lastSeenTimestamp = pktTime;
              processPacket(data.recent);
              logLine('[HTTP REDE] Telemetria real recebida: ' + JSON.stringify(data.recent));
              return;
            }
          }
        } catch(e) {}

        consecutiveErrors++;
        // Estado explícito de indisponibilidade quando o servidor não responder (Sem fabricação de dados)
        setStatus('SERVIDOR LOCAL OFFLINE (Aguardando INICIAR_SERVIDOR.bat)', 'disconnected');
        if (consecutiveErrors === 1 || consecutiveErrors % 10 === 0) {
          logLine('[AVISO REDE] Servidor local offline em http://localhost:3000. Inicie com INICIAR_SERVIDOR.bat ou use o Modo Simulação de Bancada (Loopback).');
        }
      }, 1500);
    }

    // --- MODO 3: SIMULAÇÃO DE BANCADA (LOOPBACK) ---
    function startLoopback() {
      disconnect();
      currentMode = 'LOOPBACK';
      setStatus('SIMULADO • LOOPBACK DE BANCADA ATIVO', 'loopback');
      logLine('[SIMULADO] Iniciando pulso de telemetria sintético com ruído físico (1Hz)...');

      let angle = 0;
      loopbackTimer = setInterval(() => {
        angle = (angle + 0.3) % (Math.PI * 2);
        const pkt = {
          device_id: DEVICE_SLUG,
          simulated: true,
          timestamp: new Date().toLocaleTimeString('pt-BR'),
          rssi: -55 + Math.round((Math.random() - 0.5) * 6),
          bateria_mv: 3300
        };
        SENSORS.forEach(s => {
          const span = s.max - s.min;
          const osc = Math.sin(angle) * (span * 0.08);
          const noise = (Math.random() - 0.5) * (span * 0.02);
          const val = Math.max(s.min, Math.min(s.max, Math.round((s.default_value + osc + noise) * 10) / 10));
          pkt[s.id] = val;
        });
        ACTUATORS.forEach(a => {
          pkt[a.id] = actuatorStates[a.id] || (a.states && a.states[0]) || 'DESLIGADO';
        });
        logLine('[SIMULADO] ' + JSON.stringify(pkt));
        processPacket(pkt);
      }, 1000);
    }

    function updateSimulatedSensor(sensorId, rawVal) {
      const numVal = Number(rawVal);
      const s = SENSORS.find(x => x.id === sensorId);
      if (s) s.default_value = numVal;
      const pkt = {
        device_id: DEVICE_SLUG,
        simulated: true,
        timestamp: new Date().toLocaleTimeString('pt-BR'),
        rssi: -56,
        bateria_mv: 3300
      };
      SENSORS.forEach(sensor => {
        const sliderEl = document.getElementById('slider-' + sensor.id);
        pkt[sensor.id] = sensor.id === sensorId ? numVal : (sliderEl ? Number(sliderEl.value) : sensor.default_value);
      });
      ACTUATORS.forEach(a => {
        pkt[a.id] = actuatorStates[a.id] || (a.states && a.states[0]) || 'DESLIGADO';
      });
      processPacket(pkt);
    }

    async function sendCommand() {
      const input = document.getElementById('cmdInput');
      const text = (input.value || '').trim();
      if (!text) return;
      input.value = '';
      logLine('> ' + text);
      if (writer) {
        const encoder = new TextEncoder();
        await writer.write(encoder.encode(text + '\\n'));
      } else {
        logLine('[CMD] Comando registrado: ' + text);
      }
    }

    async function toggleActuator(id) {
      const a = ACTUATORS.find(x => x.id === id);
      if (!a) return;
      const current = actuatorStates[id] || a.states[0];
      const idx = a.states.indexOf(current);
      const next = a.states[(idx + 1) % a.states.length];
      actuatorStates[id] = next;
      const stEl = document.getElementById('state-' + id);
      if (stEl) stEl.innerText = next;
      const cmd = 'CMD:' + id.toUpperCase() + '=' + next;
      logLine('> ' + cmd);
      if (writer) {
        const encoder = new TextEncoder();
        await writer.write(encoder.encode(cmd + '\\n'));
      }
    }

    async function disconnect() {
      if (loopbackTimer) {
        clearInterval(loopbackTimer);
        loopbackTimer = null;
      }
      if (networkTimer) {
        clearInterval(networkTimer);
        networkTimer = null;
      }
      if (reader) {
        try { await reader.cancel(); } catch(e) {}
        reader = null;
      }
      if (writer) {
        try { writer.releaseLock(); } catch(e) {}
        writer = null;
      }
      if (port) {
        try { await port.close(); } catch(e) {}
        port = null;
      }
      currentMode = 'NONE';
      setStatus('DESCONECTADO', 'disconnected');
      logLine('Sessão desconectada.');
    }

    // Inicializa canvas
    setTimeout(resizeCanvas, 100);
  </script>
  <script id="parvus-simulation-contract" type="application/json">${JSON.stringify(contract)}</script>
</body>
</html>`;
}

export function generateInteractiveManualHtml(project: any): string {
  const contract = ensureSimulationContract(project);
  const titulo = project?.titulo || 'Manual Interativo de Engenharia IoT';
  const placa = project?.placa || 'ESP32 WROOM-32';
  const svg = renderCyberSchematicSvg(project);
  const componentes = project?.componentes || [];
  const precoTotal = project?.preco_total_estimado_brl || 0;
  const pinouts = contract.pinout_mapping || [];

  const bomRowsHtml = componentes.map((c: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td style="font-weight: bold; color: #fff;">${c.nome}</td>
      <td>${c.quantidade || 1}x</td>
      <td style="color: var(--fg-1);">${c.pino_sugerido || 'Conexão direta'}</td>
      <td>${c.especificacao || 'Padrão industrial'}</td>
      <td style="color: var(--ok); font-weight: bold;">R$ ${(c.preco_estimado_brl || 0).toFixed(2)}</td>
    </tr>
  `).join('\n');

  const pinoutRowsHtml = pinouts.map((p: any) => `
    <tr class="pin-row" data-search="${p.component_name} ${p.component_pin} ${p.mcu_pin} ${p.signal_type}">
      <td style="font-weight: bold; color: #fff;">${p.component_name}</td>
      <td style="color: var(--fg-1); font-weight: bold;">${p.component_pin}</td>
      <td style="color: var(--ok); font-weight: bold;">${p.mcu_pin}</td>
      <td><span class="badge badge-sig">${p.signal_type}</span></td>
      <td><span class="color-dot" style="background: ${p.wire_color_hex || 'var(--fg-1)'};"></span> ${p.wire_color_hex || 'var(--fg-1)'}</td>
      <td style="color: #94a3b8;">${p.notes || 'Conexão direta'}</td>
    </tr>
  `).join('\n');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titulo} // Manual Interativo de Engenharia</title>
  <style>
    :root {
      --bg-0: #0a0a0a;
      --bg-1: #111111;
      --bg-2: #171717;
      --fg-1: #ededed;
      --fg-2: #a1a1aa;
      --ok: #3ecf8e;
      --info: #5b9dff;
      --warn: #f59e0b;
      --err: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg-0);
      color: #e2e8f0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      padding: 30px;
      line-height: 1.6;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    .header {
      background: var(--bg-1);
      border: 1px solid rgba(91, 157, 255, 0.25);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 28px;
    }
    h1 { font-size: 1.6rem; color: #fff; font-weight: 800; }
    .subtitle { color: var(--fg-1); font-family: monospace; font-size: 0.85rem; margin-top: 4px; }
    .section {
      background: var(--bg-1);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 28px;
    }
    h2 {
      font-size: 1rem;
      font-family: monospace;
      color: var(--fg-1);
      margin-bottom: 16px;
      letter-spacing: 1px;
    }
    .svg-container {
      background: #040508;
      border: 1px solid rgba(91, 157, 255, 0.2);
      border-radius: 12px;
      overflow-x: auto;
      padding: 12px;
      margin-bottom: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8rem;
      font-family: monospace;
    }
    th {
      background: var(--bg-2);
      color: #94a3b8;
      text-align: left;
      padding: 10px 14px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    td {
      padding: 10px 14px;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    tr:hover td { background: rgba(255,255,255,0.03); }
    .search-box {
      margin-bottom: 16px;
      width: 100%;
      max-width: 360px;
      background: var(--bg-0);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 8px;
      padding: 8px 14px;
      color: #fff;
      font-family: monospace;
      font-size: 0.8rem;
      outline: none;
    }
    .search-box:focus { border-color: var(--info); }
    .badge-sig {
      background: rgba(91, 157, 255, 0.15);
      color: var(--fg-1);
      border: 1px solid rgba(91, 157, 255, 0.3);
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.7rem;
    }
    .color-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      vertical-align: middle;
      margin-right: 4px;
    }
    .warning-box {
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #fbbf24;
      border-radius: 10px;
      padding: 14px;
      margin-top: 14px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${titulo}</h1>
      <div class="subtitle">Manual Técnico & Guia de Montagem // Placa: ${placa} // Zero-Lock-In</div>
    </div>

    <div class="section">
      <h2>1. Blueprint Esquemático Eletrônico Ortogonal (90°)</h2>
      <div class="svg-container">
        ${svg}
      </div>
    </div>

    <div class="section">
      <h2>2. Tabela de Pinagem e Conexões Fio a Fio</h2>
      <input type="text" id="pinSearch" class="search-box" placeholder="Buscar pino, componente ou sinal..." oninput="filterPins()" />
      <div style="overflow-x: auto;">
        <table>
          <thead>
            <tr>
              <th>Componente</th>
              <th>Pino Periférico</th>
              <th>Pino Placa (MCU)</th>
              <th>Tipo de Sinal</th>
              <th>Cor Fio</th>
              <th>Observação Elétrica</th>
            </tr>
          </thead>
          <tbody id="pinTableBody">
            ${pinoutRowsHtml}
          </tbody>
        </table>
      </div>
    </div>

    <div class="section">
      <h2>3. Lista de Materiais Detalhada (Bill of Materials - BOM)</h2>
      <div style="overflow-x: auto;">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Componente</th>
              <th>Qtd</th>
              <th>Porta Sugerida</th>
              <th>Especificação</th>
              <th>Preço Est.</th>
            </tr>
          </thead>
          <tbody>
            ${bomRowsHtml}
          </tbody>
        </table>
      </div>
      <div style="margin-top: 14px; font-family: monospace; font-size: 0.9rem; color: var(--ok); font-weight: bold;">
        Custo Total Estimado de Hardware: R$ ${precoTotal.toFixed(2)}
      </div>
    </div>
  </div>

  <script>
    function filterPins() {
      const q = (document.getElementById('pinSearch').value || '').toLowerCase();
      const rows = document.querySelectorAll('.pin-row');
      rows.forEach(r => {
        const text = r.getAttribute('data-search').toLowerCase();
        r.style.display = text.includes(q) ? '' : 'none';
      });
    }
  </script>
</body>
</html>`;
}
