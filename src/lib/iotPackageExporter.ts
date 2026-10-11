// ============================================================================
// PARVUS AUTOMATE - IOT COMPLETE PRODUCTION STARTER KIT EXPORTER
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
  repairIncompleteIotProject
} from './iotRepairHelper';
import { generateWokwiDiagram } from './wokwiHelper';
import { renderCyberSchematicSvg } from './schematicSvgHelper';

export interface IotPackageExportResult {
  zipBlob: Blob;
  fileName: string;
}

/**
 * Injeta todos os arquivos do pacote IoT dentro de uma instância existente do JSZip
 */
export function injectIotPackageToZip(zip: JSZip, rawProject: any): void {
  const project = repairIncompleteIotProject(rawProject);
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
    firmwareFolder.file('platformio.ini', generatePlatformioIni(placa, category));
    firmwareFolder.file('firmware.ino', rawCode);
    firmwareFolder.file('sketch.ino', rawCode);
    if (project.codigo?.instrucoes_upload) {
      firmwareFolder.file('INSTRUCOES_UPLOAD.md', project.codigo.instrucoes_upload);
    }
  }

  // 2. PASTA HARDWARE/
  const hardwareFolder = zip.folder('hardware');
  if (hardwareFolder) {
    const svgContent = renderCyberSchematicSvg(project);
    if (svgContent) {
      hardwareFolder.file('esquema.svg', svgContent);
      zip.file('esquema.svg', svgContent); // Atalho na raiz também
    }
    hardwareFolder.file('tabela_pinagem.csv', generatePinoutCsv(project));

    try {
      const wokwiBundle = generateWokwiDiagram(project);
      hardwareFolder.file('diagram.json', wokwiBundle.diagramJson);
      hardwareFolder.file('wokwi.toml', wokwiBundle.wokwiToml);
      if (wokwiBundle.librariesTxt) {
        hardwareFolder.file('libraries.txt', wokwiBundle.librariesTxt);
      }
      // Também mantém na pasta firmware para compatibilidade imediata com extensões Wokwi do VS Code
      if (firmwareFolder) {
        firmwareFolder.file('diagram.json', wokwiBundle.diagramJson);
        firmwareFolder.file('wokwi.toml', wokwiBundle.wokwiToml);
        if (wokwiBundle.librariesTxt) {
          firmwareFolder.file('libraries.txt', wokwiBundle.librariesTxt);
        }
      }
    } catch (e) {
      console.warn('Wokwi diagram bundle generation warning:', e);
    }

    if (project.esquema_ligacao?.descricao_textual) {
      hardwareFolder.file('LIGACOES.md', project.esquema_ligacao.descricao_textual);
    }
  }

  // 2.5 PASTA APP_MOBILE/ (se presente)
  if (project.aplicativo?.codigo) {
    const appFolder = zip.folder('app_mobile');
    if (appFolder) {
      const appFileName = project.aplicativo.arquivo_principal || 'App.js';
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

  // 5. DOCUMENTAÇÃO DE CAMPO & GUIA DE MONTAGEM
  const fieldManual = generateFieldManualMd(project);
  zip.file('GUIA_MONTAGEM_REAL.md', fieldManual);
  if (hardwareFolder) {
    hardwareFolder.file('GUIA_MONTAGEM_REAL.md', fieldManual);
  }

  // 6. LAUNCHERS 1-CLIQUE NA RAIZ DO PROJETO
  zip.file('INICIAR_COMPANION.bat', companionBat);
  zip.file('iniciar_companion.sh', companionSh);
  zip.file('INICIAR_SERVIDOR.bat', generateServerBat());
  zip.file('iniciar_servidor.sh', generateServerSh());

  // 7. INFORMAÇÕES DO PROJETO & README.md
  zip.file('projeto.json', JSON.stringify(project, null, 2));
  zip.file('README.md', `# ${titulo}
> **Starter Kit de Produção de Hardware & IoT Industrial — Parvus Automate**

Este pacote foi gerado com **Zero Lock-In**: todos os esquemas, firmwares compiláveis, infraestrutura de servidor e pontes locais pertencem a você.

---

## ⚡ COMO COMEÇAR EM 1 CLIQUE

### 1. Teste de Bancada via Cabo USB (Sem precisar de Wi-Fi):
1. Conecte sua placa (**${placa}**) no computador via cabo USB.
2. Dê dois cliques em **\`INICIAR_COMPANION.bat\`** (Windows) ou execute \`./iniciar_companion.sh\` (Linux/Mac).
3. A telemetria física real começará a ser capturada e salva em **\`telemetria_bancada.csv\`**!

### 2. Manual de Montagem e Pinagem Eletroeletrônica:
- Abra o arquivo: 👉 **\`GUIA_MONTAGEM_REAL.md\`**
- Ele contém a lista de peças (BOM), tabela de pinagem com tensões (3.3V vs 5V), cuidados com resistores/diodos e instruções detalhadas para **Arduino IDE** e **PlatformIO / VS Code**.

### 3. Iniciar Servidor Próprio & Broker MQTT Local:
1. Dê dois cliques em **\`INICIAR_SERVIDOR.bat\`**.
2. O broker Mosquitto e o servidor REST/MQTT iniciarão na porta 3000 e 1883.

---

## 📁 ESTRUTURA DO PACOTE
- \`firmware/\`: Código C++ profissional com timers \`millis()\`, FSM, watchdog e dual-link.
  - \`src/main.cpp\`: Código principal.
  - \`include/config.h\`: Arquivo de credenciais e constantes editável.
  - \`platformio.ini\`: Configuração de 1-clique para VS Code / PlatformIO.
  - \`firmware.ino\`: Código pronto para Arduino IDE.
- \`hardware/\`:
  - \`esquema.svg\`: Diagrama esquemático em estilo blueprint.
  - \`tabela_pinagem.csv\`: Planilha de pinos, tensões e cuidados elétricos.
  - \`diagram.json\` e \`wokwi.toml\`: Simulação no Wokwi Simulator.
- \`server/\`: Backend próprio em Node.js com ingestão de telemetria e \`docker-compose.yml\` com Eclipse Mosquitto MQTT.
- \`companion_bridge/\`: Scripts Python e Node.js para conectar a placa via porta USB serial.
- \`GUIA_MONTAGEM_REAL.md\`: Manual de campo de montagem passo a passo.
`);
}

/**
 * Constrói o arquivo ZIP completo do projeto IoT e retorna como Blob
 */
export async function buildIotPackageZip(rawProject: any): Promise<IotPackageExportResult> {
  const zip = new JSZip();
  injectIotPackageToZip(zip, rawProject);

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
// PARVUS AUTOMATE - SERVIDOR DE INGESTÃO E TELEMETRIA IOT INDEPENDENTE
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
    res.json(JSON.parse(raw));
  } catch (e) {
    res.status(500).json({ error: 'Falha ao recuperar dados' });
  }
});

