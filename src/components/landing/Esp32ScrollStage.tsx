import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, CheckCircle2, Code2, Layers, Box } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StatusDot } from '../ui/StatusDot';
import { Esp32ModelViewer } from './Esp32ModelViewer';

interface Esp32ScrollStageProps {
  onUnlockHardware: () => void;
}

const CPP_FIRMWARE_CODE = `// Parvus Deterministic Firmware Engine // ESP32 Core
// PlatformIO / Arduino Framework Ready
#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include "HX711.h"

#define PIN_HX711_DT   21 // Canal de Dados Célula de Carga
#define PIN_HX711_SCK  22 // Pulso de Clock Mecatrônico
#define PIN_RELAY_IND  19 // Relé de Carga 220V AC
#define PIN_LED_STATUS 2  // Telemetria Onboard

HX711 scale;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WiFiClient espClient;
PubSubClient mqtt(espClient);

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAY_IND, OUTPUT);
  pinMode(PIN_LED_STATUS, OUTPUT);
  
  // Auditoria de Pinagem e Célula de Carga
  scale.begin(PIN_HX711_DT, PIN_HX711_SCK);
  scale.set_scale(2280.f);
  scale.tare();
  
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(WHITE);
  oled.setCursor(0, 0);
  oled.println("PARVUS IOT ONLINE");
  oled.display();
  
  WiFi.begin("REDE_CORPORATIVA", "CREDENCIAIS");
  while (WiFi.status() != WL_CONNECTED) {
    digitalWrite(PIN_LED_STATUS, !digitalRead(PIN_LED_STATUS));
    delay(50);
  }
  
  digitalWrite(PIN_LED_STATUS, HIGH);
  mqtt.setServer("broker.internal", 1883);
}

void loop() {
  if (!mqtt.connected()) reconnectMqtt();
  mqtt.loop();
  
  float weight = scale.get_units(5);
  if (weight > 400.0) {
    digitalWrite(PIN_RELAY_IND, HIGH); // Intertravamento de corte
  } else {
    digitalWrite(PIN_RELAY_IND, LOW);
  }
  delay(100);
}`;

