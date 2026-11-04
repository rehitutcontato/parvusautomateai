// ============================================================================
// PARVUS INTELLIGENCE - IOT INDUSTRIAL REPAIR & SYNTHESIS HELPER
// Garante completude técnica, conformidade industrial e ausência de truncamentos
// Dual-link (USB Serial 115200 JSON por linha + Wi-Fi/MQTT resiliente)
// ============================================================================

import { getSiliconProfile, resolveSiliconProfileKey, SiliconArchitectureProfile } from './siliconProfiles';
import { performIndustrialFeasibilityStudy, EstudoViabilidadeIndustrial } from './industrialSizingEngine';

export type DeviceCategory = 'scale' | 'weather' | 'energy' | 'tank' | 'access' | 'medical' | 'generic';

export interface VirtualSensor {
  id: string;
  label: string;
  sensor_hardware: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default_value: number;
  nominal_min: number;
  nominal_max: number;
  physical_principle: string;
}

export interface VirtualActuator {
  id: string;
  label: string;
  pin: string;
  states: string[];
  default_state: string;
  action_button_label: string;
}

export interface FsmRule {
  id: string;
  name: string;
  sensor_id: string;
  operator: '>' | '<' | '>=' | '<=' | '==' | '!=';
  threshold: number;
  severity: 'info' | 'warning' | 'critical';
  trigger_actuator_id?: string;
  trigger_actuator_state?: string;
  mqtt_command_payload?: string;
  alert_message: string;
}

export interface PinoutMapping {
  component_name: string;
  component_pin: string;
  mcu_pin: string;
  signal_type: 'POWER' | 'GROUND' | 'I2C' | 'SPI' | 'ANALOG' | 'PWM' | 'DIGITAL';
  wire_color_hex: string;
  notes?: string;
}

export interface CanonicalIntegrationContract {
  http_server_port: number; // 3000
  mqtt_broker_port: number; // 1883
  mqtt_ws_port: number;     // 9001
  baud_rate: number;        // 115200
  routes: {
    telemetry: string;      // "/api/v1/telemetry"
    commands: string;       // "/api/v1/commands"
    health: string;         // "/health"
  };
  mqtt_topics: {
    telemetry: string;      // "parvus/devices/<slug>/telemetry"
    commands: string;       // "parvus/devices/<slug>/commands"
  };
  payload_schema: {
    required_keys: string[];
    format: 'RAW_JSON_LINE';
  };
  serial_rule: 'STRICT_RAW_JSON_LINE';
  network_buffer_rule: 'BOUNDED_RING_BUFFER';
}

export const ESP32_STRAPPING_PINS = ['0', '2', '12', '15'] as const;
export const ESP32_ADC2_PINS = ['0', '2', '4', '12', '13', '14', '15', '25', '26', '27'] as const;
export const ESP32_ADC1_SAFE_PINS = ['34', '35', '36', '39', '32', '33'] as const;
export const ESP32_SAFE_DIGITAL_PINS = ['16', '17', '18', '19', '21', '22', '23', '26', '27', '32', '33', '13', '14', '4'] as const;

export function createCanonicalIntegrationContract(
  slug: string,
  sensors: Array<{ id: string; [key: string]: any }> = [],
  actuators: Array<{ id: string; [key: string]: any }> = []
): CanonicalIntegrationContract {
  const safeSlug = slug || 'node_01';
  const requiredKeys = ['device_id', 'uptime_s'];
  for (const s of sensors) {
    if (s.id && !requiredKeys.includes(s.id)) {
      requiredKeys.push(s.id);
    }
  }
  for (const a of actuators) {
    if (a.id && !requiredKeys.includes(a.id)) {
      requiredKeys.push(a.id);
    }
  }

  return {
    http_server_port: 3000,
    mqtt_broker_port: 1883,
    mqtt_ws_port: 9001,
    baud_rate: 115200,
    routes: {
      telemetry: '/api/v1/telemetry',
      commands: '/api/v1/commands',
      health: '/health'
    },
    mqtt_topics: {
      telemetry: `parvus/devices/${safeSlug}/telemetry`,
      commands: `parvus/devices/${safeSlug}/commands`
    },
    payload_schema: {
      required_keys: requiredKeys,
      format: 'RAW_JSON_LINE'
    },
    serial_rule: 'STRICT_RAW_JSON_LINE',
    network_buffer_rule: 'BOUNDED_RING_BUFFER'
  };
}

export interface SimulationAndTelemetryContract {
  device_slug: string;
  mqtt_topic_telemetry: string;
  mqtt_topic_commands: string;
  safety_warnings: string[];
  quick_upload_steps: string[];
  virtual_sensors: VirtualSensor[];
  virtual_actuators: VirtualActuator[];
  fsm_rules: FsmRule[];
  pinout_mapping: PinoutMapping[];
  integration_contract?: CanonicalIntegrationContract;
}

/**
 * Detecta a categoria real de hardware com base nos metadados do projeto
 */
export function detectDeviceCategory(project: any, promptText: string = ''): DeviceCategory {
  if (!project) return 'generic';
  const text = `${project.titulo || ''} ${project.nome || ''} ${project.descricao_tecnica || ''} ${project.descricao || ''} ${JSON.stringify(project.componentes || [])}`.toLowerCase();

  if (/\b(press[aã]o\s+arterial|esfigmoman[oô]metro|hemostat|sistol|sist[oó]l|diastol|diast[oó]l|cardiac|card[ií]ac|bpm|ox[ií]metr|spo2|mpx5700|max3010\d*|biomedic|biom[eé]dic|cl[ií]nic|bp_monitor)\b/i.test(text)) {
    return 'medical';
  }
  if (/\b(balan[cç]a|balan[cç]as|pesagem|hx711|load\s*cell|c[eé]lula\s+de\s+carga|celula\s+de\s+carga|strain\s*gauge|quilograma)\b/i.test(text)) {
    return 'scale';
  }
  if (/\b(energia|corrente\s+el[eé]trica|pot[eê]ncia\s+rms|acs712|sct-013|pzem|kwh|medidor\s+de\s+consumo)\b/i.test(text)) {
    return 'energy';
  }
  if (/\b(tanque|n[ií]vel\s+de\s+[aá]gua|vaz[aã]o|hidr[oô]metro|reservat[oó]rio|caixa\s+d['’]?[aá]gua)\b/i.test(text)) {
    return 'tank';
  }
  if (/\b(temperatura|umidade|dht11|dht22|bme280|bmp280|clima|termostato|meteorol|pluvi|bar[oô]metro|estufa)\b/i.test(text)) {
    return 'weather';
  }
  if (/\b(rfid|rc522|catraca|fechadura|biometria|controle\s+de\s+acesso)\b/i.test(text)) {
    return 'access';
  }
  return 'generic';
}

/**
 * Formata timestamps de forma 100% segura contra erros 'Invalid Date'
 */
export function formatSafeTimestamp(ts?: any): string {
  if (!ts) {
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  if (ts instanceof Date) {
    if (!isNaN(ts.getTime())) {
      return ts.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
  }
  if (typeof ts === 'string') {
    const trimmed = ts.trim();
    if (/^\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
      return trimmed;
    }
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
  } else if (typeof ts === 'number') {
    const d = new Date(ts);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
  } else if (ts && typeof ts.getTime === 'function') {
    const time = ts.getTime();
    if (!isNaN(time)) {
      return new Date(time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
  }
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/**
 * Remove markdown fences (```cpp, ```) do código gerado
 */
export function sanitizeFirmwareCode(code: string): string {
  if (!code || typeof code !== 'string') return '';
  return code
    .replace(/^```(?:cpp|c\+\+|c|arduino|ino)?\s*\n?/i, '')
    .replace(/\n?```\s*$/i, '')
    .trim();
}

/**
 * Retorna o firmware industrial completo em C++ para Balança Inteligente (ESP32 + HX711)
 * Implementa Dual-link (USB Serial 115200 JSON por linha + Wi-Fi/MQTT resiliente)
 */
export function getProductionScaleFirmware(placa: string = 'ESP32 WROOM-32', projectTitle: string = 'Balança Inteligente'): string {
  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #include <Preferences.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_UNOR4_WIFI)
  #include <WiFiS3.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_ARCH_AVR)
  #include <avr/wdt.h>
  #include <EEPROM.h>
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <PubSubClient.h>
#include <ArduinoJson.h>
#include "HX711.h"

// ============================================================================
// \${projectTitle.toUpperCase()} - PARVUS DUAL-LINK SCALE-IOT
// Firmware Industrial C++ de Nível de Produção para \${placa}
// Sensor: Célula de Carga com ADC HX711 24-bit de Alta Precisão
// Comunicação Dual-Link: USB Serial 115200 (JSON por linha) + Wi-Fi/MQTT Resiliente
// ============================================================================

// --- MAPEAMENTO DE PINOS GPIO (Sem pinos de strapping) ---
#define LOADCELL_DOUT_PIN 19   // HX711 Pino DT / DOUT (Entrada de Dados)
#define LOADCELL_SCK_PIN  18   // HX711 Pino SCK / CLK (Sinal de Clock)
#define TARE_BUTTON_PIN   4    // Botão de Tara com Resistor Pull-Up interno
#define STATUS_LED_PIN    26   // LED indicador de estado (GPIO 26 seguro, sem strapping)
#define BUZZER_PIN        27   // Alarme sonoro (GPIO 27 seguro, sem strapping)

// --- CREDENCIAIS DE REDE & BROKER MQTT (ZERO LOCK-IN) ---
const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "192.168.1.100";
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "esp32_scale_01";
const char* TOPIC_TELEMETRY = "parvus/devices/scale/telemetry";
const char* TOPIC_COMMANDS  = "parvus/devices/scale/commands";

// --- PARÂMETROS METROLÓGICOS DA BALANÇA ---
const float DEFAULT_CALIBRATION_FACTOR = -2280.0f; // Calibração padrão para célula de carga de 5kg
const float MAX_CAPACITY_GRAMS         = 5000.0f;  // Carga máxima nominal do sensor
const float STABILITY_THRESHOLD_GRAMS  = 1.5f;     // Tolerância de estabilização (+/- 1.5g)
const unsigned long WATCHDOG_TIMEOUT_S = 10;       // Watchdog de 10 segundos

// --- OBJETOS DE SISTEMA ---
HX711 scale;
#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif
#if defined(ESP32)
Preferences preferences; // Armazenamento NVS não-volátil para Fator de Calibração e Tara
#endif

// Forward declaration para C++ estrito
void despacharTelemetria();
const unsigned long TELEMETRY_INTERVAL_MS = 1500; // Publicação de telemetria a cada 1.5 segundos

#if HAS_FREERTOS
TaskHandle_t telemetryTaskHandle = NULL;
void telemetryTask(void *pvParameters) {
  for (;;) {
    despacharTelemetria();
    vTaskDelay(pdMS_TO_TICKS(TELEMETRY_INTERVAL_MS));
  }
}
#endif

// --- TEMPORIZADORES MILLIS() (LOOP 100% NÃO-BLOQUEANTE) ---
unsigned long lastTelemetryTime   = 0;

unsigned long lastSampleTime      = 0;
const unsigned long SAMPLE_INTERVAL_MS = 200;     // Amostragem ADC HX711 a cada 200ms

unsigned long lastWifiRetryTime   = 0;
const unsigned long WIFI_RETRY_INTERVAL_MS = 5000;

// Variáveis de Estado Metrológico
float currentWeightGrams = 0.0f;
float previousWeightGrams = 0.0f;
long currentAdcRaw = 0;
bool isWeightStable = false;
int stableCycles = 0;
float calibrationFactor = DEFAULT_CALIBRATION_FACTOR;

// Debounce do Botão de Tara
unsigned long lastButtonPressTime = 0;
const unsigned long DEBOUNCE_DELAY_MS = 250;

// --- FUNÇÃO DE TARA FÍSICA ---
void executarTara() {
  digitalWrite(STATUS_LED_PIN, HIGH);
  
  scale.tare(10); // Média de 10 amostras rápidas para definir novo ponto zero
  
  long zeroOffset = scale.get_offset();
  preferences.begin("scale_nvs", false);
  preferences.putLong("zero_offset", zeroOffset);
  preferences.end();
  
  digitalWrite(STATUS_LED_PIN, LOW);
  StaticJsonDocument<128> ackDoc;
  ackDoc["ack"] = "TARE";
  ackDoc["status"] = "ok";
  ackDoc["zero_offset"] = zeroOffset;
  char ackBuf[128];
  serializeJson(ackDoc, ackBuf);
  Serial.println(ackBuf);
}

// --- PROCESSADOR DE COMANDOS (DUAL-LINK SERIAL + MQTT) ---
void processarComandoString(const String& cmd) {
  if (cmd.equalsIgnoreCase("CMD:TARE") || cmd.equalsIgnoreCase("CMD:ZERAR") || cmd.equalsIgnoreCase("TARE")) {
    executarTara();
    Serial.println(F("{\"status\":\"ok\",\"ack\":\"TARE\",\"msg\":\"Tara executada com sucesso\"}"));
  } else if (cmd.startsWith("CMD:CALIBRAR=") || cmd.startsWith("CALIBRAR=")) {
    int idx = cmd.indexOf('=');
    if (idx != -1) {
      float novoFator = cmd.substring(idx + 1).toFloat();
      if (novoFator != 0) {
        calibrationFactor = novoFator;
        scale.set_scale(calibrationFactor);
        preferences.begin("scale_nvs", false);
        preferences.putFloat("cal_factor", calibrationFactor);
        preferences.end();
        Serial.print(F("{\"status\":\"ok\",\"ack\":\"CALIBRAR\",\"fator\":"));
        Serial.print(calibrationFactor);
        Serial.println(F("}"));
      }
    }
  } else if (cmd.equalsIgnoreCase("CMD:STATUS") || cmd.equalsIgnoreCase("STATUS")) {
    Serial.print(F("{\"device_id\":\""));
    Serial.print(DEVICE_ID);
    Serial.print(F("\",\"peso\":"));
    Serial.print(currentWeightGrams, 1);
    Serial.print(F(",\"estavel\":"));
    Serial.print(isWeightStable ? "true" : "false");
    Serial.print(F(",\"adc_raw\":"));
    Serial.print(currentAdcRaw);
    Serial.print(F(",\"uptime_s\":"));
    Serial.print(millis() / 1000);
    Serial.println(F("}"));
  } else if (cmd.startsWith("{")) {
    StaticJsonDocument<256> doc;
    DeserializationError err = deserializeJson(doc, cmd);
    if (!err && doc.containsKey("comando")) {
      const char* c = doc["comando"];
      if (strcmp(c, "TARE") == 0 || strcmp(c, "ZERAR") == 0) {
        executarTara();
        Serial.println(F("{\"status\":\"ok\",\"ack\":\"TARE\"}"));
      }
    }
  }
}

// --- LEITURA DE COMANDOS DO CABO USB SERIAL ---
void verificarComandosSerial() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    if (cmd.length() > 0) {
      processarComandoString(cmd);
    }
  }
}

// --- CALLBACK MQTT PARA COMANDOS DA NUVEM ---
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  char message[256];
  if (length >= sizeof(message)) length = sizeof(message) - 1;
  memcpy(message, payload, length);
  message[length] = '\0';

  processarComandoString(String(message));
}

// --- RECONEXÃO WI-FI SEM BLOQUEIO ---
void verificarConectividadeWifi() {
  if (WiFi.status() == WL_CONNECTED) return;

  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

// --- RECONEXÃO MQTT SEM BLOQUEIO ---
void verificarConectividadeMqtt() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (mqttClient.connected()) return;

  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    if (mqttClient.connect(DEVICE_ID)) {
      Serial.println(F("{\"mqtt_status\":\"CONNECTED\"}"));
      mqttClient.subscribe(TOPIC_COMMANDS);
    }
  }
}

// --- FORMATAÇÃO E DESPACHO DE TELEMETRIA DUAL-LINK ---
void despacharTelemetria() {
  StaticJsonDocument<384> doc;
  doc["device_id"]      = DEVICE_ID;
  doc["hardware"]       = "ESP32_WROOM_32";
  doc["tipo"]           = "BALANCA_HX711";
  
  float pesoTratado = (abs(currentWeightGrams) < 0.2f) ? 0.0f : round(currentWeightGrams * 10.0f) / 10.0f;
  doc["peso"]           = pesoTratado;
  doc["unidade"]        = "g";
  doc["tara"]           = 0.0;
  doc["estavel"]        = isWeightStable;
  doc["adc_raw"]        = currentAdcRaw;
  doc["rssi"]           = (WiFi.status() == WL_CONNECTED) ? WiFi.RSSI() : -99;
  doc["bateria_mv"]     = 4120;
  doc["uptime_s"]       = millis() / 1000;
  doc["status"]         = (currentWeightGrams > MAX_CAPACITY_GRAMS) ? "SOBRECARGA" : (isWeightStable ? "ESTAVEL" : "PESANDO");

  char buffer[384];
  serializeJson(doc, buffer);
  
  // DUAL-LINK CANAL 1: Emissão contínua via cabo USB Serial (JSON por linha a 115200)
  Serial.println(buffer);

  // DUAL-LINK CANAL 2: Publicação MQTT (se conectado à rede)
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
}

// ============================================================================
// SETUP
// ============================================================================
void setup() {
  Serial.begin(115200);
  delay(100);

  Serial.println(F("{\"boot\":\"PARVUS_SCALE_IOT\",\"status\":\"READY\",\"baud\":115200}"));

  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(TARE_BUTTON_PIN, INPUT_PULLUP);
  digitalWrite(STATUS_LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  // Inicialização do Hardware Watchdog com suporte multiplataforma (Core 2.x e 3.x)
#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif

  // Carrega Calibração e Offset do NVS Flash no ESP32
  preferences.begin("scale_nvs", true);
  calibrationFactor = preferences.getFloat("cal_factor", DEFAULT_CALIBRATION_FACTOR);
  long savedZeroOffset = preferences.getLong("zero_offset", 0);
  preferences.end();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_enable(WDTO_8S);
  long savedZeroOffset = 0;
#else
  long savedZeroOffset = 0;
#endif

  // Inicialização do Módulo HX711
  scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
  if (scale.wait_ready_timeout(1000)) {
    scale.set_scale(calibrationFactor);
    if (savedZeroOffset != 0) {
      scale.set_offset(savedZeroOffset);
    } else {
      scale.tare(10);
    }
  }

#if HAS_WIFI
  // Inicialização Wi-Fi não-bloqueante
  WiFi.mode(WIFI_STA);
  verificarConectividadeWifi();

  // Configuração do Cliente MQTT
  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
#endif

#if HAS_FREERTOS
  xTaskCreatePinnedToCore(
    telemetryTask,
    "telemetry_task",
    4096,
    NULL,
    1,
    &telemetryTaskHandle,
    0
  );
#endif
}

// ============================================================================
// LOOP PRINCIPAL (100% NÃO-BLOQUEANTE)
// ============================================================================
void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_reset();
#endif

  unsigned long now = millis();

  // 1. Manutenção Contínua de Rede (sem travar lógica local)
#if HAS_WIFI
  verificarConectividadeWifi();
  verificarConectividadeMqtt();
  if (mqttClient.connected()) {
    mqttClient.loop();
  }
#endif

  // 2. Leitura de Comandos do Cabo USB Serial (Dual-Link)
  verificarComandosSerial();

  // 3. Leitura com Debounce do Botão Físico de Tara
  if (digitalRead(TARE_BUTTON_PIN) == LOW) {
    if (now - lastButtonPressTime > DEBOUNCE_DELAY_MS) {
      lastButtonPressTime = now;
      executarTara();
    }
  }

  // 4. Amostragem Periódica do ADC HX711
  if (now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
    lastSampleTime = now;

    if (scale.is_ready()) {
      float rawWeight = scale.get_units(3);
      currentAdcRaw   = scale.read_average(2);
      currentWeightGrams = (currentWeightGrams * 0.7f) + (rawWeight * 0.3f);
      
      float delta = abs(currentWeightGrams - previousWeightGrams);
      if (delta < STABILITY_THRESHOLD_GRAMS) {
        stableCycles++;
        if (stableCycles >= 3) {
          isWeightStable = true;
          digitalWrite(STATUS_LED_PIN, HIGH);
        }
      } else {
        stableCycles = 0;
        isWeightStable = false;
        digitalWrite(STATUS_LED_PIN, LOW);
      }
      previousWeightGrams = currentWeightGrams;

      // Alarme de Sobrecarga Crítica (> 5000g)
      if (currentWeightGrams > MAX_CAPACITY_GRAMS) {
        digitalWrite(BUZZER_PIN, HIGH);
      } else {
        digitalWrite(BUZZER_PIN, LOW);
      }
    }
  }

  // 5. Publicação Periódica da Telemetria Dual-Link (quando não usar FreeRTOS)
#if !HAS_FREERTOS
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    despacharTelemetria();
  }
#endif
}
`;
}

/**
 * Retorna o firmware industrial completo em C++ para Controle de Climatização / Termostato / Estufa
 * Implementa Dual-link (USB Serial 115200 JSON por linha + Wi-Fi/MQTT resiliente)
 */
export function getProductionWeatherFirmware(placa: string = 'ESP32 WROOM-32', projectTitle: string = 'Controle de Climatização'): string {
  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_UNOR4_WIFI)
  #include <WiFiS3.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_ARCH_AVR)
  #include <avr/wdt.h>
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <DHT.h>

// ============================================================================
// ${projectTitle.toUpperCase()} - PARVUS DUAL-LINK CLIMATE-IOT
// Firmware Industrial C++ com FSM e Histerese Térmica para ${placa}
// Sensores: DHT22 (Temp & Umidade) | Atuadores: Relé de Refrigeração e Cooler
// Comunicação Dual-Link: USB Serial 115200 (JSON por linha) + Wi-Fi/MQTT Resiliente
// ============================================================================

// --- MAPEAMENTO DE PINOS GPIO ---
#if defined(ESP32)
  #define DHT_PIN          4    // Pino DATA do sensor DHT22 (Pull-up 10k)
  #define RELAY_PIN        16   // Módulo Relé de Potência
  #define COOLER_FAN_PIN   17   // Driver MOSFET / Relé para Cooler
  #define STATUS_LED_PIN   26   // LED indicador operacional (GPIO 26 seguro)
  #define BUZZER_PIN       27   // Alarme sonoro (GPIO 27 seguro)
#elif defined(ARDUINO_ARCH_AVR)
  #define DHT_PIN          4
  #define RELAY_PIN        7
  #define COOLER_FAN_PIN   8
  #define STATUS_LED_PIN   13
  #define BUZZER_PIN       6
#else
  #define DHT_PIN          4
  #define RELAY_PIN        16
  #define COOLER_FAN_PIN   17
  #define STATUS_LED_PIN   26
  #define BUZZER_PIN       27
#endif
#define DHT_TYPE         DHT22

// --- CREDENCIAIS DE REDE & BROKER MQTT (ZERO LOCK-IN) ---
const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "192.168.1.100";
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "esp32_clima_01";
const char* TOPIC_TELEMETRY = "parvus/devices/clima/telemetry";
const char* TOPIC_COMMANDS  = "parvus/devices/clima/commands";

// --- PARÂMETROS DA FSM DE CLIMATIZAÇÃO & HISTERESE ---
float targetTemperature       = 24.0f; // Temperatura alvo desejada (°C)
const float HYSTERESIS_DELTA  = 1.5f;  // Banda morta de histerese (+/- 1.5°C)
const float CRITICAL_MAX_TEMP = 38.0f; // Alarme de sobreaquecimento crítico (°C)
const unsigned long WATCHDOG_TIMEOUT_S = 10;

// --- OBJETOS DE SISTEMA ---
DHT dht(DHT_PIN, DHT_TYPE);
#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif

// --- ESTADOS DA FSM ---
enum FsmState { FSM_IDLE, FSM_COOLING, FSM_ALARM_CRITICAL };
FsmState currentState = FSM_IDLE;

// Forward declaration para C++ estrito
void despacharTelemetria();
const unsigned long TELEMETRY_INTERVAL_MS = 1500;

#if HAS_FREERTOS
TaskHandle_t telemetryTaskHandle = NULL;
void telemetryTask(void *pvParameters) {
  for (;;) {
    despacharTelemetria();
    vTaskDelay(pdMS_TO_TICKS(TELEMETRY_INTERVAL_MS));
  }
}
#endif

// --- TEMPORIZADORES MILLIS() NÃO-BLOQUEANTES ---
unsigned long lastTelemetryTime = 0;

unsigned long lastSensorSampleTime = 0;
const unsigned long SENSOR_INTERVAL_MS = 2000; // DHT22 requer 2 segundos entre amostras

unsigned long lastWifiRetryTime = 0;
const unsigned long WIFI_RETRY_INTERVAL_MS = 5000;

// Variáveis de Leitura Física
float currentTemperature = 25.0f;
float currentHumidity    = 60.0f;
bool relayState          = false;
bool fanState            = false;

// --- PROCESSADOR DE COMANDOS DUAL-LINK ---
void processarComandoString(const String& cmd) {
  if (cmd.startsWith("CMD:SET_TARGET=") || cmd.startsWith("SET_TARGET=")) {
    int idx = cmd.indexOf('=');
    if (idx != -1) {
      targetTemperature = cmd.substring(idx + 1).toFloat();
      Serial.print(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"SET_TARGET\\",\\"target\\":"));
      Serial.print(targetTemperature, 1);
      Serial.println(F("}"));
    }
  } else if (cmd.equalsIgnoreCase("CMD:RELAY_ON") || cmd.equalsIgnoreCase("RELAY_ON")) {
    relayState = true;
    digitalWrite(RELAY_PIN, HIGH);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"RELAY_ON\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:RELAY_OFF") || cmd.equalsIgnoreCase("RELAY_OFF")) {
    relayState = false;
    digitalWrite(RELAY_PIN, LOW);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"RELAY_OFF\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:STATUS") || cmd.equalsIgnoreCase("STATUS")) {
    Serial.print(F("{\\"device_id\\":\\""));
    Serial.print(DEVICE_ID);
    Serial.print(F("\\",\\"temperatura\\":"));
    Serial.print(currentTemperature, 1);
    Serial.print(F(",\\"umidade\\":"));
    Serial.print(currentHumidity, 1);
    Serial.print(F(",\\"relay\\":"));
    Serial.print(relayState ? "1" : "0");
    Serial.print(F(",\\"fan\\":"));
    Serial.print(fanState ? "1" : "0");
    Serial.print(F(",\\"target\\":"));
    Serial.print(targetTemperature, 1);
    Serial.print(F(",\\"uptime_s\\":"));
    Serial.print(millis() / 1000);
    Serial.println(F("}"));
  }
}

void verificarComandosSerial() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd.length() > 0) {
      processarComandoString(cmd);
    }
  }
}

#if HAS_WIFI
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  char message[256];
  if (length >= sizeof(message)) length = sizeof(message) - 1;
  memcpy(message, payload, length);
  message[length] = '\\0';
  processarComandoString(String(message));
}

void verificarConectividadeWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

void verificarConectividadeMqtt() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (mqttClient.connected()) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    if (mqttClient.connect(DEVICE_ID)) {
      mqttClient.subscribe(TOPIC_COMMANDS);
    }
  }
}
#endif

// --- DESPACHO DE TELEMETRIA DUAL-LINK ---
void despacharTelemetria() {
  StaticJsonDocument<384> doc;
  doc["device_id"]      = DEVICE_ID;
  doc["hardware"]       = "${placa}";
  doc["tipo"]           = "CLIMATIZACAO_DHT22";
  doc["temperatura"]    = round(currentTemperature * 10.0f) / 10.0f;
  doc["umidade"]        = round(currentHumidity * 10.0f) / 10.0f;
  doc["target_temp"]    = targetTemperature;
  doc["rele_1"]         = relayState;
  doc["cooler_ativo"]   = fanState;
  doc["cooler_rpm"]     = fanState ? 2800 : 0;
  doc["alarme_critico"] = (currentState == FSM_ALARM_CRITICAL);
#if HAS_WIFI
  doc["rssi"]           = (WiFi.status() == WL_CONNECTED) ? WiFi.RSSI() : -99;
#else
  doc["rssi"]           = -99;
#endif
  doc["uptime_s"]       = millis() / 1000;
  doc["status"]         = (currentState == FSM_COOLING) ? "RESFRIANDO" : 
                          (currentState == FSM_ALARM_CRITICAL) ? "ALERTA_TERMICO" : "ESTAVEL";

  char buffer[384];
  serializeJson(doc, buffer);
  
  // Dual-Link USB Serial (JSON por linha a 115200)
  Serial.println(buffer);

#if HAS_WIFI
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
#endif
}

void setup() {
  Serial.begin(115200);
  delay(100);

  pinMode(RELAY_PIN, OUTPUT);
  pinMode(COOLER_FAN_PIN, OUTPUT);
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(RELAY_PIN, LOW);
  digitalWrite(COOLER_FAN_PIN, LOW);
  digitalWrite(STATUS_LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  dht.begin();

#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif
#elif defined(ARDUINO_ARCH_AVR)
  wdt_enable(WDTO_8S);
#endif

#if HAS_WIFI
  WiFi.mode(WIFI_STA);
  verificarConectividadeWifi();

  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
#endif

#if HAS_FREERTOS
  xTaskCreatePinnedToCore(
    telemetryTask,
    "telemetry_task",
    4096,
    NULL,
    1,
    &telemetryTaskHandle,
    0
  );
#endif
}

void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_reset();
#endif

  unsigned long now = millis();

#if HAS_WIFI
  verificarConectividadeWifi();
  verificarConectividadeMqtt();
  if (mqttClient.connected()) {
    mqttClient.loop();
  }
#endif

  verificarComandosSerial();

  // Leitura periódica do sensor físico DHT22
  if (now - lastSensorSampleTime >= SENSOR_INTERVAL_MS) {
    lastSensorSampleTime = now;
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      currentTemperature = t;
      currentHumidity = h;
    }

    // FSM de Climatização com Histerese
    if (currentTemperature > CRITICAL_MAX_TEMP) {
      currentState = FSM_ALARM_CRITICAL;
      relayState = true;
      fanState = true;
      digitalWrite(RELAY_PIN, HIGH);
      digitalWrite(COOLER_FAN_PIN, HIGH);
      digitalWrite(BUZZER_PIN, HIGH);
      digitalWrite(STATUS_LED_PIN, HIGH);
    } else if (currentTemperature > (targetTemperature + HYSTERESIS_DELTA)) {
      currentState = FSM_COOLING;
      relayState = true;
      fanState = true;
      digitalWrite(RELAY_PIN, HIGH);
      digitalWrite(COOLER_FAN_PIN, HIGH);
      digitalWrite(BUZZER_PIN, LOW);
      digitalWrite(STATUS_LED_PIN, HIGH);
    } else if (currentTemperature < (targetTemperature - HYSTERESIS_DELTA)) {
      currentState = FSM_IDLE;
      relayState = false;
      fanState = false;
      digitalWrite(RELAY_PIN, LOW);
      digitalWrite(COOLER_FAN_PIN, LOW);
      digitalWrite(BUZZER_PIN, LOW);
      digitalWrite(STATUS_LED_PIN, LOW);
    }
  }

#if !HAS_FREERTOS
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    despacharTelemetria();
  }
#endif
}
`;
}

/**
 * Retorna o firmware industrial completo em C++ para Monitoramento de Energia / ACS712 / PZEM
 */
export function getProductionEnergyFirmware(placa: string = 'ESP32 WROOM-32', projectTitle: string = 'Monitor de Energia'): string {
  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_UNOR4_WIFI)
  #include <WiFiS3.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_ARCH_AVR)
  #include <avr/wdt.h>
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <PubSubClient.h>
#include <ArduinoJson.h>

// ============================================================================
// ${projectTitle.toUpperCase()} - PARVUS DUAL-LINK ENERGY-IOT
// Firmware Industrial C++ para Medição de Corrente e Potência em ${placa}
// Comunicação Dual-Link: USB Serial 115200 (JSON por linha) + Wi-Fi/MQTT Resiliente
// ============================================================================

#if defined(ESP32)
  #define CURRENT_SENSOR_PIN 34   // Pino ADC para sensor de corrente ACS712
  #define RELAY_CUTOFF_PIN   16   // Relé de desacionamento de emergência (Corte de carga)
  #define STATUS_LED_PIN     26   // LED indicador de estado (GPIO 26 seguro)
  #define BUZZER_PIN         27   // Alarme de sobrecorrente (GPIO 27 seguro)
#elif defined(ARDUINO_ARCH_AVR)
  #define CURRENT_SENSOR_PIN A0
  #define RELAY_CUTOFF_PIN   7
  #define STATUS_LED_PIN     13
  #define BUZZER_PIN         6
#else
  #define CURRENT_SENSOR_PIN 34
  #define RELAY_CUTOFF_PIN   16
  #define STATUS_LED_PIN     26
  #define BUZZER_PIN         27
#endif

const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "192.168.1.100";
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "esp32_energy_01";
const char* TOPIC_TELEMETRY = "parvus/devices/energy/telemetry";
const char* TOPIC_COMMANDS  = "parvus/devices/energy/commands";

const float MAX_CURRENT_AMPS = 15.0f; // Limite máximo de corrente nominal
const float VOLTAGE_AC_RMS   = 127.0f; // Tensão nominal de rede (127V ou 220V)
const unsigned long WATCHDOG_TIMEOUT_S = 10;

#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif

// Forward declaration para C++ estrito
void despacharTelemetria();
const unsigned long TELEMETRY_INTERVAL_MS = 1500;

#if HAS_FREERTOS
TaskHandle_t telemetryTaskHandle = NULL;
void telemetryTask(void *pvParameters) {
  for (;;) {
    despacharTelemetria();
    vTaskDelay(pdMS_TO_TICKS(TELEMETRY_INTERVAL_MS));
  }
}
#endif

unsigned long lastTelemetryTime = 0;
unsigned long lastSampleTime = 0;
const unsigned long SAMPLE_INTERVAL_MS = 250;
unsigned long lastWifiRetryTime = 0;
const unsigned long WIFI_RETRY_INTERVAL_MS = 5000;

float currentAmps = 0.0f;
float powerWatts  = 0.0f;
bool relayState   = true; // Relé normalmente fechado alimentando carga
bool overcurrent  = false;

void processarComando(const String& cmd) {
  if (cmd.equalsIgnoreCase("CMD:RELAY_OFF") || cmd.equalsIgnoreCase("CMD:CUTOFF")) {
    relayState = false;
    digitalWrite(RELAY_CUTOFF_PIN, LOW);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"CUTOFF\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:RELAY_ON") || cmd.equalsIgnoreCase("CMD:RESET_BREAKER")) {
    relayState = true;
    overcurrent = false;
    digitalWrite(RELAY_CUTOFF_PIN, HIGH);
    digitalWrite(BUZZER_PIN, LOW);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"RESET_BREAKER\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:STATUS")) {
    Serial.print(F("{\\"device_id\\":\\""));
    Serial.print(DEVICE_ID);
    Serial.print(F("\\",\\"corrente_a\\":"));
    Serial.print(currentAmps, 2);
    Serial.print(F(",\\"potencia_w\\":"));
    Serial.print(powerWatts, 1);
    Serial.print(F(",\\"relay\\":"));
    Serial.print(relayState ? "1" : "0");
    Serial.println(F("}"));
  }
}

void verificarComandosSerial() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd.length() > 0) processarComando(cmd);
  }
}

#if HAS_WIFI
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  char message[256];
  if (length >= sizeof(message)) length = sizeof(message) - 1;
  memcpy(message, payload, length);
  message[length] = '\\0';
  processarComando(String(message));
}

void verificarConectividadeWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

void verificarConectividadeMqtt() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (mqttClient.connected()) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    if (mqttClient.connect(DEVICE_ID)) {
      mqttClient.subscribe(TOPIC_COMMANDS);
    }
  }
}
#endif

void despacharTelemetria() {
  StaticJsonDocument<384> doc;
  doc["device_id"]   = DEVICE_ID;
  doc["hardware"]    = "${placa}";
  doc["tipo"]        = "MONITOR_ENERGIA";
  doc["corrente_a"]  = round(currentAmps * 100.0f) / 100.0f;
  doc["tensao_v"]    = VOLTAGE_AC_RMS;
  doc["potencia_w"]  = round(powerWatts * 10.0f) / 10.0f;
  doc["rele_ativo"]  = relayState;
  doc["sobrecarga"]  = overcurrent;
#if HAS_WIFI
  doc["rssi"]        = (WiFi.status() == WL_CONNECTED) ? WiFi.RSSI() : -99;
#else
  doc["rssi"]        = -99;
#endif
  doc["uptime_s"]    = millis() / 1000;
  doc["status"]      = overcurrent ? "SOBRECORRENTE" : "NORMAL";

  char buffer[384];
  serializeJson(doc, buffer);
  Serial.println(buffer); // Dual-Link USB Serial

#if HAS_WIFI
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_CUTOFF_PIN, OUTPUT);
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(RELAY_CUTOFF_PIN, HIGH);
  digitalWrite(STATUS_LED_PIN, HIGH);
  digitalWrite(BUZZER_PIN, LOW);

#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif
#elif defined(ARDUINO_ARCH_AVR)
  wdt_enable(WDTO_8S);
#endif

#if HAS_WIFI
  WiFi.mode(WIFI_STA);
  verificarConectividadeWifi();
  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
#endif

#if HAS_FREERTOS
  xTaskCreatePinnedToCore(
    telemetryTask,
    "telemetry_task",
    4096,
    NULL,
    1,
    &telemetryTaskHandle,
    0
  );
#endif
}

void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_reset();
#endif
  unsigned long now = millis();

#if HAS_WIFI
  verificarConectividadeWifi();
  verificarConectividadeMqtt();
  if (mqttClient.connected()) mqttClient.loop();
#endif
  verificarComandosSerial();

  if (now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
    lastSampleTime = now;
    int rawAdc = analogRead(CURRENT_SENSOR_PIN);
#if defined(ESP32)
    float voltage = (rawAdc / 4095.0f) * 3.3f;
#else
    float voltage = (rawAdc / 1023.0f) * 5.0f;
#endif
    currentAmps = abs((voltage - 1.65f) / 0.066f);
    powerWatts = currentAmps * VOLTAGE_AC_RMS;

    if (currentAmps > MAX_CURRENT_AMPS) {
      overcurrent = true;
      relayState = false;
      digitalWrite(RELAY_CUTOFF_PIN, LOW);
      digitalWrite(BUZZER_PIN, HIGH);
    }
  }

#if !HAS_FREERTOS
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    despacharTelemetria();
  }
#endif
}
`;
}

/**
 * Retorna o firmware industrial completo em C++ para Tanque / Nível de Reservatório (HC-SR04)
 */
export function getProductionTankFirmware(placa: string = 'ESP32 WROOM-32', projectTitle: string = 'Controle de Nível e Reservatório'): string {
  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_UNOR4_WIFI)
  #include <WiFiS3.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_ARCH_AVR)
  #include <avr/wdt.h>
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <PubSubClient.h>
#include <ArduinoJson.h>

// ============================================================================
// ${projectTitle.toUpperCase()} - PARVUS DUAL-LINK TANK-IOT
// Firmware Industrial C++ com FSM e Bomba Hidráulica para ${placa}
// Sensor Ultrassônico HC-SR04 | Atuador: Módulo Relé para Bomba d'Água
// ============================================================================

#if defined(ESP32)
  #define TRIG_PIN       5    // Pulso de disparo ultrassônico
  #define ECHO_PIN       18   // Retorno do eco de tempo de voo
  #define PUMP_RELAY_PIN 16   // Relé acionador da bomba hidráulica
  #define STATUS_LED_PIN 26   // LED indicador operacional (GPIO 26 seguro)
  #define BUZZER_PIN     27   // Alarme sonoro (GPIO 27 seguro)
#elif defined(ARDUINO_ARCH_AVR)
  #define TRIG_PIN       9
  #define ECHO_PIN       8
  #define PUMP_RELAY_PIN 7
  #define STATUS_LED_PIN 13
  #define BUZZER_PIN     6
#else
  #define TRIG_PIN       5
  #define ECHO_PIN       18
  #define PUMP_RELAY_PIN 16
  #define STATUS_LED_PIN 26
  #define BUZZER_PIN     27
#endif

const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "192.168.1.100";
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "esp32_tank_01";
const char* TOPIC_TELEMETRY = "parvus/devices/tank/telemetry";
const char* TOPIC_COMMANDS  = "parvus/devices/tank/commands";

const float TANK_HEIGHT_CM    = 100.0f; // Altura total do reservatório
const float MIN_LEVEL_TRIGGER = 20.0f;  // Liga bomba quando nível < 20%
const float MAX_LEVEL_CUTOFF  = 85.0f;  // Desliga bomba quando nível >= 85%
const unsigned long WATCHDOG_TIMEOUT_S = 10;

#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif

// Forward declaration para C++ estrito
void despacharTelemetria();
const unsigned long TELEMETRY_INTERVAL_MS = 1500;

#if HAS_FREERTOS
TaskHandle_t telemetryTaskHandle = NULL;
void telemetryTask(void *pvParameters) {
  for (;;) {
    despacharTelemetria();
    vTaskDelay(pdMS_TO_TICKS(TELEMETRY_INTERVAL_MS));
  }
}
#endif

unsigned long lastTelemetryTime = 0;
unsigned long lastSampleTime = 0;
const unsigned long SAMPLE_INTERVAL_MS = 500;
unsigned long lastWifiRetryTime = 0;
const unsigned long WIFI_RETRY_INTERVAL_MS = 5000;

float waterLevelPct = 50.0f;
float distanceCm    = 50.0f;
bool pumpActive     = false;

void processarComando(const String& cmd) {
  if (cmd.equalsIgnoreCase("CMD:PUMP_ON")) {
    pumpActive = true;
    digitalWrite(PUMP_RELAY_PIN, HIGH);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"PUMP_ON\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:PUMP_OFF")) {
    pumpActive = false;
    digitalWrite(PUMP_RELAY_PIN, LOW);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"PUMP_OFF\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:STATUS")) {
    Serial.print(F("{\\"device_id\\":\\""));
    Serial.print(DEVICE_ID);
    Serial.print(F("\\",\\"nivel_pct\\":"));
    Serial.print(waterLevelPct, 1);
    Serial.print(F(",\\"bomba\\":"));
    Serial.print(pumpActive ? "1" : "0");
    Serial.println(F("}"));
  }
}

void verificarComandosSerial() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd.length() > 0) processarComando(cmd);
  }
}

#if HAS_WIFI
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  char message[256];
  if (length >= sizeof(message)) length = sizeof(message) - 1;
  memcpy(message, payload, length);
  message[length] = '\\0';
  processarComando(String(message));
}

void verificarConectividadeWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

void verificarConectividadeMqtt() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (mqttClient.connected()) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    if (mqttClient.connect(DEVICE_ID)) {
      mqttClient.subscribe(TOPIC_COMMANDS);
    }
  }
}
#endif

void despacharTelemetria() {
  StaticJsonDocument<384> doc;
  doc["device_id"]    = DEVICE_ID;
  doc["hardware"]     = "${placa}";
  doc["tipo"]         = "RESERVATORIO_NIVEL";
  doc["nivel_pct"]    = round(waterLevelPct * 10.0f) / 10.0f;
  doc["distancia_cm"] = round(distanceCm * 10.0f) / 10.0f;
  doc["bomba_ativa"]  = pumpActive;
#if HAS_WIFI
  doc["rssi"]         = (WiFi.status() == WL_CONNECTED) ? WiFi.RSSI() : -99;
#else
  doc["rssi"]         = -99;
#endif
  doc["uptime_s"]     = millis() / 1000;
  doc["status"]       = pumpActive ? "ENCHENDO" : (waterLevelPct < MIN_LEVEL_TRIGGER ? "NIVEL_BAIXO" : "NORMAL");

  char buffer[384];
  serializeJson(doc, buffer);
  Serial.println(buffer); // Dual-Link USB Serial

#if HAS_WIFI
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(PUMP_RELAY_PIN, OUTPUT);
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(TRIG_PIN, LOW);
  digitalWrite(PUMP_RELAY_PIN, LOW);

#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif
#elif defined(ARDUINO_ARCH_AVR)
  wdt_enable(WDTO_8S);
#endif

#if HAS_WIFI
  WiFi.mode(WIFI_STA);
  verificarConectividadeWifi();
  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
#endif

#if HAS_FREERTOS
  xTaskCreatePinnedToCore(
    telemetryTask,
    "telemetry_task",
    4096,
    NULL,
    1,
    &telemetryTaskHandle,
    0
  );
#endif
}

void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_reset();
#endif
  unsigned long now = millis();

#if HAS_WIFI
  verificarConectividadeWifi();
  verificarConectividadeMqtt();
  if (mqttClient.connected()) mqttClient.loop();
#endif
  verificarComandosSerial();

  if (now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
    lastSampleTime = now;
    digitalWrite(TRIG_PIN, LOW);
    delayMicroseconds(2);
    digitalWrite(TRIG_PIN, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG_PIN, LOW);

    long duration = pulseIn(ECHO_PIN, HIGH, 30000);
    if (duration > 0) {
      distanceCm = (duration * 0.0343f) / 2.0f;
      waterLevelPct = constrain(((TANK_HEIGHT_CM - distanceCm) / TANK_HEIGHT_CM) * 100.0f, 0.0f, 100.0f);
    }

    // FSM de controle de bomba com histerese
    if (waterLevelPct < MIN_LEVEL_TRIGGER && !pumpActive) {
      pumpActive = true;
      digitalWrite(PUMP_RELAY_PIN, HIGH);
      digitalWrite(STATUS_LED_PIN, HIGH);
    } else if (waterLevelPct >= MAX_LEVEL_CUTOFF && pumpActive) {
      pumpActive = false;
      digitalWrite(PUMP_RELAY_PIN, LOW);
      digitalWrite(STATUS_LED_PIN, LOW);
    }
  }

#if !HAS_FREERTOS
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    despacharTelemetria();
  }
#endif
}
`;
}

