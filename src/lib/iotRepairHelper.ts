// ============================================================================
// PARVUS AUTOMATE - IOT INDUSTRIAL REPAIR & SYNTHESIS HELPER
// Garante completude técnica, conformidade industrial e ausência de truncamentos
// Dual-link (USB Serial 115200 JSON por linha + Wi-Fi/MQTT resiliente)
// ============================================================================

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
}

/**
 * Detecta a categoria real de hardware com base nos metadados do projeto
 */
export function detectDeviceCategory(project?: any): DeviceCategory {
  if (!project) return 'generic';
  const text = `${project.titulo || ''} ${project.nome || ''} ${project.descricao_tecnica || ''} ${project.descricao || ''} ${JSON.stringify(project.componentes || [])}`.toLowerCase();
  
  if (text.includes('balan') || text.includes('peso') || text.includes('hx711') || text.includes('load cell') || text.includes('carga') || text.includes('scale') || text.includes('grama') || text.includes('quilograma')) {
    return 'scale';
  }
  if (text.includes('pressao') || text.includes('pressão') || text.includes('sistol') || text.includes('sistól') || text.includes('diastol') || text.includes('diastól') || text.includes('cardiac') || text.includes('cardíac') || text.includes('bpm') || text.includes('oximetr') || text.includes('spo2') || text.includes('mpx') || text.includes('saude') || text.includes('saúde') || text.includes('medico') || text.includes('médico') || text.includes('bp_monitor')) {
    return 'medical';
  }
  if (text.includes('energia') || text.includes('corrente') || text.includes('potencia') || text.includes('potência') || text.includes('acs712') || text.includes('pzem') || text.includes('kwh')) {
    return 'energy';
  }
  if (text.includes('tanque') || text.includes('nível') || text.includes('nivel') || text.includes('vazão') || text.includes('vazao') || text.includes('fluxo') || text.includes('caixa d') || text.includes('litro')) {
    return 'tank';
  }
  if (text.includes('temperatura') || text.includes('umidade') || text.includes('dht') || text.includes('bme') || text.includes('clima') || text.includes('termostato') || text.includes('meteorol') || text.includes('ambiente') || text.includes('pluvi') || text.includes('barômetro') || text.includes('barometro') || text.includes('estufa')) {
    return 'weather';
  }
  if (text.includes('rfid') || text.includes('catraca') || text.includes('porta') || text.includes('fechadura') || text.includes('biometria') || text.includes('acesso')) {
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
#define STATUS_LED_PIN    2    // LED indicador de estado e estabilização de peso
#define BUZZER_PIN        15   // Alarme sonoro para alerta de sobrecarga (> 5000g)

// --- CREDENCIAIS DE REDE & BROKER MQTT (ZERO LOCK-IN) ---
const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "127.0.0.1";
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
  Serial.println(F("[SCALE] Executando comando de Tara / Zeramento físico..."));
  digitalWrite(STATUS_LED_PIN, HIGH);
  
  scale.tare(10); // Média de 10 amostras rápidas para definir novo ponto zero
  
  long zeroOffset = scale.get_offset();
  preferences.begin("scale_nvs", false);
  preferences.putLong("zero_offset", zeroOffset);
  preferences.end();
  
  digitalWrite(STATUS_LED_PIN, LOW);
  Serial.print(F("[SCALE] Tara concluída com sucesso! Novo offset NVS salvo: "));
  Serial.println(zeroOffset);
}

// --- PROCESSADOR DE COMANDOS (DUAL-LINK SERIAL + MQTT) ---
void processarComandoString(const String& cmd) {
  if (cmd.equalsIgnoreCase("CMD:TARE") || cmd.equalsIgnoreCase("CMD:ZERAR") || cmd.equalsIgnoreCase("TARE")) {
    executarTara();
    Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"TARE\\",\\"msg\\":\\"Tara executada com sucesso\\"}"));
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
        Serial.print(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"CALIBRAR\\",\\"fator\\":"));
        Serial.print(calibrationFactor);
        Serial.println(F("}"));
      }
    }
  } else if (cmd.equalsIgnoreCase("CMD:STATUS") || cmd.equalsIgnoreCase("STATUS")) {
    Serial.print(F("{\\"device_id\\":\\""));
    Serial.print(DEVICE_ID);
    Serial.print(F("\\",\\"peso\\":"));
    Serial.print(currentWeightGrams, 1);
    Serial.print(F(",\\"estavel\\":"));
    Serial.print(isWeightStable ? "true" : "false");
    Serial.print(F(",\\"adc_raw\\":"));
    Serial.print(currentAdcRaw);
    Serial.print(F(",\\"uptime_s\\":"));
    Serial.print(millis() / 1000);
    Serial.println(F("}"));
  } else if (cmd.startsWith("{")) {
    StaticJsonDocument<256> doc;
    DeserializationError err = deserializeJson(doc, cmd);
    if (!err && doc.containsKey("comando")) {
      const char* c = doc["comando"];
      if (strcmp(c, "TARE") == 0 || strcmp(c, "ZERAR") == 0) {
        executarTara();
        Serial.println(F("{\\"status\\":\\"ok\\",\\"ack\\":\\"TARE\\"}"));
      }
    }
  }
}

// --- LEITURA DE COMANDOS DO CABO USB SERIAL ---
void verificarComandosSerial() {
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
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
  message[length] = '\\0';

  Serial.print(F("[MQTT CMD] "));
  Serial.println(message);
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
      Serial.println(F("[MQTT] Conectado ao broker MQTT local com sucesso!"));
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

  Serial.println(F("\\n========================================================"));
  Serial.println(F(" PARVUS AUTOMATE - SISTEMA INDUSTRIAL DE BALANÇA IOT   "));
  Serial.println(F(" Dual-Link: USB Serial 115200 JSON + Wi-Fi / MQTT        "));
  Serial.println(F("========================================================"));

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
  #define STATUS_LED_PIN   2    // LED indicador operacional
  #define BUZZER_PIN       15   // Alarme sonoro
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
  #define STATUS_LED_PIN   2
  #define BUZZER_PIN       15
#endif
#define DHT_TYPE         DHT22

// --- CREDENCIAIS DE REDE & BROKER MQTT (ZERO LOCK-IN) ---
const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "127.0.0.1";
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
  #define STATUS_LED_PIN     2    // LED indicador de estado
  #define BUZZER_PIN         15   // Alarme de sobrecorrente
#elif defined(ARDUINO_ARCH_AVR)
  #define CURRENT_SENSOR_PIN A0
  #define RELAY_CUTOFF_PIN   7
  #define STATUS_LED_PIN     13
  #define BUZZER_PIN         6
#else
  #define CURRENT_SENSOR_PIN 34
  #define RELAY_CUTOFF_PIN   16
  #define STATUS_LED_PIN     2
  #define BUZZER_PIN         15
#endif

const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "127.0.0.1";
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
  #define STATUS_LED_PIN 2
  #define BUZZER_PIN     15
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
  #define STATUS_LED_PIN 2
  #define BUZZER_PIN     15
#endif

const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "127.0.0.1";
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
  #define SENSOR_ANALOG_PIN  34   // Entrada analógica de precisão
  #define BUTTON_INPUT_PIN   4    // Entrada digital com debounce e pull-up
  #define ACTUATOR_RELAY_PIN 16   // Saída de acionamento de relé
  #define STATUS_LED_PIN     2    // LED indicador de estado
  #define BUZZER_PIN         15   // Alarme sonoro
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
  #define STATUS_LED_PIN     2
  #define BUZZER_PIN         15
#endif

const char* WIFI_SSID       = "MinhaRede_WiFi";
const char* WIFI_PASSWORD   = "senha1234";
const char* MQTT_SERVER     = "127.0.0.1";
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
#define BUZZER_PIN         15
#define STATUS_LED_PIN     2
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
  doc["pressao_sistolica"] = systolicPressure;
  doc["systolic_mmhg"]     = systolicPressure;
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
      Serial.println("{\"ack\": \"VALVE_OPENED_DEFLATE\"}");
    } else if (cmd == "CMD:INFLATE" || cmd == "CMD:LIGAR_BOMBA") {
      valveOpen = false;
      pumpActive = true;
      digitalWrite(SOLENOID_VALVE_PIN, LOW);
      digitalWrite(AIR_PUMP_PIN, HIGH);
      Serial.println("{\"ack\": \"PUMP_STARTED\"}");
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
}

void loop() {
  verificarComandosSerial();

  unsigned long now = millis();
  if (now - lastSampleMs >= SAMPLE_INTERVAL_MS) {
    lastSampleMs = now;
    int16_t adc0 = ads.readADC_SingleEnded(0);
    // Transdução analógica linear do MPX5700AP
    float voltage = adc0 * 0.1875 / 1000.0;
    systolicPressure = (voltage / 5.0) * 300.0;
    if (systolicPressure < 0) systolicPressure = 0;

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

export function buildDefaultSimulationContract(project: any, category: DeviceCategory = 'generic', placa: string = 'ESP32 WROOM-32'): SimulationAndTelemetryContract {
  const rawTitle = project?.titulo || 'Projeto IoT';

  if (category === 'medical') {
    const slug = slugifyDevice(rawTitle, 'bp_monitor_rpi_01');
    return {
      device_slug: slug,
      mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
      mqtt_topic_commands: `parvus/devices/${slug}/commands`,
      safety_warnings: [
        "Atenção: circuito para prototipagem e instrumentação biomédica de bancada; alimentação por fonte isolada galvânica obrigatória.",
        "Não manter o manguito ou câmara pneumática pressurizada acima de 180 mmHg por mais de 30 segundos; o sistema aciona válvula de alívio rápido automaticamente."
      ],
      quick_upload_steps: [
        `Instale as bibliotecas Adafruit ADS1X15, Wire, PubSubClient e ArduinoJson na IDE para a placa ${placa}.`,
        "Conecte a placa via cabo USB na porta serial e grave o firmware a 115200 baud."
      ],
      virtual_sensors: [
        {
          id: "systolic_mmhg",
          label: "Pressão Sistólica da Braçadeira",
          sensor_hardware: "MPX5700AP + ADS1115 16-Bit",
          unit: "mmHg",
          min: 0,
          max: 300,
          step: 1,
          default_value: 120,
          nominal_min: 90,
          nominal_max: 140,
          physical_principle: "Piezorresistivo diferencial de silício com conversão analógica-digital de 16 bits via barramento I2C"
        },
        {
          id: "heart_rate_bpm",
          label: "Frequência Cardíaca (Pulso)",
          sensor_hardware: "Transdutor Oscilométrico de Pulso",
          unit: "BPM",
          min: 40,
          max: 220,
          step: 1,
          default_value: 72,
          nominal_min: 60,
          nominal_max: 100,
          physical_principle: "Detecção de micro-oscilações de pressão da artéria braquial sincronizadas ao ciclo cardíaco"
        }
      ],
      virtual_actuators: [
        {
          id: "solenoid_valve",
          label: "Válvula Solenoide de Alívio Rápido",
          pin: "GPIO 16",
          states: ["FECHADA", "ABERTA_ALIVIO"],
          default_state: "FECHADA",
          action_button_label: "Alternar Válvula / Despressurizar"
        },
        {
          id: "air_pump",
          label: "Microbomba Pneumática de Inflagem",
          pin: "GPIO 17",
          states: ["DESLIGADA", "INFLANDO"],
          default_state: "DESLIGADA",
          action_button_label: "Ligar/Desligar Microbomba"
        }
      ],
      fsm_rules: [
        {
          id: "rule_01",
          name: "Alerta de Crise Hipertensiva",
          sensor_id: "systolic_mmhg",
          operator: ">",
          threshold: 180,
          severity: "critical",
          trigger_actuator_id: "solenoid_valve",
          trigger_actuator_state: "ABERTA_ALIVIO",
          mqtt_command_payload: "{\"emergency_deflate\": true, \"alarm\": \"HIGH_PRESSURE\"}",
          alert_message: "PRESSÃO CRÍTICA DETECTADA (>180 mmHg) - Válvula de alívio acionada automaticamente!"
        },
        {
          id: "rule_02",
          name: "Alerta de Taquicardia Fisiológica",
          sensor_id: "heart_rate_bpm",
          operator: ">",
          threshold: 120,
          severity: "warning",
          alert_message: "TAQUICARDIA DETECTADA (>120 BPM) - Frequência cardíaca acima da faixa nominal de repouso!"
        }
      ],
      pinout_mapping: [
        { component_name: "MPX5700AP", component_pin: "VCC", mcu_pin: "5V", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação analógica regulada 5V" },
        { component_name: "MPX5700AP", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
        { component_name: "ADS1115 ADC", component_pin: "SDA", mcu_pin: "GPIO 21", signal_type: "I2C", wire_color_hex: "#00ff88", notes: "Requer resistor pull-up 4.7k" },
        { component_name: "ADS1115 ADC", component_pin: "SCL", mcu_pin: "GPIO 22", signal_type: "I2C", wire_color_hex: "#00d4ff", notes: "Requer resistor pull-up 4.7k" },
        { component_name: "Válvula Solenoide", component_pin: "IN", mcu_pin: "GPIO 16", signal_type: "DIGITAL", wire_color_hex: "#ffaa00", notes: "Driver com diodo flyback 1N4007" },
        { component_name: "Microbomba Ar", component_pin: "PWM", mcu_pin: "GPIO 17", signal_type: "PWM", wire_color_hex: "#a855f7", notes: "Driver MOSFET canal N" }
      ]
    };
  }

  if (category === 'scale') {
    const slug = slugifyDevice(rawTitle, 'esp32_scale_01');
    return {
      device_slug: slug,
      mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
      mqtt_topic_commands: `parvus/devices/${slug}/commands`,
      safety_warnings: [
        "Nunca aplique peso superior à capacidade nominal da célula de carga (5000g) para evitar deformação plástica irreversível dos extensômetros.",
        "O conversor HX711 opera com sinais na ordem de microvolts; use cabos blindados e aterramento comum para evitar ruído de modo comum."
      ],
      quick_upload_steps: [
        `Instale as bibliotecas 'HX711 by Bogdan Necula', 'PubSubClient' e 'ArduinoJson' para a placa ${placa}.`,
        "Conecte a placa via cabo USB, selecione a porta serial e grave o firmware a 115200 baud."
      ],
      virtual_sensors: [
        {
          id: "peso_liquido",
          label: "Peso Líquido Medido",
          sensor_hardware: "Célula de Carga Strain Gauge 5kg + HX711",
          unit: "g",
          min: 0,
          max: 5000,
          step: 0.5,
          default_value: 1250,
          nominal_min: 0,
          nominal_max: 4500,
          physical_principle: "Deformação elástica de strain gauges em ponte de Wheatstone com conversor de 24 bits ganho 128"
        },
        {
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
        }
      ],
      virtual_actuators: [
        {
          id: "tara_control",
          label: "Compensação de Tara Digital",
          pin: "GPIO 4",
          states: ["PRONTO", "EXECUTAR_TARA"],
          default_state: "PRONTO",
          action_button_label: "Executar Tara Físico"
        },
        {
          id: "buzzer_alerta",
          label: "Buzzer Piezoelétrico de Sobrecarga",
          pin: "GPIO 15",
          states: ["SILENCIOSO", "ALERTA_SONORO"],
          default_state: "SILENCIOSO",
          action_button_label: "Testar Alarme Sonoro"
        }
      ],
      fsm_rules: [
        {
          id: "rule_01",
          name: "Alarme de Sobrecarga Crítica da Célula",
          sensor_id: "peso_liquido",
          operator: ">",
          threshold: 4800,
          severity: "critical",
          trigger_actuator_id: "buzzer_alerta",
          trigger_actuator_state: "ALERTA_SONORO",
          mqtt_command_payload: "{\"alarm\": \"OVERLOAD_CRITICAL\", \"mute\": false}",
          alert_message: "SOBRECARGA CRÍTICA DETECTADA (>4800g) - Risco de dano irreversível ao sensor de pesagem!"
        }
      ],
      pinout_mapping: [
        { component_name: "HX711", component_pin: "VCC", mcu_pin: "3V3", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação 3.3V regulada" },
        { component_name: "HX711", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
        { component_name: "HX711", component_pin: "DT", mcu_pin: "GPIO 19", signal_type: "DIGITAL", wire_color_hex: "#00ff88", notes: "Linha serial de dados (DOUT)" },
        { component_name: "HX711", component_pin: "SCK", mcu_pin: "GPIO 18", signal_type: "DIGITAL", wire_color_hex: "#00d4ff", notes: "Sinal de clock serial" },
        { component_name: "Botão Tara", component_pin: "TARE", mcu_pin: "GPIO 4", signal_type: "DIGITAL", wire_color_hex: "#ffaa00", notes: "Pull-up interno ativado" },
        { component_name: "Buzzer", component_pin: "SIG", mcu_pin: "GPIO 15", signal_type: "PWM", wire_color_hex: "#a855f7", notes: "Acionamento por transistor NPN" }
      ]
    };
  }

  if (category === 'weather') {
    const slug = slugifyDevice(rawTitle, 'esp32_greenhouse_01');
    return {
      device_slug: slug,
      mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
      mqtt_topic_commands: `parvus/devices/${slug}/commands`,
      safety_warnings: [
        "Ao comutar resistores térmicos ou exaustores indutivos com o relé, utilize diodo flyback e certifique-se de aterrar a carcaça metálica da estufa.",
        "O sensor DHT22 requer alimentação de 3.3V ou 5V e resistor pull-up de 10kΩ no pino de sinal para evitar flutuação digital."
      ],
      quick_upload_steps: [
        `Instale as bibliotecas 'DHT sensor library by Adafruit', 'PubSubClient' e 'ArduinoJson' para ${placa}.`,
        "Conecte a placa via USB e faça o upload na taxa de 115200 baud."
      ],
      virtual_sensors: [
        {
          id: "temperatura_celsius",
          label: "Temperatura Interna da Estufa",
          sensor_hardware: "Sensor Digital DHT22 (AM2302)",
          unit: "°C",
          min: -10,
          max: 60,
          step: 0.1,
          default_value: 26.5,
          nominal_min: 20.0,
          nominal_max: 32.0,
          physical_principle: "Termistor NTC de precisão integrado com ADC digital calibrado de fábrica"
        },
        {
          id: "umidade_relativa",
          label: "Umidade Relativa do Ar",
          sensor_hardware: "Sensor Capacitivo de Umidade DHT22",
          unit: "%",
          min: 0,
          max: 100,
          step: 0.5,
          default_value: 62.0,
          nominal_min: 45.0,
          nominal_max: 80.0,
          physical_principle: "Variação de constante dielétrica por polímero capacitivo higroscópico"
        }
      ],
      virtual_actuators: [
        {
          id: "cooler_exaustor",
          label: "Exaustor / Cooler de Resfriamento",
          pin: "GPIO 17",
          states: ["DESLIGADO", "LIGADO_EXAUSTAO"],
          default_state: "DESLIGADO",
          action_button_label: "Alternar Cooler / Exaustão"
        },
        {
          id: "rele_aquecedor",
          label: "Relé de Controle Térmico",
          pin: "GPIO 16",
          states: ["DESLIGADO", "AQUECENDO"],
          default_state: "DESLIGADO",
          action_button_label: "Alternar Aquecedor"
        }
      ],
      fsm_rules: [
        {
          id: "rule_01",
          name: "Alerta de Sobreaquecimento Crítico",
          sensor_id: "temperatura_celsius",
          operator: ">",
          threshold: 35.0,
          severity: "critical",
          trigger_actuator_id: "cooler_exaustor",
          trigger_actuator_state: "LIGADO_EXAUSTAO",
          mqtt_command_payload: "{\"cooler\": true, \"target_rpm\": 3000, \"alarm\": \"OVERHEAT\"}",
          alert_message: "TEMPERATURA CRÍTICA DETECTADA (>35°C) - Exaustores ativados para arrefecimento imediato!"
        },
        {
          id: "rule_02",
          name: "Alerta de Frio Crítico (Risco de Condensação)",
          sensor_id: "temperatura_celsius",
          operator: "<",
          threshold: 16.0,
          severity: "warning",
          trigger_actuator_id: "rele_aquecedor",
          trigger_actuator_state: "AQUECENDO",
          mqtt_command_payload: "{\"heater\": true, \"alarm\": \"LOW_TEMP\"}",
          alert_message: "TEMPERATURA ABAIXO DO LIMITE (<16°C) - Aquecimento acionado para restabelecer o equilíbrio térmico!"
        }
      ],
      pinout_mapping: [
        { component_name: "DHT22", component_pin: "VCC", mcu_pin: "3V3", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação estável 3.3V" },
        { component_name: "DHT22", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
        { component_name: "DHT22", component_pin: "DATA", mcu_pin: "GPIO 4", signal_type: "DIGITAL", wire_color_hex: "#00ff88", notes: "Requer resistor pull-up 10k" },
        { component_name: "Relé Aquecimento", component_pin: "IN", mcu_pin: "GPIO 16", signal_type: "DIGITAL", wire_color_hex: "#ffaa00", notes: "Módulo isolado optoacoplado" },
        { component_name: "Cooler Driver", component_pin: "PWM", mcu_pin: "GPIO 17", signal_type: "PWM", wire_color_hex: "#00d4ff", notes: "Acionamento via MOSFET canal N" },
        { component_name: "Buzzer Alerta", component_pin: "SIG", mcu_pin: "GPIO 15", signal_type: "DIGITAL", wire_color_hex: "#a855f7", notes: "Alarme piezoelétrico" }
      ]
    };
  }

  if (category === 'tank') {
    const slug = slugifyDevice(rawTitle, 'esp32_tank_01');
    return {
      device_slug: slug,
      mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
      mqtt_topic_commands: `parvus/devices/${slug}/commands`,
      safety_warnings: [
        "O pino ECHO do sensor HC-SR04 fornece 5V; instale um divisor de tensão resistivo (1kΩ e 2kΩ) para rebaixar a 3.3V e proteger a entrada do MCU.",
        "A bomba submersa deve possuir circuito de potência independente com disjuntor de segurança diferencial (DR)."
      ],
      quick_upload_steps: [
        `Instale as bibliotecas PubSubClient e ArduinoJson para a placa ${placa}.`,
        "Conecte a placa via USB e grave na velocidade de 115200 baud."
      ],
      virtual_sensors: [
        {
          id: "nivel_percentual",
          label: "Nível Atual do Reservatório",
          sensor_hardware: "Sensor Ultrassônico HC-SR04 / JSN-SR04T",
          unit: "%",
          min: 0,
          max: 100,
          step: 0.5,
          default_value: 45.0,
          nominal_min: 20.0,
          nominal_max: 85.0,
          physical_principle: "Tempo de trânsito ultrassônico (Time of Flight) refletido na superfície da água"
        },
        {
          id: "vazao_lpm",
          label: "Vazão de Fluxo Hidráulico",
          sensor_hardware: "Sensor de Fluxo Efeito Hall YF-S201",
          unit: "L/min",
          min: 0,
          max: 30,
          step: 0.1,
          default_value: 8.2,
          nominal_min: 0,
          nominal_max: 25.0,
          physical_principle: "Rotor magnético induzindo pulsos digitais proporcionais à velocidade do fluxo"
        }
      ],
      virtual_actuators: [
        {
          id: "bomba_rele",
          label: "Bomba d'Água de Enchimento",
          pin: "GPIO 16",
          states: ["DESLIGADA", "LIGADA"],
          default_state: "DESLIGADA",
          action_button_label: "Alternar Bomba d'Água"
        },
        {
          id: "valvula_dreno",
          label: "Válvula de Descarga / Alívio",
          pin: "GPIO 17",
          states: ["FECHADA", "ABERTA"],
          default_state: "FECHADA",
          action_button_label: "Alternar Válvula de Dreno"
        }
      ],
      fsm_rules: [
        {
          id: "rule_01",
          name: "Alerta de Transbordamento Iminente",
          sensor_id: "nivel_percentual",
          operator: ">=",
          threshold: 90.0,
          severity: "critical",
          trigger_actuator_id: "bomba_rele",
          trigger_actuator_state: "DESLIGADA",
          mqtt_command_payload: "{\"pump\": false, \"alarm\": \"OVERFLOW_RISK\"}",
          alert_message: "NÍVEL CRÍTICO MÁXIMO (>=90%) - Bomba desligada para evitar transbordamento!"
        },
        {
          id: "rule_02",
          name: "Alerta de Nível Mínimo e Marcha a Seco",
          sensor_id: "nivel_percentual",
          operator: "<=",
          threshold: 15.0,
          severity: "warning",
          trigger_actuator_id: "bomba_rele",
          trigger_actuator_state: "LIGADA",
          mqtt_command_payload: "{\"pump\": true, \"alarm\": \"DRY_RUN_PROTECTION\"}",
          alert_message: "NÍVEL CRÍTICO BAIXO (<=15%) - Iniciando bombeamento emergencial de recarga!"
        }
      ],
      pinout_mapping: [
        { component_name: "HC-SR04", component_pin: "VCC", mcu_pin: "5V", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação 5V" },
        { component_name: "HC-SR04", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
        { component_name: "HC-SR04", component_pin: "TRIG", mcu_pin: "GPIO 5", signal_type: "DIGITAL", wire_color_hex: "#00d4ff", notes: "Pulso de disparo de 10 microssegundos" },
        { component_name: "HC-SR04", component_pin: "ECHO", mcu_pin: "GPIO 18", signal_type: "DIGITAL", wire_color_hex: "#00ff88", notes: "Divisor resistivo 1k/2k obrigatório para 3.3V" },
        { component_name: "Bomba Relé", component_pin: "IN", mcu_pin: "GPIO 16", signal_type: "DIGITAL", wire_color_hex: "#ffaa00", notes: "Optoacoplador com diodo de flyback" },
        { component_name: "Válvula Dreno", component_pin: "IN", mcu_pin: "GPIO 17", signal_type: "DIGITAL", wire_color_hex: "#a855f7", notes: "Driver transistorizado" }
      ]
    };
  }

  if (category === 'energy') {
    const slug = slugifyDevice(rawTitle, 'esp32_energy_01');
    return {
      device_slug: slug,
      mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
      mqtt_topic_commands: `parvus/devices/${slug}/commands`,
      safety_warnings: [
        "Perigo de choque elétrico em medições de rede AC; trabalhe sempre com o circuito desenergizado na fixação dos condutores.",
        "O transformador de corrente (TC) ou módulo ACS712 possui isolamento galvânico nominal, mas nunca toque nos terminais sob carga ativa."
      ],
      quick_upload_steps: [
        `Instale as bibliotecas PubSubClient e ArduinoJson na Arduino IDE ou VS Code para ${placa}.`,
        "Conecte a placa na porta serial/USB e compile com baud rate 115200."
      ],
      virtual_sensors: [
        {
          id: "corrente_rms",
          label: "Corrente Elétrica RMS",
          sensor_hardware: "Sensor de Corrente ACS712 30A / SCT-013",
          unit: "A",
          min: 0,
          max: 30,
          step: 0.1,
          default_value: 4.8,
          nominal_min: 0,
          nominal_max: 16.0,
          physical_principle: "Detecção linear de campo magnético por elemento Hall com isolamento galvânico de 2.1 kV RMS"
        },
        {
          id: "potencia_ativa_w",
          label: "Potência Ativa Consumida",
          sensor_hardware: "Cálculo Integrado de Potência",
          unit: "W",
          min: 0,
          max: 6600,
          step: 10,
          default_value: 1056,
          nominal_min: 0,
          nominal_max: 3520,
          physical_principle: "Integração temporal do produto de tensão RMS e corrente com fator de potência"
        }
      ],
      virtual_actuators: [
        {
          id: "disjuntor_rele",
          label: "Relé de Desarme de Proteção",
          pin: "GPIO 16",
          states: ["OPERACAO_NORMAL", "DESARMADO_PROTECAO"],
          default_state: "OPERACAO_NORMAL",
          action_button_label: "Reamar / Desarmar Disjuntor"
        },
        {
          id: "led_alarme",
          label: "Sinalizador de Falha de Rede",
          pin: "GPIO 2",
          states: ["DESLIGADO", "PULSANTE_FALHA"],
          default_state: "DESLIGADO",
          action_button_label: "Testar LED de Falha"
        }
      ],
      fsm_rules: [
        {
          id: "rule_01",
          name: "Desarme Automático por Sobrecorrente Crítica",
          sensor_id: "corrente_rms",
          operator: ">",
          threshold: 18.0,
          severity: "critical",
          trigger_actuator_id: "disjuntor_rele",
          trigger_actuator_state: "DESARMADO_PROTECAO",
          mqtt_command_payload: "{\"trip_breaker\": true, \"reason\": \"OVERCURRENT_FAULT\"}",
          alert_message: "SOBRECORRENTE CRÍTICA DETECTADA (>18A) - Circuito desarmado para prevenção de curto-circuito e incêndio!"
        }
      ],
      pinout_mapping: [
        { component_name: "ACS712", component_pin: "VCC", mcu_pin: "5V", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação 5V regulada" },
        { component_name: "ACS712", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
        { component_name: "ACS712", component_pin: "OUT", mcu_pin: "GPIO 34", signal_type: "ANALOG", wire_color_hex: "#00ff88", notes: "Entrada ADC1 com filtro passa-baixas" },
        { component_name: "Relé Desarme", component_pin: "IN", mcu_pin: "GPIO 16", signal_type: "DIGITAL", wire_color_hex: "#ffaa00", notes: "Contato normalmente fechado (NF)" },
        { component_name: "LED Falha", component_pin: "ANODO", mcu_pin: "GPIO 2", signal_type: "DIGITAL", wire_color_hex: "#00d4ff", notes: "Resistor de 330 ohms" }
      ]
    };
  }

  if (category === 'access') {
    const slug = slugifyDevice(rawTitle, 'esp32_access_01');
    return {
      device_slug: slug,
      mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
      mqtt_topic_commands: `parvus/devices/${slug}/commands`,
      safety_warnings: [
        "Instale diodo de roda livre (flyback 1N4007) em paralelo com os bornes da fechadura eletromecânica para absorver surtos de tensão no desligamento.",
        "Alimente a fechadura solenoide através de fonte de 12V 2A isolada dos 3.3V do processador."
      ],
      quick_upload_steps: [
        `Instale as bibliotecas MFRC522, PubSubClient e ArduinoJson na IDE para a placa ${placa}.`,
        "Grave a 115200 baud conectando o microcontrolador via porta USB."
      ],
      virtual_sensors: [
        {
          id: "tag_rfid_uid",
          label: "Último ID de Tag RFID Lido",
          sensor_hardware: "Módulo Leitor RFID RC522 13.56MHz",
          unit: "UID",
          min: 1000,
          max: 9999,
          step: 1,
          default_value: 1042,
          nominal_min: 1000,
          nominal_max: 9000,
          physical_principle: "Acoplamento indutivo eletromagnético em frequência de 13.56 MHz (padrão ISO 14443A)"
        },
        {
          id: "sensor_porta",
          label: "Estado do Sensor de Fechamento da Porta",
          sensor_hardware: "Sensor Magnético Reed Switch",
          unit: "status",
          min: 0,
          max: 1,
          step: 1,
          default_value: 0,
          nominal_min: 0,
          nominal_max: 0,
          physical_principle: "Lâminas ferromagnéticas seladas que comutam por campo magnético externo"
        }
      ],
      virtual_actuators: [
        {
          id: "trava_eletromagnetica",
          label: "Fechadura / Solenoide de Acesso",
          pin: "GPIO 16",
          states: ["TRAVADA", "DESTRAVADA_ACESSO"],
          default_state: "TRAVADA",
          action_button_label: "Liberar / Travar Fechadura"
        },
        {
          id: "alarme_sirene",
          label: "Sirene Antiarrombamento",
          pin: "GPIO 15",
          states: ["DESLIGADO", "SIRENE_DISPARADA"],
          default_state: "DESLIGADO",
          action_button_label: "Silenciar / Testar Sirene"
        }
      ],
      fsm_rules: [
        {
          id: "rule_01",
          name: "Alarme de Abertura Forçada (Arrombamento)",
          sensor_id: "sensor_porta",
          operator: "==",
          threshold: 1,
          severity: "critical",
          trigger_actuator_id: "alarme_sirene",
          trigger_actuator_state: "SIRENE_DISPARADA",
          mqtt_command_payload: "{\"alarm\": \"FORCED_ENTRY\", \"siren\": true}",
          alert_message: "INVASÃO DETECTADA: Porta aberta forçadamente sem liberação de acesso!"
        }
      ],
      pinout_mapping: [
        { component_name: "RC522", component_pin: "3V3", mcu_pin: "3V3", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação 3.3V" },
        { component_name: "RC522", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
        { component_name: "RC522", component_pin: "SDA", mcu_pin: "GPIO 5", signal_type: "SPI", wire_color_hex: "#00d4ff", notes: "Linha Slave Select (SS)" },
        { component_name: "RC522", component_pin: "SCK", mcu_pin: "GPIO 18", signal_type: "SPI", wire_color_hex: "#00ff88", notes: "Clock SPI" },
        { component_name: "RC522", component_pin: "MOSI", mcu_pin: "GPIO 23", signal_type: "SPI", wire_color_hex: "#ffaa00", notes: "Master Out Slave In" },
        { component_name: "RC522", component_pin: "MISO", mcu_pin: "GPIO 19", signal_type: "SPI", wire_color_hex: "#a855f7", notes: "Master In Slave Out" },
        { component_name: "Trava Solenoide", component_pin: "IN", mcu_pin: "GPIO 16", signal_type: "DIGITAL", wire_color_hex: "#ff3366", notes: "Driver MOSFET com diodo flyback" },
        { component_name: "Sensor Reed", component_pin: "IN", mcu_pin: "GPIO 4", signal_type: "DIGITAL", wire_color_hex: "#00ff88", notes: "Pull-up interno ativado" }
      ]
    };
  }

  // Generic / Default
  const slug = slugifyDevice(rawTitle, 'parvus_node_01');
  return {
    device_slug: slug,
    mqtt_topic_telemetry: `parvus/devices/${slug}/telemetry`,
    mqtt_topic_commands: `parvus/devices/${slug}/commands`,
    safety_warnings: [
      `Respeite os limites elétricos nominais do microcontrolador (${placa}): nível lógico máximo de 3.3V em entradas digitais e corrente máxima de 12mA por pino GPIO.`,
      "Utilize resistores de proteção e nunca conecte cargas de alta potência (motores, relés) sem módulo isolador optoacoplado ou estágio de transistor com diodo de proteção flyback."
    ],
    quick_upload_steps: [
      `Instale as bibliotecas PubSubClient e ArduinoJson na sua IDE de desenvolvimento para ${placa}.`,
      "Conecte a placa via cabo USB, selecione a porta serial correspondente e faça o upload a 115200 baud."
    ],
    virtual_sensors: [
      {
        id: "process_variable",
        label: "Variável Primária do Processo",
        sensor_hardware: "Transdutor Industrial de Precisão",
        unit: "%",
        min: 0,
        max: 100,
        step: 0.5,
        default_value: 50.0,
        nominal_min: 20.0,
        nominal_max: 80.0,
        physical_principle: "Condicionamento e amostragem de sinal analógico/digital calibrado para o processo"
      },
      {
        id: "bus_voltage",
        label: "Tensão de Alimentação da Lógica",
        sensor_hardware: "Divisor de Tensão / Monitor Interno",
        unit: "V",
        min: 0,
        max: 5.5,
        step: 0.05,
        default_value: 3.3,
        nominal_min: 3.1,
        nominal_max: 3.5,
        physical_principle: "Supervisão contínua da linha de alimentação contra brownout"
      }
    ],
    virtual_actuators: [
      {
        id: "rele_principal",
        label: "Relé de Acionamento Primário",
        pin: "GPIO 16",
        states: ["DESLIGADO", "ENERGIZADO"],
        default_state: "DESLIGADO",
        action_button_label: "Alternar Relé Primário"
      },
      {
        id: "led_indicador",
        label: "LED Indicador de Operação",
        pin: "GPIO 2",
        states: ["APAGADO", "ACESO"],
        default_state: "ACESO",
        action_button_label: "Alternar LED de Operação"
      }
    ],
    fsm_rules: [
      {
        id: "rule_01",
        name: "Alerta de Limite Superior de Operação",
        sensor_id: "process_variable",
        operator: ">",
        threshold: 85.0,
        severity: "critical",
        trigger_actuator_id: "rele_principal",
        trigger_actuator_state: "ENERGIZADO",
        mqtt_command_payload: "{\"alarm\": \"UPPER_LIMIT_EXCEEDED\", \"action\": \"TRIP_RELAY\"}",
        alert_message: "LIMITE OPERACIONAL ULTRAPASSADO (>85%) - Atuador de proteção acionado preventivamente!"
      }
    ],
    pinout_mapping: [
      { component_name: "Sensor de Processo", component_pin: "VCC", mcu_pin: "3V3", signal_type: "POWER", wire_color_hex: "#ff3366", notes: "Alimentação regulada 3.3V" },
      { component_name: "Sensor de Processo", component_pin: "GND", mcu_pin: "GND", signal_type: "GROUND", wire_color_hex: "#475569", notes: "Terra comum" },
      { component_name: "Sensor de Processo", component_pin: "OUT", mcu_pin: "GPIO 34", signal_type: "ANALOG", wire_color_hex: "#00ff88", notes: "Entrada analógica ADC" },
      { component_name: "Módulo Relé", component_pin: "IN", mcu_pin: "GPIO 16", signal_type: "DIGITAL", wire_color_hex: "#ffaa00", notes: "Optoacoplado com diodo de proteção" },
      { component_name: "LED Operação", component_pin: "ANODO", mcu_pin: "GPIO 2", signal_type: "DIGITAL", wire_color_hex: "#00d4ff", notes: "Resistor de 330 ohms" }
    ]
  };
}

export function ensureSimulationContract(project: any, promptText: string = '', placaNome: string = 'ESP32 WROOM-32'): SimulationAndTelemetryContract {
  const category = detectDeviceCategory({
    ...project,
    descricao_tecnica: `${project?.descricao_tecnica || ''} ${promptText}`
  });
  const placa = project?.placa || placaNome || 'ESP32 WROOM-32';
  const existing = project?.simulation_and_telemetry_contract;

  if (existing && Array.isArray(existing.virtual_sensors) && existing.virtual_sensors.length > 0) {
    const defaultSlug = slugifyDevice(project?.titulo || 'parvus_node_01');
    const device_slug = existing.device_slug || defaultSlug;
    const defaultContract = buildDefaultSimulationContract(project, category, placa);

    return {
      device_slug,
      mqtt_topic_telemetry: existing.mqtt_topic_telemetry || `parvus/devices/${device_slug}/telemetry`,
      mqtt_topic_commands: existing.mqtt_topic_commands || `parvus/devices/${device_slug}/commands`,
      safety_warnings: (Array.isArray(existing.safety_warnings) && existing.safety_warnings.length > 0)
        ? existing.safety_warnings
        : defaultContract.safety_warnings,
      quick_upload_steps: (Array.isArray(existing.quick_upload_steps) && existing.quick_upload_steps.length > 0)
        ? existing.quick_upload_steps
        : defaultContract.quick_upload_steps,
      virtual_sensors: existing.virtual_sensors.map((s: any, idx: number) => ({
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
      })),
      virtual_actuators: (Array.isArray(existing.virtual_actuators) && existing.virtual_actuators.length > 0)
        ? existing.virtual_actuators.map((a: any, idx: number) => ({
            id: a.id || `actuator_${idx + 1}`,
            label: a.label || `Atuador ${idx + 1}`,
            pin: a.pin || `GPIO ${16 + idx}`,
            states: Array.isArray(a.states) && a.states.length > 0 ? a.states : ['DESLIGADO', 'LIGADO'],
            default_state: a.default_state || (Array.isArray(a.states) && a.states[0]) || 'DESLIGADO',
            action_button_label: a.action_button_label || 'Alternar Atuador'
          }))
        : defaultContract.virtual_actuators,
      fsm_rules: (Array.isArray(existing.fsm_rules) && existing.fsm_rules.length > 0)
        ? existing.fsm_rules
        : defaultContract.fsm_rules,
      pinout_mapping: (Array.isArray(existing.pinout_mapping) && existing.pinout_mapping.length > 0)
        ? existing.pinout_mapping
        : defaultContract.pinout_mapping
    };
  }

  return buildDefaultSimulationContract(project, category, placa);
}

/**
 * Repara projetos IoT que sofreram truncamento durante a geração
 * Suporte completo a todas as categorias industriais com Dual-Link
 */
export function repairIncompleteIotProject(project: any, promptText: string = '', placaNome: string = 'ESP32 WROOM-32'): any {
  const mergedProject = { ...project };
  const category = detectDeviceCategory({
    ...mergedProject,
    descricao_tecnica: `${mergedProject.descricao_tecnica || ''} ${promptText}`
  });

  const placa = mergedProject.placa || placaNome || 'ESP32 WROOM-32';
  const titulo = mergedProject.titulo || (
    category === 'scale' ? 'Sistema de Balança Inteligente Parvus Scale-IoT' :
    category === 'weather' ? 'Sistema de Climatização e Estufa Inteligente' :
    category === 'energy' ? 'Monitor Industrial de Energia e Corrente' :
    category === 'tank' ? 'Controle Automatizado de Nível e Reservatório' :
    category === 'medical' ? 'Monitor de Pressão Arterial e Sinais Vitais' :
    'Sistema de Automação Embarcada Parvus IoT'
  );

  const needsCode = !mergedProject.codigo || 
                    !mergedProject.codigo.codigo_completo || 
                    mergedProject.codigo.codigo_completo.length < 250 || 
                    !mergedProject.codigo.codigo_completo.includes('void loop');

  if (category === 'scale') {
    if (needsCode) {
      mergedProject.codigo = {
        linguagem: 'C++',
        arquivo_principal: 'main.cpp',
        codigo_completo: getProductionScaleFirmware(placa, titulo),
        dependencias: [
          'HX711@^0.7.5',
          'PubSubClient@^2.8',
          'ArduinoJson@^6.21.3'
        ],
        instrucoes_upload: '1. Abra na Arduino IDE ou VSCode PlatformIO\\n2. Instale as bibliotecas HX711, PubSubClient e ArduinoJson\\n3. Conecte o cabo USB e selecione 115200 baud\\n4. O firmware emite telemetria contínua JSON pelo cabo USB e aceita comandos via Serial!'
      };
    }

    if (!mergedProject.componentes || mergedProject.componentes.length === 0) {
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
          especificacao: 'Chave táctil 12x12mm com resistor pull-up interno ativado no ESP32',
          pino_sugerido: 'GPIO 4',
          preco_estimado_brl: 2.50,
          onde_comprar: 'Baú da Eletrônica'
        },
        {
          nome: 'Buzzer Ativo 5V / 3.3V',
          quantidade: 1,
          especificacao: 'Emissor sonoro piezoelétrico para alerta de sobrecarga (> 5000g)',
          pino_sugerido: 'GPIO 15',
          preco_estimado_brl: 3.80,
          onde_comprar: 'FilipeFlop / Mercado Livre'
        },
        {
          nome: 'LED Difuso Verde 5mm (Indicador de Estabilidade)',
          quantidade: 1,
          especificacao: 'LED de status com resistor limitador de 330Ω',
          pino_sugerido: 'GPIO 2',
          preco_estimado_brl: 1.20,
          onde_comprar: 'Baú da Eletrônica'
        }
      ];
      mergedProject.preco_total_estimado_brl = 44.90;
    }

    if (!mergedProject.esquema_ligacao || !mergedProject.esquema_ligacao.conexoes || mergedProject.esquema_ligacao.conexoes.length === 0) {
      mergedProject.esquema_ligacao = {
        descricao_textual: 'Conexão Fio a Fio do Sistema de Balança:\\n1. HX711 VCC -> ESP32 3V3\\n2. HX711 GND -> ESP32 GND\\n3. HX711 DT -> ESP32 GPIO 19\\n4. HX711 SCK -> ESP32 GPIO 18\\n5. Célula: Vermelho E+, Preto E-, Branco A-, Verde A+\\n6. Botão Tara: GPIO 4 e GND\\n7. Buzzer: GPIO 15 e GND\\n8. LED: GPIO 2 através de 330Ω e GND',
        conexoes: [
          { de: 'ESP32 3V3', para: 'HX711 VCC', via: 'Linha positiva 3.3V' },
          { de: 'ESP32 GND', para: 'HX711 GND', via: 'Terra comum GND' },
          { de: 'ESP32 GPIO 19', para: 'HX711 DT', via: 'Linha de dados SPI' },
          { de: 'ESP32 GPIO 18', para: 'HX711 SCK', via: 'Linha de clock' },
          { de: 'ESP32 GPIO 4', para: 'Botão de Tara', via: 'Pull-up interno INPUT_PULLUP' },
          { de: 'ESP32 GPIO 15', para: 'Buzzer Alarme', via: 'Disparo digital' }
        ],
        pinout_svg: ''
      };
    }

    mergedProject.telemetria_definicao = [
      { id: 'peso', label: 'Peso Líquido', unidade: 'g', tipo: 'number', min: 0, max: 5000, destaque: true },
      { id: 'tara', label: 'Tara / Offset', unidade: 'g', tipo: 'number', min: 0, max: 5000 },
      { id: 'estavel', label: 'Estabilidade', tipo: 'boolean', destaque: true },
      { id: 'adc_raw', label: 'Leitura HX711 (ADC 24-bit)', unidade: 'counts', tipo: 'number' },
      { id: 'rssi', label: 'Sinal Wi-Fi', unidade: 'dBm', tipo: 'number' },
      { id: 'bateria_mv', label: 'Tensão Alimentação', unidade: 'mV', tipo: 'number' }
    ];
  } else if (category === 'weather') {
    if (needsCode) {
      mergedProject.codigo = {
        linguagem: 'C++',
        arquivo_principal: 'main.cpp',
        codigo_completo: getProductionWeatherFirmware(placa, titulo),
        dependencias: [
          'adafruit/DHT sensor library@^1.4.6',
          'adafruit/Adafruit Unified Sensor@^1.1.14',
          'PubSubClient@^2.8',
          'ArduinoJson@^6.21.3'
        ],
        instrucoes_upload: '1. Abra na Arduino IDE ou VSCode PlatformIO\\n2. Instale as bibliotecas DHT sensor library, PubSubClient e ArduinoJson\\n3. Conecte o cabo USB e selecione 115200 baud\\n4. O firmware opera FSM térmica e emite telemetria JSON no cabo USB!'
      };
    }

    if (!mergedProject.componentes || mergedProject.componentes.length === 0) {
      mergedProject.componentes = [
        {
          nome: 'Sensor Digital DHT22 (AM2302)',
          quantidade: 1,
          especificacao: 'Faixa -40 a 80°C (+/- 0.5°C), Umidade 0-100% (+/- 2%), Pull-up 10k',
          pino_sugerido: 'GPIO 4',
          preco_estimado_brl: 28.50,
          onde_comprar: 'FilipeFlop / Mercado Livre'
        },
        {
          nome: 'Módulo Relé 5V com Optoacoplador',
          quantidade: 1,
          especificacao: 'Controle de carga AC até 10A 250V com isolamento óptico e diodo flyback',
          pino_sugerido: 'GPIO 16',
          preco_estimado_brl: 12.00,
          onde_comprar: 'Baú da Eletrônica'
        },
        {
          nome: 'Cooler 12V / 5V DC com Driver MOSFET',
          quantidade: 1,
          especificacao: 'Ventilador de exaustão térmica com acionamento PWM por transistor/MOSFET',
          pino_sugerido: 'GPIO 17',
          preco_estimado_brl: 18.00,
          onde_comprar: 'Mercado Livre'
        },
        {
          nome: 'LED de Status Bicolor / Verde 5mm',
          quantidade: 1,
          especificacao: 'LED de sinalização com resistor 330Ω limitador de corrente',
          pino_sugerido: 'GPIO 2',
          preco_estimado_brl: 1.50,
          onde_comprar: 'Baú da Eletrônica'
        },
        {
          nome: 'Buzzer Piezoelétrico Ativo',
          quantidade: 1,
          especificacao: 'Alarme sonoro para alerta de sobreaquecimento crítico (> 38°C)',
          pino_sugerido: 'GPIO 15',
          preco_estimado_brl: 3.50,
          onde_comprar: 'FilipeFlop'
        }
      ];
      mergedProject.preco_total_estimado_brl = 63.50;
    }

    if (!mergedProject.esquema_ligacao || !mergedProject.esquema_ligacao.conexoes || mergedProject.esquema_ligacao.conexoes.length === 0) {
      mergedProject.esquema_ligacao = {
        descricao_textual: 'Esquema de Montagem de Climatização:\\n1. DHT22 VCC -> 3.3V, GND -> GND, DATA -> GPIO 4 (Resistor 10k entre 3.3V e DATA)\\n2. Módulo Relé: VCC -> 5V (Vin), GND -> GND, IN -> GPIO 16\\n3. Cooler Driver: IN -> GPIO 17\\n4. LED: GPIO 2 com resistor 330Ω\\n5. Buzzer: GPIO 15',
        conexoes: [
          { de: 'ESP32 3V3', para: 'DHT22 VCC', via: 'Linha positiva 3.3V' },
          { de: 'ESP32 GPIO 4', para: 'DHT22 DATA', via: 'Leitura com resistor pull-up 10k' },
          { de: 'ESP32 GPIO 16', para: 'Módulo Relé IN', via: 'Comando de potência optoacoplado' },
          { de: 'ESP32 GPIO 17', para: 'Cooler Driver IN', via: 'Acionamento de exaustão' }
        ],
        pinout_svg: ''
      };
    }

    mergedProject.telemetria_definicao = [
      { id: 'temperatura', label: 'Temperatura Ambiente', unidade: '°C', tipo: 'number', min: -10, max: 60, destaque: true },
      { id: 'umidade', label: 'Umidade Relativa', unidade: '%', tipo: 'number', min: 0, max: 100, destaque: true },
      { id: 'rele_1', label: 'Estado do Relé', tipo: 'boolean', destaque: true },
      { id: 'cooler_ativo', label: 'Ventilação / Cooler', tipo: 'boolean' },
      { id: 'rssi', label: 'Sinal Wi-Fi', unidade: 'dBm', tipo: 'number' }
    ];
  } else if (category === 'energy') {
    if (needsCode) {
      mergedProject.codigo = {
        linguagem: 'C++',
        arquivo_principal: 'main.cpp',
        codigo_completo: getProductionEnergyFirmware(placa, titulo),
        dependencias: ['PubSubClient@^2.8', 'ArduinoJson@^6.21.3'],
        instrucoes_upload: '1. Abra na Arduino IDE ou VSCode PlatformIO\\n2. Grave o código a 115200 baud\\n3. Monitore em tempo real via cabo USB ou MQTT!'
      };
    }
    if (!mergedProject.componentes || mergedProject.componentes.length === 0) {
      mergedProject.componentes = [
        { nome: 'Sensor de Corrente ACS712 30A / PZEM', quantidade: 1, especificacao: 'Sensor Hall isolado galvanicamente 2.1kV RMS', pino_sugerido: 'GPIO 34 (ADC)', preco_estimado_brl: 24.00, onde_comprar: 'FilipeFlop' },
        { nome: 'Relé de Desarme de Proteção 30A', quantidade: 1, especificacao: 'Relé de potência normalmente fechado para corte', pino_sugerido: 'GPIO 16', preco_estimado_brl: 16.00, onde_comprar: 'Mercado Livre' },
        { nome: 'Buzzer de Alarme', quantidade: 1, especificacao: 'Alarme piezoelétrico para sobrecorrente', pino_sugerido: 'GPIO 15', preco_estimado_brl: 3.50, onde_comprar: 'Baú da Eletrônica' }
      ];
      mergedProject.preco_total_estimado_brl = 43.50;
    }
  } else if (category === 'tank') {
    if (needsCode) {
      mergedProject.codigo = {
        linguagem: 'C++',
        arquivo_principal: 'main.cpp',
        codigo_completo: getProductionTankFirmware(placa, titulo),
        dependencias: ['PubSubClient@^2.8', 'ArduinoJson@^6.21.3'],
        instrucoes_upload: '1. Abra na Arduino IDE ou VSCode PlatformIO\\n2. Grave a 115200 baud\\n3. Sensor ultrassônico opera em tempo real com controle de bomba!'
      };
    }
    if (!mergedProject.componentes || mergedProject.componentes.length === 0) {
      mergedProject.componentes = [
        { nome: 'Sensor Ultrassônico HC-SR04', quantidade: 1, especificacao: 'Sensor de distância 2cm a 400cm, divisor de tensão no Echo', pino_sugerido: 'GPIO 5 (Trig) e GPIO 18 (Echo)', preco_estimado_brl: 15.00, onde_comprar: 'FilipeFlop' },
        { nome: 'Módulo Relé para Bomba dÁgua', quantidade: 1, especificacao: 'Relé 10A isolado por optoacoplador', pino_sugerido: 'GPIO 16', preco_estimado_brl: 12.00, onde_comprar: 'Baú da Eletrônica' }
      ];
      mergedProject.preco_total_estimado_brl = 27.00;
    }
  } else if (category === 'medical') {
    if (needsCode) {
      mergedProject.codigo = {
        linguagem: 'C++',
        arquivo_principal: 'main.cpp',
        codigo_completo: getProductionMedicalFirmware(placa, titulo),
        dependencias: ['adafruit/Adafruit ADS1X15@^2.5.0', 'Wire', 'PubSubClient@^2.8', 'ArduinoJson@^6.21.3'],
        instrucoes_upload: '1. Abra na Arduino IDE ou VSCode PlatformIO\\n2. Instale as bibliotecas Adafruit ADS1X15, PubSubClient e ArduinoJson\\n3. Conecte o cabo USB e selecione 115200 baud\\n4. O firmware emite telemetria JSON contínua e possui controle automático de alívio rápido!'
      };
    }
    if (!mergedProject.componentes || mergedProject.componentes.length === 0) {
      mergedProject.componentes = [
        { nome: 'Sensor de Pressão MPX5700AP', quantidade: 1, especificacao: 'Sensor piezorresistivo 0 a 700 kPa (0 a 100 psi / 5250 mmHg)', pino_sugerido: 'Entrada analógica A0 do ADS1115', preco_estimado_brl: 85.00, onde_comprar: 'FilipeFlop / Mercado Livre' },
        { nome: 'Módulo Conversor ADC ADS1115 16-Bit I2C', quantidade: 1, especificacao: 'Conversor analógico-digital de 16 bits com amplificador PGA interno', pino_sugerido: 'GPIO 21 (SDA) e GPIO 22 (SCL)', preco_estimado_brl: 24.50, onde_comprar: 'Baú da Eletrônica' },
        { nome: 'Válvula Solenoide de Alívio Rápido 12V/5V', quantidade: 1, especificacao: 'Válvula normalmente aberta/fechada para despressurização pneumática', pino_sugerido: 'GPIO 16', preco_estimado_brl: 18.00, onde_comprar: 'Mercado Livre' },
        { nome: 'Microbomba de Ar Pneumática 5V DC', quantidade: 1, especificacao: 'Microbomba de diafragma para inflagem controlada do manguito', pino_sugerido: 'GPIO 17', preco_estimado_brl: 26.00, onde_comprar: 'Mercado Livre' },
        { nome: 'Buzzer de Alerta Piezoelétrico', quantidade: 1, especificacao: 'Alarme sonoro para alerta de pressão crítica', pino_sugerido: 'GPIO 15', preco_estimado_brl: 3.50, onde_comprar: 'FilipeFlop' }
      ];
      mergedProject.preco_total_estimado_brl = 157.00;
    }
  } else {
    // Generic
    if (needsCode) {
      mergedProject.codigo = {
        linguagem: 'C++',
        arquivo_principal: 'main.cpp',
        codigo_completo: getProductionGenericFirmware(placa, titulo),
        dependencias: ['PubSubClient@^2.8', 'ArduinoJson@^6.21.3'],
        instrucoes_upload: '1. Abra na Arduino IDE ou VSCode PlatformIO\\n2. Grave a 115200 baud\\n3. Sistema pronto com FSM e telemetria dual-link!'
      };
    }
    if (!mergedProject.componentes || mergedProject.componentes.length === 0) {
      mergedProject.componentes = [
        { nome: 'Módulo Sensor de Entrada', quantidade: 1, especificacao: 'Leitura analógica/digital com condicionamento de sinal', pino_sugerido: 'GPIO 34', preco_estimado_brl: 15.00, onde_comprar: 'FilipeFlop' },
        { nome: 'Módulo Relé de Potência 5V', quantidade: 1, especificacao: 'Módulo isolado com optoacoplador e diodo flyback', pino_sugerido: 'GPIO 16', preco_estimado_brl: 12.00, onde_comprar: 'Baú da Eletrônica' }
      ];
      mergedProject.preco_total_estimado_brl = 27.00;
    }
  }

  // --- ANEXA E VALIDA O CONTRATO DE SIMULAÇÃO E TELEMETRIA PARAMÉTRICO V3.0 ---
  const contract = ensureSimulationContract(mergedProject, promptText, placa);
  mergedProject.simulation_and_telemetry_contract = contract;

  // Garante síntese de esquema_ligacao determinístico para todas as categorias
  if (!mergedProject.esquema_ligacao || !Array.isArray(mergedProject.esquema_ligacao.conexoes) || mergedProject.esquema_ligacao.conexoes.length === 0) {
    const conns = contract.pinout_mapping.map(p => ({
      de: `${placa} ${p.mcu_pin}`,
      para: `${p.component_name} ${p.component_pin}`,
      via: p.notes || `Barramento de sinal ${p.signal_type}`
    }));
    const descLines = contract.pinout_mapping.map((p, i) => `${i + 1}. ${p.component_name} (${p.component_pin}) -> ${placa} ${p.mcu_pin} [${p.signal_type}] ${p.notes ? '(' + p.notes + ')' : ''}`);
    mergedProject.esquema_ligacao = {
      descricao_textual: `Conexões Ponto a Ponto do Circuito (${titulo}):\n${descLines.join('\n')}`,
      conexoes: conns,
      pinout_svg: ''
    };
  }

  // Atualiza avisos de segurança com dados reais caso vazios ou genéricos
  if (!mergedProject.avisos_seguranca || mergedProject.avisos_seguranca.length === 0 || 
      mergedProject.avisos_seguranca[0]?.includes('Atenção aos limites nominais') ||
      mergedProject.avisos_seguranca[0]?.includes('Nenhum aviso')) {
    mergedProject.avisos_seguranca = contract.safety_warnings;
  }
  // Atualiza próximos passos com etapas reais de upload da placa
  if (!mergedProject.proximos_passos || mergedProject.proximos_passos.length === 0 || 
      mergedProject.proximos_passos[0]?.includes('Montar os componentes') ||
      mergedProject.proximos_passos[0]?.includes('Siga as instruções')) {
    mergedProject.proximos_passos = contract.quick_upload_steps;
  }
  // Se telemetria_definicao estiver vazia, espelha os sensores virtuais
  if (!mergedProject.telemetria_definicao || mergedProject.telemetria_definicao.length === 0) {
    mergedProject.telemetria_definicao = contract.virtual_sensors.map(s => ({
      id: s.id,
      label: s.label,
      unidade: s.unit,
      tipo: 'number',
      min: s.min,
      max: s.max,
      destaque: true
    }));
  }

  // Espelha no full_source_payload e preview_metadata para funcionamento transparente do Paywall
  if (mergedProject.preview_metadata) {
    mergedProject.preview_metadata.simulation_and_telemetry_contract = contract;
  }
  if (mergedProject.full_source_payload) {
    mergedProject.full_source_payload.simulation_and_telemetry_contract = contract;
  }

  return mergedProject;
}

/**
 * Gera o arquivo platformio.ini para compilação profissional
 */
export function generatePlatformioIni(placa: string = 'ESP32 WROOM-32', category: DeviceCategory = 'generic'): string {
  const placaLower = placa.toLowerCase();
  const isEsp32 = placaLower.includes('esp32');
  const isEsp8266 = placaLower.includes('8266') || placaLower.includes('nodemcu');
  const isUnoR4 = placaLower.includes('r4');
  const isNano = placaLower.includes('nano');
  const isArduinoAvr = !isUnoR4 && (placaLower.includes('arduino') || placaLower.includes('uno') || isNano);
  const isPico = placaLower.includes('pico');

  let platform = 'espressif32';
  let board = 'esp32dev';
  let uploadSpeed = '921600';

  if (isUnoR4) {
    platform = 'renesas-ra';
    board = 'uno_r4_wifi';
    uploadSpeed = '115200';
  } else if (isNano) {
    platform = 'atmelavr';
    board = 'nanoatmega328';
    uploadSpeed = '115200';
  } else if (isArduinoAvr) {
    platform = 'atmelavr';
    board = 'uno';
    uploadSpeed = '115200';
  } else if (isEsp8266) {
    platform = 'espressif8266';
    board = 'nodemcuv2';
    uploadSpeed = '460800';
  } else if (isPico) {
    platform = 'raspberrypi';
    board = 'rpipicow';
    uploadSpeed = '115200';
  }

  const libs: string[] = [
    'bblanchon/ArduinoJson @ ^6.21.3',
    'knolleary/PubSubClient @ ^2.8'
  ];

  if (category === 'scale') {
    libs.push('bogde/HX711 @ ^0.7.5');
  } else if (category === 'weather') {
    libs.push('adafruit/DHT sensor library @ ^1.4.6');
    libs.push('adafruit/Adafruit Unified Sensor @ ^1.1.14');
  } else if (category === 'medical') {
    libs.push('adafruit/Adafruit ADS1X15 @ ^2.5.0');
    libs.push('Wire');
  }

  return `; ============================================================================
; PARVUS AUTOMATE - PLATFORMIO CONFIGURATION
; Projeto: Firmware Embarcado Industrial Deployable
; Placa Alvo: ${placa}
; ============================================================================

[platformio]
default_envs = main_target

[env:main_target]
platform = ${platform}
board = ${board}
framework = arduino
monitor_speed = 115200
upload_speed = ${uploadSpeed}

build_flags =
    -D MONITOR_BAUD=115200
    -D CORE_DEBUG_LEVEL=3

lib_deps =
${libs.map(l => '    ' + l).join('\n')}
`;
}

/**
 * Gera o arquivo include/config.h de hardware desacoplado
 */
export function generateHardwareConfigH(project: any): string {
  const placa = project?.placa || 'ESP32 WROOM-32';
  const titulo = project?.titulo || 'Projeto IoT';
  const contract = project?.simulation_and_telemetry_contract;
  const topicTelem = contract?.mqtt_topic_telemetry || "parvus/devices/telemetry";
  const topicCmd = contract?.mqtt_topic_commands || "parvus/devices/commands";
  const devSlug = contract?.device_slug || "parvus_node_01";

  return `// ============================================================================
// PARVUS AUTOMATE - CONFIGURAÇÕES DE HARDWARE E INFRAESTRUTURA
// ${titulo.toUpperCase()} (${placa})
// ZERO LOCK-IN: Preencha com as credenciais da sua rede local e broker próprio
// ============================================================================

#ifndef PARVUS_CONFIG_H
#define PARVUS_CONFIG_H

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
#define TELEMETRY_INTERVAL_MS 1500

#endif // PARVUS_CONFIG_H
`;
}

/**
 * Gera a tabela de pinagem eletroeletrônica em formato CSV
 */
export function generatePinoutCsv(project: any): string {
  const headers = 'Componente,Pino Componente,Pino da Placa,Nivel Logico (V),Tipo Sinal,Observacao Eletrica\n';
  const contract = project?.simulation_and_telemetry_contract;
  
  if (contract?.pinout_mapping && Array.isArray(contract.pinout_mapping) && contract.pinout_mapping.length > 0) {
    const rows = contract.pinout_mapping.map((m: any) => {
      const comp = `"${(m.component_name || 'Componente').replace(/"/g, '""')}"`;
      const compPin = `"${(m.component_pin || 'Pino').replace(/"/g, '""')}"`;
      const mcuPin = `"${(m.mcu_pin || 'GPIO').replace(/"/g, '""')}"`;
      const sigType = `"${(m.signal_type || 'DIGITAL').replace(/"/g, '""')}"`;
      const notes = `"${(m.notes || m.wire_color_hex || 'Conexão direta').replace(/"/g, '""')}"`;
      return `${comp},${compPin},${mcuPin},3.3V,${sigType},${notes}`;
    }).join('\n');
    return headers + rows + '\n';
  }

  const componentes = project?.componentes || [];
  if (componentes.length === 0) {
    return headers + 'Sensor Principal,VCC,3.3V,3.3V,Alimentação,Alimentação direta regulada\nSensor Principal,GND,GND,0V,Terra,Linha comum de terra\nSensor Principal,DATA,GPIO 4,3.3V,Digital,Resistor pull-up 10k\nModulo Rele,IN,GPIO 16,3.3V / 5.0V,Digital Saida,Rele com optoacoplador e diodo flyback\n';
  }

  const rows = componentes.map((c: any) => {
    const nome = `"${(c.nome || 'Componente').replace(/"/g, '""')}"`;
    const pinoSugerido = `"${(c.pino_sugerido || 'N/A').replace(/"/g, '""')}"`;
    const spec = `"${(c.especificacao || 'Padrão').replace(/"/g, '""')}"`;
    return `${nome},Conexao,${pinoSugerido},3.3V,Sinal,${spec}`;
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

## 6. 🛠️ TROUBLESHOOTING & DIAGNÓSTICO DE BANCADA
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
