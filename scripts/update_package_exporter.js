// scripts/update_package_exporter.js
import fs from 'fs';
import path from 'path';

console.log('--- Atualizando iotPackageExporter.ts com as Diretrizes de Qualidade ---');

const exporterPath = path.resolve('src/lib/iotPackageExporter.ts');
let content = fs.readFileSync(exporterPath, 'utf8').replace(/\r\n/g, '\n');

// 1. Inserir imports da Auditoria
const oldImport = `import { renderCyberSchematicSvg } from './schematicSvgHelper';`;
const newImport = `import { renderCyberSchematicSvg } from './schematicSvgHelper';
import { 
  auditIotProjectConsistency, 
  generateAuditReportMd, 
  generateAuditReportJson 
} from './iotAuditorHelper';`;

if (content.includes(oldImport) && !content.includes('auditIotProjectConsistency')) {
  content = content.replace(oldImport, newImport);
}

// 2. Injetar AUDITORIA_TECNICA.md e auditoria.json no ZIP e atualizar README
const oldManualZip = `  // 5. DOCUMENTAÇÃO DE CAMPO & GUIA DE MONTAGEM (Árvore Canônica na Raiz)
  const fieldManual = generateFieldManualMd(project);
  zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.md', fieldManual);

  // 5.5 MANUAL INTERATIVO OFFLINE (HTML com Blueprint SVG e Tabela Filtrável)
  const interactiveManualHtml = generateInteractiveManualHtml(project);
  zip.file('MANUAL_INTERATIVO.html', interactiveManualHtml);`;

const newManualZip = `  // 5. DOCUMENTAÇÃO DE CAMPO & GUIA DE MONTAGEM (Árvore Canônica na Raiz)
  const fieldManual = generateFieldManualMd(project);
  zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.md', fieldManual);

  // 5.2 AUDITORIA TÉCNICA E GATEKEEPER DE QUALIDADE (RELATÓRIO OFICIAL)
  const auditReport = auditIotProjectConsistency(project);
  const auditMd = generateAuditReportMd(auditReport, project);
  const auditJson = generateAuditReportJson(auditReport, project);
  zip.file('AUDITORIA_TECNICA.md', auditMd);
  zip.file('auditoria.json', auditJson);

  // 5.5 MANUAL INTERATIVO OFFLINE (HTML com Blueprint SVG e Tabela Filtrável)
  const interactiveManualHtml = generateInteractiveManualHtml(project);
  zip.file('MANUAL_INTERATIVO.html', interactiveManualHtml);`;

if (content.includes(oldManualZip)) {
  content = content.replace(oldManualZip, newManualZip);
}

// 3. Atualizar README.md com seção de auditoria técnica
const oldReadmeZip = `  // 7. INFORMAÇÕES DO PROJETO & README.md
  zip.file('projeto.json', JSON.stringify(project, null, 2));
  zip.file('README.md', \`# \${titulo}
> **Starter Kit de Produção de Hardware & IoT Industrial — Parvus InTelligence V3.0**

Este pacote foi gerado com **Zero Lock-In**: todos os esquemas, firmwares compiláveis, infraestrutura de servidor, dashboard WebSerial e pontes locais pertencem a você.

---

## ⚡ COMO COMEÇAR EM 1 CLIQUE`;

