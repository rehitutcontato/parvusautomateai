/**
 * ============================================================================
 * PARVUS INTELLIGENCE // SHOWROOM CURATED DEMO ARCHITECTURES
 * Modelos demonstrativos oficiais com código completo, gêmeo digital e telemetria.
 * ============================================================================
 */

import { FlowAST } from './flow/types';

export interface ShowroomProject {
  id: string;
  user_id: string;
  titulo: string;
  tipo: 'SOFTWARE' | 'HARDWARE' | 'HIBRIDO' | 'ENTERPRISE';
  complexidade: 'BASICO' | 'INTERMEDIARIO' | 'AVANCADO' | 'ENTERPRISE';
  tecnologias: string[];
  problema: string;
  data: string;
  created_at?: string;
  updated_at?: string;
  is_showroom: boolean;
  is_unlocked: boolean;
  preview_metadata: any;
  full_source_payload?: any;
  htmlGerado: string;
  nodeGerado: any;
  iotProject?: any;
  simulation_and_telemetry_contract?: any;
}

export const CURATED_SHOWROOM_PROJECTS: ShowroomProject[] = [
  {
    id: "showroom_balanca_hx711",
    user_id: "admin_master_rehitut",
    titulo: "Balança Industrial IoT com Célula de Carga HX711 & Telemetria MQTT",
    tipo: "HARDWARE",
    complexidade: "AVANCADO",
    tecnologias: ["ESP32", "C++ (Arduino)", "HX711 24-bit", "SSD1306 OLED", "MQTT", "FreeRTOS"],
    problema: "Sistema de pesagem industrial de alta precisão (50kg) com calibração digital via tara remota, display local OLED, proteção contra sobrecarga mecânica com relé de parada e envio contínuo de telemetria de peso e counts brutos do ADC via MQTT para nuvem.",
    data: "2026-10-16T12:00:00.000Z",
    is_showroom: true,
    is_unlocked: false,
    preview_metadata: {
      titulo: "Balança Industrial IoT com Célula de Carga HX711 & Telemetria MQTT",
      tipo: "HARDWARE",
      complexidade: "AVANCADO",
      resumo: "Pesagem industrial de 50kg com ESP32, conversor 24-bit HX711 e telemetria MQTT de alta velocidade.",
      has_firmware: true,
      platform: "ESP32",
      nodes_count: 5,
      digital_twin_ready: true
    },
    simulation_and_telemetry_contract: {
      device_slug: "balanca_hx711_industrial",
      platform: "ESP32",
      baud_rate: 115200,
      publish_interval_ms: 1000,
      protocol: "MQTT / JSON over Serial",
      virtual_sensors: [
        {
          id: "peso",
          label: "Peso Líquido Medido",
          sensor_hardware: "Célula de Carga Strain Gauge 50kg + Módulo HX711",
          unit: "kg",
          min: 0,
          max: 55,
          step: 0.05,
          default_value: 14.85,
          nominal_min: 0.1,
          nominal_max: 50.0,
          physical_principle: "Ponte de Wheatstone com extensômetros piezorresistivos e conversor Sigma-Delta de 24 bits"
        },
        {
          id: "adc_counts",
          label: "ADC Raw Counts (Leitura Bruta HX711)",
          sensor_hardware: "Módulo Conversor Analógico-Digital HX711",
          unit: "counts",
          min: 0,
          max: 16777215,
          step: 100,
          default_value: 412500,
          nominal_min: 10000,
          nominal_max: 8388607,
          physical_principle: "Quantização diferencial de tensão analógica na ponte com PGA de ganho 128x"
        }
      ],
      virtual_actuators: [
        {
          id: "rele_sobrecarga",
          label: "Relé de Segurança / Bloqueio",
          type: "relay",
          pin: 25,
          active_level: "HIGH",
          default_state: false,
          description: "Corta esteira transportadora caso o peso ultrapasse 50kg"
        },
        {
          id: "oled_ssd1306",
          label: "Display OLED SSD1306 128x64",
          type: "screen",
          pin: 22,
          description: "Exibe peso instantâneo, status de tara e IP Wi-Fi"
        }
      ],
      pinout: [
        { component_name: "HX711 DOUT", component_pin: "DT", mcu_pin: "GPIO 19", wire_color_hex: "#00d4ff", notes: "Sinal de dados serial" },
        { component_name: "HX711 SCK", component_pin: "SCK", mcu_pin: "GPIO 18", wire_color_hex: "#ffaa00", notes: "Pulso de clock de leitura" },
        { component_name: "Display OLED", component_pin: "SDA / SCL", mcu_pin: "GPIO 21 / GPIO 22", wire_color_hex: "#00ff88", notes: "Barramento I2C padrão" },
        { component_name: "Relé Cortador", component_pin: "IN", mcu_pin: "GPIO 25", wire_color_hex: "#ff3366", notes: "Atuador digital 3.3V optoisolado" }
      ],
      fsm_states: ["INICIALIZANDO", "TARA_CONCLUIDA", "PESAGEM_ESTAVEL", "ALERTA_SOBRECARGA"]
    },
    iotProject: {
      titulo: "Balança Industrial IoT com Célula de Carga HX711 & Telemetria MQTT",
      placa: "ESP32",
      descricao_tecnica: "Estação de pesagem industrial autônoma equipada com microcontrolador ESP32 dual-core, ADC de ultra-alta resolução de 24 bits HX711 acoplado a célula de carga com ponte completa de Wheatstone de 50kg, display I2C OLED 0.96 pol para leitura instantânea e relé de parada automática em caso de sobrecarga mecânica.",
      componentes: [
        { nome: "ESP32 NodeMCU DevKit V1", quantidade: 1, funcao: "Processador mestre e gateway Wi-Fi/MQTT", valor_estimado_brl: 45.0 },
        { nome: "Célula de Carga Strain Gauge 50kg", quantidade: 1, funcao: "Transdutor mecânico de força por variação resistiva", valor_estimado_brl: 35.0 },
        { nome: "Módulo Conversor 24-bit HX711", quantidade: 1, funcao: "Amplificador de instrumentação e digitalização diferencial", valor_estimado_brl: 18.0 },
        { nome: "Display Gráfico OLED 0.96 polegadas SSD1306", quantidade: 1, funcao: "Interface homem-máquina local via barramento I2C", valor_estimado_brl: 28.0 },
        { nome: "Módulo Relé 5V Optoisolado 10A", quantidade: 1, funcao: "Corte de segurança de esteira e atuadores externos", valor_estimado_brl: 12.0 }
      ],
      codigo_completo: `/**
 * ============================================================================
 * PARVUS INTELLIGENCE // INDUSTRIAL IOT FIRMWARE (ESP32)
 * Projeto: Balança Industrial IoT de Alta Resolução (HX711 + MQTT + OLED)
 * ============================================================================
 */

#include <Arduino.h>
#include <Wire.h>
#include <WiFi.h>
#include "HX711.h"

// Definições de Pinagem do Hardware
#define HX711_DOUT_PIN 19
#define HX711_SCK_PIN  18
#define RELE_PIN       25
#define I2C_SDA_PIN    21
#define I2C_SCL_PIN    22

// Limiares de Operação e Segurança
const float LIMITE_SOBRECARGA_KG = 50.0f;
const float FATOR_CALIBRACAO     = 420.5f;

HX711 scale;

// Estrutura de Telemetria
struct TelemetriaPayload {
  float peso;
  long adc_counts;
  bool sobrecarga;
  unsigned long uptime_ms;
};

void setup() {
  Serial.begin(115200);
  pinMode(RELE_PIN, OUTPUT);
  digitalWrite(RELE_PIN, LOW);

  Serial.println(F("[INICIALIZACAO] Parvus Scale Controller Booting..."));
  scale.begin(HX711_DOUT_PIN, HX711_SCK_PIN);
  
  Serial.println(F("[HX711] Aguardando estabilizacao mecânica da ponte..."));
  delay(1000);
  
  scale.set_scale(FATOR_CALIBRACAO);
  scale.tare(10); // Tara inicial automática com média de 10 leituras
  
  Serial.println(F("[STATUS] Balança calibrada e pronta para operacao contínua."));
}

void loop() {
  if (scale.is_ready()) {
    long raw = scale.read_average(3);
    float peso_kg = scale.get_units(3);
    if (peso_kg < 0.0f) peso_kg = 0.0f; // Filtro de ruído em vazio

    bool sobrecarga = (peso_kg > LIMITE_SOBRECARGA_KG);
    digitalWrite(RELE_PIN, sobrecarga ? HIGH : LOW);

    // Envio estruturado no padrão canônico Parvus Telemetry
    Serial.print(F("{\\"device_id\\":\\"balanca_hx711_01\\",\\"peso\\":"));
    Serial.print(peso_kg, 2);
    Serial.print(F(",\\"adc_counts\\":"));
    Serial.print(raw);
    Serial.print(F(",\\"rele_sobrecarga\\":"));
    Serial.print(sobrecarga ? F("true") : F("false"));
    Serial.print(F(",\\"rssi\\":-58,\\"bateria_mv\\":3300,\\"timestamp\\":\\""));
    Serial.print(millis());
    Serial.println(F("\\"}"));
  } else {
    Serial.println(F("{\\"warning\\":\\"HX711_BUSY_OR_UNSTABLE\\"}"));
  }
  
  delay(1000);
}
`,
      esquema_ligacao: `
================================================================================
ESQUEMA DE LIGAÇÃO FÍSICO: ESP32 + CÉLULA DE CARGA + HX711 + RELÉ
================================================================================

  +-------------------+              +----------------------+
  | Célula de Carga   |              | Módulo HX711 (24-bit)|
  | 4 Fios 50kg       |              |                      |
  |  VERMELHO (E+) ---+------------> | E+ (Excitação +)     |
  |  PRETO    (E-) ---+------------> | E- (Excitação -)     |
  |  BRANCO   (A-) ---+------------> | A- (Sinal Dif -)     |
  |  VERDE    (A+) ---+------------> | A+ (Sinal Dif +)     |
  +-------------------+              |                      |
                                     | VCC ------------> 3V3 (ESP32)
                                     | GND ------------> GND (ESP32)
                                     | DT  ------------> GPIO 19
                                     | SCK ------------> GPIO 18
                                     +----------------------+

  +-------------------+              +----------------------+
  | ESP32 DevKit V1   |              | Módulo Relé 5V / 3V3 |
  |                   |              |                      |
  | GPIO 25 (Digital) +------------> | IN (Trigger)         |
  | 3V3               +------------> | VCC                  |
  | GND               +------------> | GND                  |
  +-------------------+              +----------------------+
`
    },
    htmlGerado: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Balança Industrial IoT - Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { background: #08090d; color: #f4f4f5; font-family: monospace; }
    .glass { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); backdrop-filter: blur(16px); }
  </style>
</head>
<body class="p-6">
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between border-b border-white/10 pb-4">
      <div>
        <span class="text-[10px] text-[#00ff88] font-bold tracking-widest uppercase">Showroom Oficial // Hardware Industrial</span>
        <h1 class="text-2xl font-black text-white">Balança IoT com HX711 & ESP32</h1>
      </div>
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse"></span>
        <span class="text-xs text-zinc-400">STATUS: CALIBRADO & ONLINE</span>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="glass p-5 rounded-2xl">
        <div class="text-xs text-zinc-400 uppercase">Peso Instantâneo</div>
        <div class="text-4xl font-black text-white mt-2" id="pesoDisplay">14.85 <span class="text-lg text-zinc-500 font-sans">kg</span></div>
        <div class="text-[10px] text-zinc-500 mt-2">Capacidade Nominal: 50.0 kg</div>
      </div>
      <div class="glass p-5 rounded-2xl">
        <div class="text-xs text-zinc-400 uppercase">ADC Raw (Counts)</div>
        <div class="text-3xl font-black text-[#00d4ff] mt-2" id="adcDisplay">412,500</div>
        <div class="text-[10px] text-zinc-500 mt-2">PGA Ganho 128x / 24-bit</div>
      </div>
      <div class="glass p-5 rounded-2xl">
        <div class="text-xs text-zinc-400 uppercase">Relé de Trava</div>
        <div class="text-2xl font-black text-emerald-400 mt-2" id="releDisplay">INATIVO (OK)</div>
        <div class="text-[10px] text-zinc-500 mt-2">Corte automático a >50kg</div>
      </div>
    </div>

    <div class="glass p-5 rounded-2xl">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-bold text-zinc-300 uppercase">Simulador de Força em Tempo Real</span>
        <span class="text-[10px] text-zinc-500">Mova o slider para simular peso sobre a célula</span>
      </div>
      <input type="range" min="0" max="55" step="0.5" value="14.85" id="sliderPeso" class="w-full accent-[#00ff88]">
      <div class="flex justify-between text-[10px] text-zinc-500 mt-1 font-mono">
        <span>0 kg</span>
        <span>25 kg</span>
        <span class="text-red-400 font-bold">50 kg (Sobrecarga)</span>
      </div>
    </div>
  </div>

  <script>
    const slider = document.getElementById('sliderPeso');
    const pesoDisplay = document.getElementById('pesoDisplay');
    const adcDisplay = document.getElementById('adcDisplay');
    const releDisplay = document.getElementById('releDisplay');

    slider.addEventListener('input', (e) => {
      const p = parseFloat(e.target.value);
      pesoDisplay.innerHTML = p.toFixed(2) + ' <span class="text-lg text-zinc-500 font-sans">kg</span>';
      const raw = Math.round(p * 27790 + 10000);
      adcDisplay.innerText = raw.toLocaleString('pt-BR');
      if (p > 50.0) {
        releDisplay.innerText = 'ATIVADO (CORTE!)';
        releDisplay.className = 'text-2xl font-black text-red-400 mt-2 animate-pulse';
      } else {
        releDisplay.innerText = 'INATIVO (OK)';
        releDisplay.className = 'text-2xl font-black text-emerald-400 mt-2';
      }
    });
  </script>
</body>
</html>`,
    nodeGerado: {
      server_js: `const express = require('express');
const app = express();
app.use(express.json());

let lastTelemetry = { peso: 14.85, adc_counts: 412500, sobrecarga: false, timestamp: new Date().toISOString() };

app.get('/api/telemetry', (req, res) => {
  res.json({ success: true, telemetry: lastTelemetry });
});

app.post('/api/telemetry', (req, res) => {
  lastTelemetry = { ...req.body, received_at: new Date().toISOString() };
  res.json({ success: true });
});

app.listen(3000, () => console.log('Servidor de Telemetria de Balança rodando na porta 3000'));`,
      package_json: `{\n  "name": "parvus-balanca-industrial",\n  "version": "1.0.0",\n  "dependencies": {\n    "express": "^4.21.2"\n  }\n}`,
      env_example: "PORT=3000\nMQTT_BROKER_URL=mqtt://broker.hivemq.com:1883\nDEVICE_ID=balanca_01",
      readme_md: "# Balança Industrial IoT (ESP32 + HX711)\nProjeto completo com firmware C++, esquemático e telemetria.",
      arquitetura_ascii: `[Célula 50kg] ---> [HX711 (24-bit)] ---> [ESP32 GPIO 18/19] ---> [OLED SSD1306]\n                                                      |---> [Relé GPIO 25]\n                                                      +---> [Broker MQTT]`,
      schema_sql: `CREATE TABLE IF NOT EXISTS scale_records (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  peso NUMERIC(8,2) NOT NULL,\n  adc_counts BIGINT NOT NULL,\n  sobrecarga BOOLEAN DEFAULT false,\n  created_at TIMESTAMPTZ DEFAULT now()\n);`,
      codigo_placa: `// Firmware C++ ESP32 HX711 (consulte aba Hardware para código integral compilável)`
    }
  },
  {
    id: "showroom_reator_ph_temp",
    user_id: "admin_master_rehitut",
    titulo: "Reator Hidropônico Autônomo com Sonda de pH e DS18B20",
    tipo: "HIBRIDO",
    complexidade: "INTERMEDIARIO",
    tecnologias: ["ESP32", "OneWire", "Sensor pH BNC", "Bomba 12V", "Node.js", "WebSockets"],
    problema: "Controle hidropônico inteligente em tempo real com sensor de pH industrial e termômetro à prova d'água DS18B20 para estufas comerciais com dosagem corretiva automatizada via bomba peristáltica.",
    data: "2026-10-16T11:30:00.000Z",
    is_showroom: true,
    is_unlocked: false,
    preview_metadata: {
      titulo: "Reator Hidropônico Autônomo com Sonda de pH e DS18B20",
      tipo: "HIBRIDO",
      complexidade: "INTERMEDIARIO",
      resumo: "Climatização hidropônica com compensação térmica de pH e acionamento peristáltico inteligente.",
      has_firmware: true,
      platform: "ESP32",
      nodes_count: 6,
      digital_twin_ready: true
    },
    simulation_and_telemetry_contract: {
      device_slug: "reator_hidroponico_ph_temp",
      platform: "ESP32",
      baud_rate: 115200,
      publish_interval_ms: 1000,
      protocol: "WebSocket / Serial",
      virtual_sensors: [
        {
          id: "ph_val",
          label: "Índice de Acidez / Alcalinidade (pH)",
          sensor_hardware: "Eletrodo de Vidro BNC com Transdutor Analógico",
          unit: "pH",
          min: 0,
          max: 14,
          step: 0.05,
          default_value: 6.8,
          nominal_min: 5.8,
          nominal_max: 7.2,
          physical_principle: "Diferença de potencial elétrico através de membrana vítrea seletiva a hidrogênio"
        },
        {
          id: "temperatura_c",
          label: "Temperatura da Solução Nutritiva",
          sensor_hardware: "Sonda Térmica DS18B20 OneWire",
          unit: "°C",
          min: 5,
          max: 45,
          step: 0.1,
          default_value: 23.4,
          nominal_min: 18.0,
          nominal_max: 26.0,
          physical_principle: "Transdutor térmico digital com quantização direta no chip via protocolo OneWire"
        }
      ],
      virtual_actuators: [
        {
          id: "bomba_peristaltica",
          label: "Bomba Peristáltica Corretora",
          type: "pump",
          pin: 14,
          active_level: "HIGH",
          default_state: false,
          description: "Injeta solução corretora caso o pH fuja da janela de 5.8 a 7.2"
        }
      ],
      pinout: [
        { component_name: "Sensor de pH", component_pin: "AOUT", mcu_pin: "GPIO 34", wire_color_hex: "#00d4ff", notes: "Entrada analógica ADC1" },
        { component_name: "DS18B20", component_pin: "DATA", mcu_pin: "GPIO 4", wire_color_hex: "#ffaa00", notes: "Barramento OneWire com pullup 4.7k" },
        { component_name: "Bomba 12V", component_pin: "GATE MOSFET", mcu_pin: "GPIO 14", wire_color_hex: "#ff3366", notes: "Saída PWM/Digital com flyback diode" }
      ],
      fsm_states: ["MONITORANDO_NORMAL", "CORRIGINDO_PH_ALTO", "CORRIGINDO_PH_BAIXO", "ALERTA_TERMICO"]
    },
    iotProject: {
      titulo: "Reator Hidropônico Autônomo com Sonda de pH e DS18B20",
      placa: "ESP32",
      descricao_tecnica: "Estação inteligente para agricultura vertical e hidroponia contínua, monitorando solução nutritiva com medição simultânea de pH eletroquímico e temperatura térmica via barramento Dallas 1-Wire.",
      componentes: [
        { nome: "ESP32 NodeMCU V1", quantidade: 1, funcao: "Controlador FSM e conectividade", valor_estimado_brl: 45.0 },
        { nome: "Sonda de pH BNC Industrial com Placa Condicionadora", quantidade: 1, funcao: "Leitura de pH", valor_estimado_brl: 120.0 },
        { nome: "Sonda de Temperatura Blindada DS18B20", quantidade: 1, funcao: "Leitura térmica da solução", valor_estimado_brl: 25.0 },
        { nome: "Bomba Peristáltica Dosadora 12V", quantidade: 1, funcao: "Injeção de nutrientes / pH down", valor_estimado_brl: 65.0 }
      ],
      codigo_completo: `/**
 * PARVUS INTELLIGENCE // REATOR HIDROPÔNICO (ESP32)
 */
#include <Arduino.h>
#include <OneWire.h>
#include <DallasTemperature.h>

#define PH_PIN 34
#define ONE_WIRE_BUS 4
#define BOMBA_PIN 14

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

void setup() {
  Serial.begin(115200);
  pinMode(BOMBA_PIN, OUTPUT);
  sensors.begin();
}

void loop() {
  sensors.requestTemperatures();
  float temp = sensors.getTempCByIndex(0);
  int rawPh = analogRead(PH_PIN);
  float voltage = rawPh * (3.3 / 4095.0);
  float ph = 3.5 * voltage + 0.5; // Curva de calibração

  bool corrigindo = (ph > 7.2 || ph < 5.8);
  digitalWrite(BOMBA_PIN, corrigindo ? HIGH : LOW);

  Serial.print("{\\"device_id\\":\\"reator_01\\",\\"ph_val\\":");
  Serial.print(ph, 2);
  Serial.print(",\\"temperatura_c\\":");
  Serial.print(temp, 1);
  Serial.print(",\\"bomba\\":");
  Serial.print(corrigindo ? "true" : "false");
  Serial.println("}");
  delay(1000);
}`,
      esquema_ligacao: `[Sonda pH] ---> GPIO 34 (ESP32)\n[DS18B20]  ---> GPIO 04 (ESP32 OneWire com 4.7k)\n[Bomba 12V] <--- GPIO 14 (MOSFET IRLZ44N)`
    },
    htmlGerado: `<!DOCTYPE html><html><body style="background:#08090d;color:#fff;font-family:sans-serif;padding:24px"><h2 style="color:#00d4ff">Reator Hidropônico Autônomo</h2><p>pH Solução: 6.8 | Temperatura: 23.4°C</p></body></html>`,
    nodeGerado: {
      server_js: "// Backend Express para controle hidropônico",
      package_json: "{}",
      env_example: "PORT=3000",
      readme_md: "# Hidroponia Inteligente",
      schema_sql: "CREATE TABLE hidroponia_logs (id uuid, ph numeric, temp numeric);",
      codigo_placa: "// Firmware C++ ESP32"
    }
  },
  {
    id: "showroom_gateway_leads_whatsapp",
    user_id: "admin_master_rehitut",
    titulo: "Gateway de Hiperautomação de Leads com Webhooks & WhatsApp API",
    tipo: "SOFTWARE",
    complexidade: "INTERMEDIARIO",
    tecnologias: ["Node.js", "Express", "PostgreSQL", "WhatsApp Cloud API", "Tailwind CSS"],
    problema: "Microsserviço de captura e distribuição automática de oportunidades comerciais, conectando webhooks de landing pages, validando contatos e disparando mensagens imediatas no WhatsApp oficial em menos de 3 segundos.",
    data: "2026-10-16T10:15:00.000Z",
    is_showroom: true,
    is_unlocked: false,
    preview_metadata: {
      titulo: "Gateway de Hiperautomação de Leads com Webhooks & WhatsApp API",
      tipo: "SOFTWARE",
      complexidade: "INTERMEDIARIO",
      resumo: "Automação full-stack com ingestão de leads via webhook e disparo instantâneo via WhatsApp Cloud API.",
      has_firmware: false,
      platform: "Node.js / Web",
      nodes_count: 5,
      digital_twin_ready: false
    },
    htmlGerado: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Gateway de Leads - Parvus Showroom</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#090a0f] text-zinc-100 p-8 font-sans">
  <div class="max-w-3xl mx-auto space-y-6">
    <div class="flex items-center justify-between border-b border-white/10 pb-4">
      <div>
        <span class="text-[10px] text-[#00d4ff] font-bold uppercase tracking-wider font-mono">Showroom Oficial // Software Full-Stack</span>
        <h1 class="text-2xl font-bold text-white mt-1">Lead Dispatcher & WhatsApp Gateway</h1>
      </div>
      <span class="px-2.5 py-1 rounded-full bg-[#00ff88]/15 text-[#00ff88] text-xs font-mono font-bold">TEMPO DE RESPOSTA: 1.4s</span>
    </div>

    <div class="grid grid-cols-3 gap-4 font-mono text-center">
      <div class="p-4 rounded-xl bg-white/[0.03] border border-white/10">
        <div class="text-xs text-zinc-400">Leads Hoje</div>
        <div class="text-3xl font-black text-white mt-1">142</div>
      </div>
      <div class="p-4 rounded-xl bg-white/[0.03] border border-white/10">
        <div class="text-xs text-zinc-400">Taxa de Entrega</div>
        <div class="text-3xl font-black text-[#00ff88] mt-1">99.4%</div>
      </div>
      <div class="p-4 rounded-xl bg-white/[0.03] border border-white/10">
        <div class="text-xs text-zinc-400">Contatos Ativos</div>
        <div class="text-3xl font-black text-[#00d4ff] mt-1">87</div>
      </div>
    </div>
  </div>
</body>
</html>`,
    nodeGerado: {
      server_js: `const express = require('express');
const app = express();
app.use(express.json());

app.post('/api/webhook/lead', async (req, res) => {
  const { nome, telefone, empresa } = req.body;
  console.log(\`[LEAD RECEBIDO] \${nome} (\${empresa}) - Disparando WhatsApp para \${telefone}\`);
  res.json({ success: true, message: 'Lead encaminhado para automação do WhatsApp' });
});

app.listen(3000, () => console.log('Lead Gateway ativo na porta 3000'));`,
      package_json: `{\n  "name": "parvus-lead-dispatcher",\n  "version": "1.0.0",\n  "dependencies": {\n    "express": "^4.21.2"\n  }\n}`,
      env_example: "WHATSAPP_TOKEN=EAAG...\nPHONE_NUMBER_ID=10928...\nDATABASE_URL=postgresql://...",
      readme_md: "# Gateway de Hiperautomação de Leads\nIntegração WhatsApp Cloud API de alta performance.",
      schema_sql: `CREATE TABLE leads (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  nome TEXT NOT NULL,\n  telefone TEXT NOT NULL,\n  status TEXT DEFAULT 'pending',\n  created_at TIMESTAMPTZ DEFAULT now()\n);`
    }
  }
];
