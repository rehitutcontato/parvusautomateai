import React, { useState } from 'react';
import { 
  FileCode, Layers, Radio, Container, Database, Copy, Check, ArrowRight, ShieldCheck, Box, Play
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const RealOutputSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  const [activeFile, setActiveFile] = useState<'firmware' | 'wokwi' | 'webserial' | 'docker' | 'schema'>('firmware');
  const [copied, setCopied] = useState(false);

  const fileExamples = {
    firmware: {
      name: 'firmware.cpp',
      desc: 'PlatformIO / ESP-IDF C++ bare-metal',
      snippet: `// Parvus Intelligence // Firmware Engine C++
// Target: ESP32-WROOM-32D | Framework: PlatformIO (Arduino / ESP-IDF)
// Conexões e pinagens estritamente auditadas contra colisões (zero strapping pins)

#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <esp_task_wdt.h>

#define PIN_RS485_RX         16  // Hardware Serial 2 (Modbus Industrial)
#define PIN_RS485_TX         17  // Hardware Serial 2 (Modbus Industrial)
#define PIN_ANALOG_IN        34  // ADC1 Ch6 (Somente entrada, isolado de boot)
#define PIN_ACTUATOR_OUT     23  // Saída Digital Optoacoplada
#define PIN_STATUS_HEARTBEAT 25  // LED de Pulso Operacional (GPIO segura fora de strapping)

constexpr uint32_t WIFI_RETRY_MS = 5000;
constexpr uint32_t HEARTBEAT_MS  = 500;

WiFiClient netClient;
PubSubClient mqttClient(netClient);
uint32_t lastWifiAttemptMs = 0;
uint32_t lastHeartbeatMs   = 0;

void setupHardwarePins() {
  pinMode(PIN_ANALOG_IN, INPUT);
  pinMode(PIN_ACTUATOR_OUT, OUTPUT);
  pinMode(PIN_STATUS_HEARTBEAT, OUTPUT);
  digitalWrite(PIN_ACTUATOR_OUT, LOW);

  Serial.begin(115200);
  Serial.println("[PARVUS] Core de hardware inicializado com segurança.");
}

void setup() {
  setupHardwarePins();
  esp_task_wdt_init(8, true);
  esp_task_wdt_add(NULL);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD); // Credenciais injetadas via secrets.h / build_flags
  mqttClient.setServer(MQTT_BROKER_HOST, 1883);
}

void loop() {
  esp_task_wdt_reset();
  const uint32_t now = millis();

  // FSM não-bloqueante de heartbeat (zero delay())
  if (now - lastHeartbeatMs >= HEARTBEAT_MS) {
    lastHeartbeatMs = now;
    digitalWrite(PIN_STATUS_HEARTBEAT, !digitalRead(PIN_STATUS_HEARTBEAT));
  }

  // Reconexão Wi-Fi assíncrona com backoff
  if (WiFi.status() != WL_CONNECTED) {
    if (now - lastWifiAttemptMs >= WIFI_RETRY_MS) {
      lastWifiAttemptMs = now;
      WiFi.reconnect();
    }
    return;
  }

  if (mqttClient.connected()) {
    mqttClient.loop();
  }
}`
    },
    wokwi: {
      name: 'diagram.json',
      desc: 'Topologia gráfica e pinagem para Wokwi',
      snippet: `{
  "version": 1,
  "author": "Parvus Intelligence Hardware Compiler",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-dht22", "id": "dht1", "top": -40, "left": 180, "attrs": { "temperature": "24.5" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 20, "left": 120, "attrs": { "value": "10000" } }
  ],
  "connections": [
    [ "esp:TX", "$serialMonitor:RX", "", [] ],
    [ "esp:RX", "$serialMonitor:TX", "", [] ],
    [ "esp:GND.1", "dht1:GND", "black", [ "v0" ] ],
    [ "esp:3V3", "dht1:VCC", "red", [ "v0" ] ],
    [ "esp:4", "dht1:SDA", "green", [ "v0" ] ]
  ]
}`
    },
    webserial: {
      name: 'telemetria.ts',
      desc: 'Driver de leitura e telemetria WebSerial API',
      snippet: `// Parvus WebSerial Ingestion Driver (W3C WebSerial API)
export class HardwareSerialBridge {
  private port: SerialPort | null = null;
  private reader: ReadableStreamDefaultReader<string> | null = null;

  async connect(baudRate = 115200): Promise<void> {
    if (!('serial' in navigator)) {
      throw new Error('WebSerial não suportado neste navegador.');
    }
    this.port = await (navigator as any).serial.requestPort();
    await this.port!.open({ baudRate });
    const textDecoder = new TextDecoderStream();
    this.port!.readable.pipeTo(textDecoder.writable);
    this.reader = textDecoder.readable.getReader();
  }

  async readLoop(onPacket: (data: any) => void): Promise<void> {
    while (this.reader) {
      const { value, done } = await this.reader.read();
      if (done) break;
      if (value) {
        try {
          const parsed = JSON.parse(value.trim());
          onPacket(parsed);
        } catch {
          // Frame incompleto tratado pelo buffer ring
        }
      }
    }
  }
}`
    },
    docker: {
      name: 'docker-compose.yml',
      desc: 'Broker MQTT, banco de séries temporais e API',
      snippet: `version: '3.8'

services:
  emqx-broker:
    image: emqx/emqx:5.3.2
    container_name: parvus_mqtt_broker
    ports:
      - "1883:1883"
      - "8083:8083"
      - "18083:18083"
    environment:
      - EMQX_DASHBOARD__DEFAULT_PASSWORD=\${EMQX_DASHBOARD_PASSWORD:?defina_no_env}
    restart: always

  telemetry-server:
    build: .
    container_name: parvus_backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MQTT_URL=mqtt://emqx-broker:1883
    depends_on:
      - emqx-broker
    restart: always`
    },
    schema: {
      name: 'schema.sql',
      desc: 'DDL relacional com particionamento temporal',
      snippet: `-- Parvus Architecture SQL Schema // Time-Series Telemetry
CREATE TABLE IF NOT EXISTS iot_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_slug VARCHAR(64) UNIQUE NOT NULL,
  hardware_arch VARCHAR(32) NOT NULL,
  firmware_version VARCHAR(16) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS telemetry_frames (
  id BIGSERIAL,
  device_id UUID REFERENCES iot_devices(id),
  recorded_at TIMESTAMPTZ NOT NULL,
  rssi SMALLINT,
  battery_mv INT,
  payload_json JSONB NOT NULL,
  PRIMARY KEY (id, recorded_at)
) PARTITION BY RANGE (recorded_at);`
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(fileExamples[activeFile].snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="o-que-e-entregue" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Estrutura de Entrega
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            O que você recebe no pacote .ZIP.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed mb-6">
            Repositório completo com firmware C++ para PlatformIO, esquemáticos para Wokwi, driver WebSerial e contêineres Docker prontos para rodar.
          </p>
          <a
            href="#reel-engenharia-firmware"
            className="inline-flex items-center gap-2 text-xs font-mono text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-1)] border border-[var(--line-1)] hover:border-[var(--line-2)] px-4 py-1.5 rounded-full transition-all"
          >
            <Play size={11} fill="currentColor" className="text-[var(--fg-1)]" />
            <span>Ver filme: Firmware C++ & Interface (0:08)</span>
          </a>
        </div>

        {/* 2 Columns: File List + Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* File selector column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="border border-[var(--line-1)]/40 rounded-3xl bg-[var(--bg-1)] p-6 shadow-xs">
              <div className="pb-3 border-b border-[var(--line-1)]/40 mb-3">
                <span className="text-xs font-mono font-medium text-[var(--fg-2)]">
                  Arquivos do pacote .ZIP
                </span>
              </div>

              <div className="space-y-2 font-mono text-xs">
                {(Object.keys(fileExamples) as Array<keyof typeof fileExamples>).map((key) => {
                  const item = fileExamples[key];
                  const isActive = activeFile === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveFile(key)}
                      className={`w-full text-left p-3 rounded-2xl border transition-colors flex items-center justify-between cursor-pointer ${
                        isActive
                          ? 'bg-[var(--bg-2)] border-[var(--line-2)] text-[var(--fg-1)] font-semibold shadow-xs'
                          : 'bg-transparent border-transparent text-[var(--fg-3)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {key === 'firmware' && <FileCode size={15} className="shrink-0" />}
                        {key === 'wokwi' && <Layers size={15} className="shrink-0" />}
                        {key === 'webserial' && <Radio size={15} className="shrink-0" />}
                        {key === 'docker' && <Container size={15} className="shrink-0" />}
                        {key === 'schema' && <Database size={15} className="shrink-0" />}
                        <div className="truncate">
                          <div className="font-medium text-[var(--fg-1)]">
                            {item.name}
                          </div>
                          <div className="text-xs text-[var(--fg-3)] truncate font-sans">
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-[var(--fg-3)] ml-2">
                        {isActive ? '•' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Soberania notice */}
            <div className="p-5 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 text-xs text-[var(--fg-2)]">
              <div className="text-[var(--fg-1)] font-medium mb-1">
                Propriedade Intelectual &amp; Padrões Abertos
              </div>
              <p className="text-[var(--fg-3)] leading-relaxed">
                Código C++ padrão, Wokwi JSON, SQL DDL e Docker Compose sem dependência de nuvens fechadas e sem royalties.
              </p>
            </div>
          </div>

          {/* Code viewer column */}
          <div className="lg:col-span-7 border border-[var(--line-1)]/40 rounded-3xl bg-[var(--bg-1)] overflow-hidden flex flex-col justify-between shadow-xs">
            <div className="px-6 py-4 bg-[var(--bg-1)] border-b border-[var(--line-1)]/40 flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--fg-2)]">
                {fileExamples[activeFile].name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                icon={copied ? <Check size={12} className="text-[var(--ok)]" /> : <Copy size={12} />}
                className="rounded-full px-3.5 text-xs"
              >
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
            </div>

            <div className="p-6 overflow-x-auto text-xs font-mono leading-relaxed bg-[var(--bg-0)] text-[var(--fg-2)] max-h-[420px]">
              <pre>
                <code>{fileExamples[activeFile].snippet}</code>
              </pre>
            </div>

            <div className="px-6 py-4 bg-[var(--bg-1)] border-t border-[var(--line-1)]/40 flex items-center justify-between gap-3">
              <span className="text-xs text-[var(--fg-3)]">
                Compilável com PlatformIO.
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={onStartProject}
                icon={<ArrowRight size={12} />}
                className="rounded-full px-5 py-2 text-xs font-semibold shadow-xs"
              >
                Iniciar projeto
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