// 3. Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'online', uptime: process.uptime() });
});

// 4. Ingestão Integrada via Broker MQTT (Mosquitto Local / Docker)
try {
  const mqtt = require('mqtt');
  const MQTT_HOST = process.env.MQTT_BROKER_IP || '127.0.0.1';
  const MQTT_PORT = process.env.MQTT_PORT || 1883;
  const mqttClient = mqtt.connect('mqtt://' + MQTT_HOST + ':' + MQTT_PORT);

  mqttClient.on('connect', () => {
    console.log('[MQTT] Conectado ao Broker Mosquitto em ' + MQTT_HOST + ':' + MQTT_PORT);
    mqttClient.subscribe('parvus/devices/#', (err) => {
      if (!err) console.log('[MQTT] Inscrito no canal: parvus/devices/#');
    });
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

app.listen(PORT, () => {
  console.log('=======================================================');
  console.log(' PARVUS AUTOMATE - SERVIDOR DE TELEMETRIA LOCAL');
  console.log(' Ouvindo em: http://localhost:' + PORT);
  console.log(' Endpoint Ingestão: POST http://localhost:' + PORT + '/api/v1/telemetry');
  console.log('=======================================================');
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
# PARVUS AUTOMATE - DOCKERFILE DO SERVIDOR DE TELEMETRIA LOCAL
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
# PARVUS AUTOMATE - CONFIGURAÇÃO DO BROKER MOSQUITTO (ZERO LOCK-IN)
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
  return `# ============================================================================
# PARVUS AUTOMATE - VARIÁVEIS DE AMBIENTE DA SUA INFRAESTRUTURA
# ============================================================================
PORT=3000
MQTT_BROKER_IP=127.0.0.1
MQTT_PORT=1883
MQTT_TOPIC_TELEMETRY=parvus/devices/telemetry
MQTT_TOPIC_COMMANDS=parvus/devices/commands
DEVICE_AUTH_TOKEN=token_seguro_da_sua_escolha
`;
}

function generateCompanionPy(project: any): string {
  const placa = project?.placa || 'ESP32/Arduino';
  return `"""
PARVUS AUTOMATE - LOCAL COMPANION BRIDGE
Conecta ao microcontrolador (${placa}) via cabo USB Serial (115200 baud),
lê pacotes estruturados em JSON por linha, grava histórico em CSV e permite enviar comandos de bancada.
"""
import sys
import time
import json
import csv
import threading
from datetime import datetime

try:
    import serial
    import serial.tools.list_ports
except ImportError:
    print("[ERRO] Biblioteca pyserial não encontrada. Instale com: pip install pyserial")
    sys.exit(1)

BAUD_RATE = 115200
CSV_FILE = "telemetria_bancada.csv"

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
    print(" PARVUS AUTOMATE - LOCAL HARDWARE COMPANION BRIDGE")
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

                    if line.startswith("{") and line.endswith("}"):
                        try:
                            data = json.loads(line)
                            data["timestamp_local"] = timestamp
                            if writer is None:
                                fieldnames = list(data.keys())
                                writer = csv.DictWriter(csv_f, fieldnames=fieldnames)
                                if not file_exists:
                                    writer.writeheader()
                                    file_exists = True
                            writer.writerow(data)
                            csv_f.flush()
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
// PARVUS AUTOMATE - LOCAL COMPANION BRIDGE (NODE.JS)
// Conecta ao microcontrolador (${placa}) via cabo USB Serial (115200 baud),
// grava pacotes em telemetria_bancada.csv e permite enviar comandos pelo terminal.
// ============================================================================

const fs = require('fs');
const readline = require('readline');

const CSV_FILE = 'telemetria_bancada.csv';
const BAUD_RATE = 115200;

console.log('========================================================');
console.log(' PARVUS AUTOMATE - LOCAL HARDWARE COMPANION BRIDGE (NODE)');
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
  const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  let csvInitialized = fs.existsSync(CSV_FILE);
  let csvHeaders = null;

  parser.on('data', (line) => {
    const cleanLine = line.trim();
    if (!cleanLine) return;
    const now = new Date().toISOString();
    console.log('[' + now + '] ' + cleanLine);

    if (cleanLine.startsWith('{') && cleanLine.endsWith('}')) {
      try {
        const json = JSON.parse(cleanLine);
        json.timestamp_local = now;
        if (!csvInitialized) {
          csvHeaders = Object.keys(json);
          fs.writeFileSync(CSV_FILE, csvHeaders.join(',') + '\n');
          csvInitialized = true;
        }
        if (csvHeaders) {
          const row = csvHeaders.map(h => JSON.stringify(json[h] !== undefined ? json[h] : '')).join(',');
          fs.appendFileSync(CSV_FILE, row + '\n');
        }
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
      port.write(cmd + '\n', (err) => {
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
Esta aplicação permite conectar a placa física (**${project?.placa || 'ESP32'}**) diretamente no computador via **cabo USB (Serial/UART)** sem depender de Wi-Fi ou nuvem.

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
5. Salva todo o histórico em **\`telemetria_bancada.csv\`** para análise de dados e gráficos.
`;
}

function generateCompanionBat(): string {
  return `@echo off
title Parvus Hardware Companion Bridge
echo ========================================================
echo  PARVUS AUTOMATE - INICIANDO COMPANION BRIDGE DE BANCADA
echo  Conecte a placa no cabo USB antes de iniciar...
echo ========================================================
python -c "import serial" 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [*] Instalando dependencias do Python (pyserial)...
  pip install pyserial requests 2>nul
)
if exist companion_bridge\\companion_bridge.py (
  python companion_bridge\\companion_bridge.py
) else if exist companion_bridge.py (
  python companion_bridge.py
) else (
  if not exist node_modules (call npm install)
  node companion_bridge\\companion_bridge.js
)
pause
`;
}

function generateCompanionSh(): string {
  return `#!/bin/bash
echo "========================================================"
echo " PARVUS AUTOMATE - INICIANDO COMPANION BRIDGE DE BANCADA"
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
`;
}

function generateServerBat(): string {
  return `@echo off
title Parvus IoT Local Server & Mosquitto
echo ========================================================
echo  PARVUS AUTOMATE - INICIANDO SERVIDOR LOCAL E MOSQUITTO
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
`;
}

function generateServerSh(): string {
  return `#!/bin/bash
echo "========================================================"
echo " PARVUS AUTOMATE - INICIANDO SERVIDOR LOCAL E MOSQUITTO"
echo "========================================================"
if [ -d "server" ]; then
  cd server
fi
if command -v docker &>/dev/null && [ -f "docker-compose.yml" ]; then
  docker compose up -d
else
  npm install && node server.js
fi
`;
}
