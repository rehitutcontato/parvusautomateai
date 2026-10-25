/**
 * ============================================================================
 * PARVUS INTELLIGENCE // SILICON ARCHITECTURE PROFILES REGISTRY
 * Catálogo Oficial de Microcontroladores e Perfis de Hardware Industriais
 * Suporte nativo a ESP32, STM32, RP2040, Arduino AVR e Micro-CLPs
 * ============================================================================
 */

export type SiliconFamily = 
  | 'ESP32'
  | 'STM32'
  | 'RP2040'
  | 'AVR'
  | 'INDUSTRIAL_PLC';

export interface SiliconPinout {
  i2c: { sda: string; scl: string };
  spi: { mosi: string; miso: string; sck: string; cs: string };
  uart: { tx: string; rx: string };
  pwmSafePins: string[];
  adcSafePins: string[];
  safeDigitalPins: string[];
  reservedPins: string[];
}

export interface SiliconPlatformioConfig {
  platform: string;
  board: string;
  framework: string;
  uploadSpeed: string;
  buildFlags: string[];
}

export type SiliconProfile = SiliconArchitectureProfile;

export interface SiliconArchitectureProfile {
  id: string;
  name: string;
  family: SiliconFamily;
  badge: string;
  core: string;
  clockMhz: number;
  flashKb: number;
  sramKb: number;
  logicVoltage: 3.3 | 5.0;
  inputVoltageRange: string;
  emcRating: 'ALTA' | 'MUITO_ALTA' | 'INDUSTRIAL_EXTREMA';
  connectivity: ('WIFI' | 'BLE' | 'ETHERNET' | 'MODBUS_RS485' | 'CAN' | 'USB_CDC')[];
  industrialFeatures: string[];
  recommendedApplication: string;
  pinout: SiliconPinout;
  platformio: SiliconPlatformioConfig;
  defaultLibs: string[];
}

