import React, { useEffect, useRef, useState } from 'react';
import { Cpu, Zap, ArrowRight, CheckCircle2, ShieldCheck, Terminal, Sparkles, Activity } from 'lucide-react';

interface Esp32ScrollStageProps {
  onUnlockHardware: () => void;
}

const CPP_FIRMWARE_CODE = `// ==========================================
// RVUS MECATRONIC AUTO-SYNTHESIS // ESP32 CORE
// FIRMWARE C++ // PLATFORMIO / ARDUINO READY
// ==========================================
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
  
  // Inicialização do Display OLED I2C
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(WHITE);
  oled.setCursor(0, 0);
  oled.println("RVUS IOT 4.0 ONLINE");
  oled.display();
  
  // Conexão Segura ao Cluster MQTT Rvus
  WiFi.begin("RVUS_INDUSTRIAL_AP", "SECRET_KEY");
  while (WiFi.status() != WL_CONNECTED) {
    digitalWrite(PIN_LED_STATUS, !digitalRead(PIN_LED_STATUS));
    delay(50);
  }
  
  digitalWrite(PIN_LED_STATUS, HIGH);
  mqtt.setServer("broker.rvus.io", 1883);
}

void loop() {
  if (!mqtt.connected()) reconnectMqtt();
  mqtt.loop();
  
  float peso_kg = scale.get_units(5);
  char payload[128];
  snprintf(payload, sizeof(payload),
    "{\\"device\\":\\"ESP32_RVUS_01\\",\\"peso_kg\\":%.2f,\\"rssi\\":%d,\\"status\\":\\"HEALTHY\\"}",
    peso_kg, WiFi.RSSI());
    
  mqtt.publish("rvus/telemetry/balanca", payload);
  
  // Intertravamento de Segurança Automatizado
  if (peso_kg > 400.0) {
    digitalWrite(PIN_RELAY_IND, HIGH); // Ativa alarme de sobrecarga
  } else {
    digitalWrite(PIN_RELAY_IND, LOW);
  }
  delay(100);
}`;