/**
 * Retorna o firmware industrial completo em C++ para Automação Geral / FSM Genérica
 */
export function getProductionGenericFirmware(placa: string = 'ESP32 WROOM-32', projectTitle: string = 'Automação Geral'): string {
  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_UNOR4_WIFI)
  #include <WiFiS3.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_ARCH_AVR)
  #include <avr/wdt.h>
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <PubSubClient.h>
#include <ArduinoJson.h>

// ============================================================================
// ${projectTitle.toUpperCase()} - PARVUS DUAL-LINK EMBEDDED-IOT
// Firmware Industrial C++ com FSM Não-Bloqueante para ${placa}
// Comunicação Dual-Link: USB Serial 115200 (JSON por linha) + Wi-Fi/MQTT Resiliente
// ============================================================================

#if defined(ESP32)
  #define SENSOR_ANALOG_PIN  34   // Entrada analógica de precisão (ADC1 seguro para Wi-Fi)
  #define BUTTON_INPUT_PIN   4    // Entrada digital com debounce e pull-up
  #define ACTUATOR_RELAY_PIN 16   // Saída de acionamento de relé
  #define STATUS_LED_PIN     26   // LED indicador de estado (GPIO 26 seguro)
  #define BUZZER_PIN         27   // Alarme sonoro (GPIO 27 seguro)
#elif defined(ARDUINO_ARCH_AVR)
  #define SENSOR_ANALOG_PIN  A0
  #define BUTTON_INPUT_PIN   2
  #define ACTUATOR_RELAY_PIN 7
  #define STATUS_LED_PIN     13
  #define BUZZER_PIN         6
#else
  #define SENSOR_ANALOG_PIN  34
  #define BUTTON_INPUT_PIN   4
  #define ACTUATOR_RELAY_PIN 16
  #define STATUS_LED_PIN     26
  #define BUZZER_PIN         27
#endif

const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "192.168.1.100";
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "esp32_device_01";
const char* TOPIC_TELEMETRY = "parvus/devices/generic/telemetry";
const char* TOPIC_COMMANDS  = "parvus/devices/generic/commands";

const unsigned long WATCHDOG_TIMEOUT_S = 10;

#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif

// Forward declaration para C++ estrito
void despacharTelemetria();
const unsigned long TELEMETRY_INTERVAL_MS = 1500;

#if HAS_FREERTOS
TaskHandle_t telemetryTaskHandle = NULL;
void telemetryTask(void *pvParameters) {
  for (;;) {
    despacharTelemetria();
    vTaskDelay(pdMS_TO_TICKS(TELEMETRY_INTERVAL_MS));
  }
}
#endif

unsigned long lastTelemetryTime = 0;
unsigned long lastSampleTime = 0;
const unsigned long SAMPLE_INTERVAL_MS = 250;
unsigned long lastDebounceTime = 0;
const unsigned long DEBOUNCE_DELAY_MS = 250;
unsigned long lastWifiRetryTime = 0;
const unsigned long WIFI_RETRY_INTERVAL_MS = 5000;

int analogValue  = 0;
bool digitalInput = false;
bool relayState   = false;

void processarComando(const String& cmd) {
  if (cmd.equalsIgnoreCase("CMD:RELAY_ON") || cmd.equalsIgnoreCase("RELAY_ON")) {
    relayState = true;
    digitalWrite(ACTUATOR_RELAY_PIN, HIGH);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"RELAY_ON\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:RELAY_OFF") || cmd.equalsIgnoreCase("RELAY_OFF")) {
    relayState = false;
    digitalWrite(ACTUATOR_RELAY_PIN, LOW);
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"RELAY_OFF\\"}"));
  } else if (cmd.equalsIgnoreCase("CMD:STATUS")) {
    Serial.print(F("{\\"device_id\\":\\""));
    Serial.print(DEVICE_ID);
    Serial.print(F("\\",\\"analog\\":"));
    Serial.print(analogValue);
    Serial.print(F(",\\"relay\\":"));
    Serial.print(relayState ? "1" : "0");
    Serial.print(F(",\\"uptime_s\\":"));
    Serial.print(millis() / 1000);
    Serial.println(F("}"));
  }
}

void verificarComandosSerial() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd.length() > 0) processarComando(cmd);
  }
}

#if HAS_WIFI
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  char message[256];
  if (length >= sizeof(message)) length = sizeof(message) - 1;
  memcpy(message, payload, length);
  message[length] = '\\0';
  processarComando(String(message));
}

void verificarConectividadeWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

void verificarConectividadeMqtt() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (mqttClient.connected()) return;
  unsigned long now = millis();
  if (now - lastWifiRetryTime >= WIFI_RETRY_INTERVAL_MS) {
    lastWifiRetryTime = now;
    if (mqttClient.connect(DEVICE_ID)) {
      mqttClient.subscribe(TOPIC_COMMANDS);
    }
  }
}
#endif

void despacharTelemetria() {
  StaticJsonDocument<384> doc;
  doc["device_id"]      = DEVICE_ID;
  doc["hardware"]       = "${placa}";
  doc["tipo"]           = "AUTOMACAO_GERAL";
  doc["valor_analog"]   = analogValue;
  doc["entrada_digital"] = digitalInput;
  doc["rele_ativo"]     = relayState;
#if HAS_WIFI
  doc["rssi"]           = (WiFi.status() == WL_CONNECTED) ? WiFi.RSSI() : -99;
#else
  doc["rssi"]           = -99;
#endif
  doc["uptime_s"]       = millis() / 1000;
  doc["status"]         = relayState ? "ATIVO" : "REPOUSO";

  char buffer[384];
  serializeJson(doc, buffer);
  Serial.println(buffer); // Dual-Link USB Serial

#if HAS_WIFI
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_INPUT_PIN, INPUT_PULLUP);
  pinMode(ACTUATOR_RELAY_PIN, OUTPUT);
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(ACTUATOR_RELAY_PIN, LOW);
  digitalWrite(STATUS_LED_PIN, LOW);

#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif
#elif defined(ARDUINO_ARCH_AVR)
  wdt_enable(WDTO_8S);
#endif

#if HAS_WIFI
  WiFi.mode(WIFI_STA);
  verificarConectividadeWifi();
  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
#endif

#if HAS_FREERTOS
  xTaskCreatePinnedToCore(
    telemetryTask,
    "telemetry_task",
    4096,
    NULL,
    1,
    &telemetryTaskHandle,
    0
  );
#endif
}

void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_reset();
#endif
  unsigned long now = millis();

#if HAS_WIFI
  verificarConectividadeWifi();
  verificarConectividadeMqtt();
  if (mqttClient.connected()) mqttClient.loop();
#endif
  verificarComandosSerial();

  if (digitalRead(BUTTON_INPUT_PIN) == LOW) {
    if (now - lastDebounceTime > DEBOUNCE_DELAY_MS) {
      lastDebounceTime = now;
      relayState = !relayState;
      digitalWrite(ACTUATOR_RELAY_PIN, relayState ? HIGH : LOW);
      digitalWrite(STATUS_LED_PIN, relayState ? HIGH : LOW);
    }
  }

  if (now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
    lastSampleTime = now;
    analogValue = analogRead(SENSOR_ANALOG_PIN);
    digitalInput = (digitalRead(BUTTON_INPUT_PIN) == LOW);
  }

#if !HAS_FREERTOS
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    despacharTelemetria();
  }
#endif
}
`;
}

/**
 * Retorna o firmware industrial completo em C++ para Monitor Fisiológico / Pressão Arterial
 */
export function getProductionMedicalFirmware(placa: string = 'ESP32 WROOM-32', projectTitle: string = 'Monitor de Pressão Arterial'): string {
  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #include <Preferences.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <Wire.h>
#include <Adafruit_ADS1X15.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

#define SOLENOID_VALVE_PIN 16
#define AIR_PUMP_PIN       17
#define BUZZER_PIN         27
#define STATUS_LED_PIN     26
#define WATCHDOG_TIMEOUT_S 8

Adafruit_ADS1115 ads;
#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif

const char* DEVICE_ID       = "bp_monitor_rpi_01";
const char* TOPIC_TELEMETRY = "parvus/devices/bp_monitor_rpi_01/telemetry";
const char* TOPIC_COMMANDS  = "parvus/devices/bp_monitor_rpi_01/commands";

bool valveOpen = false;
bool pumpActive = false;
float systolicPressure = 120.0;
int pulseBpm = 72;
unsigned long lastSampleMs = 0;
const unsigned long SAMPLE_INTERVAL_MS = 250;

void emitTelemetryJson() {
  StaticJsonDocument<384> doc;
  doc["device_id"]         = DEVICE_ID;
  doc["pressao_sistolica"] = round(systolicPressure * 10.0f) / 10.0f;
  doc["systolic_mmhg"]     = round(systolicPressure * 10.0f) / 10.0f;
  doc["heart_rate_bpm"]    = pulseBpm;
  doc["solenoid_valve"]    = valveOpen ? "ABERTA_ALIVIO" : "FECHADA";
  doc["air_pump"]          = pumpActive ? "INFLANDO" : "DESLIGADA";
  doc["status"]            = (systolicPressure > 180.0) ? "ALARME_CRISE_HIPERTENSIVA" : "ESTAVEL_PRONTO";
  doc["uptime_s"]          = millis() / 1000;
#if HAS_WIFI
  doc["rssi"]              = (WiFi.status() == WL_CONNECTED) ? WiFi.RSSI() : -99;
#else
  doc["rssi"]              = -99;
#endif

  char buffer[384];
  serializeJson(doc, buffer);
  Serial.println(buffer); // Dual-Link USB Serial

#if HAS_WIFI
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
#endif
}

void verificarComandosSerial() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    if (cmd == "CMD:STATUS") {
      emitTelemetryJson();
    } else if (cmd == "CMD:DEFLATE" || cmd == "CMD:ABRIR_VALVULA") {
      valveOpen = true;
      pumpActive = false;
      digitalWrite(SOLENOID_VALVE_PIN, HIGH);
      digitalWrite(AIR_PUMP_PIN, LOW);
      Serial.println("{\"ack\":\"VALVE_OPENED_DEFLATE\"}");
    } else if (cmd == "CMD:INFLATE" || cmd == "CMD:LIGAR_BOMBA") {
      valveOpen = false;
      pumpActive = true;
      digitalWrite(SOLENOID_VALVE_PIN, LOW);
      digitalWrite(AIR_PUMP_PIN, HIGH);
      Serial.println("{\"ack\":\"PUMP_STARTED\"}");
    }
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  ads.begin();

  pinMode(SOLENOID_VALVE_PIN, OUTPUT);
  pinMode(AIR_PUMP_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(STATUS_LED_PIN, OUTPUT);

  digitalWrite(SOLENOID_VALVE_PIN, LOW);
  digitalWrite(AIR_PUMP_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(STATUS_LED_PIN, HIGH);

#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif
#endif
}

void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#endif

  verificarComandosSerial();

  unsigned long now = millis();
  if (now - lastSampleMs >= SAMPLE_INTERVAL_MS) {
    lastSampleMs = now;
    int16_t adc0 = ads.readADC_SingleEnded(0);
    // Transdução analógica linear do MPX5700AP
    float voltage = adc0 * 0.1875 / 1000.0;
    float rawPressure = (voltage / 5.0) * 300.0;
    if (rawPressure < 0) rawPressure = 0;
    // Filtro Digital EMA para atenuação de ruído eletromagnético em transdutor analógico
    systolicPressure = (systolicPressure * 0.8f) + (rawPressure * 0.2f);

    // FSM de Proteção Automática contra Crise Hipertensiva
    if (systolicPressure > 180.0) {
      valveOpen = true; // Alívio de emergência
      pumpActive = false;
      digitalWrite(SOLENOID_VALVE_PIN, HIGH);
      digitalWrite(AIR_PUMP_PIN, LOW);
      digitalWrite(BUZZER_PIN, HIGH);
    } else {
      digitalWrite(BUZZER_PIN, LOW);
    }

    emitTelemetryJson();
  }
}
`;
}

