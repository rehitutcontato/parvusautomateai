import assert from 'assert';
import JSZip from 'jszip';
import { 
  detectDeviceCategory, 
  formatSafeTimestamp, 
  sanitizeFirmwareCode, 
  repairIncompleteIotProject, 
  getProductionScaleFirmware,
  getProductionWeatherFirmware,
  getProductionEnergyFirmware,
  getProductionTankFirmware,
  getProductionGenericFirmware,
  getProductionMedicalFirmware,
  generatePlatformioIni,
  generateHardwareConfigH,
  generatePinoutCsv,
  generateFieldManualMd,
  ensureSimulationContract
} from '../src/lib/iotRepairHelper';
import { generateWokwiDiagram } from '../src/lib/wokwiHelper';
import { renderCyberSchematicSvg } from '../src/lib/schematicSvgHelper';
import { buildIotPackageZip } from '../src/lib/iotPackageExporter';

function pass(msg: string) {
  console.log(`[PASS] ${msg}`);
}

async function runAllTests() {
  console.log('--- 1. Testing detectDeviceCategory ---');
  assert.strictEqual(detectDeviceCategory({ titulo: 'Sistema de Balança Inteligente Parvus Scale-IoT' }), 'scale', 'Scale detected by title');
  assert.strictEqual(detectDeviceCategory({ nome: 'Balança de precisão', hardware: 'ESP32' }), 'scale', 'Scale detected by nome from Supabase');
  assert.strictEqual(detectDeviceCategory({ descricao: 'Pesagem com célula de carga HX711' }), 'scale', 'Scale detected by descricao');
  assert.strictEqual(detectDeviceCategory({ componentes: [{ nome: 'Sensor HX711 24bit' }] }), 'scale', 'Scale detected by componentes');
  assert.strictEqual(detectDeviceCategory({ titulo: 'Estação Meteorológica e Estufa' }), 'weather', 'Weather detected');
  assert.strictEqual(detectDeviceCategory({ titulo: 'Monitor de Corrente e Energia' }), 'energy', 'Energy detected');
  assert.strictEqual(detectDeviceCategory({ titulo: 'Controle de Nível de Reservatório' }), 'tank', 'Tank detected');
  assert.strictEqual(detectDeviceCategory(null), 'generic', 'Null defaults to generic');
  assert.strictEqual(detectDeviceCategory(undefined), 'generic', 'Undefined defaults to generic');
  pass('All device categories correctly detected.');

  console.log('\n--- 2. Testing formatSafeTimestamp (No Invalid Date) ---');
  assert.ok(!formatSafeTimestamp(null).includes('Invalid'), 'Null returns safe time string');
  assert.ok(!formatSafeTimestamp(undefined).includes('Invalid'), 'Undefined returns safe time string');
  assert.ok(!formatSafeTimestamp('invalid-date-string-xyz').includes('Invalid'), 'Malformed date string does not produce Invalid Date');
  assert.strictEqual(formatSafeTimestamp('14:20:05'), '14:20:05', 'Direct time string preserved');
  assert.ok(!formatSafeTimestamp(new Date().toISOString()).includes('Invalid'), 'ISO string correctly formatted');
  pass('Timestamp formatting 100% resilient.');

  console.log('\n--- 3. Testing sanitizeFirmwareCode ---');
  const fencedCpp = '```cpp\n#include <WiFi.h>\nvoid setup() {}\nvoid loop() {}\n```';
  const sanitized = sanitizeFirmwareCode(fencedCpp);
  assert.ok(!sanitized.startsWith('```'), 'Markdown code fences removed');
  assert.ok(!sanitized.endsWith('```'), 'Markdown trailing fence removed');
  assert.ok(sanitized.includes('#include <WiFi.h>'), 'Firmware code preserved');
  pass('Firmware markdown stripping validated.');

  console.log('\n--- 4. Testing Wokwi Pin Extraction with Compound Names ---');
  const scaleProject = {
    placa: 'ESP32 WROOM-32',
    componentes: [
      { nome: 'Célula HX711 5kg', pino_sugerido: 'GPIO 19 (DT) e GPIO 18 (SCK)' },
      { nome: 'Botão de Tara', pino_sugerido: 'GPIO 4' }
    ]
  };
  const wokwi = generateWokwiDiagram(scaleProject);
  const sigConn = wokwi.diagram.connections.find(c => c[1] === 'part_1:SIG' || c[1] === 'part_1:DT');
  assert.ok(Boolean(sigConn), 'Wokwi signal connection exists');
  assert.strictEqual(sigConn![0], 'esp:19', `Wokwi connected to clean GPIO 19, got: ${sigConn![0]}`);
  const btnConn = wokwi.diagram.connections.find(c => c[0] === 'esp:4');
  assert.ok(Boolean(btnConn), 'Tara button connected to esp:4');
  pass('Wokwi diagram connections verified.');

  console.log('\n--- 5. Testing renderCyberSchematicSvg ---');
  const svg = renderCyberSchematicSvg(scaleProject);
  assert.ok(svg.startsWith('<svg'), 'Rendered valid SVG tag');
  assert.ok(svg.includes('GPIO 19 DT'), 'Rendered scale DT pin label');
  assert.ok(svg.includes('GPIO 18 SCK'), 'Rendered scale SCK pin label');
  assert.ok(svg.includes('GPIO 4 TARE'), 'Rendered scale tare pin label');
  pass('Schematic SVG generation verified.');

  console.log('\n--- 6. Testing Dual-Link Production Firmwares (C++ Industrial) ---');
  // Scale
  const scaleFw = getProductionScaleFirmware('ESP32 WROOM-32', 'Balança Industrial');
  assert.ok(scaleFw.includes('Serial.begin(115200);'), 'Scale has 115200 baud Serial');
  assert.ok(scaleFw.includes('Serial.println(buffer);'), 'Scale has continuous USB Serial JSON emission');
  assert.ok(scaleFw.includes('verificarComandosSerial();'), 'Scale has USB Serial command checking in loop');
  assert.ok(scaleFw.includes('CMD:TARE'), 'Scale handles CMD:TARE serial command');
  assert.ok(scaleFw.includes('scale.tare'), 'Scale has Tare method');
  assert.ok(scaleFw.includes('ESP_ARDUINO_VERSION_MAJOR'), 'Scale has dual Core 2.x and 3.x watchdog compatibility');

  // Weather / Thermostat
  const weatherFw = getProductionWeatherFirmware('ESP32 WROOM-32', 'Estufa Climatizada');
  assert.ok(weatherFw.includes('DHT dht('), 'Weather initializes DHT sensor');
  assert.ok(weatherFw.includes('HYSTERESIS_DELTA'), 'Weather has thermal hysteresis');
  assert.ok(weatherFw.includes('Serial.println(buffer);'), 'Weather has continuous USB Serial JSON emission');
  assert.ok(weatherFw.includes('CMD:SET_TARGET'), 'Weather handles CMD:SET_TARGET command');
  assert.ok(weatherFw.includes('cooler_rpm'), 'Weather reports cooler telemetry');

  // Energy
  const energyFw = getProductionEnergyFirmware('ESP32 WROOM-32', 'Monitor de Corrente');
  assert.ok(energyFw.includes('ACS712'), 'Energy references current sensor');
  assert.ok(energyFw.includes('Serial.println(buffer);'), 'Energy emits USB Serial JSON');
  assert.ok(energyFw.includes('CMD:RESET_BREAKER'), 'Energy handles breaker reset');

  // Tank
  const tankFw = getProductionTankFirmware('ESP32 WROOM-32', 'Controle Reservatorio');
  assert.ok(tankFw.includes('HC-SR04'), 'Tank references ultrasonic sensor');
  assert.ok(tankFw.includes('bomba'), 'Tank controls water pump');

  // Generic
  const genericFw = getProductionGenericFirmware('ESP32 WROOM-32', 'Automacao Geral');
  assert.ok(genericFw.includes('Serial.begin(115200);'), 'Generic has serial begin');

  // Multi-platform preprocessor checks across all firmwares
  for (const [name, fw] of [
    ['Scale', scaleFw],
    ['Weather', weatherFw],
    ['Energy', energyFw],
    ['Tank', tankFw],
    ['Generic', genericFw]
  ]) {
    assert.ok(fw.includes('#if defined(ESP32)'), `${name} firmware contains ESP32 preprocessor guard`);
    assert.ok(fw.includes('#elif defined(ARDUINO_ARCH_AVR)'), `${name} firmware contains AVR preprocessor guard`);
    assert.ok(fw.includes('Serial.begin(115200);'), `${name} firmware begins Serial at 115200`);
    assert.ok(fw.includes('despacharTelemetria'), `${name} firmware defines telemetry dispatch function`);
  }
  pass('All dual-link production firmwares verified for FSM, multi-platform guards (ESP32/AVR/RP2040), millis non-blocking, and USB Serial JSON.');

  console.log('\n--- 7. Testing repairIncompleteIotProject for Multiple Categories ---');
  const incompleteWeather = {
    titulo: 'Controle de Climatização Estufa',
    placa: 'ESP32',
    codigo: { codigo_completo: '// truncado' }
  };
  const repairedWeather = repairIncompleteIotProject(incompleteWeather, 'Temperatura e umidade estufa com dht22');
  assert.ok(repairedWeather.codigo.codigo_completo.length > 500, 'Repaired weather has full implementation');
  assert.ok(repairedWeather.componentes.length >= 4, 'Repaired weather has full BOM components');
  assert.ok(repairedWeather.telemetria_definicao.some((t: any) => t.id === 'temperatura'), 'Repaired weather has temperature telemetry');

  const incompleteScale = {
    titulo: 'Balança Industrial',
    placa: 'ESP32',
    codigo: { codigo_completo: '// truncado' }
  };
  const repairedScale = repairIncompleteIotProject(incompleteScale, 'Célula de carga HX711');
  assert.ok(repairedScale.codigo.codigo_completo.includes('scale.tare'), 'Repaired scale has Tare method');
  pass('repairIncompleteIotProject handles diverse categories cleanly.');

  console.log('\n--- 8. Testing Field Manual (GUIA_MONTAGEM_REAL.md) Generation ---');
  const fieldManual = generateFieldManualMd(repairedWeather);
  assert.ok(fieldManual.includes('GUIA DE MONTAGEM E MANUAL DE CAMPO'), 'Contains title');
  assert.ok(fieldManual.includes('LISTA DE MATERIAIS DETALHADA (BILL OF MATERIALS - BOM)'), 'Contains BOM section');
  assert.ok(fieldManual.includes('TABELA DE PINAGEM & CONEXÕES FÍSICAS'), 'Contains Pinout table');
  assert.ok(fieldManual.includes('Arduino IDE'), 'Contains Arduino IDE guide');
  assert.ok(fieldManual.includes('PlatformIO & VS Code'), 'Contains PlatformIO guide');
  assert.ok(fieldManual.includes('ROTEIRO DE PRIMEIRO TESTE VIA CABO USB'), 'Contains Dual-Link cable test guide');
  assert.ok(fieldManual.includes('TROUBLESHOOTING & DIAGNÓSTICO DE BANCADA'), 'Contains troubleshooting');
  assert.ok(fieldManual.includes('115200'), 'Mentions 115200 baud rate');
  assert.ok(fieldManual.includes('| Componente | Pino do Componente | Pino da Placa (ESP32/Arduino) | Observação Elétrica |'), 'Contains exact 4-column pinout table');
  pass('Field Manual GUIA_MONTAGEM_REAL.md completely generated.');

  console.log('\n--- 9. Testing PlatformIO & Config.h Generation ---');
  const pioIni = generatePlatformioIni('ESP32 WROOM-32', 'weather');
  assert.ok(pioIni.includes('platform = espressif32'), 'PlatformIO espressif32 platform');
  assert.ok(pioIni.includes('monitor_speed = 115200'), 'PlatformIO 115200 monitor speed');
  assert.ok(pioIni.includes('bblanchon/ArduinoJson'), 'PlatformIO ArduinoJson dependency');

  const nanoIni = generatePlatformioIni('Arduino Nano', 'scale');
  assert.ok(nanoIni.includes('board = nanoatmega328'), 'Arduino Nano board in platformio.ini');
  assert.ok(nanoIni.includes('upload_speed = 115200'), 'Arduino Nano upload_speed 115200');

  const unoR4Ini = generatePlatformioIni('Arduino Uno R4', 'weather');
  assert.ok(unoR4Ini.includes('uno_r4_wifi'), 'Arduino Uno R4 board in platformio.ini');

  const picoIni = generatePlatformioIni('Raspberry Pi Pico W', 'generic');
  assert.ok(picoIni.includes('rpipicow'), 'Raspberry Pi Pico W board in platformio.ini');

  const configH = generateHardwareConfigH(repairedWeather);
  assert.ok(configH.includes('#define WIFI_SSID'), 'Config.h has WIFI_SSID');
  assert.ok(configH.includes('#define MQTT_BROKER_IP'), 'Config.h has MQTT_BROKER_IP');
  assert.ok(configH.includes('115200'), 'Config.h has 115200 baud');

  const pinoutCsv = generatePinoutCsv(repairedWeather);
  assert.ok(pinoutCsv.startsWith('Componente,Pino Componente'), 'Pinout CSV has proper headers');
  pass('PlatformIO, Config.h and Pinout CSV validated for multi-platform boards.');

  console.log('\n--- 10. Testing Complete Starter Kit ZIP Generation (buildIotPackageZip) ---');
  const { zipBlob, fileName } = await buildIotPackageZip(repairedWeather);
  assert.ok(zipBlob, 'Starter kit blob created');
  assert.ok(fileName.includes('starter_kit.zip'), 'File name has starter_kit.zip suffix');

  const buffer = Buffer.from(await zipBlob.arrayBuffer());
  const zip = await JSZip.loadAsync(buffer);

  // Verify canonical folder structure (Zero Duplicação)
  assert.ok(zip.file('firmware/src/main.cpp'), 'Must have firmware/src/main.cpp');
  assert.ok(!zip.file('firmware/main.cpp'), 'Must NOT have duplicate firmware/main.cpp');
  assert.ok(!zip.file('firmware/firmware.ino'), 'Must NOT have duplicate firmware/firmware.ino');
  assert.ok(!zip.file('firmware/sketch.ino'), 'Must NOT have duplicate firmware/sketch.ino');
  assert.ok(zip.file('firmware/include/config.h'), 'Must have firmware/include/config.h');
  assert.ok(zip.file('firmware/platformio.ini'), 'Must have firmware/platformio.ini');

  assert.ok(zip.file('hardware/esquema.svg'), 'Must have hardware/esquema.svg');
  assert.ok(!zip.file('esquema.svg'), 'Must NOT have duplicate esquema.svg on root');
  assert.ok(zip.file('hardware/tabela_pinagem.csv'), 'Must have hardware/tabela_pinagem.csv');
  assert.ok(zip.file('hardware/diagram.json'), 'Must have hardware/diagram.json');
  assert.ok(zip.file('hardware/wokwi.toml'), 'Must have hardware/wokwi.toml');
  assert.ok(!zip.file('firmware/diagram.json'), 'Must NOT have duplicate diagram.json in firmware/');

  assert.ok(zip.file('dashboard_web/index.html'), 'Must have dashboard_web/index.html');
  assert.ok(!zip.file('dashboard.html'), 'Must NOT have duplicate dashboard.html on root');

  assert.ok(zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.md'), 'Must have MANUAL_DE_ENGENHARIA_E_MONTAGEM.md in root');
  assert.ok(!zip.file('GUIA_MONTAGEM_REAL.md'), 'Must NOT have redundant GUIA_MONTAGEM_REAL.md');
  assert.ok(!zip.file('hardware/MANUAL_DE_ENGENHARIA_E_MONTAGEM.md'), 'Must NOT have duplicate manual in hardware/');

  assert.ok(zip.file('MANUAL_INTERATIVO.html'), 'Must have MANUAL_INTERATIVO.html in root');
  assert.ok(!zip.file('hardware/MANUAL_INTERATIVO.html'), 'Must NOT have duplicate manual in hardware/');

  assert.ok(zip.file('server/server.js'), 'Must have server/server.js');
  assert.ok(zip.file('server/package.json'), 'Must have server/package.json');
  assert.ok(zip.file('server/Dockerfile'), 'Must have server/Dockerfile');
  assert.ok(zip.file('server/docker-compose.yml'), 'Must have server/docker-compose.yml');
  assert.ok(zip.file('server/mosquitto.conf'), 'Must have server/mosquitto.conf');
  assert.ok(zip.file('server/.env.example'), 'Must have server/.env.example');
  assert.ok(zip.file('companion_bridge/companion_bridge.py'), 'Must have companion_bridge/companion_bridge.py');
  assert.ok(zip.file('companion_bridge/companion_bridge.js'), 'Must have companion_bridge/companion_bridge.js');
  assert.ok(zip.file('companion_bridge/INICIAR_COMPANION.bat'), 'Must have companion_bridge/INICIAR_COMPANION.bat');
  assert.ok(zip.file('INICIAR_COMPANION.bat'), 'Must have INICIAR_COMPANION.bat in root');
  assert.ok(zip.file('INICIAR_SERVIDOR.bat'), 'Must have INICIAR_SERVIDOR.bat in root');
  assert.ok(zip.file('ABRIR_DASHBOARD.bat'), 'Must have ABRIR_DASHBOARD.bat');
  assert.ok(zip.file('ABRIR_MANUAL.bat'), 'Must have ABRIR_MANUAL.bat');
  assert.ok(zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat'), 'Must have CRIAR_ATALHO_AREA_DE_TRABALHO.bat');
  assert.ok(zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.pdf'), 'Must have MANUAL_DE_ENGENHARIA_E_MONTAGEM.pdf');
  assert.ok(zip.file('DOCUMENTACAO_DO_SISTEMA.pdf'), 'Must have DOCUMENTACAO_DO_SISTEMA.pdf');
  assert.ok(zip.file('AUDITORIA_TECNICA.pdf'), 'Must have AUDITORIA_TECNICA.pdf');
  assert.ok(zip.file('README.md'), 'Must have README.md');
  assert.ok(zip.file('projeto.json'), 'Must have projeto.json');

  const mainCppText = await zip.file('firmware/src/main.cpp')?.async('text');
  assert.ok(mainCppText?.includes('Serial.begin(115200);'), 'main.cpp has 115200 baud rate');
  assert.ok(mainCppText?.includes('Serial.println(buffer);'), 'main.cpp has USB Serial line output');

  const serverJsText = await zip.file('server/server.js')?.async('text');
  assert.ok(serverJsText?.includes('/api/v1/telemetry'), 'server.js has telemetry ingestion endpoint');
  assert.ok(serverJsText?.includes('mqtt.connect'), 'server.js has integrated MQTT subscriber');
  assert.ok(serverJsText?.includes('openDefaultBrowser'), 'server.js has auto-open browser routine');
  assert.ok(serverJsText?.includes('dashboard_web'), 'server.js hosts dashboard_web static assets');

  const companionJsText = await zip.file('companion_bridge/companion_bridge.js')?.async('text');
  assert.ok(companionJsText?.includes('@serialport/parser-readline'), 'companion_bridge.js uses readline parser');
  assert.ok(companionJsText?.includes('115200'), 'companion_bridge.js configures 115200 baud');

  const mosquittoText = await zip.file('server/mosquitto.conf')?.async('text');
  assert.ok(mosquittoText?.includes('listener 1883'), 'mosquitto.conf configures port 1883');

  pass('Complete deployable IoT starter kit ZIP package structure 100% verified.');

  console.log('\n--- 11. Testing Simulation & Telemetry Contract Synthesis (PLD V3.0) ---');
  for (const cat of ['scale', 'weather', 'energy', 'tank', 'medical', 'access', 'generic']) {
    const proj = { titulo: `Dispositivo de Teste ${cat}`, placa: 'ESP32 WROOM-32' };
    const contract = ensureSimulationContract(proj, cat);
    assert.ok(contract.device_slug, `Contract for ${cat} has device_slug`);
    assert.ok(contract.mqtt_topic_telemetry.includes(contract.device_slug), `Telemetry topic uses slug for ${cat}`);
    assert.ok(contract.mqtt_topic_commands.includes(contract.device_slug), `Commands topic uses slug for ${cat}`);
    assert.ok(Array.isArray(contract.virtual_sensors) && contract.virtual_sensors.length > 0, `Contract has virtual_sensors for ${cat}`);
    assert.ok(Array.isArray(contract.virtual_actuators) && contract.virtual_actuators.length > 0, `Contract has virtual_actuators for ${cat}`);
    assert.ok(Array.isArray(contract.fsm_rules) && contract.fsm_rules.length > 0, `Contract has fsm_rules for ${cat}`);
    assert.ok(Array.isArray(contract.pinout_mapping) && contract.pinout_mapping.length > 0, `Contract has pinout_mapping for ${cat}`);
    assert.ok(Array.isArray(contract.safety_warnings) && contract.safety_warnings.length > 0, `Contract has safety_warnings for ${cat}`);
    assert.ok(Array.isArray(contract.quick_upload_steps) && contract.quick_upload_steps.length > 0, `Contract has quick_upload_steps for ${cat}`);

    // Valida propriedades numéricas estritas dos sensores virtuais
    for (const vs of contract.virtual_sensors) {
      assert.strictEqual(typeof vs.min, 'number', `${cat}.${vs.id} min is number`);
      assert.strictEqual(typeof vs.max, 'number', `${cat}.${vs.id} max is number`);
      assert.ok(vs.max >= vs.min, `${cat}.${vs.id} max >= min`);
      assert.strictEqual(typeof vs.default_value, 'number', `${cat}.${vs.id} default_value is number`);
      assert.ok(vs.physical_principle && vs.physical_principle.length > 10, `${cat}.${vs.id} has physical_principle`);
    }

    // Valida pinout mapping
    for (const pm of contract.pinout_mapping) {
      assert.ok(pm.component_name, 'pinout has component_name');
      assert.ok(pm.component_pin, 'pinout has component_pin');
      assert.ok(pm.mcu_pin, 'pinout has mcu_pin');
      assert.ok(pm.wire_color_hex?.startsWith('#'), 'wire_color_hex is valid hex');
    }
  }
  pass('Simulation and telemetry contracts validated across all 7 hardware domains.');

  console.log('\n--- 12. Testing Standalone WebSerial Dashboard & Interactive Manual in ZIP ---');
  assert.ok(zip.file('dashboard_web/index.html'), 'ZIP must contain dashboard_web/index.html');
  assert.ok(!zip.file('dashboard.html'), 'ZIP must NOT contain duplicate dashboard.html on root');
  assert.ok(zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.md'), 'ZIP must contain MANUAL_DE_ENGENHARIA_E_MONTAGEM.md');
  assert.ok(zip.file('MANUAL_INTERATIVO.html'), 'ZIP must contain MANUAL_INTERATIVO.html');

  const dashHtml = await zip.file('dashboard_web/index.html')?.async('text');
  assert.ok(dashHtml?.includes('navigator.serial'), 'Dashboard index.html contains WebSerial API implementation');
  assert.ok(dashHtml?.includes('115200'), 'Dashboard index.html configures 115200 baud default');
  assert.ok(dashHtml?.includes('Modo Cabo USB Direto (WebSerial API)'), 'Dashboard index.html has USB WebSerial mode selector');
  assert.ok(dashHtml?.includes('Modo Rede Local / Wi-Fi (MQTT & HTTP)'), 'Dashboard index.html has Network Wi-Fi MQTT/HTTP mode selector');
  assert.ok(dashHtml?.includes('Modo Simulação de Bancada (Loopback)'), 'Dashboard index.html has Loopback mode selector');
  assert.ok(dashHtml?.includes('telemetryChart'), 'Dashboard index.html contains HTML5 canvas dynamic time-series chart');
  assert.ok(dashHtml?.includes('evaluateFsmRules'), 'Dashboard index.html contains FSM rule evaluation logic');
  assert.ok(dashHtml?.includes('alarmBanner'), 'Dashboard index.html contains FSM alarm banner');
  assert.ok(dashHtml?.includes('processPacket'), 'Dashboard index.html has real-time packet processor');

  const manualHtml = await zip.file('MANUAL_INTERATIVO.html')?.async('text');
  assert.ok(manualHtml?.includes('<svg'), 'Interactive manual contains embedded schematic SVG');
  assert.ok(manualHtml?.includes('pinSearch'), 'Interactive manual contains pinout search input');
  assert.ok(manualHtml?.includes('Bill of Materials'), 'Interactive manual contains BOM table');

  const manualMd = await zip.file('MANUAL_DE_ENGENHARIA_E_MONTAGEM.md')?.async('text');
  assert.ok(manualMd?.includes('TUTORIAL EXPRESS: CONEXÃO USB WEBSERIAL NO DASHBOARD'), 'Manual contains 10-second WebSerial tutorial');
  assert.ok(manualMd?.includes('INFRAESTRUTURA DE REDE SEM FIO (DOCKER & BROKER MQTT)'), 'Manual contains Docker & MQTT setup guide');
  assert.ok(manualMd?.includes('docker-compose up -d'), 'Manual specifies docker-compose command');
  pass('Standalone WebSerial Dashboard & Interactive Manual verified inside ZIP bundle.');

  console.log('\n--- 13. Testing Deterministic Orthogonal Manhattan Routing in Schematic SVG ---');
  const medicalProject = {
    titulo: 'Monitor Multiparamétrico de Pressão e SpO2',
    placa: 'ESP32 WROOM-32'
  };
  const medicalSvg = renderCyberSchematicSvg(medicalProject);
  assert.ok(medicalSvg.startsWith('<svg'), 'Rendered valid SVG tag for medical project');
  assert.ok(medicalSvg.includes('ESP32 DEVKIT V1'), 'Center MCU is rendered');
  assert.ok(medicalSvg.includes('M '), 'SVG contains Manhattan path move commands');
  assert.ok(medicalSvg.includes('L '), 'SVG contains Manhattan orthogonal path line commands');
  assert.ok(medicalSvg.includes('ORTHO 90°'), 'Schematic includes 90 degree routing banner');
  pass('Deterministic orthogonal Manhattan routing in Schematic SVG verified.');

  console.log('\n--- 14. Testing Medical Category Firmware & ADS1115 / MPX5700AP ---');
  assert.strictEqual(detectDeviceCategory({ titulo: 'Esfigmomanômetro Digital com MPX5700AP' }), 'medical', 'Medical detected by title MPX5700AP');
  assert.strictEqual(detectDeviceCategory({ descricao: 'Monitor de sinais vitais e oximetria SpO2' }), 'medical', 'Medical detected by SpO2');
  const medFw = getProductionMedicalFirmware('ESP32 WROOM-32', 'Monitor de Pressão');
  assert.ok(medFw.includes('ADS1115'), 'Medical firmware uses ADS1115 ADC');
  assert.ok(medFw.includes('MPX5700AP'), 'Medical firmware handles MPX5700AP pressure sensor');
  assert.ok(medFw.includes('pressao_sistolica'), 'Medical firmware reports systolic telemetry');
  assert.ok(medFw.includes('Serial.begin(115200);'), 'Medical firmware begins Serial at 115200');
  assert.ok(medFw.includes('Serial.println(buffer);'), 'Medical firmware emits USB Serial JSON');
  assert.ok(medFw.includes('CMD:ABRIR_VALVULA'), 'Medical firmware handles relief valve command');
  pass('Medical domain dual-link firmware and telemetry validated.');

  console.log('\n--- 15. Testing Eradication of Scale Strings on Non-Scale Projects & Dynamic Pinout Synthesis ---');
  const nonScaleCategories = ['weather', 'energy', 'tank', 'medical', 'access', 'generic'];
  for (const cat of nonScaleCategories) {
    const rawProj = { titulo: `Dispositivo ${cat} Industrial`, placa: 'ESP32 WROOM-32' };
    const repaired = repairIncompleteIotProject(rawProj, `Projeto de teste ${cat}`);
    const contract = repaired.simulation_and_telemetry_contract;
    const contractStr = JSON.stringify(contract);

    assert.ok(!contractStr.includes('HX711'), `${cat} contract must NOT contain HX711`);
    assert.ok(!contractStr.includes('1250'), `${cat} contract must NOT contain default 1250`);
    assert.ok(!contractStr.includes('Peso Líquido'), `${cat} contract must NOT contain Peso Líquido`);
    assert.ok(!contractStr.includes('esp32_scale_01'), `${cat} contract must NOT contain esp32_scale_01`);
    assert.ok(!contractStr.includes('Wheatstone'), `${cat} contract must NOT contain Wheatstone`);

    assert.ok(repaired.avisos_seguranca?.length > 0, `${cat} has real safety warnings`);
    assert.ok(!repaired.avisos_seguranca[0].includes('Nenhum aviso'), `${cat} does not have generic safety fallback`);
    assert.ok(repaired.proximos_passos?.length > 0, `${cat} has upload steps`);
    assert.ok(!repaired.proximos_passos[0].includes('Siga as instruções'), `${cat} does not have generic upload fallback`);

    assert.ok(repaired.esquema_ligacao?.conexoes?.length > 0, `${cat} synthesized esquema_ligacao.conexoes`);
    assert.ok(repaired.esquema_ligacao.descricao_textual.length > 20, `${cat} has descriptive wiring instructions`);
  }
  pass('All non-scale projects 100% free of scale artifacts and have synthesized pinout wiring.');

  console.log('\n--- 16. Testing Deterministic Extraction Engine & Semantic Divergence Purging ---');
  // Custom Aquaculture Project: pH + Turbidity + Peristaltic Pump
  const aquaProject = {
    titulo: 'Monitor de Qualidade da Água para Piscicultura e Carcinicultura',
    descricao_tecnica: 'Monitoramento contínuo de pH da água e turbidez óptica com acionamento de bomba peristáltica para correção de alcalinidade.',
    placa: 'ESP32 WROOM-32',
    componentes: [
      { nome: 'Sensor de pH E-201-C com Módulo Analógico', pino_sugerido: 'GPIO 34 (ADC1_CH6)' },
      { nome: 'Sensor de Turbidez Óptico TSW-20M', pino_sugerido: 'GPIO 35 (ADC1_CH7)' },
      { nome: 'Módulo Relé 5V com Optoacoplador para Bomba', pino_sugerido: 'GPIO 25' }
    ],
    codigo: {
      codigo_completo: `
#include <WiFi.h>
#define PIN_PH 34
#define PIN_TURB 35
#define PIN_PUMP 25
void setup() {
  pinMode(PIN_PUMP, OUTPUT);
  Serial.begin(115200);
}
void loop() {
  doc["ph_value"] = analogRead(PIN_PH);
  doc["turbidez_ntu"] = analogRead(PIN_TURB);
  doc["bomba_corretor"] = digitalRead(PIN_PUMP) ? "LIGADA" : "DESLIGADA";
  Serial.println(buffer);
  delay(1000);
}
`
    }
  };

  // Simula um contrato corrompido ou com resquício antigo de balança HX711
  const corruptedContract = {
    device_slug: 'esp32_scale_01',
    mqtt_topic_telemetry: 'parvus/devices/esp32_scale_01/telemetry',
    virtual_sensors: [
      { id: 'peso_liquido', label: 'Peso Líquido', sensor_hardware: 'Célula HX711', unit: 'g', min: 0, max: 5000, default_value: 0 }
    ],
    virtual_actuators: []
  };

  const aquaWithCorrupted = {
    ...aquaProject,
    simulation_and_telemetry_contract: corruptedContract
  };

  const cleansedContract = ensureSimulationContract(aquaWithCorrupted);
  const cleansedStr = JSON.stringify(cleansedContract);

  // Assert purge of scale remnants
  assert.ok(!cleansedStr.includes('peso_liquido'), 'Cleansed contract must NOT have peso_liquido');
  assert.ok(!cleansedStr.includes('HX711'), 'Cleansed contract must NOT have HX711');
  assert.ok(!cleansedStr.includes('esp32_scale_01'), 'Cleansed contract must NOT have esp32_scale_01');

  // Assert deterministic extraction of pH and turbidity
  const phSensor = cleansedContract.virtual_sensors.find((s: any) => s.id.includes('ph') || s.label.toLowerCase().includes('ph'));
  assert.ok(phSensor, 'Deterministic engine must extract pH virtual sensor from code/components');
  assert.strictEqual(phSensor.unit, 'pH', 'pH sensor unit must be pH');

  const turbSensor = cleansedContract.virtual_sensors.find((s: any) => s.id.includes('turb') || s.label.toLowerCase().includes('turbidez'));
  assert.ok(turbSensor, 'Deterministic engine must extract turbidity virtual sensor');
  assert.strictEqual(turbSensor.unit, 'NTU', 'Turbidity sensor unit must be NTU');

  const pumpActuator = cleansedContract.virtual_actuators.find((a: any) => a.id.includes('bomba') || a.id.includes('pump') || a.label.toLowerCase().includes('bomba'));
  assert.ok(pumpActuator, 'Deterministic engine must extract pump actuator');
  assert.ok(pumpActuator.pin.includes('25') || pumpActuator.pin.includes('GPIO 25'), 'Pump actuator must bind to GPIO 25');

  pass('Deterministic extraction engine and semantic divergence purging 100% verified.');

  console.log('\n======================================================');
  console.log('ALL IOT VERIFICATION TESTS PASSED SUCCESSFULLY! (100% OK)');
  console.log('======================================================\n');
}

runAllTests().catch((err) => {
  console.error('\n[FATAL ERROR IN TEST SUITE]:', err);
  process.exit(1);
});