export const Esp32ScrollStage: React.FC<Esp32ScrollStageProps> = ({ onUnlockHardware }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalScrollable = rect.height - windowHeight;
      if (totalScrollable <= 0) return;

      const currentScroll = -rect.top;
      const rawProgress = Math.max(0, Math.min(1, currentScroll / totalScrollable));
      setScrollProgress(rawProgress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const progressPct = Math.round(scrollProgress * 100);

  // Dynamic code typing calculation
  const codeCharsToShow = Math.floor(CPP_FIRMWARE_CODE.length * Math.min(1, scrollProgress * 1.25));
  const displayedCode = CPP_FIRMWARE_CODE.slice(0, codeCharsToShow);

  // Wire animation parameters (strokeDashoffset based on progress)
  const wire1Offset = Math.max(0, 100 - scrollProgress * 130);
  const wire2Offset = Math.max(0, 100 - scrollProgress * 120);
  const wire3Offset = Math.max(0, 100 - scrollProgress * 110);
  const isCircuitEnergized = scrollProgress > 0.72;

  return (
    <section 
      id="simulador-esp32"
      ref={containerRef} 
      className="relative min-h-[300vh] bg-[#030305] text-white"
    >
      {/* Sticky Stage Scene */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between overflow-hidden px-4 sm:px-8 py-6 z-10">
        
        {/* Top Stage Bar */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between z-20 pb-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <div className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
              SÍNTESE MECATRÔNICA // SCROLL-LOCK INTERATIVO ESP32
            </div>
            <div className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 border border-white/10 text-zinc-400">
              PROCESSO: {progressPct}% CONCLUÍDO
            </div>
          </div>

          {/* Interactive Scrubber Slider for immediate exploration */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-zinc-400 hidden md:inline">Gire o scroll ou arraste:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={scrollProgress}
              onChange={(e) => setScrollProgress(parseFloat(e.target.value))}
              className="w-32 sm:w-48 accent-amber-500 cursor-pointer h-1.5 bg-zinc-800 rounded-lg"
            />
            <span className="font-mono text-xs font-bold text-amber-400 min-w-[3ch]">
              {progressPct}%
            </span>
          </div>
        </div>

        {/* Main Stage Arena: Left SVG & Terminal + Right Floating Card */}
        <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-4 overflow-hidden">
          
          {/* Left Arena (Col 1-7): SVG Circuit Diagram & Live Code Terminal */}
          <div className="lg:col-span-7 h-full flex flex-col justify-center relative">
            
            {/* Background Live Typing Code Terminal */}
            <div className="absolute inset-0 bg-[#06070B]/90 border border-white/[0.07] rounded-3xl p-4 sm:p-6 overflow-hidden pointer-events-none shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.05] mb-3 opacity-60">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-amber-400" />
                  <span className="text-[10px] font-mono text-zinc-400">firmware_esp32_autonomo.cpp</span>
                </div>
                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {isCircuitEnergized ? 'COMPILADO 100%' : 'DIGITANDO FIRMWARE...'}
                </span>
              </div>
              <pre className="font-mono text-[9px] sm:text-[11px] text-zinc-400/75 leading-tight overflow-hidden select-none">
                <code>{displayedCode}</code>
                <span className="inline-block w-2 h-3.5 bg-amber-400 animate-pulse ml-0.5" />
              </pre>
            </div>

            {/* Foreground Live Hardware SVG Circuit (ESP32 + Sensors + Wires) */}
            <div className="relative z-10 w-full h-[320px] sm:h-[420px] flex items-center justify-center p-2">
              <svg 
                viewBox="0 0 800 520" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-[0_20px_50px_rgba(0,0,0,0.9)] select-none"
              >
                <defs>
                  <filter id="neonGlowCyan" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="neonGlowOrange" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <linearGradient id="pcbBody" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#141820" />
                    <stop offset="100%" stopColor="#0B0D12" />
                  </linearGradient>
                  <linearGradient id="shieldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8A939E" />
                    <stop offset="50%" stopColor="#CAD1D9" />
                    <stop offset="100%" stopColor="#6E7681" />
                  </linearGradient>
                </defs>

                {/* ============================================================== */}
                {/* 1. CENTRAL MICROCONTROLLER: ESP32-WROOM-32                    */}
                {/* ============================================================== */}
                <g id="ESP32_MODULE" transform="translate(290, 90)">
                  {/* Black Matte PCB Board */}
                  <rect x="0" y="0" width="220" height="340" rx="10" fill="url(#pcbBody)" stroke="#30363D" strokeWidth="2" />

                  {/* Corner Mounting Holes */}
                  <circle cx="16" cy="16" r="6" fill="#030305" stroke="#F59E0B" strokeWidth="1" />
                  <circle cx="204" cy="16" r="6" fill="#030305" stroke="#F59E0B" strokeWidth="1" />
                  <circle cx="16" cy="324" r="6" fill="#030305" stroke="#F59E0B" strokeWidth="1" />
                  <circle cx="204" cy="324" r="6" fill="#030305" stroke="#F59E0B" strokeWidth="1" />

                  {/* Onboard PCB Inverted-F Trace Antenna (Copper/Amber) */}
                  <path 
                    d="M 50 12 H 170 V 38 H 155 V 22 H 140 V 38 H 125 V 22 H 110 V 38 H 95 V 22 H 80 V 38 H 65 V 22 H 50 Z" 
                    fill="#D97706" 
                    opacity="0.9"
                  />

                  {/* Metal RF Shielding Can */}
                  <rect x="35" y="55" width="150" height="150" rx="4" fill="url(#shieldMetal)" stroke="#D0D7DE" strokeWidth="1" />
                  <text x="110" y="115" fill="#1F2328" fontSize="12" fontWeight="bold" fontFamily="monospace" textAnchor="middle">ESP-WROOM-32</text>
                  <text x="110" y="132" fill="#32383F" fontSize="8" fontFamily="monospace" textAnchor="middle">RVUS NEURAL ENGINE</text>
                  <text x="110" y="146" fill="#57606A" fontSize="7" fontFamily="monospace" textAnchor="middle">CE 2AC7Z-ESPWROOM32</text>

                  {/* USB-C Connector */}
                  <rect x="75" y="325" width="70" height="20" rx="3" fill="#D0D7DE" stroke="#57606A" strokeWidth="1.5" />
                  <rect x="85" y="333" width="50" height="8" rx="2" fill="#0D1117" />

                  {/* Left GPIO Header Pins */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <g key={`lpin-${i}`} transform={`translate(8, ${75 + i * 16})`}>
                      <rect x="0" y="0" width="12" height="10" rx="1.5" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" />
                      <circle cx="6" cy="5" r="2.2" fill="#030305" />
                    </g>
                  ))}

                  {/* Right GPIO Header Pins */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <g key={`rpin-${i}`} transform={`translate(200, ${75 + i * 16})`}>
                      <rect x="0" y="0" width="12" height="10" rx="1.5" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" />
                      <circle cx="6" cy="5" r="2.2" fill="#030305" />
                    </g>
                  ))}

                  {/* Onboard Status LEDs */}
                  <circle cx="50" cy="235" r="4" fill={isCircuitEnergized ? "#EF4444" : "#451A1A"} />
                  <text x="50" y="250" fill="#8B949E" fontSize="7" fontFamily="monospace" textAnchor="middle">PWR</text>

                  {/* GPIO 2 User Telemetry LED (Pulses Cyan when energized) */}
                  <circle 
                    cx="170" 
                    cy="235" 
                    r="4" 
                    fill={isCircuitEnergized ? "#06B6D4" : "#164E63"} 
                    className={isCircuitEnergized ? "animate-pulse" : ""}
                    filter={isCircuitEnergized ? "url(#neonGlowCyan)" : undefined}
                  />
                  <text x="170" y="250" fill="#8B949E" fontSize="7" fontFamily="monospace" textAnchor="middle">D2/IO</text>
                </g>

                {/* ============================================================== */}
                {/* 2. PERIPHERAL 1: SENSOR DE PRESSÃO / CARGA HX711 (Top Left)    */}
                {/* ============================================================== */}
                <g id="SENSOR_HX711" transform="translate(40, 60)">
                  <rect x="0" y="0" width="160" height="110" rx="8" fill="#121820" stroke="#06B6D4" strokeWidth="1.5" />
                  <text x="80" y="26" fill="#06B6D4" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">CÉLULA DE CARGA</text>
                  <text x="80" y="42" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="middle">MÓDULO HX711 24-BIT</text>

                  {/* Strain Gauge Micro-Graphic */}
                  <path d="M 30 65 Q 55 50 80 65 T 130 65" stroke="#38BDF8" strokeWidth="2" fill="none" />
                  <circle cx="80" cy="65" r="5" fill="#0284C7" />

                  {/* Terminal Pin Pads on right edge */}
                  <rect x="150" y="70" width="14" height="8" fill="#F59E0B" rx="1" />
                  <text x="142" y="77" fill="#CBD5E1" fontSize="7" fontFamily="monospace" textAnchor="end">DT</text>
                  <rect x="150" y="85" width="14" height="8" fill="#F59E0B" rx="1" />
                  <text x="142" y="92" fill="#CBD5E1" fontSize="7" fontFamily="monospace" textAnchor="end">SCK</text>
                </g>

                {/* ============================================================== */}
                {/* 3. PERIPHERAL 2: RELÉ INDUSTRIAL 5V/220V (Bottom Left)         */}
                {/* ============================================================== */}
                <g id="MODULE_RELAY" transform="translate(40, 290)">
                  <rect x="0" y="0" width="160" height="130" rx="8" fill="#10141D" stroke="#10B981" strokeWidth="1.5" />
                  <rect x="25" y="20" width="110" height="60" rx="4" fill="#0284C7" stroke="#38BDF8" strokeWidth="1" />
                  <text x="80" y="45" fill="#FFFFFF" fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">SONGLE RELAY</text>
                  <text x="80" y="58" fill="#E0F2FE" fontSize="8" fontFamily="monospace" textAnchor="middle">10A 250VAC</text>

                  {/* Indicator LED */}
                  <circle 
                    cx="40" 
                    cy="98" 
                    r="4" 
                    fill={isCircuitEnergized ? "#10B981" : "#064E3B"}
                    filter={isCircuitEnergized ? "url(#neonGlowCyan)" : undefined}
                  />
                  <text x="50" y="101" fill="#94A3B8" fontSize="8" fontFamily="monospace">STATUS RELÉ</text>

                  {/* Input Pin */}
                  <rect x="150" y="95" width="14" height="8" fill="#F59E0B" rx="1" />
                  <text x="142" y="102" fill="#CBD5E1" fontSize="7" fontFamily="monospace" textAnchor="end">IN</text>
                </g>

                {/* ============================================================== */}
                {/* 4. PERIPHERAL 3: DISPLAY OLED SSD1306 (Right Side)             */}
                {/* ============================================================== */}
                <g id="DISPLAY_OLED" transform="translate(590, 160)">
                  <rect x="0" y="0" width="170" height="150" rx="8" fill="#0F131A" stroke="#F59E0B" strokeWidth="1.5" />
                  {/* OLED Screen Area */}
                  <rect x="15" y="25" width="140" height="85" rx="3" fill="#000000" stroke="#334155" strokeWidth="1" />
                  
                  {isCircuitEnergized ? (
                    <g transform="translate(25, 45)">
                      <text x="0" y="0" fill="#06B6D4" fontSize="9" fontWeight="bold" fontFamily="monospace">RVUS IoT 4.0</text>
                      <text x="0" y="16" fill="#FDE047" fontSize="13" fontWeight="bold" fontFamily="monospace">124.5 kg</text>
                      <text x="0" y="32" fill="#10B981" fontSize="8" fontFamily="monospace">MQTT: CONECTADO</text>
                      <text x="0" y="46" fill="#94A3B8" fontSize="7" fontFamily="monospace">PIN D21/D22 OK</text>
                    </g>
                  ) : (
                    <text x="85" y="70" fill="#475569" fontSize="8" fontFamily="monospace" textAnchor="middle">[AGUARDANDO FIO]</text>
                  )}

                  {/* Pins on left edge */}
                  <rect x="-8" y="105" width="12" height="8" fill="#F59E0B" rx="1" />
                  <text x="10" y="112" fill="#CBD5E1" fontSize="7" fontFamily="monospace">SDA</text>
                  <rect x="-8" y="120" width="12" height="8" fill="#F59E0B" rx="1" />
                  <text x="10" y="127" fill="#CBD5E1" fontSize="7" fontFamily="monospace">SCL</text>
                </g>

                {/* ============================================================== */}
                {/* 5. DYNAMIC ELECTRICAL TRACES & WIRES (Drawn Live with Scroll!) */}
                {/* ============================================================== */}

                {/* Wire 1: Sensor DT to ESP32 Pin GPIO 21 (Laser Cyan) */}
                <path
                  d="M 204 135 H 250 V 235 H 298"
                  stroke="#06B6D4"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="250"
                  strokeDashoffset={wire1Offset * 2.5}
                  filter={isCircuitEnergized ? "url(#neonGlowCyan)" : undefined}
                />

                {/* Wire 2: Relay IN to ESP32 Pin GPIO 19 (Neon Green) */}
                <path
                  d="M 204 388 H 260 V 300 H 298"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="250"
                  strokeDashoffset={wire2Offset * 2.5}
                  filter={isCircuitEnergized ? "url(#neonGlowCyan)" : undefined}
                />

                {/* Wire 3: OLED SDA to ESP32 Right Pin Header (Warm Amber) */}
                <path
                  d="M 582 270 H 540 V 235 H 510"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="250"
                  strokeDashoffset={wire3Offset * 2.5}
                  filter={isCircuitEnergized ? "url(#neonGlowOrange)" : undefined}
                />
              </svg>
            </div>
          </div>

          {/* Right Arena (Col 8-12): Floating Card with Aggressive Typography & CTA */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="bg-[#0C0D14]/90 border border-white/[0.08] hover:border-amber-500/40 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] transition-all">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-6">
                <Sparkles size={13} />
                SÍNTESE COMPLETA DE HARDWARE
              </div>

              {/* Aggressive Quote / Headline */}
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug font-display mb-4">
                "Tá vendo? É assim que funciona aqui no Rvus. A sua palavra vira circuito físico, pinagem auditada e código compilado na sua frente."
              </h3>

              {/* Explanatory Technical Notes */}
              <p className="text-sm text-zinc-300 leading-relaxed font-sans mb-6">
                Nada de simulações abstratas ou placeholders. O Rvus calcula as correntes de carga, audita conflitos de GPIOs no ESP32, escreve as rotinas assíncronas em C++ e gera o esquemático elétrico pronto para você ligar seus sensores na bancada sem queimar placas.
              </p>

              {/* Status Checklist */}
              <div className="space-y-2.5 mb-8 font-mono text-xs">
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <CheckCircle2 size={16} className={scrollProgress > 0.3 ? "text-emerald-400" : "text-zinc-600"} />
                  <span>Pinagem I2C & GPIOs auditadas sem conflito</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <CheckCircle2 size={16} className={scrollProgress > 0.6 ? "text-emerald-400" : "text-zinc-600"} />
                  <span>Firmware C++ com MQTT & Intertravamento de Segurança</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <CheckCircle2 size={16} className={scrollProgress > 0.9 ? "text-emerald-400" : "text-zinc-600"} />
                  <span>Bill of Materials (BOM) & Mapa de Fiação gerados</span>
                </div>
              </div>

              {/* Magnetic Pulsing CTA Button */}
              <button
                onClick={onUnlockHardware}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(245,158,11,0.35)] hover:shadow-[0_0_40px_rgba(245,158,11,0.55)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Zap size={18} fill="currentColor" />
                CRIAR CONTA E DESBLOQUEAR O GERADOR HARDWARE AGORA
                <ArrowRight size={16} />
              </button>

            </div>
          </div>

        </div>

        {/* Bottom Stage Footnote */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-2 border-t border-white/[0.04]">
          <span>ESP32-D0WDQ6-V3 // DUAL-CORE XTENSA 240MHZ // WOKWI COMPATIBLE</span>
          <span>100% CÓDIGO NATIVO C++ SEM LOCK-IN</span>
        </div>

      </div>
    </section>
  );
};