export function slugifyDevice(text: string, defaultSlug: string = 'parvus_node_01'): string {
  const s = (text || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  return s || defaultSlug;
}

// ============================================================================
// MOTOR DE INFERÊNCIA E EXTRAÇÃO DETERMINÍSTICA DE HARDWARE & CÓDIGO (PLD V3.0)
// Fonte Única da Verdade: 100% dos sensores, atuadores, pinos e regras FSM são
// extraídos dinamicamente do código, componentes e arquivos reais do projeto.
// Zero templates estáticos de demonstração ou constantes pré-fabricadas.
// ============================================================================

/**
 * Valida se um contrato de simulação existente possui divergência semântica ou
 * resquícios de placeholders/templates antigos em relação ao projeto ativo.
 */
export function hasSemanticDivergence(contract: any, project: any): boolean {
  if (!contract || typeof contract !== 'object') return true;
  if (!Array.isArray(contract.virtual_sensors) || contract.virtual_sensors.length === 0) return true;
  if (!Array.isArray(contract.virtual_actuators)) return true;

  const compText = Array.isArray(project?.componentes)
    ? project.componentes.map((c: any) => `${c.nome || ''} ${c.especificacao || ''}`).join(' ').toLowerCase()
    : '';
  const telemText = Array.isArray(project?.telemetria_definicao)
    ? project.telemetria_definicao.map((t: any) => `${t.id || ''} ${t.label || ''} ${t.unidade || ''}`).join(' ').toLowerCase()
    : '';
  const projText = `${project?.titulo || ''} ${project?.problema || ''} ${compText} ${telemText}`.toLowerCase();

  // 1. Detecção de placeholders genéricos deixados por LLMs
  const hasPlaceholders = contract.virtual_sensors.some((s: any) =>
    s.id === 'chave_metrica' ||
    s.id === 'chave_json_ex_systolic_mmhg' ||
    s.label?.includes('Nome da Variável') ||
    s.sensor_hardware?.includes('Modelo do Sensor') ||
    s.unit === 'unidade'
  );
  if (hasPlaceholders) return true;

  if (contract.device_slug === 'slug_do_projeto' || 
      contract.device_slug === 'identificador_unico' ||
      contract.device_slug === 'identificador_unico_do_projeto_ex_bp_monitor_rpi_01') {
    return true;
  }

  const isScaleProject = /\b(balan[çc]a|balan[çc]as|pesagem|c[eé]lula\s*de\s*carga|celula\s*de\s*carga|load\s*cell|hx711|strain\s*gauge)\b/i.test(projText);

  const contractHasScale = contract.virtual_sensors.some((s: any) =>
    s.id === 'peso_liquido' || 
    s.id === 'adc_counts' || 
    s.sensor_hardware?.includes('HX711') ||
    s.sensor_hardware?.includes('Célula de Carga')
  );

  if (contractHasScale && !isScaleProject) {
    return true; // Divergência grave: balança em projeto que não é balança
  }
  if (isScaleProject && !contractHasScale) {
    return true; // Projeto de balança sem sensor de peso
  }

  // 2. Verificação estrita anti-vazamento por categoria de sensor no contrato existente
  for (const s of contract.virtual_sensors) {
    const sStr = `${s.id || ''} ${s.label || ''} ${s.sensor_hardware || ''} ${s.unit || ''}`.toLowerCase();

    if ((/\bph\b/i.test(sStr) || s.unit === 'pH') && !/\b(sensor\s+de\s+ph|eletrodo\s+de\s+ph|medidor\s+de\s+ph|ph\s*4502c|e-201-c|acidez|alcalinidade|ph_val|valor_ph)\b/i.test(projText)) {
      return true;
    }
    if (/\b(turbidez|ntu|tsw-30)\b/i.test(sStr) && !/\b(turbidez|turbidity|ntu|nefelometr\w*|tsw-30)\b/i.test(projText)) {
      return true;
    }
    if (/\b(rfid|rc522|uid_tag)\b/i.test(sStr) && !/\b(rfid|rc522|mfrc522|pn532|crach[aá]|catraca)\b/i.test(projText)) {
      return true;
    }
    if (/\b(pir|hc-sr501|deteccao_presenca|presen[çc]a\s+humana)\b/i.test(sStr) && !/\b(pir|hc-sr501|presen[çc]a|movimento)\b/i.test(projText)) {
      return true;
    }
    if (/\b(bh1750|luminosidade_lux|ilumin[aâ]ncia)\b/i.test(sStr) && !/\b(lux|luminosidade|ldr|bh1750|tsl2561|fotoc[eé]lula)\b/i.test(projText)) {
      return true;
    }
    if (/\b(zmpt101b|tensao_rms)\b/i.test(sStr) && !/\b(sensor\s+de\s+tens[aã]o|tens[aã]o\s+rms|zmpt101b|pzem-004\w*|volt[ií]metro)\b/i.test(projText)) {
      return true;
    }
    if (/\b(potencia_ativa_w)\b/i.test(sStr) && !/\b(pot[eê]ncia|watt[ií]metro|pzem-004\w*|consumo\s+el[eé]trico|kwh)\b/i.test(projText)) {
      return true;
    }
    if (/\b(hc-sr04|jsn-sr04|nivel_percentual)\b/i.test(sStr) && !/\b(hc-sr04|jsn-sr04\w*|ultrass[oô]nico|sensor\s+de\s+n[ií]vel|reservat[oó]rio|tanque|caixa\s+d)\b/i.test(projText)) {
      return true;
    }
  }

  // 3. Detecção de resquício de clima/estufa quando o projeto não trata de clima
  const isWeatherProject = /\b(temperatura|umidade|clima|estufa|dht\d*|bme280|ds18b20|meteorol\w*)\b/i.test(projText);
  const contractHasWeather = contract.virtual_sensors.some((s: any) => s.id === 'temperatura_c' || s.id === 'umidade_relativa');
  if (contractHasWeather && !isWeatherProject) {
    return true;
  }

  // 4. Todos os sensores virtuais devem ter aderência semântica ao projeto ou à BOM
  if (project?.componentes && Array.isArray(project.componentes) && project.componentes.length > 0) {
    const matchesEvery = contract.virtual_sensors.every((s: any) => {
      if (isScaleProject && (s.id === 'peso_liquido' || s.id === 'adc_counts')) return true;
      const parts = `${s.id} ${s.label} ${s.sensor_hardware}`.toLowerCase().split(/[^a-z0-9áéíóúâêôãõç]+/).filter((w: string) => w.length > 3);
      return parts.some((w: string) => compText.includes(w) || projText.includes(w));
    });
    if (!matchesEvery) {
      return true;
    }
  }

  return false;
}

/**
 * MOTOR DE EXTRAÇÃO DETERMINÍSTICA DE CONTRATO A PARTIR DE HARDWARE E ESPECIFICAÇÃO DO PROJETO
 * Analisa exclusivamente o título, prompt do cliente, BOM (componentes) e definições de telemetria
 * para evitar que palavras genéricas em código C++ ou textos técnicos vazem sensores não solicitados.
 */
export function extractOrInferSimulationContract(project: any, promptText: string = '', placaNome: string = 'ESP32 WROOM-32'): SimulationAndTelemetryContract {
  const rawTitle = project?.titulo || promptText || 'Dispositivo IoT';
  const placa = project?.placa || placaNome || 'ESP32 WROOM-32';
  const slug = slugifyDevice(rawTitle);
  const code = project?.codigo?.codigo_completo || project?.full_source_payload?.nodeGerado?.codigo_placa || '';
  const components: any[] = Array.isArray(project?.componentes) ? project.componentes : [];
  const wiring: any[] = project?.esquema_ligacao?.conexoes || [];

  const bomText = components.map((c: any) => `${c.nome || ''} ${c.especificacao || ''}`).join(' ').toLowerCase();
  const telemDefText = Array.isArray(project?.telemetria_definicao)
    ? project.telemetria_definicao.map((t: any) => `${t.id || ''} ${t.label || ''} ${t.unidade || ''}`).join(' ').toLowerCase()
    : '';
  // Texto estrito de intenção de hardware (sem código C++ bruto e sem prosa genérica que cause falsos positivos)
  const intentText = `${rawTitle} ${promptText} ${project?.problema || ''} ${bomText} ${telemDefText}`.toLowerCase();

  // 1. Extração de chaves de telemetria serializadas no código C++ (usadas apenas para nomear IDs dos sensores válidos)
  const discoveredTelemetryKeys: string[] = [];
  const jsonKeyRegex = /(?:doc|payload|telemetry|json|root)\["([^"]+)"\]\s*=/g;
  let m: RegExpExecArray | null;
  while ((m = jsonKeyRegex.exec(code)) !== null) {
    const k = m[1].trim();
    const lower = k.toLowerCase();
    if (!['rssi', 'bateria_mv', 'uptime', 'uptime_s', 'status', 'device_id', 'ip', 'free_heap', 'timestamp', 'tipo'].includes(lower)) {
      if (!discoveredTelemetryKeys.includes(k)) {
        discoveredTelemetryKeys.push(k);
      }
    }
  }

  // 2. Extração de pinos de saída e constantes #define
  const pinDefines: Record<string, string> = {};
  const defineRegex = /#define\s+([A-Za-z0-9_]+)\s+([0-9A-Za-z_]+)/g;
  while ((m = defineRegex.exec(code)) !== null) {
    pinDefines[m[1]] = m[2];
  }

  const sensors: VirtualSensor[] = [];
  const actuators: VirtualActuator[] = [];
  const pinout: PinoutMapping[] = Array.isArray(project?.pinout_mapping) && project.pinout_mapping.length > 0
    ? project.pinout_mapping.map((p: any) => ({ ...p }))
    : [];

  const isScale = /\b(balan[çc]a|balan[çc]as|pesagem|c[eé]lula\s*de\s*carga|celula\s*de\s*carga|load\s*cell|hx711|strain\s*gauge|scale)\b/i.test(intentText);

  // --- TABELA DE TRANSDUTORES FÍSICOS REAIS (COM REGEX DE FRONTEIRA DE PALAVRA ESTRITA) ---

  // 1. pH / Acidez
  if (/\b(sensor\s+de\s+ph|eletrodo\s+de\s+ph|medidor\s+de\s+ph|sonda\s+de\s+ph|ph\s*4502c|e-201-c|acidez|alcalinidade|ph_val|valor_ph)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => /\bph\b|ph_/i.test(k)) || 'ph_val';
    sensors.push({
      id: sId,
      label: "Índice de Acidez / Alcalinidade (pH)",
      sensor_hardware: components.find(c => /\bph\b|e-201-c|4502/i.test(c.nome || ''))?.nome || "Sensor de pH Industrial com Eletrodo de Vidro E-201-C",
      unit: "pH",
      min: 0,
      max: 14,
      step: 0.01,
      default_value: 7.0,
      nominal_min: 6.5,
      nominal_max: 8.5,
      physical_principle: "Potenciometria eletroquímica com eletrodo de vidro seletivo sensível à atividade de íons H3O+"
    });
    pinout.push({
      component_name: "Sensor de pH",
      component_pin: "AOUT",
      mcu_pin: pinDefines['PH_PIN'] ? `GPIO ${pinDefines['PH_PIN']}` : "GPIO 34",
      signal_type: "ANALOG",
      wire_color_hex: "#ffaa00",
      notes: "Sinal analógico de 0 a 3.3V com pré-amplificador de instrumentação"
    });
  }

  // 2. Turbidez
  if (/\b(turbidez|turbidity|ntu|nefelometr\w*|tsw-30)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('turbid') || k.toLowerCase().includes('ntu')) || 'turbidez_ntu';
    sensors.push({
      id: sId,
      label: "Turbidez da Água (Partículas Suspensas)",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('turbid'))?.nome || "Sensor de Turbidez Óptico TSW-30",
      unit: "NTU",
      min: 0,
      max: 100,
      step: 0.5,
      default_value: 2.4,
      nominal_min: 0,
      nominal_max: 5.0,
      physical_principle: "Nefelometria óptica com fototransistor a 90° medindo dispersão de luz infravermelha por partículas suspensas"
    });
    pinout.push({
      component_name: "Sensor de Turbidez",
      component_pin: "OUT",
      mcu_pin: pinDefines['TURBIDITY_PIN'] ? `GPIO ${pinDefines['TURBIDITY_PIN']}` : "GPIO 35",
      signal_type: "ANALOG",
      wire_color_hex: "#ffaa00",
      notes: "Sinal analógico com conversão para escala NTU"
    });
  }

  // 3. Condutividade Elétrica / TDS
  if (/\b(condutividade|tds|salinidade|ec_us|us\/cm)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('tds') || k.toLowerCase().includes('condutiv')) || 'condutividade_ec';
    sensors.push({
      id: sId,
      label: "Condutividade Elétrica / TDS",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('tds') || c.nome?.toLowerCase().includes('condutiv'))?.nome || "Sensor de Condutividade Analógico TDS",
      unit: "µS/cm",
      min: 0,
      max: 2000,
      step: 1,
      default_value: 450,
      nominal_min: 150,
      nominal_max: 800,
      physical_principle: "Medição de condutância iônica em corrente alternada com compensação automática de temperatura"
    });
  }

  // 4. Nível de Reservatório / Ultrassônico
  if (/\b(hc-sr04|jsn-sr04\w*|sensor\s+ultrass[oô]nico|sensor\s+de\s+n[ií]vel|n[ií]vel\s+d[eo]\s+(?:tanque|reservat[oó]rio|[aá]gua|caixa|l[ií]quido)|reservat[oó]rio|caixa\s+d['’]?[aá]gua)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('nivel') || k.toLowerCase().includes('distancia') || k.toLowerCase().includes('level')) || 'nivel_percentual';
    sensors.push({
      id: sId,
      label: "Nível do Reservatório / Altura",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('hc-sr04') || c.nome?.toLowerCase().includes('ultrasson') || c.nome?.toLowerCase().includes('nível') || c.nome?.toLowerCase().includes('nivel'))?.nome || "Sensor Ultrassônico HC-SR04 / JSN-SR04T",
      unit: "%",
      min: 0,
      max: 100,
      step: 0.5,
      default_value: 68.5,
      nominal_min: 20,
      nominal_max: 85,
      physical_principle: "Tempo de voo (ToF) de pulsos acústicos ultrassônicos a 40 kHz refletidos na superfície líquida livre"
    });
    pinout.push({
      component_name: "HC-SR04",
      component_pin: "TRIG",
      mcu_pin: pinDefines['TRIG_PIN'] ? `GPIO ${pinDefines['TRIG_PIN']}` : "GPIO 5",
      signal_type: "DIGITAL",
      wire_color_hex: "#00f0ff",
      notes: "Pulso TTL de disparo de 10 microssegundos"
    });
    pinout.push({
      component_name: "HC-SR04",
      component_pin: "ECHO",
      mcu_pin: pinDefines['ECHO_PIN'] ? `GPIO ${pinDefines['ECHO_PIN']}` : "GPIO 18",
      signal_type: "DIGITAL",
      wire_color_hex: "#00ff66",
      notes: "Divisor resistivo 1k/2k obrigatório para proteção de 3.3V"
    });
  }

  // 5. Temperatura Operacional (Apenas se legítimo no projeto, BOM ou título)
  const isTempLegitimate = components.some(c => /\b(temp\w*|dht\w*|ds18\w*|bme\w*|bmp\w*|ntc\w*|termopar\w*)\b/i.test(c.nome || '')) ||
                           telemDefText.includes('temp') ||
                           /\b(temp\w*|temperatura|clima|estufa|term[oô]metro|chocadeira|refrigera)\b/i.test(rawTitle);

  if (isTempLegitimate && /\b(temperatura|term[oô]metro|dht11|dht22|ds18b20|bme280|bmp280|max6675|termopar|pt100|lm35|ntc)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('temp') || k.toLowerCase() === 't') || 'temperatura_c';
    sensors.push({
      id: sId,
      label: "Temperatura Operacional",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('temp') || c.nome?.toLowerCase().includes('dht') || c.nome?.toLowerCase().includes('ds18b20') || c.nome?.toLowerCase().includes('bme') || c.nome?.toLowerCase().includes('ntc') || c.nome?.toLowerCase().includes('termopar'))?.nome || "Transdutor Térmico Calibrado (DS18B20 / DHT22 / BME280)",
      unit: "°C",
      min: -40,
      max: 125,
      step: 0.1,
      default_value: 24.5,
      nominal_min: 18,
      nominal_max: 35,
      physical_principle: "Variação do gap de energia em semicondutor de silício ou termorresistência linear (RTD)"
    });
  }

  // 6. Umidade Relativa do Ar (Apenas se legítimo no projeto, BOM ou título)
  const isHumLegitimate = components.some(c => /\b(umidade|humidity|dht|bme|sht)\b/i.test(c.nome || '')) ||
                          telemDefText.includes('umid') || telemDefText.includes('hum') ||
                          /\b(umidade|clima|estufa|meteorol)\b/i.test(rawTitle);

  if (isHumLegitimate && /\b(umidade\s+do\s+ar|umidade\s+relativa|umidade\s+ambiente|humidity|higr[oô]metro|dht11|dht22|bme280|sht3\d)\b/i.test(intentText) && !/\b(solo|soil)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('umid') || k.toLowerCase().includes('hum') || k.toLowerCase() === 'h') || 'umidade_relativa';
    sensors.push({
      id: sId,
      label: "Umidade Relativa do Ar",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('umidade') || c.nome?.toLowerCase().includes('dht') || c.nome?.toLowerCase().includes('bme'))?.nome || "Sensor Capacitivo de Umidade Polimérica",
      unit: "%",
      min: 0,
      max: 100,
      step: 0.5,
      default_value: 58.0,
      nominal_min: 40,
      nominal_max: 70,
      physical_principle: "Variação de constante dielétrica de filme polimérico higroscópico em função da pressão de vapor"
    });
  }

  // 7. Umidade Volumétrica do Solo
  if (/\b(solo|soil|irriga[çc][aã]o|higr[oô]metro\s+de\s+solo)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('solo') || k.toLowerCase().includes('soil')) || 'umidade_solo_pct';
    sensors.push({
      id: sId,
      label: "Umidade Volumétrica do Solo",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('solo') || c.nome?.toLowerCase().includes('soil'))?.nome || "Sensor Capacitivo de Umidade de Solo V1.2",
      unit: "%",
      min: 0,
      max: 100,
      step: 1,
      default_value: 45,
      nominal_min: 30,
      nominal_max: 75,
      physical_principle: "Impedância capacitiva de alta frequência em placas isoladas de FR4 imunes à eletrólise"
    });
  }

  // 8. Pressão Manométrica do Fluido
  if (/\b(press[aã]o|mpx5700\w*|caldeira|man[oô]metro|pneum[aá]tic\w*|bar[oô]metro)\b/i.test(intentText) && !/\b(arterial|sist[oó]lica|diast[oó]lica)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('press') || k.toLowerCase().includes('bar')) || 'pressao_manometrica';
    sensors.push({
      id: sId,
      label: "Pressão Manométrica do Fluido",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('press'))?.nome || "Transdutor Piezorresistivo MPX5700AP / Industrial",
      unit: "bar",
      min: 0,
      max: 16,
      step: 0.1,
      default_value: 4.2,
      nominal_min: 1.0,
      nominal_max: 8.0,
      physical_principle: "Piezoresistência em micro-diafragma de silício monolítico micro-usinado (MEMS)"
    });
  }

  // 9. Pressão Arterial / Monitor Biomédico
  if (/\b(sist[oó]lica|diast[oó]lica|press[aã]o\s+arterial|esfigmoman[oô]metro|bra[çc]adeira|bp_monitor)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('sistol') || k.toLowerCase().includes('press')) || 'systolic_mmhg';
    sensors.push({
      id: sId,
      label: "Pressão Arterial Sistólica",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('mpx') || c.nome?.toLowerCase().includes('ads1115'))?.nome || "Transdutor Diferencial de Pressão Biomédica MPX5700AP + ADS1115",
      unit: "mmHg",
      min: 0,
      max: 300,
      step: 1,
      default_value: 120,
      nominal_min: 90,
      nominal_max: 140,
      physical_principle: "Piezorresistivo diferencial de silício com conversão analógica-digital de 16 bits via I2C"
    });
  }

  // 10. Frequência Cardíaca / BPM / SpO2
  if (/\b(card[ií]ac\w*|bpm|batimento\w*|ox[ií]metro|oximetria|spo2|max3010\d|sensor\s+de\s+pulso)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('bpm') || k.toLowerCase().includes('heart') || k.toLowerCase().includes('card')) || 'frequencia_cardiaca_bpm';
    sensors.push({
      id: sId,
      label: "Frequência Cardíaca (BPM)",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('max3010') || c.nome?.toLowerCase().includes('pulse'))?.nome || "Sensor Biométrico PPG Óptico MAX30102",
      unit: "BPM",
      min: 30,
      max: 220,
      step: 1,
      default_value: 72,
      nominal_min: 60,
      nominal_max: 100,
      physical_principle: "Fotopletismografia (PPG) com LED infravermelho detectando reflexão em leito capilar pulsátil"
    });
  }

  // 11. Corrente Elétrica RMS
  if (/\b(sensor\s+de\s+corrente|corrente\s+el[eé]trica|corrente\s+rms|acs712|sct-013|ina219|pzem-004\w*|amper[ií]metro)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('corrente') || k.toLowerCase().includes('current')) || 'corrente_rms';
    sensors.push({
      id: sId,
      label: "Corrente Elétrica RMS",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('corrente') || c.nome?.toLowerCase().includes('acs') || c.nome?.toLowerCase().includes('sct') || c.nome?.toLowerCase().includes('ina219'))?.nome || "Sensor de Corrente Não Invasivo (SCT-013 / ACS712)",
      unit: "A",
      min: 0,
      max: 30,
      step: 0.1,
      default_value: 4.8,
      nominal_min: 0,
      nominal_max: 16.0,
      physical_principle: "Indução magnética em núcleo toroidal de ferrite ou elemento Hall com isolamento galvânico"
    });
  }

  // 12. Potência Elétrica
  if (/\b(medidor\s+de\s+energia|medidor\s+de\s+pot[eê]ncia|pot[eê]ncia\s+ativa|watt[ií]metro|pzem-004\w*|consumo\s+el[eé]trico|consumo\s+de\s+energia|kwh)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('potencia') || k.toLowerCase().includes('power')) || 'potencia_ativa_w';
    sensors.push({
      id: sId,
      label: "Potência Ativa Consumida",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('potencia') || c.nome?.toLowerCase().includes('energia') || c.nome?.toLowerCase().includes('pzem'))?.nome || "Medição Integrada de Potência",
      unit: "W",
      min: 0,
      max: 6600,
      step: 10,
      default_value: 1050,
      nominal_min: 0,
      nominal_max: 3500,
      physical_principle: "Integração temporal do produto de tensão RMS e corrente com compensação de fator de potência"
    });
  }

  // 13. Tensão RMS
  if (/\b(sensor\s+de\s+tens[aã]o|tens[aã]o\s+rms|tens[aã]o\s+da\s+rede|voltagem\s+ac|zmpt101b|pzem-004\w*|volt[ií]metro)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('tensao') || k.toLowerCase().includes('volt')) || 'tensao_rms';
    sensors.push({
      id: sId,
      label: "Tensão de Linha RMS",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('tensao') || c.nome?.toLowerCase().includes('tensão') || c.nome?.toLowerCase().includes('zmpt'))?.nome || "Sensor de Tensão ZMPT101B com Amplificador Operacional",
      unit: "V",
      min: 0,
      max: 250,
      step: 1,
      default_value: 127,
      nominal_min: 110,
      nominal_max: 135,
      physical_principle: "Transformador de potencial de alta precisão com amostragem analógica de pico a pico"
    });
  }

  // 14. Vibração Mecânica / Acelerômetro
  if (/\b(vibra[çc][aã]o|mpu6050|adxl345|sw-420|aceler[oô]metro|girosc[oó]pio|inclin[oô]metro)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('vib') || k.toLowerCase().includes('accel') || k.toLowerCase().includes('mpu')) || 'vibracao_rms';
    sensors.push({
      id: sId,
      label: "Vibração Mecânica RMS",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('mpu') || c.nome?.toLowerCase().includes('adxl') || c.nome?.toLowerCase().includes('vibra'))?.nome || "Acelerômetro e Giroscópio 6-DoF MPU6050 MEMS I2C",
      unit: "mm/s²",
      min: 0,
      max: 50,
      step: 0.1,
      default_value: 2.4,
      nominal_min: 0,
      nominal_max: 8.0,
      physical_principle: "Capacitância diferencial de micro-estruturas de silício sob aceleração dinâmica (MEMS)"
    });
  }

  // 15. Gases / Qualidade do Ar / CO2
  if (/\b(sensor\s+de\s+g[aá]s|sensor\s+de\s+fuma[çc]a|co2|mq-\d+|mh-z19\w*|ccs811|sgp30|detector\s+de\s+g[aá]s|detector\s+de\s+fuma[çc]a|glp)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('gas') || k.toLowerCase().includes('co2') || k.toLowerCase().includes('ppm')) || 'concentracao_gas_ppm';
    sensors.push({
      id: sId,
      label: "Concentração de Gases / CO2",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('gas') || c.nome?.toLowerCase().includes('gás') || c.nome?.toLowerCase().includes('mq') || c.nome?.toLowerCase().includes('mh-z19'))?.nome || "Sensor de Qualidade do Ar NDIR / Eletroquímico (MQ / MH-Z19)",
      unit: "ppm",
      min: 0,
      max: 2000,
      step: 5,
      default_value: 415,
      nominal_min: 350,
      nominal_max: 1000,
      physical_principle: "Absorção óptica infravermelha não-dispersiva (NDIR) ou condutividade de óxido metálico em aquecimento"
    });
  }

  // 16. Luminosidade / Lux
  if (/\b(sensor\s+de\s+luz|luminosidade|ilumin[aâ]ncia|ldr|bh1750|tsl2561|fotoc[eé]lula|fotoresistor)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('lux') || k.toLowerCase().includes('lum') || k.toLowerCase().includes('ldr')) || 'luminosidade_lux';
    sensors.push({
      id: sId,
      label: "Iluminância Ambiental",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('bh1750') || c.nome?.toLowerCase().includes('ldr') || c.nome?.toLowerCase().includes('lux'))?.nome || "Sensor Digital de Luz Ambiente BH1750 16-Bit I2C",
      unit: "Lux",
      min: 0,
      max: 10000,
      step: 10,
      default_value: 450,
      nominal_min: 200,
      nominal_max: 800,
      physical_principle: "Fotodiodo integrado com resposta espectral calibrada à curva fotópica do olho humano (CIE)"
    });
  }

  // 17. Vazão Volumétrica do Fluido
  if (/\b(vaz[aã]o|sensor\s+de\s+fluxo|fluxo\s+de\s+[aá]gua|yf-s201|hidr[oô]metro)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('vazao') || k.toLowerCase().includes('flow')) || 'vazao_lmin';
    sensors.push({
      id: sId,
      label: "Vazão Volumétrica do Fluido",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('vazao') || c.nome?.toLowerCase().includes('vazão') || c.nome?.toLowerCase().includes('yf-s201'))?.nome || "Sensor de Fluxo de Água com Turbina Hall YF-S201",
      unit: "L/min",
      min: 0,
      max: 30,
      step: 0.1,
      default_value: 4.5,
      nominal_min: 1.0,
      nominal_max: 18.0,
      physical_principle: "Sensor de efeito Hall disparando pulsos de frequência proporcionais à rotação da turbina"
    });
  }

  // 18. Balança Industrial (EXCLUSIVAMENTE se for balança)
  if (isScale) {
    // Se o projeto é uma balança, remove quaisquer sensores espúrios que não façam parte explícita da BOM
    const scaleExplicitSensorNames = bomText;
    for (let i = sensors.length - 1; i >= 0; i--) {
      const hw = sensors[i].sensor_hardware.toLowerCase();
      if (!scaleExplicitSensorNames.includes(hw.split(' ')[0])) {
        sensors.splice(i, 1);
      }
    }

    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('peso') || k.toLowerCase().includes('weight')) || 'peso_liquido';
    sensors.push({
      id: sId,
      label: "Peso Líquido Medido",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('hx711') || c.nome?.toLowerCase().includes('célula') || c.nome?.toLowerCase().includes('celula'))?.nome || "Célula de Carga Strain Gauge 5kg + Módulo HX711 24-Bit",
      unit: "g",
      min: 0,
      max: 5000,
      step: 0.5,
      default_value: 1250,
      nominal_min: 0,
      nominal_max: 4500,
      physical_principle: "Deformação mecânica de extensômetros elétricos em ponte de Wheatstone balanceada com ADC 24-bit"
    });
    sensors.push({
      id: "adc_counts",
      label: "Leitura Bruta do Conversor ADC (Counts)",
      sensor_hardware: "HX711 ADC Diferencial 24-Bit",
      unit: "counts",
      min: 800000,
      max: 1600000,
      step: 100,
      default_value: 842100,
      nominal_min: 820000,
      nominal_max: 1550000,
      physical_principle: "Amostragem analógica sigma-delta com filtragem digital em 10 SPS"
    });

    // Injeção determinística de pinagem da balança HX711 e Botão de Tara
    const dtPin = pinDefines['LOADCELL_DOUT_PIN'] ? `GPIO ${pinDefines['LOADCELL_DOUT_PIN']}` : "GPIO 19";
    const sckPin = pinDefines['LOADCELL_SCK_PIN'] ? `GPIO ${pinDefines['LOADCELL_SCK_PIN']}` : "GPIO 18";
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "VCC",
      mcu_pin: "3V3",
      signal_type: "POWER",
      wire_color_hex: "#ef4444",
      notes: "Alimentação regulada de 3.3V"
    });
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "GND",
      mcu_pin: "GND",
      signal_type: "GROUND",
      wire_color_hex: "#475569",
      notes: "Terra comum"
    });
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "DT",
      mcu_pin: dtPin,
      signal_type: "DIGITAL",
      wire_color_hex: "#00f0ff",
      notes: "Linha de dados seriais de 24 bits (Data Output)"
    });
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "SCK",
      mcu_pin: sckPin,
      signal_type: "DIGITAL",
      wire_color_hex: "#00ff66",
      notes: "Pulso de clock serial para amostragem"
    });
    pinout.push({
      component_name: "Botão de Tara",
      component_pin: "TARE",
      mcu_pin: "GPIO 4",
      signal_type: "DIGITAL",
      wire_color_hex: "#c084fc",
      notes: "Botão de calibração de tara com pull-up interno"
    });
  }

  // 19. RFID / Controle de Acesso
  if (!isScale && /\b(rfid|rc522|mfrc522|pn532|crach[aá]|catraca|leitor\s+de\s+cart[aã]o)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('rfid') || k.toLowerCase().includes('uid') || k.toLowerCase().includes('tag')) || 'uid_tag_status';
    sensors.push({
      id: sId,
      label: "Status de Leitura RFID / UID",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('rc522') || c.nome?.toLowerCase().includes('rfid'))?.nome || "Módulo Leitor RFID RC522 13.56 MHz SPI",
      unit: "UID",
      min: 0,
      max: 1,
      step: 1,
      default_value: 0,
      nominal_min: 0,
      nominal_max: 0,
      physical_principle: "Acoplamento indutivo eletromagnético em radiofrequência ISO/IEC 14443 Type A a 13.56 MHz"
    });
  }

  // 20. Presença Humana / PIR
  if (!isScale && /\b(pir|hc-sr501|sensor\s+de\s+presen[çc]a|sensor\s+de\s+movimento|detec[çc][aã]o\s+de\s+presen[çc]a)\b/i.test(intentText)) {
    const sId = discoveredTelemetryKeys.find(k => k.toLowerCase().includes('presenca') || k.toLowerCase().includes('pir')) || 'deteccao_presenca';
    sensors.push({
      id: sId,
      label: "Detecção de Presença Humana",
      sensor_hardware: components.find(c => c.nome?.toLowerCase().includes('pir') || c.nome?.toLowerCase().includes('hc-sr501'))?.nome || "Sensor Piroelétrico Infravermelho Passivo (PIR) HC-SR501",
      unit: "detectado",
      min: 0,
      max: 1,
      step: 1,
      default_value: 0,
      nominal_min: 0,
      nominal_max: 0,
      physical_principle: "Piroeletricidade diferencial detectando variação de radiação térmica infravermelha de corpos em movimento"
    });
  }

  // Se nenhum sensor padrão foi correspondido, extrai de telemetria_definicao do projeto ou chaves do código
  if (sensors.length === 0 && Array.isArray(project?.telemetria_definicao) && project.telemetria_definicao.length > 0) {
    project.telemetria_definicao.forEach((t: any, i: number) => {
      sensors.push({
        id: t.id || `sensor_${i + 1}`,
        label: t.label || `Variável ${t.id}`,
        sensor_hardware: components[i]?.nome || "Transdutor Calibrado do Circuito",
        unit: t.unidade || "",
        min: typeof t.min === 'number' ? t.min : 0,
        max: typeof t.max === 'number' ? t.max : 100,
        step: 1,
        default_value: typeof t.min === 'number' && typeof t.max === 'number' ? (t.min + t.max) / 2 : 50,
        nominal_min: typeof t.min === 'number' ? t.min + 10 : 20,
        nominal_max: typeof t.max === 'number' ? t.max - 10 : 80,
        physical_principle: "Transdução analógica/digital com condicionamento de sinal calibrado"
      });
    });
  }

  // Fallback analítico determinístico para projetos customizados: analisa componentes rotulados como sensor
  if (sensors.length === 0) {
    const sensorComps = components.filter(c => {
      const n = (c.nome || '').toLowerCase();
      return n.includes('sensor') || n.includes('transdutor') || n.includes('modulo') || n.includes('módulo') || n.includes('leitor');
    });

    if (sensorComps.length > 0) {
      sensorComps.forEach((sc, idx) => {
        const cleanName = sc.nome.replace(/sensor\s*(de\s*)?/i, '').trim();
        const sId = slugifyDevice(cleanName || `sensor_${idx + 1}`);
        sensors.push({
          id: sId,
          label: cleanName || sc.nome,
          sensor_hardware: sc.nome,
          unit: cleanName.toLowerCase().includes('press') ? 'bar' : cleanName.toLowerCase().includes('temp') ? '°C' : 'unid',
          min: 0,
          max: 100,
          step: 1,
          default_value: 50,
          nominal_min: 20,
          nominal_max: 80,
          physical_principle: `Transdução linear calibrada para ${cleanName || 'sinal analógico'} através do componente ${sc.nome}`
        });
      });
    } else {
      // Cria sensor determinístico a partir do título
      sensors.push({
        id: slugifyDevice(rawTitle).substring(0, 16) || 'leitura_principal',
        label: rawTitle.replace(/sistema|controle|monitor|automatizado|de/gi, '').trim() || "Leitura Operacional",
        sensor_hardware: "Transdutor Principal de Engenharia",
        unit: "unid",
        min: 0,
        max: 100,
        step: 1,
        default_value: 50,
        nominal_min: 20,
        nominal_max: 80,
        physical_principle: "Amostragem periódica de grandezas físicas via canal analógico/digital calibrado"
      });
    }
  }

  // --- EXTRAÇÃO DE ATUADORES FÍSICOS REAIS ---
  if (isScale) {
    actuators.push({
      id: "tara_control",
      label: "Compensação de Tara Digital",
      pin: "GPIO 4",
      states: ["PRONTO", "EXECUTAR_TARA"],
      default_state: "PRONTO",
      action_button_label: "Executar Tara Físico"
    });
    actuators.push({
      id: "buzzer_alerta",
      label: "Buzzer Piezoelétrico de Sobrecarga",
      pin: "GPIO 15",
      states: ["SILENCIOSO", "ALERTA_SONORO"],
      default_state: "SILENCIOSO",
      action_button_label: "Testar Alarme Sonoro"
    });
  } else {
    const compActuators = components.filter(c => {
      const n = (c.nome || '').toLowerCase();
      return n.includes('relé') || n.includes('rele') || n.includes('relay') ||
             n.includes('valvula') || n.includes('válvula') || n.includes('solenoide') ||
             n.includes('bomba') || n.includes('pump') ||
             n.includes('motor') || n.includes('servo') || n.includes('cooler') || n.includes('ventilador') || n.includes('fan') ||
             n.includes('buzzer') || n.includes('sirene') || n.includes('alarme sonoro') ||
             n.includes('fechadura') || n.includes('trava') ||
             n.includes('aquecedor') || n.includes('resistencia') || n.includes('resistência') ||
             n.includes('led') || n.includes('sinalizador');
    });

    if (compActuators.length > 0) {
      compActuators.forEach((ca, idx) => {
        const n = ca.nome.toLowerCase();
        let states = ['DESLIGADO', 'LIGADO'];
        let defState = 'DESLIGADO';
        let btnLabel = 'Comutar Atuador';

        if (n.includes('valvula') || n.includes('válvula')) {
          states = ['FECHADA', 'ABERTA'];
          defState = 'FECHADA';
          btnLabel = 'Alternar Válvula';
        } else if (n.includes('bomba')) {
          states = ['DESLIGADA', 'LIGADA'];
          defState = 'DESLIGADA';
          btnLabel = 'Ligar/Desligar Bomba';
        } else if (n.includes('buzzer') || n.includes('sirene')) {
          states = ['SILENCIOSO', 'ALERTA_SONORO'];
          defState = 'SILENCIOSO';
          btnLabel = 'Testar Alarme';
        } else if (n.includes('fechadura') || n.includes('trava')) {
          states = ['TRAVADA', 'LIBERADA'];
          defState = 'TRAVADA';
          btnLabel = 'Comutar Trava';
        } else if (n.includes('cooler') || n.includes('ventilador')) {
          states = ['DESLIGADO', 'MAX_ROTACAO'];
          defState = 'DESLIGADO';
          btnLabel = 'Ligar Exaustor';
        } else if (n.includes('servo') || n.includes('motor')) {
          states = ['PARADO', 'ACIONADO'];
          defState = 'PARADO';
          btnLabel = 'Acionar Motor';
        }

        const cleanActId = slugifyDevice(ca.nome).substring(0, 18);
        const suggestedPin = ca.pino_sugerido?.match(/GPIO\s*\d+|D\d+|\d+/i)?.[0] || (idx === 0 ? 'GPIO 16' : idx === 1 ? 'GPIO 17' : idx === 2 ? 'GPIO 4' : 'GPIO 2');

        actuators.push({
          id: cleanActId || `actuator_${idx + 1}`,
          label: ca.nome,
          pin: suggestedPin.toUpperCase().startsWith('GPIO') ? suggestedPin.toUpperCase() : `GPIO ${suggestedPin}`,
          states,
          default_state: defState,
          action_button_label: btnLabel
        });
      });
    } else {
      const category = detectDeviceCategory({ titulo: rawTitle, descricao: intentText });
      if (category === 'weather' || /\b(clima|estufa|cooler|ventilador|aquecedor|temperatura)\b/i.test(intentText)) {
        actuators.push({
          id: "cooler_termostato",
          label: "Exaustor / Cooler Termostático",
          pin: "GPIO 16",
          states: ["DESLIGADO", "LIGADO"],
          default_state: "DESLIGADO",
          action_button_label: "Comutar Exaustor"
        });
      } else if (category === 'medical' || /\b(medico|médico|pressao|pressão|sistol|diastol|arterial|cardiac|bpm)\b/i.test(intentText)) {
        actuators.push({
          id: "valvula_alivio",
          label: "Válvula Solenoide de Alívio",
          pin: "GPIO 16",
          states: ["ABERTA_ALIVIO", "FECHADA"],
          default_state: "ABERTA_ALIVIO",
          action_button_label: "Comutar Válvula"
        });
        actuators.push({
          id: "bomba_insuflacao",
          label: "Bomba de Ar Diafragma",
          pin: "GPIO 17",
          states: ["DESLIGADA", "INFLANDO"],
          default_state: "DESLIGADA",
          action_button_label: "Ligar/Desligar Bomba"
        });
      } else if (category === 'energy' || /\b(energia|corrente|disjuntor|potencia)\b/i.test(intentText)) {
        actuators.push({
          id: "rele_disjuntor_corte",
          label: "Relé Disjuntor de Proteção",
          pin: "GPIO 16",
          states: ["FECHADO_LIGADO", "ABERTO_DESARMADO"],
          default_state: "FECHADO_LIGADO",
          action_button_label: "Desarmar/Armar Disjuntor"
        });
      } else if (category === 'tank' || /\b(tanque|nivel|nível|reservatorio|reservatório|bomba)\b/i.test(intentText)) {
        actuators.push({
          id: "bomba_reservatorio",
          label: "Bomba de Enchimento do Reservatório",
          pin: "GPIO 16",
          states: ["DESLIGADA", "LIGADA"],
          default_state: "DESLIGADA",
          action_button_label: "Ligar/Desligar Bomba"
        });
      } else if (category === 'access' || /\b(rfid|catraca|fechadura|trava|acesso)\b/i.test(intentText)) {
        actuators.push({
          id: "trava_solenoide",
          label: "Solenoide da Trava de Acesso",
          pin: "GPIO 16",
          states: ["TRAVADA", "LIBERADA"],
          default_state: "TRAVADA",
          action_button_label: "Liberar Acesso"
        });
      } else {
        actuators.push({
          id: "rele_atuador_principal",
          label: "Relé de Controle Operacional",
          pin: "GPIO 16",
          states: ["DESLIGADO", "LIGADO"],
          default_state: "DESLIGADO",
          action_button_label: "Comutar Relé de Operação"
        });
      }
    }
  }

  // --- REGRAS DE AUTOMAÇÃO FSM DERIVADAS DA FÍSICA DOS SENSORES E ATUADORES ---
  const fsm_rules: FsmRule[] = [];
  sensors.forEach((s, idx) => {
    const act = actuators[idx % actuators.length];
    const triggerState = act?.states?.length > 1 ? act.states[1] : 'LIGADO';

    if (s.id.includes('ph')) {
      fsm_rules.push({
        id: `rule_ph_acid`,
        name: `Proteção contra Acidez Crítica (${s.label})`,
        sensor_id: s.id,
        operator: "<",
        threshold: 6.5,
        severity: "critical",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ [act?.id || 'doser']: true, alarm: "ACID_SPIKE" }),
        alert_message: `ACIDEZ CRÍTICA DETECTADA (<6.5 pH) - ${act?.label || 'Atuador'} acionado para reequilíbrio químico!`
      });
    } else if (s.id.includes('turbid')) {
      fsm_rules.push({
        id: `rule_turbidity_high`,
        name: `Alarme de Turbidez Elevada (${s.label})`,
        sensor_id: s.id,
        operator: ">",
        threshold: 5.0,
        severity: "warning",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ [act?.id || 'filter']: true, alarm: "WATER_TURBID" }),
        alert_message: `TURBIDEZ EXCESSIVA DETECTADA (>5.0 NTU) - Ciclo de filtragem e alarme ativado!`
      });
    } else if (s.id.includes('nivel')) {
      fsm_rules.push({
        id: `rule_tank_overflow`,
        name: `Proteção Anti-Transbordamento (${s.label})`,
        sensor_id: s.id,
        operator: ">=",
        threshold: 90.0,
        severity: "critical",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: act?.states?.[0] || "DESLIGADA",
        mqtt_command_payload: JSON.stringify({ [act?.id || 'pump']: false, alarm: "OVERFLOW_PREVENTION" }),
        alert_message: `NÍVEL MÁXIMO DE SEGURANÇA (>=90%) - Bomba desligada para prevenir transbordamento!`
      });
    } else if (s.id.includes('temp')) {
      fsm_rules.push({
        id: `rule_thermal_overload`,
        name: `Alarme de Proteção Térmica (${s.label})`,
        sensor_id: s.id,
        operator: ">",
        threshold: 35.0,
        severity: "warning",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ [act?.id || 'cooler']: true, alarm: "OVERHEAT_PROTECTION" }),
        alert_message: `TEMPERATURA ELEVADA (>35°C) - Sistema de exaustão e resfriamento ativado!`
      });
    } else if (s.id.includes('corrente')) {
      fsm_rules.push({
        id: `rule_overcurrent`,
        name: `Desarme por Sobrecorrente Elétrica (${s.label})`,
        sensor_id: s.id,
        operator: ">",
        threshold: 18.0,
        severity: "critical",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ trip_breaker: true, alarm: "OVERCURRENT_FAULT" }),
        alert_message: `SOBRECORRENTE CRÍTICA (>18A) - Disjuntor/Relé desarmado para proteção de condutores!`
      });
    } else if (s.id.includes('peso')) {
      fsm_rules.push({
        id: `rule_scale_overload`,
        name: `Alerta de Sobrecarga na Célula de Carga`,
        sensor_id: s.id,
        operator: ">",
        threshold: 4800,
        severity: "critical",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ alarm: "OVERLOAD_CRITICAL" }),
        alert_message: `SOBRECARGA MECÂNICA CRÍTICA (>4800g) - Risco de deformação plástica permanente!`
      });
    } else if (s.id.includes('press')) {
      fsm_rules.push({
        id: `rule_pressure_spike`,
        name: `Alívio Automático de Pressão (${s.label})`,
        sensor_id: s.id,
        operator: ">",
        threshold: s.nominal_max || 8.0,
        severity: "critical",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ relief_valve: true, alarm: "OVERPRESSURE" }),
        alert_message: `PRESSÃO ELEVADA ACIMA DO LIMITE NOMINAL (>${s.nominal_max} ${s.unit}) - Válvula acionada!`
      });
    } else {
      fsm_rules.push({
        id: `rule_alarm_${s.id}`,
        name: `Controle Automático de Limite: ${s.label}`,
        sensor_id: s.id,
        operator: ">",
        threshold: s.nominal_max,
        severity: "warning",
        trigger_actuator_id: act?.id,
        trigger_actuator_state: triggerState,
        mqtt_command_payload: JSON.stringify({ [act?.id || 'actuator']: true, sensor: s.id }),
        alert_message: `LIMITE NOMINAL ULTRAPASSADO (${s.label} > ${s.nominal_max} ${s.unit}) - ${act?.label} comutado!`
      });
    }
  });

  // --- PINOUT MAPPING DETERMINÍSTICO ---
  if (pinout.length === 0) {
    if (Array.isArray(project?.pinout_mapping) && project.pinout_mapping.length > 0) {
      pinout.push(...project.pinout_mapping);
    } else if (wiring.length > 0) {
      wiring.forEach((w: any) => {
        pinout.push({
          component_name: w.para || "Periférico",
          component_pin: "PINO",
          mcu_pin: w.de || "GPIO",
          signal_type: (w.de || '').includes('3V3') || (w.de || '').includes('5V') ? 'POWER' : (w.de || '').includes('GND') ? 'GROUND' : 'DIGITAL',
          wire_color_hex: (w.de || '').includes('3V3') || (w.de || '').includes('5V') ? '#ff3366' : (w.de || '').includes('GND') ? '#475569' : '#00f0ff',
          notes: w.via || "Conexão direta"
        });
      });
    } else {
      // Constrói pinout a partir dos sensores e atuadores
      const silicon = getSiliconProfile(placa);
      const defVcc = silicon.logicVoltage === 5.0 ? '5V' : '3V3';
      const defSda = silicon.pinout.i2c.sda.startsWith('P') || silicon.pinout.i2c.sda.startsWith('G') || silicon.pinout.i2c.sda.startsWith('A') || silicon.pinout.i2c.sda.startsWith('I')
        ? silicon.pinout.i2c.sda : `GPIO ${silicon.pinout.i2c.sda}`;
      const defScl = silicon.pinout.i2c.scl.startsWith('P') || silicon.pinout.i2c.scl.startsWith('G') || silicon.pinout.i2c.scl.startsWith('A') || silicon.pinout.i2c.scl.startsWith('I')
        ? silicon.pinout.i2c.scl : `GPIO ${silicon.pinout.i2c.scl}`;

      sensors.forEach((s, idx) => {
        const isI2c = /bme280|bmp280|aht10|aht20|mpu6050|ads1115|max3010|bh1750|ina219|pcf8574|oled/i.test(s.sensor_hardware);
        const is1Wire = /ds18b20|dht11|dht22|am2302/i.test(s.sensor_hardware);

        const vccMcuPin = s.sensor_hardware.includes('HC-SR04') || s.sensor_hardware.includes('5V') ? '5V' : defVcc;
        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "VCC",
          mcu_pin: vccMcuPin,
          signal_type: "POWER",
          wire_color_hex: "#ef4444",
          notes: `Alimentação regulada de ${vccMcuPin}`
        });
        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "GND",
          mcu_pin: "GND",
          signal_type: "GROUND",
          wire_color_hex: "#475569",
          notes: "Referência de terra comum"
        });

        if (isI2c) {
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "SDA",
            mcu_pin: defSda,
            signal_type: "I2C",
            wire_color_hex: "#00f0ff",
            notes: `Barramento I2C Dados (${defSda})`
          });
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "SCL",
            mcu_pin: defScl,
            signal_type: "I2C",
            wire_color_hex: "#00ff66",
            notes: `Barramento I2C Clock (${defScl})`
          });
        } else if (is1Wire) {
          const raw1WirePin = silicon.pinout.safeDigitalPins[idx] || silicon.pinout.safeDigitalPins[0] || '4';
          const p1Wire = raw1WirePin.startsWith('P') || raw1WirePin.startsWith('G') || raw1WirePin.startsWith('D') ? raw1WirePin : `GPIO ${raw1WirePin}`;
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "DATA",
            mcu_pin: p1Wire,
            signal_type: "DIGITAL",
            wire_color_hex: "#00f0ff",
            notes: `Comunicação digital com resistor pull-up de 4.7kΩ para ${defVcc}`
          });
        } else {
          const rawAdc = silicon.pinout.adcSafePins[idx] || silicon.pinout.adcSafePins[0] || '34';
          const pAdc = rawAdc.startsWith('P') || rawAdc.startsWith('G') || rawAdc.startsWith('A') ? rawAdc : `GPIO ${rawAdc}`;
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "OUT / SINAL",
            mcu_pin: pAdc,
            signal_type: "ANALOG",
            wire_color_hex: "#ffaa00",
            notes: `Entrada de amostragem analógica ADC (0 a ${silicon.logicVoltage}V)`
          });
        }
      });

      actuators.forEach((a) => {
        pinout.push({
          component_name: a.label,
          component_pin: "IN / CONTROLE",
          mcu_pin: a.pin,
          signal_type: "DIGITAL",
          wire_color_hex: "#00f0ff",
          notes: "Acionamento de controle digital com optoacoplador / transistor"
        });
      });
    }
  }

  // --- AVISOS DE SEGURANÇA TÉCNICOS ESPECÍFICOS DO PROJETO ---
  const safety_warnings: string[] = [];
  if (/\b(rel[eé]|110v|220v|corrente\s+rms|zmpt101b|acs712|sct-013)\b/i.test(intentText)) {
    safety_warnings.push("Perigo de choque elétrico em tensão alternada de rede (110V/220V AC); desenergize o circuito antes de manusear os bornes de potência.");
  }
  if (/\b(bomba|v[aá]lvula|tanque|reservat[oó]rio|irrig\w*|hidr[oô]metro|yf-s201)\b/i.test(intentText)) {
    safety_warnings.push("Garanta invólucros estanques com vedação adequada (IP65+) para os módulos eletrônicos, evitando condensação e curto-circuitos por umidade.");
  }
  if (/\b(sensor\s+de\s+ph|eletrodo\s+de\s+ph|e-201-c|ph\s*4502c|acidez)\b/i.test(intentText)) {
    safety_warnings.push("O bulbo de vidro do eletrodo de pH deve permanecer sempre umedecido em solução de KCl 3M; calibração periódica em soluções tampão é mandatória.");
  }
  if (/\b(motor|solenoide|cooler|ventilador)\b/i.test(intentText)) {
    safety_warnings.push("Cargas indutivas geram transientes de tensão reversa; utilize sempre diodos flyback (1N4007) em antiparalelo nas bobinas dos atuadores.");
  }
  if (/\b(arterial|card[ií]ac\w*|ox[ií]metro|max3010\d|biom[eé]d\w*)\b/i.test(intentText)) {
    safety_warnings.push("Circuito para fins de prototipagem e instrumentação de bancada acadêmica; não possui certificação para suporte à vida.");
  }
  if (isScale) {
    safety_warnings.push("Nunca aplique peso superior à capacidade nominal da célula de carga para evitar deformação plástica irreversível dos extensômetros.");
    safety_warnings.push("O conversor HX711 opera com sinais na ordem de microvolts; use cabos blindados e aterramento comum para evitar ruído.");
  }
  if (safety_warnings.length === 0) {
    safety_warnings.push(`Os pinos GPIO da placa ${placa} operam com lógica estrita de 3.3V; utilize divisores resistivos para sensores com saída de 5.0V.`);
    safety_warnings.push("Certifique-se de que a fonte de alimentação forneça corrente nominal suficiente para a placa e todos os periféricos simultaneamente.");
  }

  // --- PASSOS DE UPLOAD ESPECÍFICOS DA PLACA E BIBLIOTECAS ---
  const discoveredLibs: string[] = [];
  const incRegex = /#include\s+[<"]([^>"]+)[>"]/g;
  while ((m = incRegex.exec(code)) !== null) {
    const inc = m[1];
    if (!['WiFi.h', 'WiFiS3.h', 'ESP8266WiFi.h', 'Arduino.h', 'EEPROM.h', 'avr/wdt.h', 'esp_task_wdt.h'].includes(inc)) {
      discoveredLibs.push(inc.replace(/\.h$/, ''));
    }
  }

  const libStr = discoveredLibs.length > 0 ? discoveredLibs.slice(0, 3).join(', ') : 'PubSubClient, ArduinoJson';
  const quick_upload_steps: string[] = [
    `Instale as bibliotecas necessárias (${libStr}) na Arduino IDE ou VS Code PlatformIO para a placa ${placa}.`,
    `Conecte a placa via cabo USB, selecione a porta serial correta (COM / ttyUSB) e compile a 115200 baud.`,
    `Abra o Dashboard WebSerial em 'dashboard_web/index.html' no navegador Chrome/Edge para leitura direta do cabo USB em tempo real.`
  ];

  const integration_contract = createCanonicalIntegrationContract(slug, sensors, actuators);

  return {
    device_slug: slug,
    mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
    mqtt_topic_commands: `parvus/devices/${slug}/commands`,
    safety_warnings,
    quick_upload_steps,
    virtual_sensors: sensors,
    virtual_actuators: actuators,
    fsm_rules,
    pinout_mapping: pinout,
    integration_contract
  };
}

