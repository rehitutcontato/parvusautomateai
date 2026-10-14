// ============================================================================
// PARVUS AUTOMATE - IOT INDUSTRIAL REPAIR & SYNTHESIS HELPER
// Garante completude técnica, conformidade industrial e ausência de truncamentos
// Dual-link (USB Serial 115200 JSON por linha + Wi-Fi/MQTT resiliente)
// ============================================================================

export type DeviceCategory = 'scale' | 'weather' | 'energy' | 'tank' | 'access' | 'generic';

/**
 * Detecta a categoria real de hardware com base nos metadados do projeto
 */
export function detectDeviceCategory(project?: any): DeviceCategory {
  if (!project) return 'generic';
  const text = `${project.titulo || ''} ${project.nome || ''} ${project.descricao_tecnica || ''} ${project.descricao || ''} ${JSON.stringify(project.componentes || [])}`.toLowerCase();
  
  if (text.includes('balan') || text.includes('peso') || text.includes('hx711') || text.includes('load cell') || text.includes('carga') || text.includes('scale') || text.includes('grama') || text.includes('quilograma')) {
    return 'scale';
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
#define MQTT_CLIENT_ID  "parvus_node_01"
#define MQTT_USER       ""               // Deixe vazio para Mosquitto anônimo local
#define MQTT_PASS       ""
#define DEVICE_AUTH_TOKEN "TOKEN_DEFINIDO_NO_SEU_ENV"

// --- 3. TÓPICOS MQTT ---
#define TOPIC_TELEMETRY "parvus/devices/telemetry"
#define TOPIC_COMMANDS  "parvus/devices/commands"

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
  const desc = project?.descricao_tecnica || project?.descricao || 'Protótipo de hardware profissional com arquitetura dual-link.';

  const bomRows = componentes.map((c: any, i: number) => {
    return `| ${i + 1} | **${c.nome}** | ${c.quantidade || 1} | ${c.pino_sugerido || 'Conexão direta'} | ${c.especificacao || 'Padrão industrial'} | R$ ${(c.preco_estimado_brl || 0).toFixed(2)} | ${c.onde_comprar || 'Lojas especializadas no Brasil'} |`;
  }).join('\n');

  const conexoes = project?.esquema_ligacao?.conexoes || [];
  let pinoutRows = '';
  if (conexoes.length > 0) {
    pinoutRows = conexoes.map((cn: any) => {
      return `| **${cn.para || 'Componente'}** | ${cn.de || 'Pino'} | **${cn.para || 'GPIO'}** | ${cn.via || 'Trilha direta em protoboard'} |`;
    }).join('\n');
  } else if (componentes.length > 0) {
    pinoutRows = componentes.map((c: any) => {
      return `| **${c.nome}** | Conexão de Sinal / Dados | **${c.pino_sugerido || 'GPIO'}** | ${c.especificacao || 'Padrão industrial'} |`;
    }).join('\n');
  }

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
1. **Tensões de Trabalho (3.3V vs 5.0V)**: O ESP32 e Raspberry Pi Pico operam nativamente a **3.3V**. Sensores ou módulos que alimentam seus pinos de saída em 5.0V precisam obrigatoriamente de **divisor de tensão resistivo** (ex: 1kΩ e 2kΩ) ou conversor de nível lógico bidirecional (LLC) antes de entrar nos GPIOs da placa para evitar queima da porta.
2. **Cargas Indutivas e Relés (Diodo Flyback)**: Ao acionar bobinas de relé, motores ou travas solenoides, certifique-se de que o módulo possui **diodo de proteção flyback (ex: 1N4007)** em antiparalelo com a bobina para absorver picos de força contraeletromotriz (back-EMF).
3. **Resistores de Pull-Up / Pull-Down**: Para barramentos I2C (SDA/SCL) ou barramentos 1-Wire (DHT22 DATA), utilize resistores de pull-up de **4.7kΩ ou 10kΩ** ligados à linha de 3.3V. Chaves tácteis (pushbuttons) podem utilizar os resistores de pull-up internos ativados via software (\`INPUT_PULLUP\`).
4. **Fonte de Alimentação**: Para projetos com relés ou Wi-Fi ativo, alimente a placa através de fonte externa USB de pelo menos **5V 2A** de boa qualidade. Portas USB de notebooks antigos podem ter queda de tensão durante picos de transmissão RF (\`Brownout detector was triggered\`).

---

## 2. 🔌 TABELA DE PINAGEM & CONEXÕES FÍSICAS (PINOUT TABLE)

| Componente | Pino do Componente | Pino da Placa (ESP32/Arduino) | Observação Elétrica |
| :--- | :--- | :--- | :--- |
${pinoutRows || '| **Sensor DHT22 / Principal** | VCC | **3.3V** | Alimentação positiva regulada 3.3V |\n| **Sensor DHT22 / Principal** | GND | **GND** | Linha de terra comum para todos os componentes |\n| **Sensor DHT22 / Principal** | DATA | **GPIO 4** | Leitura de telemetria com resistor pull-up 10k |\n| **Módulo Relé 5V** | IN | **GPIO 16** | Nível lógico alto ativa bobina do relé (optoacoplado) |'}

---

## 3. 💻 GUIA DE INSTALAÇÃO E GRAVAÇÃO NAS IDES

### Opção A: Arduino IDE (Passo a Passo Rápido)
1. Baixe e abra a **Arduino IDE 2.x**.
2. Adicione a URL do gerenciador de placas do ESP32:
   - Vá em \`Arquivo -> Preferências -> URLs do Gerenciador de Placas Adicionais\`.
   - Adicione: \`https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json\`
3. Vá em \`Ferramentas -> Placa -> Gerenciador de Placas\`, busque por **esp32** e instale a versão mais recente.
4. Instale as bibliotecas necessárias via \`Ferramentas -> Gerenciar Bibliotecas\`:
   - \`ArduinoJson by Benoit Blanchon\` (versão 6.x ou 7.x)
   - \`PubSubClient by Nick O'Leary\`
   - \`DHT sensor library by Adafruit\` (se utilizar temperatura/umidade)
   - \`HX711 by Bogdan Necula\` (se for projeto de balança)
5. Abra o arquivo **\`firmware/src/main.cpp\`** ou **\`firmware/firmware.ino\`**.
6. Selecione a sua placa em \`Ferramentas -> Placa -> ESP32 Dev Module\` e selecione a porta serial (\`COM3\`, \`COM4\` ou \`/dev/ttyUSB0\`).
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

## 4. 🚀 ROTEIRO DE PRIMEIRO TESTE VIA CABO USB (DUAL-LINK WIRED)
> **Vantagem Parvus**: Você NÃO precisa de Wi-Fi para testar seu protótipo! O canal serial cabeado entrega 100% da telemetria e controle.

1. Conecte o microcontrolador no computador através de um cabo micro-USB ou USB-C de **dados** (alguns cabos de celular são apenas para recarga e não transmitem dados).
2. Abra o **Web Serial Terminal** dentro da plataforma Parvus (aba *Web Serial (USB)*) ou o script parceiro local (\`INICIAR_COMPANION.bat\`).
3. Selecione a velocidade **115200 baud** e conecte na porta.
4. Você verá imediatamente os pacotes de telemetria estruturados em JSON sendo emitidos a cada 1.5s:
   \`\`\`json
   {"device_id":"esp32_device_01","temperatura":25.4,"rele":0,"uptime_s":12}
   \`\`\`
5. Envie comandos de bancada pelo console:
   - Digite \`CMD:STATUS\` para receber o diagnóstico instantâneo.
   - Digite \`CMD:RELAY_ON\` ou \`CMD:RELAY_OFF\` para testar o acionamento mecânico do relé.

---

## 5. 🛠️ TROUBLESHOOTING & DIAGNÓSTICO DE BANCADA
- **A porta COM não aparece no computador**:
  - Instale os drivers do chip conversor USB-Serial da sua placa: driver **CH340** ou driver **CP2102**.
- **Mensagem no boot: \`Brownout detector was triggered\`**:
  - Queda de tensão na alimentação. Troque de porta USB no PC ou conecte uma fonte externa de 5V 2A no pino Vin/5V.
- **Sensor retornando \`NaN\` (Not a Number)**:
  - Verifique o cabo no pino de dados (DATA). O DHT22 exige um resistor pull-up de 10kΩ entre 3.3V e DATA.
- **Loop de reinicialização (Watchdog Reset)**:
  - O firmware foi arquitetado com \`esp_task_wdt\` e timers não-bloqueantes \`millis()\`. Nunca insira \`delay()\` longo no código físico.
`;
}
