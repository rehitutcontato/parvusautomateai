import React, { useState } from 'react';
import { 
  FileCode, Layers, Terminal, Database, Download, CheckCircle2, 
  FolderTree, Copy, Check, Sparkles, ExternalLink, ShieldCheck, Box,
  Cpu, Radio, Container
} from 'lucide-react';

export const RealOutputSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  const [activeFile, setActiveFile] = useState<'firmware' | 'wokwi' | 'webserial' | 'docker' | 'schema'>('firmware');
  const [copied, setCopied] = useState(false);

  const fileExamples = {
    firmware: {
      name: 'firmware.cpp (PlatformIO)',
      desc: 'Código C++ modularizado e assíncrono para ESP32 / PlatformIO',
      snippet: `// Parvus Intelligence // Enterprise Firmware Engine C++
// Target: ESP32-WROOM-32D | Framework: PlatformIO (Arduino / ESP-IDF)
// Conexões e pinagens estritamente auditadas contra colisões de hardware

#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>

#define PIN_RS485_RX       16  // Hardware Serial 2 (Modbus Industrial)
#define PIN_RS485_TX       17  // Hardware Serial 2 (Modbus Industrial)
#define PIN_ANALOG_IN      34  // ADC1 Ch6 (Isolado de transientes de boot)
#define PIN_ACTUATOR_OUT   23  // Saída Digital Optoacoplada
#define PIN_STATUS_HEARTBEAT 2 // LED de Pulso Operacional

WiFiClient netClient;
PubSubClient mqttClient(netClient);

void setupHardwarePins() {
  pinMode(PIN_ANALOG_IN, INPUT);
  pinMode(PIN_ACTUATOR_OUT, OUTPUT);
  pinMode(PIN_STATUS_HEARTBEAT, OUTPUT);
  digitalWrite(PIN_ACTUATOR_OUT, LOW);
  
  Serial.begin(115200);
  Serial.println("[PARVUS] Core de hardware inicializado com sucesso.");
}

void setup() {
  setupHardwarePins();
  WiFi.begin("SSID_REDE_CORPORATIVA", "TOKEN_AUTENTICACAO");
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(100);
    digitalWrite(PIN_STATUS_HEARTBEAT, !digitalRead(PIN_STATUS_HEARTBEAT));
  }
  
  mqttClient.setServer("telemetria.empresa.internal", 1883);
}

void loop() {
  if (!mqttClient.connected()) {
    // Rotina de reconexão determinística com backoff exponencial
  }
  mqttClient.loop();
  
  // Amostragem de precisão com filtro de média móvel
  int rawADC = analogRead(PIN_ANALOG_IN);
  float tensaoProcessada = (rawADC / 4095.0f) * 3.3f;
  
  char buffer[128];
  snprintf(buffer, sizeof(buffer), 
    "{\\"node_id\\":\\"ESP32_IND_01\\",\\"v_sens\\":%.3f,\\"crc\\":\\"0xAF24\\"}", 
    tensaoProcessada);
    
  mqttClient.publish("corp/plant_floor/telemetry", buffer);
  delay(500);
}`
    },
    wokwi: {
      name: 'wokwi.json (ou diagram.json)',
      desc: 'Esquemático elétrico livre de conflitos para simulação Wokwi',
      snippet: `{
  "version": 1,
  "author": "Parvus Intelligence RVUS 4.0 // Deterministic Verification",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0 },
    { "type": "wokwi-dht22", "id": "sensor_amb", "top": -60, "left": 160 },
    { "type": "wokwi-relay-module", "id": "rele_carga", "top": 120, "left": 160 },
    { "type": "board-ssd1306", "id": "oled_i2c", "top": -120, "left": 0 }
  ],
  "connections": [
    [ "esp:GND.1", "sensor_amb:GND", "black", [ "v0" ] ],
    [ "esp:3V3", "sensor_amb:VCC", "red", [ "v0" ] ],
    [ "esp:4", "sensor_amb:SDA", "cyan", [ "v0" ] ],
    [ "esp:23", "rele_carga:IN", "orange", [ "v0" ] ],
    [ "esp:22", "oled_i2c:SCL", "yellow", [ "v0" ] ],
    [ "esp:21", "oled_i2c:SDA", "blue", [ "v0" ] ]
  ],
  "dependencies": {}
}`
    },
    webserial: {
      name: 'webserial-monitor.html',
      desc: 'Painel local de diagnóstico e telemetria via WebSerial API',
      snippet: `<!DOCTYPE html>
<!-- Painel Local Autônomo - Comunicação Direta com Firmware via WebSerial API -->
<html>
<head>
  <meta charset="utf-8">
  <title>Parvus Serial Diagnostics Console</title>
  <style>
    body { background: #070A0F; color: #F1F5F9; font-family: monospace; padding: 20px; }
    #log { background: #0E131D; border: 1px solid #1E293B; height: 320px; overflow-y: scroll; padding: 12px; }
    .btn { background: #38BDF8; color: #000; border: none; padding: 8px 16px; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <h3>CONEXAO DIRETA WEBSERIAL (115200 BAUD)</h3>
  <button id="btnConnect" class="btn">Conectar Dispositivo USB/Serial</button>
  <div id="log">Aguardando solicitacao de porta serial local...</div>

  <script>
    document.getElementById('btnConnect').onclick = async () => {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      const reader = port.readable.getReader();
      const log = document.getElementById('log');
      log.innerHTML = 'Porta serial aberta. Recebendo telemetria nativa...<br>';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        log.innerHTML += new TextDecoder().decode(value);
      }
    };
  </script>
</body>
</html>`
    },
    docker: {
      name: 'docker-compose.yml',
      desc: 'Infraestrutura com Broker MQTT, Ingestão Node.js e BD em contêineres',
      snippet: `version: '3.8'

# Parvus Intelligence // Pipeline de Telemetria e Ingestão Industrial
services:
  broker-mqtt:
    image: eclipse-mosquitto:2.0
    container_name: parvus_mosquitto
    restart: unless-stopped
    ports:
      - "1883:1883"
      - "9001:9001"
    volumes:
      - ./mosquitto.conf:/mosquitto/config/mosquitto.conf

  ingestor-service:
    build: .
    container_name: parvus_telemetry_engine
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - MQTT_HOST=broker-mqtt
      - DB_URI=postgres://parvus:secret@timescaledb:5432/iot_telemetry
    depends_on:
      - broker-mqtt
      - timescaledb

  timescaledb:
    image: timescale/timescaledb:latest-pg15
    container_name: parvus_database
    environment:
      POSTGRES_USER: parvus
      POSTGRES_PASSWORD: secret_password
      POSTGRES_DB: iot_telemetry
    ports:
      - "5432:5432"`
    },
    schema: {
      name: 'schema.sql',
      desc: 'Modelagem relacional SQL DDL com índices para telemetria temporal',
      snippet: `-- Parvus Intelligence // DDL de Telemetria Industrial
CREATE TABLE IF NOT EXISTS dispositivos_embarcados (
  id VARCHAR(64) PRIMARY KEY,
  nome_ativo VARCHAR(128) NOT NULL,
  familia_chip VARCHAR(32) DEFAULT 'ESP32',
  firmware_versao VARCHAR(16) NOT NULL,
  criado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS telemetria_industrial (
  id BIGSERIAL PRIMARY KEY,
  dispositivo_id VARCHAR(64) REFERENCES dispositivos_embarcados(id),
  variavel VARCHAR(64) NOT NULL,
  valor_medido NUMERIC(12, 4) NOT NULL,
  unidade_eng VARCHAR(16) NOT NULL,
  coletado_em TIMESTAMP WITH TIME ZONE NOT NULL,
  recebido_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_telemetria_disp_tempo 
  ON telemetria_industrial (dispositivo_id, coletado_em DESC);`
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(fileExamples[activeFile].snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="o-que-e-entregue" className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <Box size={14} className="text-sky-400" />
            ESTEIRA TÉCNICA AUDITADA DE ENTREGA
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            O que sua equipe de engenharia recebe
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            Sem abstrações ou código superficial: você baixa um pacote corporativo completo contendo <strong>firmware C++ para PlatformIO, esquemáticos elétricos livres de colisão, simulação Wokwi, painel WebSerial API e contêineres Docker</strong> prontos para produção.
          </p>
        </div>

        {/* 2-Columns: Left Folders & Deliverables / Right Real Interactive Code Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Delivered Components Overview (5 cols) */}
          <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
            
            <div className="bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-4">
                <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-2">
                  <FolderTree size={16} className="text-sky-400" />
                  PACOTE DE ENGENHARIA .ZIP EXPORTADO
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  100% AUDITADO
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                {(Object.keys(fileExamples) as Array<keyof typeof fileExamples>).map((key) => {
                  const item = fileExamples[key];
                  const isActive = activeFile === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveFile(key)}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        isActive
                          ? 'bg-sky-400/15 border-sky-400/50 text-white shadow-md shadow-sky-500/10'
                          : 'bg-black/30 border-white/[0.05] text-slate-400 hover:text-white hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {key === 'firmware' && <FileCode size={15} className="text-sky-400 shrink-0" />}
                        {key === 'wokwi' && <Layers size={15} className="text-slate-300 shrink-0" />}
                        {key === 'webserial' && <Radio size={15} className="text-cyan-400 shrink-0" />}
                        {key === 'docker' && <Container size={15} className="text-indigo-400 shrink-0" />}
                        {key === 'schema' && <Database size={15} className="text-purple-400 shrink-0" />}
                        <div className="truncate">
                          <div className={`font-bold ${isActive ? 'text-sky-300' : 'text-slate-200'}`}>
                            {item.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <span className={`text-[10px] uppercase font-bold shrink-0 ml-2 ${isActive ? 'text-sky-300' : 'text-slate-500'}`}>
                        {isActive ? 'Ativo' : 'Ver'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* IP Sovereignty & Zero Vendor Lock-in Notice */}
            <div className="p-5 rounded-2xl bg-[#0E131D]/80 border border-sky-400/20 text-xs font-sans text-slate-300 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-sky-400 font-mono font-bold mb-1.5">
                <ShieldCheck size={16} />
                Soberania Intelectual & Arquitetura Aberta
              </div>
              <p className="text-slate-400 leading-relaxed text-xs">
                Todo arquivo gerado é padrão aberto de mercado (C++ PlatformIO, Wokwi JSON, SQL DDL, Docker Compose) com zero lock-in de nuvem e sem royalties. Sua empresa mantém 100% dos direitos autorais para comercialização, homologação e fabricação.
              </p>
            </div>

          </div>

          {/* Right Column: Real Code / Configuration Viewer (7 cols) */}
          <div className="lg:col-span-7 bg-[#0E131D]/90 border border-white/[0.1] rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl">
            
            {/* Viewer Header */}
            <div className="px-5 py-3.5 bg-black/60 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                <span className="w-3 h-3 rounded-full bg-slate-700 inline-block" />
                <span className="w-3 h-3 rounded-full bg-slate-600 inline-block" />
                <span className="w-3 h-3 rounded-full bg-sky-400/80 inline-block" />
                <span className="ml-2 text-slate-300 font-bold">{fileExamples[activeFile].name}</span>
              </div>

              <button
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>

            {/* Code Body */}
            <div className="p-5 overflow-x-auto text-xs font-mono leading-relaxed text-slate-300 bg-[#070A0F]/90 max-h-[460px]">
              <pre className="text-xs font-mono text-slate-200">
                <code>{fileExamples[activeFile].snippet}</code>
              </pre>
            </div>

            {/* Viewer Footer Action */}
            <div className="p-4 bg-black/40 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-[11px] font-mono text-slate-400">
                Pacote auditado e pronto para gravação em microcontroladores de bancada.
              </div>
              <button
                onClick={onStartProject}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-[#070A0F] font-mono font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-white/10"
              >
                <Sparkles size={13} className="text-sky-600" />
                <span>Iniciar Síntese de Firmware</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