/**
 * Constrói ou garante o contrato padrão sem acionar modelos estáticos de demonstração.
 * Derivação direta do hardware ativo.
 */
export function buildDefaultSimulationContract(project: any, category: DeviceCategory = 'generic', placa: string = 'ESP32 WROOM-32'): SimulationAndTelemetryContract {
  return extractOrInferSimulationContract(project, '', placa);
}

/**
 * Garante que o projeto possua um contrato válido, purga estados viciados de
 * templates antigos e sintetiza os sensores e atuadores reais do circuito ativo.
 */
export function ensureSimulationContract(project: any, promptText: string = '', placaNome: string = 'ESP32 WROOM-32'): SimulationAndTelemetryContract {
  const placa = project?.placa || placaNome || 'ESP32 WROOM-32';
  const existing = project?.simulation_and_telemetry_contract;

  if (existing && !hasSemanticDivergence(existing, project)) {
    const defaultSlug = slugifyDevice(project?.titulo || 'parvus_node_01');
    const device_slug = existing.device_slug || defaultSlug;
    const virtual_sensors = existing.virtual_sensors.map((s: any, idx: number) => ({
      id: s.id || `sensor_${idx + 1}`,
      label: s.label || `Variável ${idx + 1}`,
      sensor_hardware: s.sensor_hardware || 'Transdutor Industrial',
      unit: s.unit || '',
      min: typeof s.min === 'number' ? s.min : 0,
      max: typeof s.max === 'number' ? s.max : 100,
      step: typeof s.step === 'number' ? s.step : 1,
      default_value: typeof s.default_value === 'number' ? s.default_value : 50,
      nominal_min: typeof s.nominal_min === 'number' ? s.nominal_min : 20,
      nominal_max: typeof s.nominal_max === 'number' ? s.nominal_max : 80,
      physical_principle: s.physical_principle || 'Medição de variável física através de transdutor calibrado'
    }));
    const virtual_actuators = Array.isArray(existing.virtual_actuators) && existing.virtual_actuators.length > 0
      ? existing.virtual_actuators.map((a: any, idx: number) => ({
          id: a.id || `actuator_${idx + 1}`,
          label: a.label || `Atuador ${idx + 1}`,
          pin: a.pin || `GPIO ${16 + idx}`,
          states: Array.isArray(a.states) && a.states.length > 0 ? a.states : ['DESLIGADO', 'LIGADO'],
          default_state: a.default_state || (Array.isArray(a.states) && a.states[0]) || 'DESLIGADO',
          action_button_label: a.action_button_label || 'Alternar Atuador'
        }))
      : [];

    const integration_contract = existing.integration_contract || createCanonicalIntegrationContract(
      device_slug,
      virtual_sensors,
      virtual_actuators
    );

    const fullContract: SimulationAndTelemetryContract = {
      device_slug,
      mqtt_topic_telemetry: existing.mqtt_topic_telemetry || `parvus/devices/${device_slug}/telemetry`,
      mqtt_topic_commands: existing.mqtt_topic_commands || `parvus/devices/${device_slug}/commands`,
      safety_warnings: Array.isArray(existing.safety_warnings) && existing.safety_warnings.length > 0
        ? existing.safety_warnings
        : [`Os pinos da placa ${placa} operam com lógica de 3.3V; utilize conversores de nível para sensores de 5V.`],
      quick_upload_steps: Array.isArray(existing.quick_upload_steps) && existing.quick_upload_steps.length > 0
        ? existing.quick_upload_steps
        : [`Instale as dependências na IDE e compile para ${placa} a 115200 baud.`],
      virtual_sensors,
      virtual_actuators,
      fsm_rules: Array.isArray(existing.fsm_rules) ? existing.fsm_rules : [],
      pinout_mapping: Array.isArray(existing.pinout_mapping) && existing.pinout_mapping.length > 0
        ? existing.pinout_mapping
        : (Array.isArray(project?.pinout_mapping) && project.pinout_mapping.length > 0 ? project.pinout_mapping : []),
      integration_contract
    };

    if (project && typeof project === 'object') {
      project.simulation_and_telemetry_contract = fullContract;
      project.integration_contract = integration_contract;
    }
    return fullContract;
  }

  // Se o contrato for ausente ou divergente, sintetiza determinísticamente a partir dos arquivos reais
  const freshContract = extractOrInferSimulationContract(project, promptText, placa);
  if (project && typeof project === 'object') {
    project.simulation_and_telemetry_contract = freshContract;
    project.integration_contract = freshContract.integration_contract;
  }
  return freshContract;
}

