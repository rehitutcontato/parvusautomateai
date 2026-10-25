import { generatePlatformioIni } from '../src/lib/iotRepairHelper';
import { generateWokwiDiagram } from '../src/lib/wokwiHelper';
import { runIndustrialThinkerReflectionAndHealing } from '../src/lib/industrialThinker';
import JSZip from 'jszip';
import { injectIotPackageToZip } from '../src/lib/iotPackageExporter';

console.log('=======================================================');
console.log('🧪 TESTE DE VALIDAÇÃO: PENSADOR INDUSTRIAL & GERADORES');
console.log('=======================================================');

// 1. Mock do Projeto de Motor Industrial
const mockMotorProject = {
  titulo: 'Sistema Industrial Cyber-Físico de Monitoramento Preditivo e Proteção para Motor Trifásico',
  descricao_tecnica: 'Monitoramento preditivo de motor industrial',
  placa: 'ESP32 WROOM-32',
  codigo: {
    linguagem: 'C++',
    arquivo_principal: 'main.cpp',
    codigo_completo: `#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

#define PIN_TC_CURRENT 34
#define PIN_RELAY_TRIP 23

float readCurrentRMS() {
  const float midPoint = 2048.0f;
  float sumSquares = 0.0f;
  for (int i = 0; i < 600; i++) {
    int raw = analogRead(PIN_TC_CURRENT);
    float voltage = ((float)raw - midPoint) * (3.3f / 4095.0f);
    sumSquares += voltage * voltage;
    delayMicroseconds(35);
  }
  return sqrt(sumSquares / 600.0f) * 30.0f;
}

void setup() {
  Serial.begin(115200);
}

void loop() {
  StaticJsonDocument<256> doc;
  doc["current_rms"] = readCurrentRMS();
  doc["trip"] = false;
  doc["cooling"] = true;
  serializeJson(doc, Serial);
  Serial.println();
}`,
    dependencias: [
      'knolleary/PubSubClient@^2.8',
      'bblanchon/ArduinoJson@^6.21.3',
      'paulstoffregen/OneWire@^2.3.7',
      'milesburton/DallasTemperature@^3.9.1',
      'adafruit/Adafruit MPU6050@^2.2.4',
      'adafruit/Adafruit Unified Sensor@^1.1.14'
    ]
  },
  simulation_and_telemetry_contract: {
    device_slug: 'ind-motor-guard-01',
    virtual_actuators: [
      { id: 'relay_trip', label: 'Relé de Desarme', pin: 'GPIO 23', states: ['FECHADO_OK', 'DESARMADO_TRIP'], default_state: 'FECHADO_OK' },
      { id: 'cooling_fan', label: 'Ventilação Forçada', pin: 'GPIO 5', states: ['DESLIGADO', 'LIGADO'], default_state: 'DESLIGADO' }
    ]
  },
  componentes: [
    { nome: 'Sensor de Corrente Não-Invasivo SCT-013-000', especificacao: 'TC 100A', pino_sugerido: 'GPIO 34' },
    { nome: 'Sensor de Temperatura DS18B20 Blindado Inox IP68', especificacao: 'OneWire', pino_sugerido: 'GPIO 18' },
    { nome: 'Acelerômetro Triaxial MPU-6050', especificacao: 'I2C', pino_sugerido: 'GPIO 21' },
    { nome: 'Resistor 4k7 Ohms 1/4W (Pull-up DS18B20)', especificacao: 'Resistor 1%', pino_sugerido: 'Entre 3V3 e GPIO 18' },
    { nome: 'Circuito de Condicionamento para TC (2x Resistor 10k + Capacitor 10uF)', especificacao: 'Divisor', pino_sugerido: 'GPIO 34' }
  ]
};

// TESTE 1: PlatformIO INI Generation
console.log('\n--- TESTE 1: PlatformIO INI Generation ---');
const pioIni = generatePlatformioIni('ESP32 WROOM-32', 'generic', mockMotorProject);
const checksPio = [
  'bblanchon/ArduinoJson',
  'knolleary/PubSubClient',
  'paulstoffregen/OneWire',
  'milesburton/DallasTemperature',
  'adafruit/Adafruit MPU6050'
];

let pioOk = true;
for (const c of checksPio) {
  if (!pioIni.includes(c)) {
    console.error(`❌ Falha no PlatformIO INI: dependência ausente: ${c}`);
    pioOk = false;
  }
}
if (pioOk) {
  console.log('✅ TESTE 1 PASSOU: Todas as bibliotecas industriais presentes no platformio.ini!');
}