export const SILICON_PROFILES: Record<string, SiliconArchitectureProfile> = {
  'esp32': {
    id: 'esp32',
    name: 'ESP32 WROOM-32 (Clássico)',
    family: 'ESP32',
    badge: 'Dual-Core IoT',
    core: 'Xtensa Dual-Core 32-bit LX6',
    clockMhz: 240,
    flashKb: 4096,
    sramKb: 520,
    logicVoltage: 3.3,
    inputVoltageRange: '5V USB / 5V-12V Vin (Regulador AMS1117)',
    emcRating: 'ALTA',
    connectivity: ['WIFI', 'BLE'],
    industrialFeatures: [
      'Wi-Fi 802.11 b/g/n e BLE 4.2 integrados',
      'Dual Core com suporte a FreeRTOS preemptivo',
      'Canais ADC1 blindados (GPIOs 32-39)',
      'Suporte a criptografia por hardware AES-128/256'
    ],
    recommendedApplication: 'Telemetria IoT em nuvem, dashboards remotos via MQTT/HTTP e gateways sem fio.',
    pinout: {
      i2c: { sda: '21', scl: '22' },
      spi: { mosi: '23', miso: '19', sck: '18', cs: '5' },
      uart: { tx: '1', rx: '3' },
      pwmSafePins: ['16', '17', '18', '19', '21', '22', '23', '25', '26', '27', '32', '33'],
      adcSafePins: ['34', '35', '36', '39', '32', '33'],
      safeDigitalPins: ['16', '17', '18', '19', '21', '22', '23', '26', '27', '32', '33', '13', '14', '4'],
      reservedPins: ['0', '2', '12', '15', '6', '7', '8', '9', '10', '11']
    },
    platformio: {
      platform: 'espressif32',
      board: 'esp32dev',
      framework: 'arduino',
      uploadSpeed: '921600',
      buildFlags: ['-D MONITOR_BAUD=115200', '-D CORE_DEBUG_LEVEL=3']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3',
      'knolleary/PubSubClient @ ^2.8'
    ]
  },

  'esp32-s3': {
    id: 'esp32-s3',
    name: 'ESP32-S3 (Alto Desempenho & I/O)',
    family: 'ESP32',
    badge: 'Edge AI & 44 GPIOs',
    core: 'Xtensa Dual-Core 32-bit LX7 + Instruções Vetoriais',
    clockMhz: 240,
    flashKb: 8192,
    sramKb: 512,
    logicVoltage: 3.3,
    inputVoltageRange: '5V USB-C / 5V Vin',
    emcRating: 'MUITO_ALTA',
    connectivity: ['WIFI', 'BLE', 'USB_CDC'],
    industrialFeatures: [
      'Instruções vetoriais para redes neurais e processamento de sinal em borda',
      'Controlador USB OTG e USB Serial/JTAG nativo',
      '44 GPIOs programáveis com alta densidade',
      'Wi-Fi 2.4 GHz e Bluetooth 5 (LE) com longo alcance'
    ],
    recommendedApplication: 'Visão computacional leve em borda, inteligência embarcada, controle complexo com múltiplos barramentos.',
    pinout: {
      i2c: { sda: '1', scl: '2' },
      spi: { mosi: '11', miso: '13', sck: '12', cs: '10' },
      uart: { tx: '43', rx: '44' },
      pwmSafePins: ['4', '5', '6', '7', '15', '16', '17', '18', '38', '39', '40', '41'],
      adcSafePins: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      safeDigitalPins: ['4', '5', '6', '7', '8', '9', '10', '14', '15', '16', '17', '18', '21', '38', '39', '40', '41', '42'],
      reservedPins: ['0', '19', '20', '45', '46']
    },
    platformio: {
      platform: 'espressif32',
      board: 'esp32-s3-devkitc-1',
      framework: 'arduino',
      uploadSpeed: '921600',
      buildFlags: [
        '-D MONITOR_BAUD=115200',
        '-D ARDUINO_USB_MODE=1',
        '-D ARDUINO_USB_CDC_ON_BOOT=1'
      ]
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3',
      'knolleary/PubSubClient @ ^2.8'
    ]
  },

  'esp32-c3': {
    id: 'esp32-c3',
    name: 'ESP32-C3 / C6 (RISC-V Econômico)',
    family: 'ESP32',
    badge: 'RISC-V Ultra Compacto',
    core: '32-bit RISC-V Single-Core',
    clockMhz: 160,
    flashKb: 4096,
    sramKb: 400,
    logicVoltage: 3.3,
    inputVoltageRange: '5V USB / 3.3V Direto',
    emcRating: 'ALTA',
    connectivity: ['WIFI', 'BLE'],
    industrialFeatures: [
      'Arquitetura aberta RISC-V de alta eficiência energética',
      'Baixo consumo em repouso (< 5µA Deep Sleep)',
      'Wi-Fi 802.11 b/g/n e Bluetooth 5 (LE)',
      'Excelente relação custo-benefício para sensores distribuídos'
    ],
    recommendedApplication: 'Nós sensores remotos sem fio, transmissores de telemetria alimentados por bateria ou energia solar.',
    pinout: {
      i2c: { sda: '4', scl: '5' },
      spi: { mosi: '6', miso: '2', sck: '7', cs: '10' },
      uart: { tx: '21', rx: '20' },
      pwmSafePins: ['0', '1', '3', '4', '5', '6', '7', '8'],
      adcSafePins: ['0', '1', '2', '3', '4', '5'],
      safeDigitalPins: ['0', '1', '3', '4', '5', '6', '7', '8', '10'],
      reservedPins: ['2', '9'] // Strapping pins
    },
    platformio: {
      platform: 'espressif32',
      board: 'esp32-c3-devkitm-1',
      framework: 'arduino',
      uploadSpeed: '460800',
      buildFlags: ['-D MONITOR_BAUD=115200']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3',
      'knolleary/PubSubClient @ ^2.8'
    ]
  },

  'stm32f103': {
    id: 'stm32f103',
    name: 'STM32F103 (BluePill Industrial)',
    family: 'STM32',
    badge: 'Chão de Fábrica & Robusto',
    core: 'ARM 32-bit Cortex-M3',
    clockMhz: 72,
    flashKb: 128,
    sramKb: 20,
    logicVoltage: 3.3,
    inputVoltageRange: '5V USB / 5V-12V Vin / Pinos tolerantes a 5V',
    emcRating: 'INDUSTRIAL_EXTREMA',
    connectivity: ['CAN', 'MODBUS_RS485'],
    industrialFeatures: [
      'Altíssima imunidade eletromagnética contra ruídos de inversores e motores',
      'Entradas digitais tolerantes a 5V nativas',
      'Controlador CAN 2.0B ativo integrado',
      'Temporizadores avançados de 16 bits para PWM industrial e encoders'
    ],
    recommendedApplication: 'Máquinas industriais dedicadas, linhas de montagem, integração com barramentos CAN e Modbus RS485.',
    pinout: {
      i2c: { sda: 'PB7', scl: 'PB6' },
      spi: { mosi: 'PA7', miso: 'PA6', sck: 'PA5', cs: 'PA4' },
      uart: { tx: 'PA9', rx: 'PA10' },
      pwmSafePins: ['PA0', 'PA1', 'PA2', 'PA3', 'PA6', 'PA7', 'PA8', 'PB0', 'PB1'],
      adcSafePins: ['PA0', 'PA1', 'PA2', 'PA3', 'PA4', 'PA5', 'PA6', 'PA7', 'PB0', 'PB1'],
      safeDigitalPins: ['PA0', 'PA1', 'PA2', 'PA3', 'PA4', 'PA5', 'PA6', 'PA7', 'PA8', 'PB0', 'PB1', 'PB10', 'PB11', 'PB12', 'PB13', 'PB14', 'PB15'],
      reservedPins: ['PC13', 'PC14', 'PC15'] // LED onboard e oscilador RTC
    },
    platformio: {
      platform: 'ststm32',
      board: 'bluepill_f103c8',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200', '-D PIO_FRAMEWORK_ARDUINO_ENABLE_CDC']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3'
    ]
  },

  'stm32f4': {
    id: 'stm32f4',
    name: 'STM32F4 (BlackPill Cortex-M4 + FPU)',
    family: 'STM32',
    badge: 'Controle de Precisão & DSP',
    core: 'ARM 32-bit Cortex-M4 com FPU de ponto flutuante',
    clockMhz: 100,
    flashKb: 512,
    sramKb: 128,
    logicVoltage: 3.3,
    inputVoltageRange: '5V USB-C / 5V Vin',
    emcRating: 'INDUSTRIAL_EXTREMA',
    connectivity: ['USB_CDC', 'MODBUS_RS485', 'CAN'],
    industrialFeatures: [
      'Unidade de Ponto Flutuante (FPU) para cálculo de malhas PID em nanossegundos',
      'Pinos com tolerância direta a 5V para sensores industriais',
      'Alta densidade de canais ADC rápidos de 12-bit (2.4 MSPS)',
      'Excelente resposta em ambientes com ruído eletromagnético severo'
    ],
    recommendedApplication: 'Controle vetorial de motores de indução/passo, sistemas hidráulicos com malha PID rápida, instrumentação industrial.',
    pinout: {
      i2c: { sda: 'PB9', scl: 'PB8' },
      spi: { mosi: 'PA7', miso: 'PA6', sck: 'PA5', cs: 'PA4' },
      uart: { tx: 'PA2', rx: 'PA3' },
      pwmSafePins: ['PA0', 'PA1', 'PA2', 'PA3', 'PA8', 'PA9', 'PA10', 'PB0', 'PB1'],
      adcSafePins: ['PA0', 'PA1', 'PA2', 'PA3', 'PA4', 'PA5', 'PA6', 'PA7'],
      safeDigitalPins: ['PA0', 'PA1', 'PA2', 'PA3', 'PA4', 'PA5', 'PA6', 'PA7', 'PB0', 'PB1', 'PB4', 'PB5', 'PB8', 'PB9', 'PB10', 'PB12', 'PB13', 'PB14', 'PB15'],
      reservedPins: ['PC13']
    },
    platformio: {
      platform: 'ststm32',
      board: 'blackpill_f401cc',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200', '-D PIO_FRAMEWORK_ARDUINO_ENABLE_CDC']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3'
    ]
  },

  'rp2040': {
    id: 'rp2040',
    name: 'RP2040 (Raspberry Pi Pico W)',
    family: 'RP2040',
    badge: 'Dual Cortex-M0+ & PIO',
    core: 'Dual ARM Cortex-M0+ com Máquinas de Estado PIO',
    clockMhz: 133,
    flashKb: 2048,
    sramKb: 264,
    logicVoltage: 3.3,
    inputVoltageRange: '5V Micro-USB / 1.8V-5.5V VSYS',
    emcRating: 'MUITO_ALTA',
    connectivity: ['WIFI', 'BLE', 'USB_CDC'],
    industrialFeatures: [
      '8 Máquinas de Estado PIO (Programmable I/O) para temporizações em nanossegundos',
      'Chip Infineon CYW43439 integrado com Wi-Fi 2.4GHz e BLE',
      'Dual Core balanceado com suporte assíncrono nativo',
      'Arquitetura sem interrupções críticas de barramento'
    ],
    recommendedApplication: 'Automação sincronizada de esteiras, geradores de pulso para drivers industriais e pontes de protocolo de alta velocidade.',
    pinout: {
      i2c: { sda: 'GP4', scl: 'GP5' },
      spi: { mosi: 'GP19', miso: 'GP16', sck: 'GP18', cs: 'GP17' },
      uart: { tx: 'GP0', rx: 'GP1' },
      pwmSafePins: ['GP2', 'GP3', 'GP6', 'GP7', 'GP8', 'GP9', 'GP10', 'GP11', 'GP14', 'GP15'],
      adcSafePins: ['GP26', 'GP27', 'GP28'],
      safeDigitalPins: ['GP2', 'GP3', 'GP4', 'GP5', 'GP6', 'GP7', 'GP8', 'GP9', 'GP10', 'GP11', 'GP12', 'GP13', 'GP14', 'GP15', 'GP16', 'GP17', 'GP18', 'GP19', 'GP20', 'GP21', 'GP22'],
      reservedPins: ['GP23', 'GP24', 'GP25', 'GP29'] // Controle de alimentação e wireless
    },
    platformio: {
      platform: 'raspberrypi',
      board: 'rpipicow',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3',
      'knolleary/PubSubClient @ ^2.8'
    ]
  },

  'arduino-mega': {
    id: 'arduino-mega',
    name: 'Arduino Mega 2560 PRO (5V Legado)',
    family: 'AVR',
    badge: '5V Nativo & 54 I/Os',
    core: '8-bit AVR ATmega2560',
    clockMhz: 16,
    flashKb: 256,
    sramKb: 8,
    logicVoltage: 5.0,
    inputVoltageRange: '5V USB / 7V-12V Vin (Conector Jack / Bornes)',
    emcRating: 'INDUSTRIAL_EXTREMA',
    connectivity: ['MODBUS_RS485'],
    industrialFeatures: [
      'Nível lógico 5.0V nativo: máxima imunidade a ruídos induzidos em cabos longos',
      '54 portas digitais e 16 entradas analógicas de 10-bit',
      '4 portas seriais de hardware UART para múltiplos módulos',
      'Excelente robustez para retrofit e painéis elétricos industriais antigos'
    ],
    recommendedApplication: 'Retrofit de painéis legados de 5V, automação de silos com grande número de sensores de fim de curso e relés.',
    pinout: {
      i2c: { sda: '20', scl: '21' },
      spi: { mosi: '51', miso: '50', sck: '52', cs: '53' },
      uart: { tx: '18', rx: '19' }, // Serial1
      pwmSafePins: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'],
      adcSafePins: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'A13', 'A14', 'A15'],
      safeDigitalPins: ['22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49'],
      reservedPins: ['0', '1', '13'] // Serial0 USB e LED pin 13
    },
    platformio: {
      platform: 'atmelavr',
      board: 'megaatmega2560',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3'
    ]
  },

  'arduino-nano': {
    id: 'arduino-nano',
    name: 'Arduino Nano (ATmega328P 5V)',
    family: 'AVR',
    badge: '5V Compacto',
    core: '8-bit AVR ATmega328P',
    clockMhz: 16,
    flashKb: 32,
    sramKb: 2,
    logicVoltage: 5.0,
    inputVoltageRange: '5V Mini-USB / 7V-12V Vin',
    emcRating: 'MUITO_ALTA',
    connectivity: [],
    industrialFeatures: [
      'Operação 5.0V nativa com acionamento direto de relés e transistores',
      'Pegada ultracompacta para montagem em placas filhas',
      'Consumo previsível e inicialização instantânea (< 15ms)'
    ],
    recommendedApplication: 'Módulos sensores discretos auxiliares, conversores de sinal e pequenas caixas de comando.',
    pinout: {
      i2c: { sda: 'A4', scl: 'A5' },
      spi: { mosi: '11', miso: '12', sck: '13', cs: '10' },
      uart: { tx: '1', rx: '0' },
      pwmSafePins: ['3', '5', '6', '9', '10', '11'],
      adcSafePins: ['A0', 'A1', 'A2', 'A3', 'A6', 'A7'],
      safeDigitalPins: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
      reservedPins: ['0', '1', '13']
    },
    platformio: {
      platform: 'atmelavr',
      board: 'nanoatmega328',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3'
    ]
  },

  'arduino-opta': {
    id: 'arduino-opta',
    name: 'Arduino Opta (Micro-CLP Trilho DIN)',
    family: 'INDUSTRIAL_PLC',
    badge: 'Micro-CLP Industrial DIN 24V',
    core: 'Dual ARM Cortex-M7 + M4 (STM32H747XI)',
    clockMhz: 480,
    flashKb: 2048,
    sramKb: 1024,
    logicVoltage: 3.3,
    inputVoltageRange: '12V-24V DC Alimentação Direta Industrial',
    emcRating: 'INDUSTRIAL_EXTREMA',
    connectivity: ['MODBUS_RS485', 'ETHERNET', 'WIFI', 'BLE'],
    industrialFeatures: [
      'Gabinete para trilho DIN conforme normas industriais IEC 61131-3',
      '4 saídas a relé eletromecânicas comutando até 250V AC / 10A cada',
      '8 entradas industriais 12-24V configuráveis como digitais ou analógicas (0-10V)',
      'Porta Modbus RS485 nativa com terminação de linha selecionável',
      'Porta Ethernet RJ45 industrial para comunicação SCADA / OPC UA',
      'Elemento de segurança criptográfica de hardware ATECC608B'
    ],
    recommendedApplication: 'Quadros de comando de fábrica, automação predial, controle de bombas trifásicas, integração SCADA via Modbus/Ethernet.',
    pinout: {
      i2c: { sda: 'I2C_SDA', scl: 'I2C_SCL' },
      spi: { mosi: 'SPI_MOSI', miso: 'SPI_MISO', sck: 'SPI_SCK', cs: 'SPI_CS' },
      uart: { tx: 'RS485_TX', rx: 'RS485_RX' },
      pwmSafePins: ['LED_D0', 'LED_D1', 'LED_D2', 'LED_D3'],
      adcSafePins: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'],
      safeDigitalPins: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'RELAY_1', 'RELAY_2', 'RELAY_3', 'RELAY_4'],
      reservedPins: ['BTN_USER']
    },
    platformio: {
      platform: 'ststm32',
      board: 'opta',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200', '-D ARDUINO_OPTA']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3'
    ]
  },

  'arduino-uno-r4': {
    id: 'arduino-uno-r4',
    name: 'Arduino Uno R4 (RA4M1 48MHz 5V)',
    family: 'AVR',
    badge: '32-bit ARM + 5V Nativo',
    core: 'Renesas RA4M1 (ARM Cortex-M4)',
    clockMhz: 48,
    flashKb: 256,
    sramKb: 32,
    logicVoltage: 5.0,
    inputVoltageRange: '5V USB-C / 6-24V Vin',
    emcRating: 'MUITO_ALTA',
    connectivity: ['WIFI', 'BLE', 'USB_CDC'],
    industrialFeatures: [
      'Microcontrolador Renesas RA4M1 32-bit Cortex-M4',
      'Lógica nativa de 5V robusta para ambientes ruidosos',
      'Módulo ESP32-S3 secundário dedicado para rádio Wi-Fi e BLE',
      'Conector Qwiic / I2C de 3.3V dedicado'
    ],
    recommendedApplication: 'Aplicações industriais que necessitam de sinalização 5V com Wi-Fi/BLE moderno.',
    pinout: {
      i2c: { sda: 'A4', scl: 'A5' },
      spi: { mosi: 'D11', miso: 'D12', sck: 'D13', cs: 'D10' },
      uart: { tx: 'D1', rx: 'D0' },
      pwmSafePins: ['D3', 'D5', 'D6', 'D9', 'D10', 'D11'],
      adcSafePins: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
      safeDigitalPins: ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
      reservedPins: ['D0', 'D1']
    },
    platformio: {
      platform: 'renesas-ra',
      board: 'uno_r4_wifi',
      framework: 'arduino',
      uploadSpeed: '115200',
      buildFlags: ['-D MONITOR_BAUD=115200', '-D ARDUINO_UNOR4_WIFI']
    },
    defaultLibs: [
      'bblanchon/ArduinoJson @ ^6.21.3'
    ]
  }
};