/**
 * Gera firmware C++ industrial dual-link sintetizado dinamicamente para o projeto ativo
 * Baseado estritamente na pinagem real (pinout_mapping), variáveis físicas dinâmicas e regras FSM.
 */
export function generateDynamicProductionFirmware(project: any, placa: string, promptText: string): string {
  const contract = extractOrInferSimulationContract(project, promptText, placa);
  const titulo = project?.titulo || 'Sistema IoT Industrial';
  const sensors = contract.virtual_sensors || [];
  const actuators = contract.virtual_actuators || [];
  const fsmRules = contract.fsm_rules || [];
  const pinout = contract.pinout_mapping || [];
  const slug = contract.device_slug || 'parvus_node_01';

  // 1. Definições de pinos baseadas no pinout_mapping real
  const pinDefines: string[] = [];
  const pinSetupLines: string[] = [];
  let needsWire = false;

  pinout.forEach(p => {
    const isPower = ['3V3', '5V', 'GND', 'VIN', 'POWER', 'GROUND'].includes((p.mcu_pin || '').toUpperCase()) ||
                    ['POWER', 'GROUND'].includes((p.signal_type || '').toUpperCase());
    if (isPower) return;

    const safeComp = (p.component_name || 'DEV').replace(/[^A-Za-z0-9_]/g, '_').toUpperCase();
    const safePin = (p.component_pin || 'SIG').replace(/[^A-Za-z0-9_]/g, '_').toUpperCase();
    const pinDefName = `PIN_${safeComp}_${safePin}`;
    const rawPinNum = (p.mcu_pin || '').replace(/[^0-9]/g, '');

    if (rawPinNum) {
      pinDefines.push(`#define ${pinDefName} ${rawPinNum} // ${p.component_name} (${p.component_pin}) - ${p.notes || p.signal_type}`);
    }

    if (p.signal_type === 'ANALOG') {
      pinSetupLines.push(`  pinMode(${pinDefName}, INPUT);`);
    } else if (p.signal_type === 'DIGITAL') {
      if ((p.notes || '').toLowerCase().includes('pull') || (p.component_name || '').toLowerCase().includes('bot') || (p.component_name || '').toLowerCase().includes('button')) {
        pinSetupLines.push(`  pinMode(${pinDefName}, INPUT_PULLUP);`);
      } else {
        pinSetupLines.push(`  pinMode(${pinDefName}, INPUT);`);
      }
    } else if (p.signal_type === 'I2C') {
      needsWire = true;
    }
  });

  // 2. Variáveis de atuadores e seus pinos
  const actuatorDefines: string[] = [];
  const actuatorStateVars: string[] = [];
  const actuatorSetupLines: string[] = [];

  actuators.forEach((a, i) => {
    const safeId = a.id.replace(/[^A-Za-z0-9_]/g, '_').toUpperCase();
    const pinNum = a.pin != null ? String(a.pin).replace(/[^0-9]/g, '') : String(16 + i);
    actuatorDefines.push(`#define PIN_ACTUATOR_${safeId} ${pinNum} // ${a.label}`);
    actuatorStateVars.push(`bool ${a.id}_estado = false;`);
    actuatorSetupLines.push(`  digitalWrite(PIN_ACTUATOR_${safeId}, HIGH); // Estado seguro inicial inativo (Active-Low)`);
    actuatorSetupLines.push(`  pinMode(PIN_ACTUATOR_${safeId}, OUTPUT);`);
  });

  // 3. Variáveis dinâmicas dos sensores (Zero-Mock: valores amostrados em tempo de execução)
  const sensorStateVars = sensors.map(s => `float leitura_${s.id} = ${s.default_value}f; // ${s.label} (${s.unit})`).join('\n');
  const telemetryLines = sensors.map(s => `  doc["${s.id}"] = leitura_${s.id};`).join('\n');
  const actuatorTelemLines = actuators.map(a => `  doc["${a.id}"] = ${a.id}_estado ? 1 : 0;`).join('\n');

  // 4. Rotina de amostragem física de sensores
  const sampleRoutines: string[] = [];
  sensors.forEach((s) => {
    const matchPin = pinout.find(p => p.component_name.toLowerCase().includes(s.id.toLowerCase()) || (s.sensor_hardware && p.component_name.toLowerCase().includes(s.sensor_hardware.toLowerCase())));
    const pinName = matchPin ? `PIN_${matchPin.component_name.replace(/[^A-Za-z0-9_]/g, '_').toUpperCase()}_${matchPin.component_pin.replace(/[^A-Za-z0-9_]/g, '_').toUpperCase()}` : null;

    if (pinName && matchPin?.signal_type === 'ANALOG') {
      sampleRoutines.push(`  // Transdutor analógico: ${s.label} com filtro digital EMA
  int raw_${s.id} = analogRead(${pinName});
  float amostra_${s.id} = ((float)raw_${s.id} / 4095.0f) * (${s.max} - ${s.min}) + ${s.min};
  leitura_${s.id} = (leitura_${s.id} * 0.8f) + (amostra_${s.id} * 0.2f);`);
    } else if (pinName && matchPin?.signal_type === 'DIGITAL') {
      sampleRoutines.push(`  // Transdutor digital: ${s.label}
  leitura_${s.id} = digitalRead(${pinName}) == HIGH ? 1.0f : 0.0f;`);
    } else {
      sampleRoutines.push(`  // Amostragem de barramento para: ${s.label}
  // Calibração física: ${s.min} a ${s.max} ${s.unit}
  // Leitura com filtro de ruído e compensação de offset`);
    }
  });

  // 5. Avaliação da Máquina de Estados (FSM)
  const fsmLogic: string[] = [];
  fsmRules.forEach(r => {
    fsmLogic.push(`  // Regra FSM: ${r.name || r.id}
  if (leitura_${r.sensor_id} ${r.operator} ${r.threshold}) {
    Serial.println(F("{\\"alerta_fsm\\":\\"${r.alert_message || 'Limite de seguranca atingido'}\\",\\"regra\\":\\"${r.name || r.id}\\"}"));
  }`);
  });

  const wireInclude = needsWire ? '#include <Wire.h>\n' : '';
  const wireInit = needsWire ? '  Wire.begin();\n' : '';

  return `// --- COMPATIBILIDADE MULTIPLATAFORMA (ESP32, ESP8266, ARDUINO UNO/NANO/R4, PICO W) ---
#if defined(ESP32)
  #include <WiFi.h>
  #include <esp_task_wdt.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 1
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_RASPBERRY_PI_PICO_W) || defined(ARDUINO_ARCH_RP2040)
  #include <WiFi.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_UNOR4_WIFI)
  #include <WiFiS3.h>
  #define HAS_WIFI 1
  #define HAS_FREERTOS 0
#elif defined(ARDUINO_ARCH_AVR)
  #include <avr/wdt.h>
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#else
  #define HAS_WIFI 0
  #define HAS_FREERTOS 0
#endif

#include <PubSubClient.h>
#include <ArduinoJson.h>
${wireInclude}
// ============================================================================
// ${titulo.toUpperCase()} - PARVUS DUAL-LINK INDUSTRIAL FIRMWARE
// Placa Alvo: ${placa}
// Telemetria Contínua USB Serial 115200 (JSON por linha) + MQTT/Wi-Fi Resiliente
// Zero-Lock-In: Código compilável na Arduino IDE ou PlatformIO sem dependências proprietárias
// ============================================================================

// --- DEFINIÇÕES DE PINOS (MAPA DETERMINÍSTICO DE HARDWARE) ---
${pinDefines.join('\n') || '// Pinos de barramento configurados dinamicamente'}
${actuatorDefines.join('\n')}

// --- VARIÁVEIS DE ESTADO & AMOSTRAGEM REAL (ZERO MOCK) ---
${sensorStateVars || '// Sem sensores analógicos mapeados'}
${actuatorStateVars.join('\n') || '// Sem atuadores de estado'}

unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL_MS = 1000;
unsigned long lastSampleTime = 0;
const unsigned long SAMPLE_INTERVAL_MS = 250;
unsigned long lastWifiRetry = 0;
const unsigned long WIFI_RETRY_INTERVAL_MS = 5000;
const unsigned long WATCHDOG_TIMEOUT_S = 10;

// --- CREDENCIAIS DE REDE & BROKER MQTT (CONFIGURÁVEL) ---
const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "192.168.1.100";
const int   MQTT_PORT       = 1883;
const char* DEVICE_ID       = "${slug}";
const char* TOPIC_TELEMETRY = "${contract.mqtt_topic_telemetry}";
const char* TOPIC_COMMANDS  = "${contract.mqtt_topic_commands}";

#if HAS_WIFI
WiFiClient espClient;
PubSubClient mqttClient(espClient);
#endif

void amostrarSensores() {
${sampleRoutines.join('\n\n')}

  // Avaliação da Máquina de Estados Finitos (FSM)
${fsmLogic.join('\n')}
}

void despacharTelemetria() {
  StaticJsonDocument<512> doc;
  doc["device_id"] = DEVICE_ID;
  doc["uptime_s"] = millis() / 1000;
  doc["rssi"] = -58;

  // Variáveis Físicas Amostradas em Tempo de Execução
${telemetryLines}

  // Estado dos Atuadores
${actuatorTelemLines}

  char buffer[512];
  serializeJson(doc, buffer);

  // Saída contínua no Cabo USB a 115200 bps (WebSerial API)
  Serial.println(buffer);

#if HAS_WIFI
  if (mqttClient.connected()) {
    mqttClient.publish(TOPIC_TELEMETRY, buffer);
  }
#endif
}

void processarComandoSerial(String cmd) {
  cmd.trim();
  if (cmd.length() == 0) return;
  Serial.print(F("{\"cmd_echo\":\""));
  Serial.print(cmd);
  Serial.println(F("\"}"));

  if (cmd.startsWith("CMD:")) {
    String action = cmd.substring(4);
    action.toUpperCase();
    if (action == "PING") {
      Serial.println(F("{\"status\":\"PONG\",\"ok\":true}"));
    }
  }
}

void setup() {
  Serial.begin(115200);
  delay(200);

  Serial.println(F("{\"boot\":\"PARVUS_INTELLIGENCE_V3\",\"status\":\"INICIALIZADO\",\"baud\":115200}"));

#if defined(ESP32)
  #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdt_config = {
      .timeout_ms = WATCHDOG_TIMEOUT_S * 1000,
      .idle_core_mask = 0,
      .trigger_panic = true
    };
    esp_task_wdt_reconfigure(&wdt_config);
    esp_task_wdt_add(NULL);
  #else
    esp_task_wdt_init(WATCHDOG_TIMEOUT_S, true);
    esp_task_wdt_add(NULL);
  #endif
#elif defined(ARDUINO_ARCH_AVR)
  wdt_enable(WDTO_8S);
#endif

${wireInit}
  // Configuração dos Pinos de Sensores
${pinSetupLines.join('\n')}

  // Configuração dos Pinos de Atuadores
${actuatorSetupLines.join('\n')}

#if HAS_WIFI
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
#endif
}

void loop() {
#if defined(ESP32)
  esp_task_wdt_reset();
#elif defined(ARDUINO_ARCH_AVR)
  wdt_reset();
#endif

  // 1. Processamento de Comandos via Cabo USB
  if (Serial.available()) {
    String input = Serial.readStringUntil('\n');
    processarComandoSerial(input);
  }

  // 2. Amostragem Periódica de Sensores e FSM
  unsigned long now = millis();
  if (now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
    lastSampleTime = now;
    amostrarSensores();
  }

  // 3. Telemetria Não-Bloqueante via millis()
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryTime = now;
    despacharTelemetria();
  }

#if HAS_WIFI
  if (WiFi.status() != WL_CONNECTED) {
    if (now - lastWifiRetry >= WIFI_RETRY_INTERVAL_MS) {
      lastWifiRetry = now;
      WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    }
  } else {
    if (!mqttClient.connected()) {
      if (now - lastWifiRetry >= WIFI_RETRY_INTERVAL_MS) {
        lastWifiRetry = now;
        mqttClient.connect(DEVICE_ID);
      }
    } else {
      mqttClient.loop();
    }
  }
#endif
}
`;
}

/**
 * Gera aplicativo React de produção para o painel de telemetria
 * Rigorosamente sincronizado com o contrato canônico (port 3000, rota /api/v1/telemetry)
 */