export const Esp32ScrollStage: React.FC<Esp32ScrollStageProps> = ({ onUnlockHardware }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'3d' | 'circuit' | 'code'>('3d');
  const [isCircuitEnergized, setIsCircuitEnergized] = useState(false);
  const [displayedCode, setDisplayedCode] = useState('');

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const totalDist = rect.height - windowHeight;

    if (totalDist <= 0) return;

    const currentOffset = -rect.top;
    const progress = Math.min(1, Math.max(0, currentOffset / totalDist));
    setScrollProgress(progress);
    setIsCircuitEnergized(progress > 0.45);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    const charsToShow = Math.floor(scrollProgress * CPP_FIRMWARE_CODE.length);
    setDisplayedCode(CPP_FIRMWARE_CODE.substring(0, charsToShow));
  }, [scrollProgress]);

  const wire1Offset = Math.max(0, 100 - scrollProgress * 150);
  const wire2Offset = Math.max(0, 100 - (scrollProgress - 0.25) * 150);
  const wire3Offset = Math.max(0, 100 - (scrollProgress - 0.5) * 150);

  return (
    <section ref={containerRef} className="relative bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)] py-20">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge variant="neutral" size="sm" className="mb-4">
            Demonstração técnica interativa
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Da pinagem física ao firmware compilado
          </h2>
          <p className="text-base text-[var(--fg-2)] leading-relaxed">
            Role a página para observar o roteamento elétrico dos barramentos e a escrita do firmware em tempo real.
          </p>
        </div>

        {/* Interactive Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
          {/* Circuit / Code Viewer (Col 7) */}
          <div className="lg:col-span-7 border border-[var(--line-1)] rounded-lg bg-[var(--bg-1)] overflow-hidden flex flex-col justify-between">
            {/* Header / Tabs */}
            <div className="px-4 py-2.5 bg-[var(--bg-2)] border-b border-[var(--line-1)] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveTab('3d')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    activeTab === '3d'
                      ? 'bg-[var(--bg-3)] text-[var(--fg-1)] border border-[var(--line-3)]'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Box size={13} />
                  ESP32 3D Interativo
                </button>
                <button
                  onClick={() => setActiveTab('circuit')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'circuit'
                      ? 'bg-[var(--bg-3)] text-[var(--fg-1)] border border-[var(--line-3)]'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Layers size={13} />
                  Bancada esquemática
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'code'
                      ? 'bg-[var(--bg-3)] text-[var(--fg-1)] border border-[var(--line-3)]'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Code2 size={13} />
                  Firmware C++
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono">
                <StatusDot status={isCircuitEnergized ? 'ok' : 'idle'} />
                <span className="text-[var(--fg-3)]">
                  {isCircuitEnergized ? 'Energizado' : 'Aguardando fiação'}
                </span>
              </div>
            </div>

            {/* 3D WebGL ESP32 Viewer */}
            {activeTab === '3d' && (
              <div className="relative w-full h-[360px] min-h-[360px] bg-[var(--bg-0)] flex items-center justify-center overflow-hidden">
                <Esp32ModelViewer isEnergized={isCircuitEnergized} className="w-full h-full min-h-[360px]" />
              </div>
            )}

            {/* Circuit Diagram SVG */}
            {activeTab === 'circuit' && (
              <div className="relative w-full h-[320px] p-4 flex items-center justify-center bg-[var(--bg-0)]">
                <svg viewBox="0 0 800 460" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full select-none object-contain">
                  {/* Central ESP32 module */}
                  <g id="ESP32_MODULE" transform="translate(300, 50)">
                    <rect x="0" y="0" width="200" height="330" rx="8" fill="#0d1117" stroke="var(--line-2)" strokeWidth="1.5" />
                    <rect x="30" y="50" width="140" height="145" rx="4" fill="#21262d" stroke="var(--line-3)" strokeWidth="1" />
                    <text x="100" y="105" fill="#f0f6fc" fontSize="12" fontWeight="600" fontFamily="Geist Mono, monospace" textAnchor="middle">ESP32-WROOM</text>
                    <text x="100" y="125" fill="#8b949e" fontSize="11" fontFamily="Geist Mono, monospace" textAnchor="middle">Xtensa Dual-Core</text>
                    <rect x="68" y="316" width="64" height="14" rx="2" fill="#30363d" />
                  </g>

                  {/* Left Sensor (HX711) */}
                  <g id="HX711_MODULE" transform="translate(60, 180)">
                    <rect x="0" y="0" width="150" height="120" rx="6" fill="#0d1117" stroke="var(--line-2)" strokeWidth="1.5" />
                    <text x="75" y="45" fill="#f0f6fc" fontSize="12" fontWeight="600" fontFamily="Geist Mono, monospace" textAnchor="middle">HX711 ADC</text>
                    <text x="75" y="65" fill="#8b949e" fontSize="11" fontFamily="Geist Mono, monospace" textAnchor="middle">24-bit Balança</text>
                  </g>

                  {/* Right Actuator (Relay) */}
                  <g id="RELAY_MODULE" transform="translate(580, 180)">
                    <rect x="0" y="0" width="150" height="120" rx="6" fill="#0d1117" stroke="var(--line-2)" strokeWidth="1.5" />
                    <text x="75" y="45" fill="#f0f6fc" fontSize="12" fontWeight="600" fontFamily="Geist Mono, monospace" textAnchor="middle">Relé Opto 220V</text>
                    <text x="75" y="65" fill="#8b949e" fontSize="11" fontFamily="Geist Mono, monospace" textAnchor="middle">Intertravamento</text>
                  </g>

                  {/* Connecting Wires with stroke dashoffset animation (clean, no neon filters) */}
                  <path
                    d="M 210 215 H 255 V 195 H 300"
                    stroke="#ededed"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="200"
                    strokeDashoffset={wire1Offset * 2}
                  />
                  <path
                    d="M 210 245 H 265 V 230 H 300"
                    stroke="var(--ok)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="200"
                    strokeDashoffset={wire2Offset * 2}
                  />
                  <path
                    d="M 580 230 H 540 V 210 H 500"
                    stroke="var(--warn)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="200"
                    strokeDashoffset={wire3Offset * 2}
                  />
                </svg>
              </div>
            )}

            {/* Live Firmware Code Terminal */}
            {activeTab === 'code' && (
              <div className="relative w-full h-[320px] p-4 bg-[var(--bg-0)] overflow-y-auto font-mono text-xs text-[var(--fg-2)] leading-relaxed">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-[var(--line-1)] text-xs text-[var(--fg-3)]">
                  <span>src/firmware.cpp</span>
                  <span className="text-[var(--ok)]">{isCircuitEnergized ? 'Auditado' : 'Digitando...'}</span>
                </div>
                <pre className="select-text whitespace-pre-wrap">
                  <code>{displayedCode}</code>
                  <span className="inline-block w-1.5 h-3.5 bg-[var(--fg-1)] animate-pulse ml-0.5" />
                </pre>
              </div>
            )}

            {/* Bottom Status Ticker */}
            <div className="px-4 py-2 border-t border-[var(--line-1)] bg-[var(--bg-2)] flex items-center justify-between text-xs font-mono text-[var(--fg-3)]">
              <span className="truncate">Pinagem: DT ➔ GPIO 21 · SCK ➔ GPIO 22 · Relé ➔ GPIO 19</span>
              <span className="text-[var(--ok)] shrink-0 ml-2">Wokwi compatível</span>
            </div>
          </div>

          {/* Right Explanation & CTA Card (Col 5) */}
          <div className="lg:col-span-5 p-6 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
            <div>
              <Badge variant="neutral" size="sm" className="mb-4">
                Síntese mecatrônica
              </Badge>

              <h3 className="text-xl font-semibold text-[var(--fg-1)] mb-3 leading-snug">
                Precisão de engenharia determinística
              </h3>

              <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans mb-6">
                A Parvus valida tensões elétricas, audita conflitos de GPIO no ESP32, escreve rotinas assíncronas em C++ e exporta esquemáticos compatíveis com bancada e simulação virtual.
              </p>

              <div className="space-y-2.5 mb-6 text-xs text-[var(--fg-2)] font-mono">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={13} className={scrollProgress > 0.25 ? "text-[var(--ok)] shrink-0" : "text-[var(--fg-4)] shrink-0"} />
                  <span>Pinagem I2C e GPIOs livres de conflito de strapping</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={13} className={scrollProgress > 0.55 ? "text-[var(--ok)] shrink-0" : "text-[var(--fg-4)] shrink-0"} />
                  <span>Firmware C++ com telemetria MQTT e intertravamento</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={13} className={scrollProgress > 0.85 ? "text-[var(--ok)] shrink-0" : "text-[var(--fg-4)] shrink-0"} />
                  <span>Topologia Wokwi e mapa de fiação gerados</span>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center"
              onClick={onUnlockHardware}
              icon={<ArrowRight size={14} />}
            >
              Iniciar síntese de firmware
            </Button>
          </div>
        </div>

        {/* Footnote */}
        <div className="flex items-center justify-between text-xs font-mono text-[var(--fg-3)] pt-3 border-t border-[var(--line-1)]">
          <span>ESP32 Xtensa 240MHz · Wokwi Ready</span>
          <span>Código C++ 100% de sua propriedade</span>
        </div>
      </div>
    </section>
  );
};