/**
 * Normaliza qualquer string de identificação de placa para a chave oficial do catálogo
 */
export function resolveSiliconProfileKey(input: any = ''): string {
  const str = typeof input === 'string' ? input : (input?.placa || input?.hardware || input?.name || input?.id || String(input || ''));
  const norm = str.toLowerCase();
  if (norm.includes('opta')) return 'arduino-opta';
  if (norm.includes('r4') || norm.includes('uno_r4') || norm.includes('uno r4')) return 'arduino-uno-r4';
  if (norm.includes('mega') || norm.includes('2560')) return 'arduino-mega';
  if (norm.includes('nano')) return 'arduino-nano';
  if (norm.includes('stm32f4') || norm.includes('blackpill') || norm.includes('f401') || norm.includes('f411')) return 'stm32f4';
  if (norm.includes('stm32') || norm.includes('bluepill') || norm.includes('f103')) return 'stm32f103';
  if (norm.includes('rp2040') || norm.includes('pico')) return 'rp2040';
  if (norm.includes('s3') || norm.includes('esp32-s3')) return 'esp32-s3';
  if (norm.includes('c3') || norm.includes('c6') || norm.includes('esp32-c')) return 'esp32-c3';
  if (norm.includes('esp32')) return 'esp32';
  return 'esp32';
}

/**
 * Retorna o perfil oficial de silício ou faz fallback seguro para ESP32
 */
export function getSiliconProfile(input: any = ''): SiliconArchitectureProfile {
  const key = resolveSiliconProfileKey(input);
  return SILICON_PROFILES[key] || SILICON_PROFILES['esp32'];
}