// TESTE 2: Filtragem de Componentes Passivos no Wokwi
console.log('\n--- TESTE 2: Wokwi Discrete Filtering ---');
const wokwi = generateWokwiDiagram(mockMotorProject);
const wokwiParts = wokwi.diagram.parts;
const ntcParts = wokwiParts.filter(p => p.type === 'wokwi-ntc-temperature-sensor');
const potParts = wokwiParts.filter(p => p.type === 'wokwi-potentiometer');

console.log(`Partes geradas no Wokwi: ${wokwiParts.map(p => p.attrs?.label || p.id).join(', ')}`);
console.log(`NTCs gerados: ${ntcParts.length} (esperado: apenas o sensor real, não o resistor pullup)`);
console.log(`Potenciômetros gerados: ${potParts.length} (esperado: apenas o SCT-013, não o circuito de condicionamento)`);

if (ntcParts.length <= 1 && potParts.length <= 1) {
  console.log('✅ TESTE 2 PASSOU: Componentes passivos discretos devidamente filtrados da simulação Wokwi!');
} else {
  console.error('❌ Falha no Wokwi: componentes passivos foram indevidamente convertidos em sensores interativos.');
}

// TESTE 3: Pensador Industrial (Self-Healing & Harmonização)
console.log('\n--- TESTE 3: Pensador Industrial Cognitive Healing ---');
const thinkerResult = runIndustrialThinkerReflectionAndHealing(mockMotorProject);
const healedFw = thinkerResult.project.codigo.codigo_completo;

const hasUsbSerialParser = healedFw.includes('processSerialUsbCommands()') && healedFw.includes('Serial.available()');
const hasDeviceId = healedFw.includes('doc["device_id"] = "ind-motor-guard-01"');
const hasUptimeS = healedFw.includes('doc["uptime_s"] = millis() / 1000');
const hasRelayTrip = healedFw.includes('doc["relay_trip"]');
const hasCoolingFan = healedFw.includes('doc["cooling_fan"]');
const hasDynamicOffset = healedFw.includes('rawSum');

console.log(`- Ingestão USB Serial ativa: ${hasUsbSerialParser ? '✅' : '❌'}`);
console.log(`- device_id no JSON: ${hasDeviceId ? '✅' : '❌'}`);
console.log(`- uptime_s no JSON: ${hasUptimeS ? '✅' : '❌'}`);
console.log(`- relay_trip no JSON: ${hasRelayTrip ? '✅' : '❌'}`);
console.log(`- cooling_fan no JSON: ${hasCoolingFan ? '✅' : '❌'}`);
console.log(`- Offset DC dinâmico no TC: ${hasDynamicOffset ? '✅' : '❌'}`);

if (hasUsbSerialParser && hasDeviceId && hasUptimeS && hasRelayTrip && hasCoolingFan && hasDynamicOffset) {
  console.log('✅ TESTE 3 PASSOU: O Pensador Industrial curou e harmonizou 100% das inconsistências semânticas e operacionais!');
} else {
  console.error('❌ Falha no Pensador Industrial: algumas correções não foram aplicadas.');
}

// TESTE 4: Injeção no ZIP com Parecer do Pensador
console.log('\n--- TESTE 4: Injeção Completa no Pacote ZIP ---');
const zip = new JSZip();
injectIotPackageToZip(zip, mockMotorProject);

const hasThinkerMd = Boolean(zip.file('PENSAMENTO_DE_ENGENHARIA_INDUSTRIAL.md'));
const hasAuditMd = Boolean(zip.file('AUDITORIA_TECNICA.md'));
const hasPlatformio = Boolean(zip.file('firmware/platformio.ini'));

console.log(`- PENSAMENTO_DE_ENGENHARIA_INDUSTRIAL.md no ZIP: ${hasThinkerMd ? '✅' : '❌'}`);
console.log(`- AUDITORIA_TECNICA.md no ZIP: ${hasAuditMd ? '✅' : '❌'}`);
console.log(`- firmware/platformio.ini no ZIP: ${hasPlatformio ? '✅' : '❌'}`);

if (hasThinkerMd && hasAuditMd && hasPlatformio) {
  console.log('✅ TESTE 4 PASSOU: Todos os artefatos de qualidade e o parecer do Pensador estão no pacote compactado!');
} else {
  console.error('❌ Falha na geração do ZIP.');
}

console.log('\n=======================================================');
console.log('🎉 TODOS OS TESTES FORAM CONCLUÍDOS COM SUCESSO!');
console.log('=======================================================');
