import React, { useState } from 'react';
import { 
  FileCode, Layers, Terminal, Database, Download, CheckCircle2, 
  FolderTree, Copy, Check, Sparkles, ExternalLink, ShieldCheck, Box
} from 'lucide-react';

export const RealOutputSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  const [activeFile, setActiveFile] = useState<'firmware' | 'wokwi' | 'server' | 'schema' | 'launcher'>('firmware');
  const [copied, setCopied] = useState(false);

  const fileExamples = {
    firmware: {
      name: 'firmware.cpp',
      desc: 'Código C++ nativo para ESP32 / Arduino / PlatformIO',
      snippet: `// Parvus Intelligence // Firmware ESP32 C++ Nativo
#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

#define PIN_SENSOR_ANALOG  34  // Entrada de Leitura do Sensor
#define PIN_RELAY_OUTPUT   23  // Atuador Digital (Carga / Relé)
#define PIN_LED_STATUS     2   // Indicador de Conexão Onboard

WiFiClient espClient;
PubSubClient mqtt(espClient);

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAY_OUTPUT, OUTPUT);
  pinMode(PIN_LED_STATUS, OUTPUT);
  
  WiFi.begin("REDE_WIFI", "SENHA_WIFI");
  while (WiFi.status() != WL_CONNECTED) {
    delay(100);
    digitalWrite(PIN_LED_STATUS, !digitalRead(PIN_LED_STATUS));
  }
  
  mqtt.setServer("192.168.1.100", 1883);
}

void loop() {
  if (!mqtt.connected()) reconnectMqtt();
  mqtt.loop();
  
  int rawValue = analogRead(PIN_SENSOR_ANALOG);
  float scaled = (rawValue / 4095.0) * 100.0;
  
  char payload[96];
  snprintf(payload, sizeof(payload), "{\\"device\\":\\"ESP32_01\\",\\"valor\\":%.2f}", scaled);
  mqtt.publish("iot/telemetria", payload);
  
  delay(1000);
}`
    },
    wokwi: {
      name: 'wokwi.json (ou diagram.json)',
      desc: 'Esquema elétrico auditado para simulação no Wokwi',
      snippet: `{
  "version": 1,
  "author": "Parvus Intelligence RVUS 4.0",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0 },
    { "type": "wokwi-dht22", "id": "dht", "top": -40, "left": 150 },
    { "type": "wokwi-relay-module", "id": "relay", "top": 120, "left": 150 },
    { "type": "board-ssd1306", "id": "oled", "top": -120, "left": 0 }
  ],
  "connections": [
    [ "esp:GND.1", "dht:GND", "black", [ "v0" ] ],
    [ "esp:3V3", "dht:VCC", "red", [ "v0" ] ],
    [ "esp:4", "dht:SDA", "green", [ "v0" ] ],
    [ "esp:23", "relay:IN", "orange", [ "v0" ] ],
    [ "esp:22", "oled:SCL", "yellow", [ "v0" ] ],
    [ "esp:21", "oled:SDA", "blue", [ "v0" ] ]
  ]
}`
    },
    server: {
      name: 'server.js',
      desc: 'Microsserviço Node.js com Broker MQTT e API REST',
      snippet: `// Servidor de Telemetria e Ingestão IoT
const express = require('express');
const aedes = require('aedes')();
const net = require('net');

const app = express();
app.use(express.json());

const latestTelemetry = new Map();

// Inicia Broker MQTT na porta 1883
const mqttServer = net.createServer(aedes.handle);
mqttServer.listen(1883, () => console.log('Broker MQTT ativo na porta 1883'));

aedes.on('publish', (packet, client) => {
  if (packet.topic === 'iot/telemetria') {
    try {
      const data = JSON.parse(packet.payload.toString());
      latestTelemetry.set(data.device, { ...data, updatedAt: new Date() });
    } catch (e) {}
  }
});

// Endpoint REST para dashboards e aplicativos
app.get('/api/devices', (req, res) => {
  res.json(Array.from(latestTelemetry.values()));
});

app.listen(3000, () => console.log('API de Telemetria rodando na porta 3000'));`
    },
    schema: {
      name: 'schema.sql',
      desc: 'Modelagem relacional SQL DDL para persistência das medições',
      snippet: `-- Schema Relacional de Telemetria IoT
CREATE TABLE IF NOT EXISTS dispositivos (
  id VARCHAR(64) PRIMARY KEY,
  nome VARCHAR(128) NOT NULL,
  modelo VARCHAR(64) DEFAULT 'ESP32',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leituras_telemetria (
  id BIGSERIAL PRIMARY KEY,
  dispositivo_id VARCHAR(64) REFERENCES dispositivos(id),
  metrica VARCHAR(64) NOT NULL,
  valor NUMERIC(10, 4) NOT NULL,
  unidade VARCHAR(16),
  registrado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_telemetria_disp_data 
  ON leituras_telemetria(dispositivo_id, registrado_em DESC);`
    },
    launcher: {
      name: 'INICIAR_SISTEMA.bat',
      desc: 'Executável 1-clique para inicialização imediata no Windows',
      snippet: `@echo off
TITLE PARVUS INTELLIGENCE // INICIANDO SISTEMA IOT
echo ========================================================
echo INICIALIZANDO BACKEND LOCAL E BROKER MQTT...
echo ========================================================
cd /d "%~dp0"
IF NOT EXIST node_modules (
  echo Instalando dependencias essenciais do projeto...
  call npm install
)
echo Abrindo servidor em http://localhost:3000...
start http://localhost:3000
npm start
pause`
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(fileExamples[activeFile].snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="o-que-e-entregue" className="py-24 bg-[#05060A] text-white relative border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <Box size={14} />
            ENTREGÁVEIS TÉCNICOS AUDITADOS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            O que você recebe ao gerar um projeto
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            Sem promessas abstratas: você recebe uma pasta completa com <strong>código-fonte legível, documentação de ligação física e scripts de execução</strong> prontos para download em arquivo .ZIP.
          </p>
        </div>

        {/* 2-Columns: Left Folders & Deliverables / Right Real Interactive Code Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Delivered Components Overview (5 cols) */}
          <div className="lg:col-span-5 space-y-3 flex flex-col justify-between">
            
            <div className="bg-[#0C0D14]/90 border border-white/[0.08] rounded-3xl p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-4">
                <span className="text-xs font-mono font-bold text-zinc-300 flex items-center gap-2">
                  <FolderTree size={16} className="text-amber-400" />
                  ESTRUTURA DO PACOTE .ZIP GERADO
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  100% EXPORTÁVEL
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
                          ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-md shadow-amber-500/10'
                          : 'bg-black/30 border-white/[0.05] text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {key === 'firmware' && <FileCode size={15} className="text-cyan-400 shrink-0" />}
                        {key === 'wokwi' && <Layers size={15} className="text-amber-400 shrink-0" />}
                        {key === 'server' && <Terminal size={15} className="text-emerald-400 shrink-0" />}
                        {key === 'schema' && <Database size={15} className="text-purple-400 shrink-0" />}
                        {key === 'launcher' && <Download size={15} className="text-orange-400 shrink-0" />}
                        <div className="truncate">
                          <div className={`font-bold ${isActive ? 'text-amber-300' : 'text-zinc-200'}`}>
                            {item.name}
                          </div>
                          <div className="text-[10px] text-zinc-400 truncate">
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <span className={`text-[10px] uppercase font-bold shrink-0 ml-2 ${isActive ? 'text-amber-400' : 'text-zinc-500'}`}>
                        {isActive ? 'Ativo' : 'Ver'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* IP Sovereignty & Zero Vendor Lock-in Notice */}
            <div className="p-5 rounded-2xl bg-[#0C0D14]/80 border border-emerald-500/20 text-xs font-sans text-zinc-300 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold mb-1.5">
                <ShieldCheck size={16} />
                Soberania Intelectual & Código Editável
              </div>
              <p className="text-zinc-400 leading-relaxed text-xs">
                Todo arquivo gerado é texto puro (C++, JavaScript, SQL, JSON), sem frameworks obscuros ou dependência de nuvens fechadas. Você pode compilar, alterar, gravar e comercializar seu projeto sem pagar royalties.
              </p>
            </div>

          </div>

          {/* Right Column: Real Code / Configuration Viewer (7 cols) */}
          <div className="lg:col-span-7 bg-[#0A0B10] border border-white/[0.1] rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl">
            
            {/* Viewer Header */}
            <div className="px-5 py-3.5 bg-black/60 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 text-zinc-400 font-bold">{fileExamples[activeFile].name}</span>
              </div>

              <button
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>

            {/* Code Body */}
            <div className="p-5 overflow-x-auto text-xs font-mono leading-relaxed text-zinc-300 bg-[#08090E]/90 max-h-[460px]">
              <pre className="text-xs font-mono text-zinc-200">
                <code>{fileExamples[activeFile].snippet}</code>
              </pre>
            </div>

            {/* Viewer Footer Action */}
            <div className="p-4 bg-black/40 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-[11px] font-mono text-zinc-400">
                Arquivo exportável diretamente no pacote ZIP final.
              </div>
              <button
                onClick={onStartProject}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-amber-500/20"
              >
                <Sparkles size={13} />
                <span>Gerar Projeto com Essa Estrutura</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
