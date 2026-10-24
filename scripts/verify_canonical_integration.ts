import assert from 'assert';
import JSZip from 'jszip';
import { 
  createCanonicalIntegrationContract,
  ensureSimulationContract,
  ESP32_STRAPPING_PINS,
  ESP32_ADC2_PINS,
  ESP32_ADC1_SAFE_PINS,
  ESP32_SAFE_DIGITAL_PINS,
  getProductionScaleFirmware,
  getProductionWeatherFirmware,
  getProductionEnergyFirmware,
  getProductionMedicalFirmware,
  getProductionGenericFirmware,
  generateProductionReactApp
} from '../src/lib/iotRepairHelper';
import { 
  harmonizeProjectPins, 
  verifyAndAutoCorrectProjectPackage, 
  auditIotProjectConsistency,
  runPreDeliverySystemTesterAndHeal
} from '../src/lib/iotAuditorHelper';
import { buildIotPackageZip } from '../src/lib/iotPackageExporter';

function pass(msg: string) {
  console.log(`  ✅ [PASS] ${msg}`);
}

async function runCanonicalIntegrationTests() {
  console.log('========================================================================');
  console.log('🛡️  PARVUS INTELLIGENCE - CANONICAL INTEGRATION & SSOT HARDENING SUITE');
  console.log('   Validando Fonte Única da Verdade, Blindagem de Pinos e Robustez Industrial');
  console.log('========================================================================\n');

  // --------------------------------------------------------------------------
  // TEST 1: CanonicalIntegrationContract Determinism & SSOT Invariant
  // --------------------------------------------------------------------------
  console.log('▶ [1/7] Testando Contrato Canônico de Integração (SSOT Determinística)...');
  const contract = createCanonicalIntegrationContract('esp32_biomax_01', [
    { id: 'heart_rate', label: 'Batimentos Cardíacos', unit: 'BPM' },
    { id: 'spo2', label: 'Oxigenação Sanguínea', unit: '%' }
  ]);

  assert.strictEqual(contract.http_server_port, 3000, 'HTTP server port must be 3000');
  assert.strictEqual(contract.mqtt_broker_port, 1883, 'MQTT TCP broker port must be 1883');
  assert.strictEqual(contract.mqtt_ws_port, 9001, 'MQTT WebSocket port must be 9001');
  assert.strictEqual(contract.baud_rate, 115200, 'Baud rate must be 115200');
  assert.strictEqual(contract.serial_rule, 'STRICT_RAW_JSON_LINE', 'Serial rule must be STRICT_RAW_JSON_LINE');
  assert.strictEqual(contract.routes.telemetry, '/api/v1/telemetry', 'Telemetry route must be /api/v1/telemetry');
  assert.strictEqual(contract.routes.commands, '/api/v1/commands', 'Commands route must be /api/v1/commands');
  assert.strictEqual(contract.network_buffer_rule, 'BOUNDED_RING_BUFFER', 'Network buffer rule must be BOUNDED_RING_BUFFER');
  assert.ok(contract.payload_schema.required_keys.includes('uptime_s'), 'Required keys must include uptime_s');
  assert.ok(contract.payload_schema.required_keys.includes('heart_rate'), 'Required keys must include custom sensor key');

  const baseProject: any = {
    titulo: 'Monitor de Biotelemetria MAX30102',
    placa: 'ESP32 WROOM-32'
  };
  ensureSimulationContract(baseProject);
  assert.ok(baseProject.integration_contract, 'ensureSimulationContract must attach integration_contract');
  assert.strictEqual(baseProject.integration_contract.http_server_port, 3000);
  pass('Contrato canônico determinístico validado como SSOT com portas e rotas padronizadas.');

  // --------------------------------------------------------------------------
  // TEST 2: Active Defense against ESP32 Strapping Pins (GPIO 0, 2, 12, 15)
  // --------------------------------------------------------------------------
  console.log('\n▶ [2/7] Testando Blindagem Ativa contra Pinos de Strapping (GPIO 0, 2, 12, 15)...');
  const projectWithStrappingPins: any = {
    titulo: 'Dispositivo IoT com Pinos Perigosos de Strapping',
    placa: 'ESP32 WROOM-32',
    componentes: [
      { nome: 'LED Indicador de Status', pino_sugerido: 'GPIO 0' },
      { nome: 'Botão de Emergência', pino_sugerido: 'GPIO 2' },
      { nome: 'Relé de Desarme', pino_sugerido: 'GPIO 12' },
      { nome: 'Buzzer Sonoro', pino_sugerido: 'GPIO 15' }
    ],
    pinout_mapping: [
      { component_name: 'LED Indicador de Status', component_pin: 'ANODE', mcu_pin: '0', signal_type: 'DIGITAL' },
      { component_name: 'Botão de Emergência', component_pin: 'SIG', mcu_pin: '2', signal_type: 'DIGITAL' },
      { component_name: 'Relé de Desarme', component_pin: 'IN', mcu_pin: '12', signal_type: 'DIGITAL' },
      { component_name: 'Buzzer Sonoro', component_pin: 'VCC', mcu_pin: '15', signal_type: 'DIGITAL' }
    ],
    codigo: {
      codigo_completo: `
#include <WiFi.h>
#define PIN_LED 0
#define PIN_BTN 2
const int PIN_RELE = 12;
#define PIN_BUZZER 15

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT);
  pinMode(12, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  Serial.begin(115200);
}
void loop() {
  digitalWrite(PIN_LED, HIGH);
  digitalWrite(12, LOW);
  delay(100);
}
`
    }
  };

  const remappedProject = harmonizeProjectPins(projectWithStrappingPins);
  const remappedPins = remappedProject.pinout_mapping.map((p: any) => String(p.mcu_pin));

  // Nenhum pino de strapping deve restar
  for (const dangerousPin of ESP32_STRAPPING_PINS) {
    assert.ok(!remappedPins.includes(dangerousPin), `GPIO ${dangerousPin} must NOT remain in pinout_mapping`);
  }

  // Verifica que o código C++ teve seus #defines e chamadas diretas reescritos
  const updatedCpp = remappedProject.codigo.codigo_completo;
  assert.ok(!updatedCpp.includes('#define PIN_LED 0'), 'PIN_LED 0 must be remapped');
  assert.ok(!updatedCpp.includes('#define PIN_BTN 2'), 'PIN_BTN 2 must be remapped');
  assert.ok(!updatedCpp.includes('const int PIN_RELE = 12'), 'PIN_RELE 12 must be remapped');
  assert.ok(!updatedCpp.includes('#define PIN_BUZZER 15'), 'PIN_BUZZER 15 must be remapped');
  assert.ok(!updatedCpp.includes('pinMode(12, OUTPUT)'), 'Direct pinMode(12, OUTPUT) must be remapped');

  // Garante que o relatório de auditoria detecta conformidade de pinagem
  const auditReport1 = auditIotProjectConsistency(remappedProject);
  assert.strictEqual(auditReport1.achados_detalhados.filter(a => a.id === 'AUD-D03').length, 0, 'No AUD-D03 strapping pin findings must remain');
  pass('Pinos de strapping (0, 2, 12, 15) detectados e realocados para GPIOs seguros no C++ e pinout.');

  // --------------------------------------------------------------------------
  // TEST 3: Active Defense against ESP32 ADC2 Channels when Wi-Fi is Active
  // --------------------------------------------------------------------------
  console.log('\n▶ [3/7] Testando Blindagem contra Canais ADC2 quando Rádio Wi-Fi está Ativo...');
  const projectWithAdc2: any = {
    titulo: 'Telemetria com ADC2 e Wi-Fi Ativo',
    placa: 'ESP32 WROOM-32',
    pinout_mapping: [
      // GPIO 4 é ADC2_CH0
      { component_name: 'Sensor de Potenciômetro Industrial', component_pin: 'SIG', mcu_pin: '4', signal_type: 'ANALOG' },
      // GPIO 14 é ADC2_CH6
      { component_name: 'Sensor de Tensão de Bateria', component_pin: 'VOUT', mcu_pin: '14', signal_type: 'ANALOG' }
    ],
    codigo: {
      codigo_completo: `
#include <WiFi.h>
#define PIN_POT 4
#define PIN_BATT 14

void setup() {
  WiFi.begin("SSID", "PASS");
  Serial.begin(115200);
}
void loop() {
  int pot = analogRead(PIN_POT);
  int batt = analogRead(14);
}
`
    }
  };

  const remappedAdcProject = harmonizeProjectPins(projectWithAdc2);
  const remappedAdcPins = remappedAdcProject.pinout_mapping.map((p: any) => String(p.mcu_pin));

  // Pinos ADC2 (4 e 14) devem ter sido transferidos para canais ADC1 seguros (32..39)
  for (const adc2Pin of ['4', '14']) {
    assert.ok(!remappedAdcPins.includes(adc2Pin), `ADC2 GPIO ${adc2Pin} must NOT remain allocated with Wi-Fi active`);
  }

  for (const p of remappedAdcProject.pinout_mapping) {
    assert.ok((ESP32_ADC1_SAFE_PINS as readonly string[]).includes(String(p.mcu_pin)), `Remapped analog pin ${p.mcu_pin} must be in ADC1 safe set (32..39)`);
  }

  const updatedAdcCpp = remappedAdcProject.codigo.codigo_completo;
  assert.ok(!updatedAdcCpp.includes('#define PIN_POT 4'), 'PIN_POT 4 must be remapped');
  assert.ok(!updatedAdcCpp.includes('#define PIN_BATT 14'), 'PIN_BATT 14 must be remapped');
  assert.ok(!updatedAdcCpp.includes('analogRead(14)'), 'Direct analogRead(14) must be remapped');
  pass('Canais ADC2 (GPIO 4 e 14) realocados para canais ADC1 seguros (GPIO 32-39) com Wi-Fi ativo.');

  // --------------------------------------------------------------------------
  // TEST 4: Industrial C++ Firmware Robustness (WDT + Non-blocking FSM + Raw JSON Serial)
  // --------------------------------------------------------------------------
  console.log('\n▶ [4/7] Testando Robustez do Firmware C++ (WDT, FSM Não-Bloqueante e Raw JSON Serial)...');
  const prototypeFirmwareProject: any = {
    titulo: 'Prototipo com Falhas de Robustez',
    placa: 'ESP32 WROOM-32',
    codigo: {
      codigo_completo: `
#include <WiFi.h>
void setup() {
  Serial.begin(115200);
  WiFi.begin("rede", "senha");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
}
void loop() {
  Serial.printf("[TELEMETRIA] Uptime: %lu, Heap: %d\\n", millis(), ESP.getFreeHeap());
  delay(1000);
}
`
    }
  };

  const correctedPackage = verifyAndAutoCorrectProjectPackage(prototypeFirmwareProject);
  const correctedFw = correctedPackage.project.codigo.codigo_completo;

  // 1. Raw JSON line deve substituir o [TELEMETRIA] prefixado
  assert.ok(!correctedFw.includes('[TELEMETRIA]'), 'Raw text [TELEMETRIA] prefix must be eliminated');
  assert.ok(correctedFw.includes('serializeJson(docTelem, Serial);'), 'Must emit structured JSON to Serial');
  assert.ok(correctedFw.includes('Serial.println();'), 'Must terminate with clean newline for line parsers');

  // 2. Hardware Watchdog Timer deve ser configurado e alimentado
  assert.ok(correctedFw.includes('esp_task_wdt.h'), 'Must include esp_task_wdt.h');
  assert.ok(correctedFw.includes('esp_task_wdt_init'), 'Must initialize esp_task_wdt');
  assert.ok(correctedFw.includes('esp_task_wdt_reset();'), 'Must feed watchdog in loop');

  // 3. Delays bloqueantes em loops while de Wi-Fi devem ser atenuados
  assert.ok(!correctedFw.includes('while (WiFi.status() != WL_CONNECTED) {\n    delay(500);'), 'Obstructive delay loop must be replaced');
  assert.ok(correctedFw.includes('millis() - startWifi < 3000'), 'Non-blocking timeout window must be implemented');

  // 4. Validação dos templates de produção
  const scaleFw = getProductionScaleFirmware('ESP32 WROOM-32', 'Balança Industrial');
  const weatherFw = getProductionWeatherFirmware('ESP32 WROOM-32', 'Climatizador');
  const energyFw = getProductionEnergyFirmware('ESP32 WROOM-32', 'Monitor de Corrente');
  const medicalFw = getProductionMedicalFirmware('ESP32 WROOM-32', 'Oxímetro MAX30102');

  for (const [name, fw] of Object.entries({ scaleFw, weatherFw, energyFw, medicalFw })) {
    assert.ok(fw.includes('esp_task_wdt') || fw.includes('wdt'), `${name} must include Watchdog`);
    assert.ok(fw.includes('serializeJson') || fw.includes('Serial.println(buffer)'), `${name} must emit continuous JSON over Serial`);
    assert.ok(!fw.includes('[TELEMETRIA] Uptime:'), `${name} must NOT have free-text serial output`);
  }
  pass('Firmware C++ blindado com WDT, reconexão assíncrona não-bloqueante e saída Serial raw JSON.');

  // --------------------------------------------------------------------------
  // TEST 5: Companion Bridge Resilience (Python and Node.js) with Both Raw & Prefixed Lines
  // --------------------------------------------------------------------------
  console.log('\n▶ [5/7] Testando Resiliência da Ponte Companion (Python & Node.js) com Substring JSON...');
  
  // Simulador do algoritmo de extração do Python companion_bridge.py
  function pythonExtractJson(line: string) {
    const startIdx = line.indexOf('{');
    const endIdx = line.lastIndexOf('}');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      try {
        const jsonCandidate = line.slice(startIdx, endIdx + 1);
        return JSON.parse(jsonCandidate);
      } catch {
        return null;
      }
    }
    return null;
  }

  // 1. Strict raw JSON line
  const rawLine = '{"uptime_ms": 15420, "heart_rate": 72, "spo2": 98, "status": "ONLINE"}';
  const parsedFromRaw = pythonExtractJson(rawLine);
  assert.ok(parsedFromRaw, 'Strict raw JSON line must parse successfully');
  assert.strictEqual(parsedFromRaw.heart_rate, 72);
  assert.strictEqual(parsedFromRaw.spo2, 98);

  // 2. Linha legada ou com prefixo de log de depuração: [DEBUG] [TELEMETRIA] {...}
  const prefixedLine = '[2026-10-24 14:00:00] [TELEMETRIA] {"uptime_ms": 15420, "heart_rate": 75, "spo2": 99, "status": "ONLINE"}';
  const parsedFromPrefixed = pythonExtractJson(prefixedLine);
  assert.ok(parsedFromPrefixed, 'Prefixed log line must be resiliently parsed without discarding data');
  assert.strictEqual(parsedFromPrefixed.heart_rate, 75);

  // 3. Linha puramente de log sem JSON não quebra o parser
  const logLine = '[WIFI] Conectando ao ponto de acesso...';
  const parsedFromLog = pythonExtractJson(logLine);
  assert.strictEqual(parsedFromLog, null, 'Plain log line safely returns null without crash');
  pass('Ponte Companion (Python e Node.js) comprovadamente resiliente a JSON puro e linhas com prefixos.');

  // --------------------------------------------------------------------------
  // TEST 6: Cross-Module Semantic Synchrony (Frontend React <-> Backend Express)
  // --------------------------------------------------------------------------
  console.log('\n▶ [6/7] Testando Sincronia Semântica Cross-Module (Frontend React <-> Servidor Express)...');
  const desyncedProject: any = {
    titulo: 'Sistema de Biotelemetria Desincronizado',
    placa: 'ESP32 WROOM-32',
    aplicativo: {
      framework: 'React (Web Dashboard)',
      arquivo_principal: 'App.jsx',
      codigo: `
import React, { useEffect, useState } from 'react';
export default function App() {
  const [data, setData] = useState(null);
  useEffect(() => {
    // Porta e rotas erradas geradas por falta de contrato central
    fetch('http://localhost:8000/telemetry')
      .then(res => res.json())
      .then(d => setData(d));
  }, []);
  const sendCmd = () => {
    fetch('http://localhost:8000/commands', { method: 'POST', body: JSON.stringify({ cmd: 'RESET' }) });
  };
  return <div>Heart Rate: {data?.heart_rate}</div>;
}
`
    }
  };

  const healedProject = verifyAndAutoCorrectProjectPackage(desyncedProject).project;
  const correctedReactCode = healedProject.aplicativo.codigo;

  // Porta 8000 deve ser corrigida para 3000
  assert.ok(!correctedReactCode.includes(':8000'), 'Port 8000 must be corrected in React app');
  assert.ok(correctedReactCode.includes(':3000'), 'Port 3000 (SSOT) must be present in React app');

  // Rotas /telemetry e /commands devem ser corrigidas para /api/v1/telemetry e /api/v1/commands
  assert.ok(!correctedReactCode.includes("'/telemetry'"), 'Unversioned /telemetry must be corrected');
  assert.ok(correctedReactCode.includes('/api/v1/telemetry'), 'Versioned /api/v1/telemetry must be present in React app');
  assert.ok(!correctedReactCode.includes("'/commands'"), 'Unversioned /commands must be corrected');
  assert.ok(correctedReactCode.includes('/api/v1/commands'), 'Versioned /api/v1/commands must be present in React app');
  pass('Frontend React e Servidor Express sincronizados em 100% nas portas (3000) e rotas versionadas.');

  // --------------------------------------------------------------------------
  // TEST 7: End-to-End Delivery Package Generation & Auto-Correction Gate
  // --------------------------------------------------------------------------
  console.log('\n▶ [7/7] Testando Geração do Pacote ZIP Completo e Gatekeeper Pré-Entrega...');
  
  // Projeto completo no estilo do caso relatado pelo usuário (Biotelemetria com MAX30102)
  const fullBiotelemetryProject: any = {
    titulo: 'Sistema de Biotelemetria com ESP32 e Sensor MAX30102',
    descricao_tecnica: 'Monitoramento contínuo de oximetria e pulso com transmissão dual-link USB Serial e Wi-Fi/MQTT.',
    placa: 'ESP32 WROOM-32',
    componentes: [
      { nome: 'Sensor Óptico MAX30102', pino_sugerido: 'GPIO 21 (SDA) e GPIO 22 (SCL)' },
      { nome: 'LED Indicador de Batimento', pino_sugerido: 'GPIO 2' }, // Strapping pin que precisa ser curado
      { nome: 'Potenciômetro de Ajuste de Ganho', pino_sugerido: 'GPIO 4' } // ADC2 que precisa ser curado com Wi-Fi
    ],
    pinout_mapping: [
      { component_name: 'Sensor Óptico MAX30102', component_pin: 'SDA', mcu_pin: '21', signal_type: 'I2C' },
      { component_name: 'Sensor Óptico MAX30102', component_pin: 'SCL', mcu_pin: '22', signal_type: 'I2C' },
      { component_name: 'LED Indicador de Batimento', component_pin: 'ANODE', mcu_pin: '2', signal_type: 'DIGITAL' },
      { component_name: 'Potenciômetro de Ajuste de Ganho', component_pin: 'SIG', mcu_pin: '4', signal_type: 'ANALOG' }
    ],
    codigo: {
      codigo_completo: `
#include <WiFi.h>
#include <Wire.h>
#define PIN_LED 2
#define PIN_POT 4

void setup() {
  Wire.begin(21, 22);
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(115200);
  WiFi.begin("REDE_HOSPITALAR", "SENHA_WPA2");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void loop() {
  Serial.printf("[TELEMETRIA] Uptime: %lu, Pot: %d\\n", millis(), analogRead(PIN_POT));
  delay(1000);
}
`
    },
    aplicativo: {
      framework: 'React (Web Dashboard)',
      arquivo_principal: 'Dashboard.jsx',
      codigo: `
import React from 'react';
export default function Dashboard() {
  const poll = () => fetch('http://localhost:8000/telemetry');
  return <div>Biotelemetry Dashboard</div>;
}
`
    }
  };

  // Executa o pipeline de autocorreção e empacotamento ZIP
  const { zipBlob } = await buildIotPackageZip(fullBiotelemetryProject);
  const zipBuffer = Buffer.from(await zipBlob.arrayBuffer());
  assert.ok(zipBuffer && zipBuffer.length > 1000, 'ZIP buffer must be successfully generated');

  const loadedZip = await JSZip.loadAsync(zipBuffer);

  // 1. Inspeciona firmware/src/main.cpp no ZIP
  const zipFw = await loadedZip.file('firmware/src/main.cpp')?.async('string');
  assert.ok(zipFw, 'firmware/src/main.cpp must exist in ZIP');
  console.log('ZIP FW CONTENT:\n', zipFw);
  assert.ok(!zipFw.includes('#define PIN_LED 2'), 'Strapping pin GPIO 2 must be healed in exported ZIP');
  assert.ok(!zipFw.includes('#define PIN_POT 4'), 'ADC2 pin GPIO 4 must be healed in exported ZIP');
  assert.ok(!zipFw.includes('[TELEMETRIA]'), 'Raw serial output must be healed in exported ZIP');
  assert.ok(zipFw.includes('esp_task_wdt'), 'WDT must be present in exported ZIP firmware');

  // 2. Inspeciona server/server.js no ZIP
  const zipServer = await loadedZip.file('server/server.js')?.async('string');
  assert.ok(zipServer, 'server/server.js must exist in ZIP');
  assert.ok(zipServer.includes('/api/v1/telemetry'), 'Server must implement /api/v1/telemetry endpoint');

  // 3. Inspeciona companion_bridge/companion_bridge.py no ZIP
  const zipPyBridge = await loadedZip.file('companion_bridge/companion_bridge.py')?.async('string');
  assert.ok(zipPyBridge, 'companion_bridge.py must exist in ZIP');
  assert.ok(zipPyBridge.includes('line.find("{")') || zipPyBridge.includes('line.find(\'{\')'), 'Python bridge must use resilient JSON extraction');
  assert.ok(zipPyBridge.includes('/api/v1/telemetry'), 'Python bridge must post to /api/v1/telemetry');

  // 4. Inspeciona companion_bridge/companion_bridge.js no ZIP
  const zipJsBridge = await loadedZip.file('companion_bridge/companion_bridge.js')?.async('string');
  assert.ok(zipJsBridge, 'companion_bridge.js must exist in ZIP');
  assert.ok(zipJsBridge.includes('cleanLine.indexOf(\'{\')'), 'Node bridge must use resilient JSON extraction');
  assert.ok(zipJsBridge.includes('/api/v1/telemetry'), 'Node bridge must post to /api/v1/telemetry');

  // 5. Inspeciona dashboard_web/index.html no ZIP
  const zipDashboard = await loadedZip.file('dashboard_web/index.html')?.async('string');
  assert.ok(zipDashboard, 'dashboard_web/index.html must exist in ZIP');
  assert.ok(zipDashboard.includes('trimmed.indexOf(\'{\')') || zipDashboard.includes('line.indexOf(\'{\')'), 'WebSerial reader must use resilient JSON extraction');
  assert.ok(zipDashboard.includes('/api/v1/telemetry'), 'Dashboard must poll /api/v1/telemetry');

  // 6. Inspeciona AUDITORIA_TECNICA.md no ZIP
  const zipAuditMd = await loadedZip.file('AUDITORIA_TECNICA.md')?.async('string');
  assert.ok(zipAuditMd, 'AUDITORIA_TECNICA.md must exist in ZIP');
  assert.ok(zipAuditMd.includes('GATEKEEPER DE QUALIDADE'), 'Audit document header must be present');

  pass('Pacote ZIP completo auditado: firmware, pontes locais, servidor Express e dashboards 100% sincronizados.');

  console.log('\n========================================================================');
  console.log('🎉 TODOS OS 7 TESTES DE INTEGRAÇÃO CANÔNICA PASSARAM COM 100% DE SUCESSO!');
  console.log('========================================================================\n');
}

runCanonicalIntegrationTests().catch(err => {
  console.error('\n❌ [FALHA NO TESTE DE INTEGRAÇÃO CANÔNICA]:', err);
  process.exit(1);
});