const newReadmeZip = `  // 7. INFORMAÇÕES DO PROJETO & README.md
  zip.file('projeto.json', JSON.stringify(project, null, 2));
  zip.file('README.md', \`# \${titulo}
> **Starter Kit de Produção de Hardware & IoT Industrial — Parvus InTelligence V3.0**

Este pacote foi gerado com **Zero Lock-In**: todos os esquemas, firmwares compiláveis, infraestrutura de servidor, dashboard WebSerial e pontes locais pertencem a você.

---

## 🛡️ AUDITORIA TÉCNICA PRÉ-ENTREGA (GATEKEEPER DE QUALIDADE)
Este pacote passou por auditoria técnica completa conforme as Diretrizes de Qualidade da Parvus Intelligence:
- **Status de Prontidão:** \\\`\${auditReport.estado_prontidao}\\\`
- **Quality Score:** \\\`\${auditReport.score}/100\\\` (\${auditReport.aprovado ? 'APROVADO PARA PRODUÇÃO' : 'AUDITADO COM REVISÃO'})
- **Conformidade de Pinagem (SSOT):** \${auditReport.conformidade_pinagem ? '✅ 100% Validada' : '⚠️ Divergência identificada'}
- **Regra Zero-Mock (Anti-Mock):** \${auditReport.zero_mock_aprovado ? '✅ Aprovada (Sem dados fictícios)' : '❌ Leituras fictícias detectadas'}
- **Segurança de Rede:** \${auditReport.seguranca_rede_aprovada ? '✅ Aprovada (Sem loopback 127.0.0.1 em firmware)' : '❌ Loopback detectado'}
- **Relatório Completo:** Consulte 👉 **\\\`AUDITORIA_TECNICA.md\\\`** e **\\\`auditoria.json\\\`**

---

## ⚡ COMO COMEÇAR EM 1 CLIQUE`;

if (content.includes(oldReadmeZip)) {
  content = content.replace(oldReadmeZip, newReadmeZip);
}

// 4. Atualizar ESTRUTURA CANÔNICA DO PACOTE no README.md
const oldStructure = `## 📁 ESTRUTURA CANÔNICA DO PACOTE
- \\\`dashboard_web/index.html\\\`: Interface gráfica HTML/JS standalone com WebSerial API 115200 baud.`;

const newStructure = `## 📁 ESTRUTURA CANÔNICA DO PACOTE
- \\\`AUDITORIA_TECNICA.md\\\`: Relatório oficial de auditoria técnica pré-entrega e conformidade de engenharia.
- \\\`auditoria.json\\\`: Metadados estruturados da auditoria, inventário de módulos e matriz de testes.
- \\\`dashboard_web/index.html\\\`: Interface gráfica HTML/JS standalone com WebSerial API 115200 baud.`;

if (content.includes(oldStructure)) {
  content = content.replace(oldStructure, newStructure);
}

// 5. Atualizar server.js endpoint GET /api/v1/telemetry
const oldServerGet = `// 2. Consulta de Histórico de Telemetria
app.get('/api/v1/telemetry', (req, res) => {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    res.json(JSON.parse(raw));
  } catch (e) {
    res.status(500).json({ error: 'Falha ao recuperar dados' });
  }
});`;

const newServerGet = `// 2. Consulta de Histórico de Telemetria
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
});`;

if (content.includes(oldServerGet)) {
  content = content.replace(oldServerGet, newServerGet);
  console.log('✅ Endpoint GET /api/v1/telemetry atualizado para entregar campo recent.');
}

// 6. Atualizar Launchers (.bat e .sh) para caminhos robustos
const oldBatLauncher = `function generateCompanionBat(): string {
  return \`@echo off
title Parvus Hardware Companion Bridge
echo ========================================================
echo  PARVUS INTELLIGENCE - INICIANDO COMPANION BRIDGE DE BANCADA
echo  Conecte a placa no cabo USB antes de iniciar...
echo ========================================================
python -c "import serial" 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [*] Instalando dependencias do Python (pyserial)...
  pip install pyserial requests 2>nul
)
if exist companion_bridge\\\\companion_bridge.py (
  python companion_bridge\\\\companion_bridge.py
) else if exist companion_bridge.py (
  python companion_bridge.py
) else (
  if not exist node_modules (call npm install)
  node companion_bridge\\\\companion_bridge.js
)
pause
\`;
}`;