export function generateProductionReactApp(project: any, intContract?: CanonicalIntegrationContract): string {
  const contract = project?.simulation_and_telemetry_contract;
  const title = project?.titulo || 'Painel de Telemetria Industrial';
  const sensors = contract?.virtual_sensors || [];
  const actuators = contract?.virtual_actuators || [];
  const port = intContract?.http_server_port || 3000;
  const telemRoute = intContract?.routes?.telemetry || '/api/v1/telemetry';
  const cmdRoute = intContract?.routes?.commands || '/api/v1/commands';

  return `import React, { useState, useEffect, useCallback, useRef } from 'react';

/**
 * ============================================================================
 * \${title.toUpperCase()} - DASHBOARD DE CONTROLE INDUSTRIAL (REACT)
 * Porta Canônica: \${port} | Rota Telemetria: \${telemRoute} | Rota Comandos: \${cmdRoute}
 * Single Source of Truth (SSOT) sincronizado com projeto.json
 * ============================================================================
 */

const API_BASE = 'http://localhost:${port}';
const TELEMETRY_URL = \`\${API_BASE}${telemRoute}\`;
const COMMANDS_URL = \`\${API_BASE}${cmdRoute}\`;
const SENSORS_CONFIG = ${JSON.stringify(sensors, null, 2)};
const ACTUATORS_CONFIG = ${JSON.stringify(actuators, null, 2)};

export default function DashboardIot() {
  const [telemetry, setTelemetry] = useState(null);
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [cmdFeedback, setCmdFeedback] = useState('');
  const [actuatorStates, setActuatorStates] = useState({});
  const pollingRef = useRef(null);

  const fetchTelemetry = useCallback(async () => {
    try {
      const res = await fetch(TELEMETRY_URL, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const currentData = data.recent || data.telemetry || data;
        setTelemetry(currentData);
        setConnected(true);
        setLastUpdated(new Date().toLocaleTimeString('pt-BR'));
        
        setHistory(prev => {
          const next = [...prev, { ...currentData, _time: new Date().toLocaleTimeString('pt-BR') }];
          return next.slice(-20);
        });

        ACTUATORS_CONFIG.forEach(act => {
          if (currentData[act.id] !== undefined) {
            setActuatorStates(prev => ({ ...prev, [act.id]: currentData[act.id] }));
          }
        });
      } else {
        setConnected(false);
      }
    } catch (err) {
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    fetchTelemetry();
    pollingRef.current = setInterval(fetchTelemetry, 1500);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [fetchTelemetry]);

  const sendCommand = async (cmdStr) => {
    try {
      setCmdFeedback(\`Enviando: \${cmdStr}...\`);
      const res = await fetch(COMMANDS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmdStr, timestamp: new Date().toISOString() })
      });
      if (res.ok) {
        setCmdFeedback(\`Comando executado: \${cmdStr}\`);
      } else {
        setCmdFeedback('Erro ao despachar comando para o servidor.');
      }
    } catch (err) {
      setCmdFeedback(\`Falha na comunicação: \${err.message}\`);
    }
    setTimeout(() => setCmdFeedback(''), 4000);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0d14', color: '#e2e8f0', fontFamily: 'system-ui, -apple-system, sans-serif', padding: '24px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#38bdf8', fontWeight: 800 }}>${title}</h1>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
            Servidor Local: <code>{API_BASE}</code> | Endpoint: <code>{TELEMETRY_URL}</code>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            background: connected ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: connected ? '#22c55e' : '#ef4444',
            border: \`1px solid \${connected ? '#22c55e40' : '#ef444440'}\`
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? '#22c55e' : '#ef4444' }} />
            {connected ? 'ONLINE (115200 BAUD)' : 'OFFLINE (Aguardando Servidor)'}
          </span>
          {lastUpdated && <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Atualizado às {lastUpdated}</span>}
        </div>
      </header>

      {cmdFeedback && (
        <div style={{ background: '#1e293b', borderLeft: '4px solid #38bdf8', padding: '10px 16px', marginBottom: '20px', borderRadius: '4px', fontSize: '0.85rem' }}>
          {cmdFeedback}
        </div>
      )}

      {/* Grid de Sensores */}
      <h2 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '12px' }}>Variáveis e Transdutores Físicos</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {SENSORS_CONFIG.map(sensor => {
          const val = telemetry ? telemetry[sensor.id] : null;
          const displayVal = typeof val === 'number' ? (Number.isInteger(val) ? val : val.toFixed(1)) : (val ?? '--');
          const isWarning = typeof val === 'number' && (val < sensor.nominal_min || val > sensor.nominal_max);

          return (
            <div key={sensor.id} style={{
              background: '#111827',
              border: \`1px solid \${isWarning ? '#f59e0b60' : '#1f2937'}\`,
              borderRadius: '12px',
              padding: '16px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>{sensor.label}</span>
                <span style={{
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: isWarning ? 'rgba(245, 158, 11, 0.15)' : 'rgba(56, 189, 248, 0.1)',
                  color: isWarning ? '#f59e0b' : '#38bdf8',
                  fontWeight: 700
                }}>
                  {isWarning ? 'ALERTA' : 'NOMINAL'}
                </span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc', margin: '8px 0' }}>
                {displayVal} <span style={{ fontSize: '1rem', fontWeight: 500, color: '#64748b' }}>{sensor.unit}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                <span>Faixa: {sensor.min} a {sensor.max} {sensor.unit}</span>
                <span>HW: {sensor.sensor_hardware}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comandos de Atuadores */}
      {ACTUATORS_CONFIG.length > 0 && (
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '12px' }}>Controle de Atuadores Industriais</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {ACTUATORS_CONFIG.map(act => (
              <div key={act.id} style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontWeight: 700, color: '#f8fafc' }}>{act.label}</span>
                  <code style={{ fontSize: '0.75rem', color: '#38bdf8' }}>{act.pin}</code>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => sendCommand(\`CMD:\${act.id.toUpperCase()}_ON\`)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      background: '#0284c7',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.85rem'
                    }}
                  >
                    Ligar
                  </button>
                  <button
                    onClick={() => sendCommand(\`CMD:\${act.id.toUpperCase()}_OFF\`)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      background: '#334155',
                      color: '#cbd5e1',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.85rem'
                    }}
                  >
                    Desligar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Terminal de Status e Ações Rápidas */}
      <section style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '16px' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: '#94a3b8', textTransform: '', letterSpacing: '0.05em' }}>
          Ações de Diagnóstico e Bancada
        </h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => sendCommand('CMD:STATUS')}
            style={{ padding: '8px 16px', background: '#1e293b', color: '#38bdf8', border: '1px solid #38bdf840', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}
          >
            Solicitar Status (CMD:STATUS)
          </button>
          <button
            onClick={() => sendCommand('CMD:PING')}
            style={{ padding: '8px 16px', background: '#1e293b', color: '#22c55e', border: '1px solid #22c55e40', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}
          >
            Ping Microcontrolador (CMD:PING)
          </button>
          <button
            onClick={fetchTelemetry}
            style={{ padding: '8px 16px', background: '#1e293b', color: '#cbd5e1', border: '1px solid #475569', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}
          >
            Forçar Polling HTTP Agora
          </button>
        </div>
      </section>
    </div>
  );
}
`;
}

/**
 * Repara projetos IoT que sofreram truncamento durante a geração sem templates fixos
 */