const newBatLauncher = `function generateCompanionBat(): string {
  return \`@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Parvus Hardware Companion Bridge
echo ========================================================
echo  PARVUS INTELLIGENCE - INICIANDO COMPANION BRIDGE DE BANCADA
echo  Conecte a placa no cabo USB antes de iniciar...
echo ========================================================
python -c "import serial" 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [*] Instalando dependencias do Python (pyserial requests)...
  pip install pyserial requests 2>nul
)
if exist "companion_bridge\\\\companion_bridge.py" (
  python "companion_bridge\\\\companion_bridge.py"
) else if exist "companion_bridge.py" (
  python "companion_bridge.py"
) else (
  if not exist "node_modules\\\\" (call npm install)
  node "companion_bridge\\\\companion_bridge.js"
)
pause
\`;
}`;

if (content.includes(oldBatLauncher)) {
  content = content.replace(oldBatLauncher, newBatLauncher);
  console.log('✅ generateCompanionBat atualizado com cd /d "%~dp0"');
}

const oldShLauncher = `function generateCompanionSh(): string {
  return \`#!/bin/bash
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
  node companion_bridge/companion_bridge.js
else
  echo "[ERRO] Python 3 ou Node.js nao encontrado no sistema."
fi
\`;
}`;

const newShLauncher = `function generateCompanionSh(): string {
  return \`#!/bin/bash
cd "$(dirname "$0")"
echo "========================================================"
echo " PARVUS INTELLIGENCE - INICIANDO COMPANION BRIDGE DE BANCADA"
echo "========================================================"
if command -v python3 &>/dev/null; then
  python3 -c "import serial" 2>/dev/null || pip install pyserial requests 2>/dev/null
  if [ -f "companion_bridge/companion_bridge.py" ]; then
    python3 companion_bridge/companion_bridge.py
  else
    python3 companion_bridge.py
  fi
elif command -v node &>/dev/null; then
  [ ! -d "node_modules" ] && npm install
  node companion_bridge/companion_bridge.js
else
  echo "[ERRO] Python 3 ou Node.js nao encontrado no sistema."
fi
\`;
}`;

if (content.includes(oldShLauncher)) {
  content = content.replace(oldShLauncher, newShLauncher);
  console.log('✅ generateCompanionSh atualizado com cd "$(dirname "$0")"');
}

const oldServerBat = `function generateServerBat(): string {
  return \`@echo off
title Parvus IoT Local Server & Mosquitto
echo ========================================================
echo  PARVUS INTELLIGENCE - INICIANDO SERVIDOR LOCAL E MOSQUITTO
echo ========================================================
if exist server (cd server)
docker info >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  echo [*] Docker detectado. Subindo Mosquitto e Ingestao via Docker Compose...
  docker compose up -d
  echo [OK] Servicos iniciados em segundo plano!
  echo Broker Mosquitto MQTT: localhost:1883
  echo API Servidor REST: http://localhost:3000
) else (
  echo [!] Docker nao detectado. Iniciando servidor Node.js localmente...
  if not exist node_modules (call npm install)
  call node server.js
)
pause
\`;
}`;

const newServerBat = `function generateServerBat(): string {
  return \`@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Parvus IoT Local Server & Mosquitto
echo ========================================================
echo  PARVUS INTELLIGENCE - INICIANDO SERVIDOR LOCAL E MOSQUITTO
echo ========================================================
if exist "server\\\\" (cd /d "%~dp0server")
docker info >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  echo [*] Docker detectado. Subindo Mosquitto e Ingestao via Docker Compose...
  docker compose up -d
  echo [OK] Servicos iniciados em segundo plano!
  echo Broker Mosquitto MQTT: localhost:1883
  echo API Servidor REST: http://localhost:3000
) else (
  echo [!] Docker nao detectado. Iniciando servidor Node.js localmente...
  if not exist "node_modules\\\\" (call npm install)
  call node server.js
)
pause
\`;
}`;