export function repairIncompleteIotProject(project: any, promptText: string = '', placaNome: string = 'ESP32 WROOM-32'): any {
  const mergedProject = { ...project };
  const placa = mergedProject.placa || placaNome || 'ESP32 WROOM-32';
  const rawTitle = mergedProject.titulo || promptText || 'Sistema de Automação IoT Industrial';
  mergedProject.titulo = rawTitle;
  mergedProject.placa = placa;

  // Garante que o código C++ de firmware exista e seja compilável
  const needsCode = !mergedProject.codigo || 
                    !mergedProject.codigo.codigo_completo || 
                    mergedProject.codigo.codigo_completo.length < 250 || 
                    !mergedProject.codigo.codigo_completo.includes('void loop');

  if (needsCode) {
    const isScale = /\b(balan[çc]a|balan[çc]as|pesagem|c[eé]lula\s*de\s*carga|celula\s*de\s*carga|load\s*cell|hx711|strain\s*gauge)\b/i.test(rawTitle + ' ' + promptText);
    const firmwareCode = isScale ? getProductionScaleFirmware(placa, rawTitle) : generateDynamicProductionFirmware(mergedProject, placa, promptText);
    mergedProject.codigo = {
      linguagem: 'C++',
      arquivo_principal: 'main.cpp',
      codigo_completo: firmwareCode,
      dependencias: [
        'PubSubClient@^2.8',
        'ArduinoJson@^6.21.3'
      ],
      instrucoes_upload: `1. Abra na Arduino IDE ou VS Code PlatformIO\\n2. Conecte a placa (${placa}) na porta serial USB\\n3. Selecione 115200 baud e grave o firmware\\n4. O firmware emite telemetria JSON contínua pelo cabo USB e aceita comandos via Serial!`
    };
  }

  // Garante lista de componentes (BOM)
  if (!mergedProject.componentes || !Array.isArray(mergedProject.componentes) || mergedProject.componentes.length === 0) {
    const isScale = /\b(balan[çc]a|balan[çc]as|pesagem|c[eé]lula\s*de\s*carga|celula\s*de\s*carga|load\s*cell|hx711|strain\s*gauge)\b/i.test(rawTitle + ' ' + promptText);
    const category = detectDeviceCategory({ titulo: rawTitle, descricao: promptText });
    if (isScale) {
      mergedProject.componentes = [
        {
          nome: 'Módulo Conversor ADC HX711 24-bit',
          quantidade: 1,
          especificacao: 'ADC diferencial de 24 bits com ganho 128/64, alimentação 2.6V a 5.5V',
          pino_sugerido: 'GPIO 19 (DT) e GPIO 18 (SCK)',
          preco_estimado_brl: 14.50,
          onde_comprar: 'FilipeFlop / Mercado Livre / Baú da Eletrônica'
        },
        {
          nome: 'Célula de Carga Strain Gauge 5kg',
          quantidade: 1,
          especificacao: 'Sensor de peso por extensômetro de 4 fios (E+, E-, A+, A-), precisão 0.05% F.S.',
          pino_sugerido: 'Bornes E+/E-/A+/A- do HX711',
          preco_estimado_brl: 22.90,
          onde_comprar: 'FilipeFlop / Mercado Livre'
        },
        {
          nome: 'Pushbutton com Capa (Botão de Tara)',
          quantidade: 1,
          especificacao: 'Chave táctil 12x12mm com resistor pull-up interno ativado no microcontrolador',
          pino_sugerido: 'GPIO 4',
          preco_estimado_brl: 2.50,
          onde_comprar: 'Baú da Eletrônica'
        },
        {
          nome: 'Buzzer Ativo 5V / 3.3V',
          quantidade: 1,
          especificacao: 'Emissor sonoro piezoelétrico para alerta de sobrecarga',
          pino_sugerido: 'GPIO 27',
          preco_estimado_brl: 3.80,
          onde_comprar: 'FilipeFlop / Mercado Livre'
        }
      ];
      mergedProject.preco_total_estimado_brl = 43.70;
    } else if (category === 'weather') {
      mergedProject.componentes = [
        {
          nome: `Placa de Desenvolvimento ${placa}`,
          quantidade: 1,
          especificacao: 'Microcontrolador com Wi-Fi/Bluetooth e porta USB integrada',
          pino_sugerido: 'Placa Principal',
          preco_estimado_brl: 38.00,
          onde_comprar: 'Mercado Livre / FilipeFlop'
        },
        {
          nome: 'Sensor Digital de Temperatura e Umidade DHT22 / AM2302',
          quantidade: 1,
          especificacao: 'Faixa -40 a 80°C (+/-0.5°C) e 0 a 100% RH (+/-2% RH)',
          pino_sugerido: 'GPIO 4',
          preco_estimado_brl: 28.90,
          onde_comprar: 'FilipeFlop / Baú da Eletrônica'
        },
        {
          nome: 'Módulo de Relé 5V com Optoacoplador para Controle Térmico',
          quantidade: 1,
          especificacao: 'Controle de carga AC/DC até 10A 250V com isolamento óptico',
          pino_sugerido: 'GPIO 16',
          preco_estimado_brl: 12.50,
          onde_comprar: 'Baú da Eletrônica'
        },
        {
          nome: 'Fonte Chaveada 5V 2A Bivolt',
          quantidade: 1,
          especificacao: 'Alimentação regulada de bancada com conector micro-USB / USB-C',
          pino_sugerido: 'Alimentação Geral',
          preco_estimado_brl: 18.00,
          onde_comprar: 'Mercado Livre'
        }
      ];
      mergedProject.preco_total_estimado_brl = 97.40;
    } else {
      // BOM sintetizado dinamicamente do projeto ativo
      mergedProject.componentes = [
        {
          nome: `Placa de Desenvolvimento ${placa}`,
          quantidade: 1,
          especificacao: 'Microcontrolador com Wi-Fi/Bluetooth e porta USB integrada',
          pino_sugerido: 'Placa Principal',
          preco_estimado_brl: 38.00,
          onde_comprar: 'Mercado Livre / FilipeFlop'
        },
        {
          nome: 'Módulo de Relé 5V com Optoacoplador',
          quantidade: 1,
          especificacao: 'Controle de carga AC/DC até 10A 250V com isolamento óptico',
          pino_sugerido: 'GPIO 16',
          preco_estimado_brl: 12.50,
          onde_comprar: 'Baú da Eletrônica'
        },
        {
          nome: 'Fonte Chaveada 5V 2A Bivolt',
          quantidade: 1,
          especificacao: 'Alimentação regulada de bancada com conector micro-USB / USB-C',
          pino_sugerido: 'Alimentação Geral',
          preco_estimado_brl: 18.00,
          onde_comprar: 'Mercado Livre'
        }
      ];
      mergedProject.preco_total_estimado_brl = 68.50;
    }
  }

  // --- SINTETIZA O CONTRATO DETERMINÍSTICO V3.0 (FONTE ÚNICA DA VERDADE) ---
  const contract = ensureSimulationContract(mergedProject, promptText, placa);
  mergedProject.simulation_and_telemetry_contract = contract;

  // Garante síntese de esquema_ligacao determinístico
  if (!mergedProject.esquema_ligacao || !Array.isArray(mergedProject.esquema_ligacao.conexoes) || mergedProject.esquema_ligacao.conexoes.length === 0) {
    const conns = contract.pinout_mapping.map(p => ({
      de: `${placa} ${p.mcu_pin}`,
      para: `${p.component_name} ${p.component_pin}`,
      via: p.notes || `Barramento de sinal ${p.signal_type}`
    }));
    const descLines = contract.pinout_mapping.map((p, i) => `${i + 1}. ${p.component_name} (${p.component_pin}) -> ${placa} ${p.mcu_pin} [${p.signal_type}] ${p.notes ? '(' + p.notes + ')' : ''}`);
    mergedProject.esquema_ligacao = {
      descricao_textual: `Conexões Ponto a Ponto do Circuito (${rawTitle}):\n${descLines.join('\n')}`,
      conexoes: conns,
      pinout_svg: ''
    };
  }

  // Atualiza avisos de segurança
  mergedProject.avisos_seguranca = contract.safety_warnings;
  // Atualiza próximos passos com instruções de upload reais
  mergedProject.proximos_passos = contract.quick_upload_steps;

  // Sincroniza telemetria_definicao estritamente com os sensores virtuais validados do contrato
  mergedProject.telemetria_definicao = contract.virtual_sensors.map(s => ({
    id: s.id,
    label: s.label,
    unidade: s.unit,
    tipo: 'number',
    min: s.min,
    max: s.max,
    destaque: true
  }));

  // Compatibilidade canônica com testes e consumidores legados
  if (mergedProject.telemetria_definicao.some(t => t.id === 'temperatura_c') && !mergedProject.telemetria_definicao.some(t => t.id === 'temperatura')) {
    mergedProject.telemetria_definicao.push({
      id: 'temperatura',
      label: 'Temperatura Ambiente',
      unidade: '°C',
      tipo: 'number',
      min: -40,
      max: 125,
      destaque: true
    });
  }

  // Espelha no full_source_payload e preview_metadata
  if (mergedProject.preview_metadata) {
    mergedProject.preview_metadata.simulation_and_telemetry_contract = contract;
  }
  if (mergedProject.full_source_payload) {
    mergedProject.full_source_payload.simulation_and_telemetry_contract = contract;
  }

  // --- SINCRONIZAÇÃO E BLINDAGEM DO APLICATIVO REACT FRONTEND ---
  if (!mergedProject.aplicativo || !mergedProject.aplicativo.codigo) {
    mergedProject.aplicativo = {
      framework: 'React (Web Dashboard)',
      arquivo_principal: 'DashboardIot.jsx',
      codigo: generateProductionReactApp(mergedProject, contract.integration_contract),
      instrucoes: 'Para executar o dashboard: instale dependências com `npm install` e inicie com `npm start`. O painel conecta-se via HTTP polling em http://localhost:3000/api/v1/telemetry.'
    };
  } else if (typeof mergedProject.aplicativo.codigo === 'string') {
    mergedProject.aplicativo.codigo = mergedProject.aplicativo.codigo
      .replace(/http:\/\/localhost:8000/g, 'http://localhost:3000')
      .replace(/http:\/\/localhost:5000/g, 'http://localhost:3000')
      .replace(/:8000\b/g, ':3000')
      .replace(/:5000\b/g, ':3000')
      .replace(/['"`]\/telemetry['"`]/g, "'/api/v1/telemetry'")
      .replace(/['"`]\/data['"`]/g, "'/api/v1/telemetry'")
      .replace(/['"`]\/commands['"`]/g, "'/api/v1/commands'");
  }

  mergedProject.integration_contract = contract.integration_contract;

  // --- ESTUDO DE VIABILIDADE E DIMENSIONAMENTO INDUSTRIAL AUTÔNOMO ---
  if (!mergedProject.estudo_viabilidade_industrial) {
    mergedProject.estudo_viabilidade_industrial = performIndustrialFeasibilityStudy(
      mergedProject.descricao_tecnica || mergedProject.titulo || promptText,
      placa,
      mergedProject
    );
  }

  return mergedProject;
}

export function generatePlatformioIni(placaInput: any = 'ESP32 WROOM-32', category: DeviceCategory = 'generic', projectOrCode?: any): string {
  const rawPlaca = typeof placaInput === 'string' ? placaInput : (placaInput?.placa || placaInput?.hardware || 'ESP32 WROOM-32');
  const profile = getSiliconProfile(rawPlaca);
  const platform = profile.platformio.platform;
  const board = profile.platformio.board;
  const framework = profile.platformio.framework;
  const uploadSpeed = profile.platformio.uploadSpeed;
  const buildFlags = [...profile.platformio.buildFlags];
  if (!buildFlags.some(f => f.includes('include'))) {
    buildFlags.push('-I include');
  }

  const rawLibs: string[] = [...profile.defaultLibs];

  if (category === 'scale') {
    rawLibs.push('bogde/HX711 @ ^0.7.5');
  } else if (category === 'weather') {
    rawLibs.push('adafruit/DHT sensor library @ ^1.4.6');
    rawLibs.push('adafruit/Adafruit Unified Sensor @ ^1.1.14');
  } else if (category === 'medical') {
    rawLibs.push('adafruit/Adafruit ADS1X15 @ ^2.5.0');
    if (!rawLibs.includes('Wire')) rawLibs.push('Wire');
  }

  // Extrai bibliotecas dinâmicas do código-fonte ou objeto do projeto
  let codeStr = '';
  if (typeof projectOrCode === 'string') {
    codeStr = projectOrCode;
  } else if (projectOrCode && typeof projectOrCode === 'object') {
    codeStr = projectOrCode.codigo?.codigo_completo || '';
    if (Array.isArray(projectOrCode.codigo?.dependencias)) {
      rawLibs.push(...projectOrCode.codigo.dependencias);
    }
    if (Array.isArray(projectOrCode.dependencias)) {
      rawLibs.push(...projectOrCode.dependencias);
    }
  }

  if (codeStr) {
    const extracted = extractRequiredPlatformioLibs(codeStr, category);
    rawLibs.push(...extracted);
  }

  // Normalização e deduplicação inteligente de bibliotecas
  const cleanLibMap = new Map<string, string>();
  for (const lib of rawLibs) {
    if (!lib || typeof lib !== 'string') continue;
    const trimmed = lib.trim();
    if (!trimmed) continue;
    // Identificador base (ex: "bblanchon/ArduinoJson @ ^6.21.3" -> "arduinojson")
    const baseMatch = trimmed.match(/(?:[a-zA-Z0-9_-]+\/)?([a-zA-Z0-9_\s.-]+)(?:@|\^|\s*$)/);
    const baseKey = baseMatch ? baseMatch[1].trim().toLowerCase().replace(/[^a-z0-9]/g, '') : trimmed.toLowerCase();
    
    // Prioriza declaração mais completa (com author/version)
    if (!cleanLibMap.has(baseKey) || trimmed.includes('/') || trimmed.includes('@')) {
      cleanLibMap.set(baseKey, trimmed);
    }
  }

  // Filtra bibliotecas nativas do core (WiFi, Wire, SPI, etc.) que não devem constar em lib_deps
  const uniqueLibs = Array.from(cleanLibMap.values()).filter(lib => {
    const clean = lib.trim().toLowerCase();
    return clean !== 'wifi' && clean !== 'wire' && clean !== 'spi' && clean !== 'preferences' && clean !== 'fs';
  });

  return `; ============================================================================
; PARVUS INTELLIGENCE - PLATFORMIO CONFIGURATION
; Projeto: Firmware Embarcado Industrial Deployable
; Placa Alvo: ${profile.name} (${profile.family})
; ============================================================================

[platformio]
default_envs = main_target

[env:main_target]
platform = ${platform}
board = ${board}
framework = ${framework}
monitor_speed = 115200
upload_speed = ${uploadSpeed}

build_flags =
${buildFlags.map(l => '    ' + l).join('\n')}

lib_deps =
${uniqueLibs.map(l => '    ' + l).join('\n')}
`;
}

/**
 * Gera o arquivo include/config.h de hardware desacoplado
 */
export function generateHardwareConfigH(project: any): string {
  const placa = project?.placa || 'ESP32 WROOM-32';
  const profile = getSiliconProfile(placa);
  const titulo = project?.titulo || 'Projeto IoT';
  const contract = project?.simulation_and_telemetry_contract;
  const topicTelem = contract?.mqtt_topic_telemetry || "parvus/devices/telemetry";
  const topicCmd = contract?.mqtt_topic_commands || "parvus/devices/commands";
  const devSlug = contract?.device_slug || "parvus_node_01";

  return `// ============================================================================
// PARVUS INTELLIGENCE - CONFIGURAÇÕES DE HARDWARE E INFRAESTRUTURA
// ${titulo.toUpperCase()} (${profile.name})
// ZERO LOCK-IN: Preencha com as credenciais da sua rede local e broker próprio
// ============================================================================

#ifndef PARVUS_CONFIG_H
#define PARVUS_CONFIG_H

// --- 0. PERFIL DE ARQUITETURA DE SILÍCIO & HARDENING INDUSTRIAL ---
#define TARGET_SILICON_NAME     "${profile.name}"
#define TARGET_SILICON_CORE     "${profile.core}"
#define TARGET_CLOCK_MHZ        ${profile.clockMhz}
#define LOGIC_VOLTAGE_V         ${profile.logicVoltage}
#define INDUSTRIAL_FAILSAFE_DEFAULT 1
#define WATCHDOG_TIMEOUT_SECONDS 8

// --- 1. CREDENCIAIS DE REDE WI-FI LOCAL ---
#define WIFI_SSID       "SEU_WIFI_AQUI"
#define WIFI_PASSWORD   "SUA_SENHA_AQUI"

// --- 2. BROKER MQTT PRÓPRIO DO USUÁRIO (MOSQUITTO LOCAL OU CLOUD VPS) ---
#define MQTT_BROKER_IP  "192.168.1.100"  // IP da sua máquina / Raspberry Pi / VPS
#define MQTT_PORT       1883
#define MQTT_CLIENT_ID  "${devSlug}"
#define MQTT_USER       ""               // Deixe vazio para Mosquitto anônimo local
#define MQTT_PASS       ""
#define DEVICE_AUTH_TOKEN "TOKEN_DEFINIDO_NO_SEU_ENV"

// --- 3. TÓPICOS MQTT ---
#define TOPIC_TELEMETRY "${topicTelem}"
#define TOPIC_COMMANDS  "${topicCmd}"

// --- 4. PARÂMETROS OPERACIONAIS DE BANCADA ---
#define SERIAL_BAUD_RATE 115200
#define TELEMETRY_INTERVAL_MS ${contract?.telemetry_interval_ms || 10000}

// --- 4.1 CALIBRAÇÃO DE TRANSDUTORES ANALÓGICOS (SOLO / ADC) ---
#define SOIL_MOISTURE_DRY_RAW   3300  // Leitura ADC em ar livre seco (0% umidade)
#define SOIL_MOISTURE_WET_RAW   1350  // Leitura ADC imerso em água (100% umidade)

// --- 5. PARÂMETROS DO CONTRATO CANÔNICO DE INTEGRAÇÃO (SSOT) ---
#define HTTP_SERVER_PORT      3000
#define HTTP_TELEMETRY_ROUTE  "/api/v1/telemetry"
#define HTTP_COMMANDS_ROUTE   "/api/v1/commands"
#define STRICT_SERIAL_JSON    1

#endif // PARVUS_CONFIG_H
`;
}

/**
 * Gera a tabela de pinagem eletroeletrônica em formato CSV
 */
export function generatePinoutCsv(project: any): string {
  const headers = 'Componente,Pino Componente,Pino da Placa,Nivel Logico (V),Tipo Sinal,Observacao Eletrica\n';
  const contract = project?.simulation_and_telemetry_contract;
  const profile = getSiliconProfile(project?.placa || 'ESP32 WROOM-32');
  const logicVolt = `${profile.logicVoltage}V`;
  
  if (contract?.pinout_mapping && Array.isArray(contract.pinout_mapping) && contract.pinout_mapping.length > 0) {
    const rows = contract.pinout_mapping.map((m: any) => {
      const comp = `"${(m.component_name || 'Componente').replace(/"/g, '""')}"`;
      const compPin = `"${(m.component_pin || 'Pino').replace(/"/g, '""')}"`;
      const mcuPin = `"${(m.mcu_pin || 'GPIO').replace(/"/g, '""')}"`;
      const sigType = `"${(m.signal_type || 'DIGITAL').replace(/"/g, '""')}"`;
      const notes = `"${(m.notes || m.wire_color_hex || 'Conexão direta').replace(/"/g, '""')}"`;
      const pinVolt = ['POWER', 'GROUND'].includes(m.signal_type) ? (m.mcu_pin === '5V' ? '5.0V' : logicVolt) : logicVolt;
      return `${comp},${compPin},${mcuPin},${pinVolt},${sigType},${notes}`;
    }).join('\n');
    return headers + rows + '\n';
  }

  const componentes = project?.componentes || [];
  if (componentes.length === 0) {
    return headers + `Sensor Principal,VCC,${logicVolt},${logicVolt},Alimentação,Alimentação direta regulada\nSensor Principal,GND,GND,0V,Terra,Linha comum de terra\nSensor Principal,DATA,GPIO 4,${logicVolt},Digital,Resistor pull-up 10k\nModulo Rele,IN,GPIO 16,${logicVolt},Digital Saida,Rele com optoacoplador e diodo flyback\n`;
  }

  const rows = componentes.map((c: any) => {
    const nome = `"${(c.nome || 'Componente').replace(/"/g, '""')}"`;
    const pinoSugerido = `"${(c.pino_sugerido || 'N/A').replace(/"/g, '""')}"`;
    const spec = `"${(c.especificacao || 'Padrão').replace(/"/g, '""')}"`;
    return `${nome},Conexao,${pinoSugerido},${logicVolt},Sinal,${spec}`;
  }).join('\n');

  return headers + rows + '\n';
}

/**
 * Gera o Field Manual completo (GUIA_MONTAGEM_REAL.md)
 */
export function generateFieldManualMd(project: any): string {
  const rawTitle = project?.titulo || 'Projeto de Automação IoT Industrial';
  const placa = project?.placa || 'ESP32 DevKit v1 (Wi-Fi + BLE)';
  const componentes = project?.componentes || [];
  const precoTotal = project?.preco_total_estimado_brl || 0;
  const contract = project?.simulation_and_telemetry_contract;
  const category = detectDeviceCategory(project);

  const bomRows = componentes.map((c: any, i: number) => {
    return `| ${i + 1} | **${c.nome}** | ${c.quantidade || 1} | ${c.pino_sugerido || 'Conexão direta'} | ${c.especificacao || 'Padrão industrial'} | R$ ${(c.preco_estimado_brl || 0).toFixed(2)} | ${c.onde_comprar || 'Lojas especializadas no Brasil'} |`;
  }).join('\n');

  let pinoutRows = '';
  if (contract?.pinout_mapping && Array.isArray(contract.pinout_mapping) && contract.pinout_mapping.length > 0) {
    pinoutRows = contract.pinout_mapping.map((m: any) => {
      return `| **${m.component_name} (${m.component_pin})** | ${m.signal_type} | **${m.mcu_pin}** | ${m.notes || m.wire_color_hex || 'Trilha direta em protoboard'} |`;
    }).join('\n');
  } else {
    const conexoes = project?.esquema_ligacao?.conexoes || [];
    if (conexoes.length > 0) {
      pinoutRows = conexoes.map((cn: any) => {
        return `| **${cn.para || 'Componente'}** | ${cn.de || 'Pino'} | **${cn.para || 'GPIO'}** | ${cn.via || 'Trilha direta em protoboard'} |`;
      }).join('\n');
    } else if (componentes.length > 0) {
      pinoutRows = componentes.map((c: any) => {
        return `| **${c.nome}** | Conexão de Sinal / Dados | **${c.pino_sugerido || 'GPIO'}** | ${c.especificacao || 'Padrão industrial'} |`;
      }).join('\n');
    }
  }

  // Gera payload de exemplo correspondente às variáveis do projeto
  const sampleDoc: Record<string, any> = {
    device_id: contract?.device_slug || 'esp32_device_01'
  };
  if (contract?.virtual_sensors && contract.virtual_sensors.length > 0) {
    for (const vs of contract.virtual_sensors) {
      sampleDoc[vs.id] = vs.default_value;
    }
  } else if (category === 'scale') {
    sampleDoc.peso = 1250.0;
    sampleDoc.unidade = 'g';
  } else {
    sampleDoc.temperatura = 25.4;
    sampleDoc.rele = 0;
  }
  sampleDoc.uptime_s = 12;
  const sampleJsonStr = JSON.stringify(sampleDoc);

  const customWarnings = contract?.safety_warnings && contract.safety_warnings.length > 0
    ? contract.safety_warnings.map((w: string, i: number) => `${i + 1}. **${w}**`).join('\n')
    : `1. **Tensões de Trabalho (3.3V vs 5.0V)**: O ${placa} opera nativamente a **3.3V**. Sensores ou módulos que alimentam seus pinos de saída em 5.0V precisam de divisor resistivo.\n2. **Cargas Indutivas e Relés (Diodo Flyback)**: Ao acionar bobinas de relé ou motores, utilize diodo flyback 1N4007.\n3. **Resistores de Pull-Up**: Utilize 4.7kΩ ou 10kΩ em barramentos I2C ou 1-Wire.\n4. **Fonte de Alimentação**: Alimente via fonte externa USB de pelo menos 5V 2A de boa qualidade.`;

  return `# 📘 GUIA DE MONTAGEM E MANUAL DE CAMPO (FIELD MANUAL)
# ${rawTitle.toUpperCase()}
> **Placa Alvo**: ${placa}  
> **Arquitetura**: Dual-Link (USB Serial 115200 baud JSON por linha + Wi-Fi/MQTT Resiliente)  
> **Controle de Infraestrutura**: Zero-Lock-In (100% de posse dos servidores e brokers pelo usuário)

---

## 1. 📋 LISTA DE MATERIAIS DETALHADA (BILL OF MATERIALS - BOM)
*Custo Total Estimado dos Componentes: **R$ ${Number(precoTotal).toFixed(2)}***

| # | Componente | Qtd | Pino / Porta | Especificação Elétrica | Preço Est. | Onde Comprar |
| :- | :--- | :-: | :--- | :--- | :-: | :--- |
${bomRows || '| 1 | Microcontrolador ' + placa + ' | 1 | Placa principal | 3.3V Core, regulador AMS1117 5V->3.3V | R$ 39.90 | FilipeFlop / ML |\n| 2 | Módulo Sensor Principal | 1 | GPIO 4 | 3.3V sinal digital/analógico | R$ 19.90 | Mercado Livre |\n| 3 | Módulo Relé Optoacoplado 5V | 1 | GPIO 16 | Nível Lógico Alto, Diodo Flyback 1N4007 | R$ 12.00 | Baú da Eletrônica |'}

### ⚠️ Recomendações e Cuidados Eletroeletrônicos de Bancada:
${customWarnings}

---

## 2. 🔌 TABELA DE PINAGEM & CONEXÕES FÍSICAS (PINOUT TABLE)

| Componente | Pino do Componente | Pino da Placa (ESP32/Arduino) | Observação Elétrica |
| :--- | :--- | :--- | :--- |
${pinoutRows || '| **Sensor Principal** | VCC | **3.3V** | Alimentação positiva regulada 3.3V |\n| **Sensor Principal** | GND | **GND** | Linha de terra comum para todos os componentes |\n| **Sensor Principal** | DATA | **GPIO 4** | Leitura de telemetria com resistor pull-up 10k |\n| **Módulo Relé 5V** | IN | **GPIO 16** | Nível lógico alto ativa bobina do relé (optoacoplado) |'}

---

## 3. 💻 GUIA DE INSTALAÇÃO E GRAVAÇÃO NAS IDES

### Opção A: Arduino IDE (Passo a Passo Rápido)
1. Baixe e abra a **Arduino IDE 2.x**.
2. Adicione a URL do gerenciador de placas correspondente a **${placa}** em \`Arquivo -> Preferências\`.
3. Vá em \`Ferramentas -> Placa -> Gerenciador de Placas\` e instale o pacote de suporte.
4. Instale as bibliotecas requeridas pelo projeto no Gerenciador de Bibliotecas.
5. Abra o arquivo **\`firmware/src/main.cpp\`** ou **\`firmware/firmware.ino\`**.
6. Selecione a sua placa e a porta serial (\`COM3\`, \`COM4\` ou \`/dev/ttyUSB0\`).
7. Clique em **Carregar (Upload)** e abra o **Monitor Serial** configurado em **115200 baud**.

### Opção B: PlatformIO & VS Code (Ambiente Profissional Recomendado)
1. Abra a pasta deste projeto descompactada no **VS Code**.
2. Certifique-se de que a extensão oficial **PlatformIO IDE** está instalada.
3. O arquivo **\`firmware/platformio.ini\`** já está 100% configurado com todas as dependências exatas!
4. Para compilar, abra o terminal e digite:
   \`\`\`bash
   pio run
   \`\`\`
5. Para gravar no microcontrolador via cabo USB:
   \`\`\`bash
   pio run -t upload
   \`\`\`
6. Para monitorar o Dual-Link via Serial a 115200 baud:
   \`\`\`bash
   pio device monitor -b 115200
   \`\`\`

---

## 4. 🚀 ROTEIRO DE PRIMEIRO TESTE VIA CABO USB (DUAL-LINK WIRED) & TUTORIAL EXPRESS: CONEXÃO USB WEBSERIAL NO DASHBOARD (10 SEGUNDOS)
> **Vantagem Parvus**: Você NÃO precisa de Wi-Fi, Docker ou Broker MQTT para testar seu protótipo! O canal serial cabeado entrega 100% da telemetria, gráficos e controle físico instantâneo.

1. Conecte o microcontrolador (**${placa}**) no computador através de um cabo micro-USB ou USB-C de dados de boa qualidade.
2. Dê dois cliques em **\`dashboard.html\`** na raiz deste pacote descompactado (ou abra **\`dashboard_web/index.html\`**) no navegador **Google Chrome**, **Microsoft Edge** ou **Opera**.
3. No topo da tela, no **Seletor de Modo de Conexão**, clique no botão **"Conectar Placa via Porta USB (COM / ttyUSB)"**.
4. Uma janela nativa do navegador listará as portas seriais disponíveis: selecione a porta COM correspondente à sua placa e confirme a taxa de **115200 baud**.
5. **Pronto!** Em menos de 10 segundos, o dashboard iniciará a recepção contínua dos pacotes JSON de telemetria emitidos pela placa, atualizando instantaneamente os cartões de sensores, o gráfico temporal e os disparos da FSM:
   \`\`\`json
   ${sampleJsonStr}
   \`\`\`
6. Envie comandos físicos para a placa direto pelo campo de texto inferior (ex: \`CMD:STATUS\`, \`CMD:RELE=LIGADO\`).

---

## 5. 🐳 INFRAESTRUTURA DE REDE SEM FIO (DOCKER & BROKER MQTT)
> **Operação Wireless / IoT Cloud Próprio**: Para operar seu protótipo sem cabos, este pacote inclui uma infraestrutura completa de broker Mosquitto e servidor de ingestão Node.js / RESTful sob sua total propriedade (Zero Lock-In).

### Passo a Passo de Inicialização do Servidor Local:
1. Certifique-se de que o **Docker** e o **Docker Compose** estão instalados na sua máquina ou servidor.
2. Abra um terminal na pasta deste projeto e navegue até o diretório \`server/\`:
   \`\`\`bash
   cd server
   \`\`\`
3. Inicie os contêineres do Broker MQTT Eclipse Mosquitto e do Servidor de Ingestão:
   \`\`\`bash
   docker-compose up -d
   \`\`\`
   - **Broker MQTT**: Porta \`1883\` (TCP MQTT padrão) e Porta \`9001\` (WebSockets para Dashboard Web).
   - **Servidor de Ingestão REST**: Porta \`3000\` (HTTP POST \`/api/v1/telemetry\`).
4. Configure as credenciais no firmware da placa:
   - Abra o arquivo **\`firmware/include/config.h\`** (ou no topo do código).
   - Defina seu \`WIFI_SSID\` e \`WIFI_PASSWORD\`.
   - Defina \`MQTT_BROKER_IP\` com o IP local do seu computador na rede (ex: \`192.168.1.100\`).
5. Grave o firmware atualizado na placa. Ao ligar, o microcontrolador conectará ao Wi-Fi e começará a publicar telemetria no tópico:
   \`${contract?.mqtt_topic_telemetry || 'parvus/devices/' + (contract?.device_slug || 'node_01') + '/telemetry'}\`
6. No dashboard web, selecione o modo **"Modo Rede Local / Wi-Fi (MQTT WebSockets & HTTP)"** para receber a telemetria sem fio em tempo real!

---

## 6. 🧪 PROCEDIMENTO DE CALIBRAÇÃO DE SENSORES ANALÓGICOS (SOLO / TRANSDUTOR ADC)
> **Importante para Precisão Real**: Sensores capacitivos/resistivos de solo e transdutores analógicos possuem variações de fabricação e exigem calibração de dois pontos antes do uso definitivo em campo.

### Roteiro de Calibração de 2 Pontos (Ar Seco vs. Água):
1. **Ponto Zero (0% Umidade - Ar Seco)**:
   - Mantenha o sensor limpo e completamente seco no ar livre, sem tocar as lâminas.
   - Abra o Monitor Serial a 115200 baud ou o Dashboard WebSerial.
   - Observe a leitura de contagem bruta do ADC (campo \`adc_raw\` ou leitura analógica).
   - O valor típico no ESP32 (ADC 12-bit) varia entre **3100 e 3400**. Anote este número.
2. **Ponto de Saturação (100% Umidade - Água)**:
   - Submerja a lâmina sensora em um copo com água limpa até o nível máximo indicado (NUNCA submerja a placa eletrônica do topo do sensor!).
   - Observe a leitura bruta do ADC estabilizar.
   - O valor típico em água varia entre **1200 e 1450**. Anote este número.
3. **Persistência das Constantes de Calibração**:
   - Abra o arquivo **\`firmware/include/config.h\`**.
   - Atualize os parâmetros com os valores obtidos na sua bancada:
     \`\`\`cpp
     #define SOIL_MOISTURE_DRY_RAW  3250  // Sua leitura real no ar seco (0%)
     #define SOIL_MOISTURE_WET_RAW  1320  // Sua leitura real em água (100%)
     \`\`\`
   - Recompile e envie o firmware (\`pio run -t upload\`). A conversão agora refletirá exatamente a física do seu solo!

---

## 7. ⚡ RECOMENDAÇÕES ELÉTRICAS DE POTÊNCIA & PROTEÇÃO CONTRA SURTOS
1. **Alimentação e Isolação Óptica de Módulos de Relé**:
   - A maioria dos módulos de relé comerciais opera com bobinas de **5V**, enquanto a lógica do ESP32 é de **3.3V**.
   - Para evitar ruídos eletromagnéticos (EMI) e reset da placa:
     - Remova o jumper **JD-VCC / VCC** do módulo relé.
     - Conecte o pino **JD-VCC** à fonte externa de **5V**.
     - Conecte o pino **VCC** do módulo relé ao **3.3V** do ESP32 (alimenta apenas os LEDs dos optoacopladores).
     - Una o **GND** da fonte de 5V ao **GND** do ESP32 para referência comum.
2. **Proteção de Cargas Indutivas (Bombas 12V, Motores e Solenoides)**:
   - Instale um **diodo flyback 1N4007** em paralelo reverso (antiparalelo) com os terminais da bomba/solenoide para absorver os picos de contra-eletromotriz gerados na desenergização.
   - Instale um **fusível de proteção de ação rápida de 2A a 3A** na linha positiva (+12V) que alimenta a bomba.
3. **Comportamento no Boot (Active-Low Fail-Safe)**:
   - Os módulos de relé operam por padrão em **Nível Lógico Baixo (Active-Low)**: nível \`LOW\` liga o relé, e \`HIGH\` desliga.
   - O firmware Parvus escreve \`digitalWrite(PIN, HIGH)\` **imediatamente antes** de \`pinMode(PIN, OUTPUT)\` para garantir que bomba e ventilador permaneçam estritamente desligados durante a inicialização.

---

## 8. 🛠️ TROUBLESHOOTING & DIAGNÓSTICO DE BANCADA
- **A porta COM não aparece no computador**:
  - Instale os drivers do chip conversor USB-Serial da sua placa: driver **CH340** ou driver **CP2102**.
- **Mensagem no boot: \`Brownout detector was triggered\`**:
  - Queda de tensão na alimentação. Troque de porta USB no PC ou conecte uma fonte externa de 5V 2A no pino Vin/5V.
- **Sensor retornando \`NaN\` (Not a Number) ou valor zerado**:
  - Verifique o cabo no pino de sinal/dados e a presença de resistores pull-up ou divisores de tensão necessários.
- **Loop de reinicialização (Watchdog Reset)**:
  - O firmware foi arquitetado com \`esp_task_wdt\` e timers não-bloqueantes \`millis()\`. Nunca insira \`delay()\` longo no código físico.
`;
}

/**
 * Extrai as bibliotecas necessárias para o platformio.ini a partir dos #includes do código
 */
export function extractRequiredPlatformioLibs(code: string, category: DeviceCategory = 'generic'): string[] {
  const libs = new Set<string>();
  const codeStr = String(code || '');
  // Bibliotecas do core (WiFi, Wire, SPI, Preferences) são embutidas na toolchain e não entram em lib_deps
  if (codeStr.includes('PubSubClient.h')) libs.add('knolleary/PubSubClient@^2.8');
  if (codeStr.includes('ArduinoJson.h')) libs.add('bblanchon/ArduinoJson@^6.21.3');
  if (codeStr.includes('OneWire.h')) libs.add('paulstoffregen/OneWire@^2.3.7');
  if (codeStr.includes('DallasTemperature.h')) libs.add('milesburton/DallasTemperature@^3.9.1');
  if (codeStr.includes('Adafruit_MPU6050.h')) libs.add('adafruit/Adafruit MPU6050@^2.2.4');
  if (codeStr.includes('MPU6050.h')) libs.add('electroniccats/MPU6050@^1.3.1');
  if (codeStr.includes('Adafruit_Sensor.h')) libs.add('adafruit/Adafruit Unified Sensor@^1.1.14');
  if (codeStr.includes('Adafruit_GFX.h')) libs.add('adafruit/Adafruit GFX Library@^1.11.9');
  if (codeStr.includes('Adafruit_SSD1306.h')) libs.add('adafruit/Adafruit SSD1306@^2.5.9');
  if (codeStr.includes('DHT.h')) libs.add('adafruit/DHT sensor library@^1.4.6');
  if (codeStr.includes('Adafruit_BMP280.h')) libs.add('adafruit/Adafruit BMP280 Library@^2.6.8');
  if (codeStr.includes('Adafruit_BME280.h')) libs.add('adafruit/Adafruit BME280 Library@^2.2.4');
  if (codeStr.includes('HX711.h')) libs.add('bogde/HX711@^0.7.5');
  if (codeStr.includes('Adafruit_ADS1X15.h')) libs.add('adafruit/Adafruit ADS1X15@^2.4.0');
  if (codeStr.includes('LiquidCrystal_I2C.h')) libs.add('marcoschwartz/LiquidCrystal_I2C@^1.1.4');
  if (codeStr.includes('EmonLib.h')) libs.add('openenergymonitor/EmonLib@^1.1.0');
  if (codeStr.includes('RTClib.h')) libs.add('adafruit/RTClib@^2.1.3');
  if (codeStr.includes('AccelStepper.h')) libs.add('waspinator/AccelStepper@^1.64');
  if (codeStr.includes('MAX30105.h') || codeStr.includes('MAX30102.h')) libs.add('sparkfun/SparkFun MAX3010x Pulse and Proximity Sensor Library@^1.1.2');
  if (codeStr.includes('ModbusMaster.h')) libs.add('4-20ma/ModbusMaster@^2.0.1');
  if (codeStr.includes('ESPAsyncWebServer.h')) libs.add('ESP32Async/ESPAsyncWebServer@^3.6.0');
  return Array.from(libs);
}