if (content.includes(oldServerBat)) {
  content = content.replace(oldServerBat, newServerBat);
  console.log('✅ generateServerBat atualizado com cd /d "%~dp0"');
}

const oldServerSh = `function generateServerSh(): string {
  return \`#!/bin/bash
echo "========================================================"
echo " PARVUS INTELLIGENCE - INICIANDO SERVIDOR LOCAL E MOSQUITTO"
echo "========================================================"
if [ -d "server" ]; then
  cd server
fi
if command -v docker &>/dev/null && [ -f "docker-compose.yml" ]; then
  docker compose up -d
else
  npm install && node server.js
fi
\`;
}`;

const newServerSh = `function generateServerSh(): string {
  return \`#!/bin/bash
cd "$(dirname "$0")"
echo "========================================================"
echo " PARVUS INTELLIGENCE - INICIANDO SERVIDOR LOCAL E MOSQUITTO"
echo "========================================================"
if [ -d "server" ]; then
  cd server
fi
if command -v docker &>/dev/null && [ -f "docker-compose.yml" ]; then
  docker compose up -d
else
  [ ! -d "node_modules" ] && npm install
  node server.js
fi
\`;
}`;

if (content.includes(oldServerSh)) {
  content = content.replace(oldServerSh, newServerSh);
  console.log('✅ generateServerSh atualizado com cd "$(dirname "$0")"');
}

// 7. Atualizar connectNetwork() no Dashboard HTML para não fabricar dados falsos em caso de falha de rede
const oldConnectNetwork = `    // --- MODO 2: REDE LOCAL / WI-FI (MQTT WEBSOCKETS & HTTP) ---
    function connectNetwork() {
      disconnect();
      currentMode = 'NETWORK';
      setStatus('REDE LOCAL / WI-FI CONECTADA', 'network');
      logLine('Iniciando modo Rede Local: escutando tópico ' + TOPIC_TELEMETRY + ' via WebSocket/HTTP...');

      // Polling HTTP / WebSocket local resiliente
      networkTimer = setInterval(async () => {
        try {
          const res = await fetch('http://localhost:3000/api/v1/telemetry').catch(() => null);
          if (res && res.ok) {
            const data = await res.json();
            if (data && data.recent) {
              processPacket(data.recent);
              logLine('[HTTP] Pacote ingerido: ' + JSON.stringify(data.recent));
              return;
            }
          }
        } catch(e) {}

        // Fallback SIMULADO caso o container Docker ainda não tenha sido iniciado (L7)
        setStatus('REDE LOCAL (MODO SIMULADO - SEM HARDWARE FÍSICO)', 'loopback');
        const pkt = {
          device_id: DEVICE_SLUG,
          simulated: true,
          timestamp: new Date().toLocaleTimeString('pt-BR'),
          rssi: -58 + Math.round((Math.random() - 0.5) * 4),
          bateria_mv: 3300
        };
        SENSORS.forEach(s => {
          const span = s.max - s.min;
          const noise = (Math.random() - 0.5) * (span * 0.04);
          pkt[s.id] = Math.max(s.min, Math.min(s.max, Math.round((s.default_value + noise) * 10) / 10));
        });
        ACTUATORS.forEach(a => { pkt[a.id] = actuatorStates[a.id]; });
        processPacket(pkt);
        logLine('[SIMULADO • ' + TOPIC_TELEMETRY + '] ' + JSON.stringify(pkt));
      }, 1500);
    }`;

const newConnectNetwork = `    // --- MODO 2: REDE LOCAL / WI-FI (MQTT WEBSOCKETS & HTTP) ---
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
    }`;

if (content.includes(oldConnectNetwork)) {
  content = content.replace(oldConnectNetwork, newConnectNetwork);
  console.log('✅ connectNetwork atualizado: zero fabricação de dados em falha de rede.');
}

fs.writeFileSync(exporterPath, content, 'utf8');
console.log('✅ src/lib/iotPackageExporter.ts atualizado com sucesso.');
