export interface WokwiPart {
  type: string;
  id: string;
  top: number;
  left: number;
  attrs?: Record<string, any>;
}

export type WokwiConnection = [string, string, string, string[]];

export interface WokwiDiagram {
  version: number;
  author: string;
  editor: string;
  parts: WokwiPart[];
  connections: WokwiConnection[];
}

export interface WokwiBundle {
  diagram: WokwiDiagram;
  diagramJson: string;
  wokwiToml: string;
  librariesTxt: string;
}

export function generateWokwiDiagram(projeto: any): WokwiBundle {
  // Se o projeto já trouxer um wokwi_diagram válido gerado pela IA, utilizamos com validação
  if (projeto?.wokwi_diagram && typeof projeto.wokwi_diagram === 'object' && Array.isArray(projeto.wokwi_diagram.parts)) {
    const customDiagram: WokwiDiagram = {
      version: 1,
      author: 'Parvus InTelligence AI',
      editor: 'wokwi',
      parts: projeto.wokwi_diagram.parts,
      connections: Array.isArray(projeto.wokwi_diagram.connections) ? projeto.wokwi_diagram.connections : []
    };
    const deps = projeto?.codigo?.dependencias || ['PubSubClient', 'ArduinoJson', 'WiFi'];
    return {
      diagram: customDiagram,
      diagramJson: JSON.stringify(customDiagram, null, 2),
      wokwiToml: `[wokwi]\nversion = 1\nfirmware = "firmware.bin"\nelf = "firmware.elf"\n`,
      librariesTxt: deps.join('\n')
    };
  }

  const placa = (projeto?.placa || '').toLowerCase();
  
  let boardType = 'wokwi-esp32-devkit-v1';
  let elfName = 'firmware.bin';
  
  if (placa.includes('arduino') || placa.includes('uno') || placa.includes('mega') || placa.includes('r4')) {
    boardType = 'wokwi-arduino-uno';
    elfName = 'firmware.hex';
  } else if (placa.includes('rasp') || placa.includes('pico')) {
    boardType = 'wokwi-pi-pico';
    elfName = 'firmware.uf2';
  } else if (placa.includes('8266') || placa.includes('nodemcu')) {
    boardType = 'wokwi-esp32-devkit-v1';
    elfName = 'firmware.bin';
  }

  const parts: WokwiPart[] = [
    { type: boardType, id: 'esp', top: 50, left: 100, attrs: {} }
  ];

  const connections: WokwiConnection[] = [];

  const componentes = projeto?.componentes || [];
  let yOffset = -40;
  let xOffset = 380;
  const usedPins = new Set<string>();
  const fallbackSafePins = ['4', '16', '17', '5', '18', '19', '23', '25', '26', '27', '32', '33'];
  const fallbackAdcPins = ['34', '35', '32', '33', '36', '39'];

  const getNextSafePin = (isAnalog = false): string => {
    const pool = isAnalog ? fallbackAdcPins : fallbackSafePins;
    for (const p of pool) {
      if (!usedPins.has(p)) {
        usedPins.add(p);
        return p;
      }
    }
    return isAnalog ? '34' : '4';
  };

  let partCounter = 0;

  componentes.forEach((comp: any) => {
    const nomeRaw = String(comp.nome || '');
    const specRaw = String(comp.especificacao || '');
    const pinRaw = String(comp.pino_sugerido || comp.pinout || '');
    const fullText = `${nomeRaw} ${specRaw}`.toLowerCase();
    const nome = nomeRaw.toLowerCase();

    // Ignora o próprio microcontrolador ou itens puramente mecânicos/alimentação sem pino lógico
    if (
      /\b(esp32|esp8266|nodemcu|arduino|raspberry|stm32|microcontrolador)\b/i.test(nome) ||
      /placa\s*principal|^n\/a$/i.test(pinRaw.trim()) ||
      (/\b(tp4056|mt3608|lm2596|ams1117|fonte\s+chaveada|protoboard|jumper|cabo|manguito|bra[cç]adeira|tubo|gabinete|caixa)\b/i.test(fullText) && !/gpio\s*\d+/i.test(pinRaw))
    ) {
      return;
    }

    // Ignora componentes discretos auxiliares, passivos ou circuitos de condicionamento de sinal
    // para evitar que resistores de pull-up ou divisores virem sensores NTC ou potenciômetros órfãos
    const isPassiveDiscrete = 
      /\b(resistor|capacitor|diodo|snubber|varistor|divisor|pull-?up|desacoplamento|filtro\s+rc|condicionamento|flyback|1n4007)\b/i.test(nomeRaw) ||
      (/\b(resistor|capacitor|diodo|snubber|varistor|divisor|pull-?up|condicionamento)\b/i.test(fullText) && !/\b(sensor|atuador|m[oó]dulo\s+rel[eé]|display|motor|v[aá]lvula|cooler)\b/i.test(nomeRaw));

    if (isPassiveDiscrete) {
      return;
    }

    partCounter++;
    const id = `part_${partCounter}`;
    let partType = 'wokwi-led';
    let defaultAttrs: Record<string, any> = { label: nomeRaw.substring(0, 22) };
    let needsAnalogPin = false;

    const isScaleCell = /\b(hx711|balan[cç]a|load\s*cell|c[eé]lula\s+de\s+carga|strain\s*gauge)\b/i.test(fullText);

    if (isScaleCell) {
      partType = 'wokwi-hx711';
      defaultAttrs = { label: nomeRaw.substring(0, 22) || 'HX711 Load Cell' };
    } else if (/\b(oled|ssd1306)\b/i.test(fullText)) {
      partType = 'wokwi-ssd1306';
      defaultAttrs = { i2cAddress: '0x3c' };
    } else if (/\b(lcd|1602|2004|hd44780)\b/i.test(fullText)) {
      partType = 'wokwi-lcd1602';
      defaultAttrs = { pins: 'i2c' };
    } else if (/\b(dht22|dht11|am2302)\b/i.test(fullText)) {
      partType = 'wokwi-dht22';
    } else if (/\b(ds18b20|ntc|termistor|pt100)\b/i.test(fullText)) {
      partType = 'wokwi-ntc-temperature-sensor';
    } else if (/\b(mpu6050|aceler[oô]metro|girosc[oó]pio)\b/i.test(fullText)) {
      partType = 'wokwi-mpu6050';
    } else if (/\b(hc-sr04|ultrass[oô]m|ultrass[oô]nico)\b/i.test(fullText)) {
      partType = 'wokwi-hc-sr04';
    } else if (/\b(pir|hc-sr501|presen[cç]a|movimento)\b/i.test(fullText)) {
      partType = 'wokwi-pir-motion-sensor';
    } else if (/\b(ldr|luminosidade|fotoresistor|bh1750)\b/i.test(fullText)) {
      partType = 'wokwi-photoresistor-sensor';
      needsAnalogPin = true;
    } else if (/\b(mpx\d*|press[aã]o|max3010\d*|ox[ií]metro|batimento|pulso|ecg|ads1115|potenci[oô]metro|acs712|sct-013|corrente|tens[aã]o|bateria|mq-\d+|g[aá]s|umidade\s+do\s+solo|ph|turbidez|vaz[aã]o)\b/i.test(fullText)) {
      partType = 'wokwi-potentiometer';
      defaultAttrs = { label: nomeRaw.substring(0, 22) };
      needsAnalogPin = true;
    } else if (/\b(servo)\b/i.test(fullText)) {
      partType = 'wokwi-servo';
      defaultAttrs = { label: nomeRaw.substring(0, 22) };
    } else if (/\b(rel[eé]|relay|solen[oó]ide|v[aá]lvula|bomba|motor|compressor|atuador|mosfet|irlz44|irf\d+|contatora)\b/i.test(fullText)) {
      partType = 'wokwi-relay-module';
      defaultAttrs = { label: nomeRaw.substring(0, 22) };
    } else if (/\b(buzzer|sirene|alarme\s+sonoro|piezo)\b/i.test(fullText)) {
      partType = 'wokwi-buzzer';
      defaultAttrs = { label: nomeRaw.substring(0, 22) };
    } else if (/\b(bot[aã]o|push\s*button|chave|switch|emerg[eê]ncia|tara|reset)\b/i.test(fullText)) {
      partType = 'wokwi-pushbutton';
      defaultAttrs = { color: /emerg|parada|stop/i.test(fullText) ? 'red' : 'green', label: nomeRaw.substring(0, 18) };
    } else if (/\b(resistor)\b/i.test(fullText)) {
      return; // Resistores discretos auxiliares não precisam de bloco órfão
    } else {
      partType = 'wokwi-led';
      defaultAttrs = { color: partCounter % 2 === 0 ? 'green' : 'red', label: nomeRaw.substring(0, 18) };
    }

    parts.push({
      type: partType,
      id,
      top: yOffset,
      left: xOffset,
      attrs: defaultAttrs
    });

    // Extrai pino GPIO real (ignorando números de part-number como ADS1115, MPX5700, MAX30102, 18650, TP4056)
    const cleanPinSource = pinRaw
      .replace(/\b(ADS1115|MPX\d+|MAX\d+|SSD1306|TP4056|MT3608|IRLZ\d+|1N\d+|18650|HX711|INA219|BME280|BMP280)\b/gi, '')
      .trim();

    const gpioExplicit = cleanPinSource.match(/GPIO\s*(\d{1,2})\b/i);
    const dExplicit = cleanPinSource.match(/\bD(\d{1,2})\b/i);
    const aExplicit = cleanPinSource.match(/\bA([0-7])\b/i);
    const barePin = cleanPinSource.match(/(?:^|[^\d])([0-3]?\d)(?:[^\d]|$)/);

    let boardPin = '';
    if (gpioExplicit) {
      boardPin = gpioExplicit[1];
    } else if (dExplicit) {
      boardPin = dExplicit[1];
    } else if (aExplicit && boardType === 'wokwi-arduino-uno') {
      boardPin = `A${aExplicit[1]}`;
    } else if (barePin && Number(barePin[1]) <= 39 && Number(barePin[1]) !== 21 && Number(barePin[1]) !== 22) {
      boardPin = barePin[1];
    } else {
      boardPin = getNextSafePin(needsAnalogPin);
    }
    usedPins.add(boardPin);

    if (partType === 'wokwi-ssd1306') {
      connections.push(['esp:21', `${id}:SDA`, 'cyan', ['v0']]);
      connections.push(['esp:22', `${id}:SCL`, 'blue', ['v0']]);
      connections.push(['esp:3V3', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-lcd1602' || partType === 'wokwi-mpu6050') {
      connections.push(['esp:21', `${id}:SDA`, 'cyan', ['v0']]);
      connections.push(['esp:22', `${id}:SCL`, 'blue', ['v0']]);
      connections.push(['esp:5V', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-hx711') {
      const sckMatch = cleanPinSource.match(/GPIO\s*(\d{1,2}).*GPIO\s*(\d{1,2})/i);
      const dtPin = sckMatch ? sckMatch[1] : boardPin;
      const sckPin = sckMatch ? sckMatch[2] : getNextSafePin(false);
      connections.push([`esp:${dtPin}`, `${id}:DT`, 'green', ['v0']]);
      connections.push([`esp:${sckPin}`, `${id}:SCK`, 'yellow', ['v0']]);
      connections.push(['esp:3V3', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-dht22') {
      connections.push([`esp:${boardPin}`, `${id}:SDA`, 'yellow', ['v0']]);
      connections.push(['esp:3V3', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-ntc-temperature-sensor' || partType === 'wokwi-photoresistor-sensor') {
      connections.push([`esp:${boardPin}`, `${id}:OUT`, 'green', ['v0']]);
      connections.push(['esp:3V3', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-hc-sr04') {
      const echoPin = getNextSafePin(false);
      connections.push([`esp:${boardPin}`, `${id}:TRIG`, 'orange', ['v0']]);
      connections.push([`esp:${echoPin}`, `${id}:ECHO`, 'cyan', ['v0']]);
      connections.push(['esp:5V', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-pir-motion-sensor') {
      connections.push([`esp:${boardPin}`, `${id}:OUT`, 'yellow', ['v0']]);
      connections.push(['esp:5V', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-relay-module') {
      connections.push([`esp:${boardPin}`, `${id}:IN`, 'purple', ['v0']]);
      connections.push(['esp:5V', `${id}:VCC`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-servo') {
      connections.push([`esp:${boardPin}`, `${id}:PWM`, 'orange', ['v0']]);
      connections.push(['esp:5V', `${id}:V+`, 'red', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-potentiometer') {
      connections.push(['esp:3V3', `${id}:VCC`, 'red', ['v0']]);
      connections.push([`esp:${boardPin}`, `${id}:SIG`, 'green', ['v0']]);
      connections.push(['esp:GND.1', `${id}:GND`, 'black', ['v0']]);
    } else if (partType === 'wokwi-pushbutton') {
      connections.push([`esp:${boardPin}`, `${id}:1.l`, 'blue', ['v0']]);
      connections.push(['esp:GND.1', `${id}:2.l`, 'black', ['v0']]);
    } else if (partType === 'wokwi-buzzer') {
      connections.push([`esp:${boardPin}`, `${id}:1`, 'yellow', ['v0']]);
      connections.push(['esp:GND.1', `${id}:2`, 'black', ['v0']]);
    } else {
      connections.push([`esp:${boardPin}`, `${id}:A`, 'green', ['v0']]);
      connections.push(['esp:GND.1', `${id}:C`, 'black', ['v0']]);
    }

    yOffset += 120;
    if (yOffset > 380) {
      yOffset = -40;
      xOffset += 210;
    }
  });

  const diagram: WokwiDiagram = {
    version: 1,
    author: 'Parvus InTelligence AI',
    editor: 'wokwi',
    parts,
    connections
  };

  const diagramJson = JSON.stringify(diagram, null, 2);

  const wokwiToml = `[wokwi]
version = 1
firmware = "${elfName}"
`;

  const deps = projeto?.codigo?.dependencias || ['WiFi', 'PubSubClient', 'ArduinoJson'];
  const librariesTxt = deps.join('\n');

  return { diagram, diagramJson, wokwiToml, librariesTxt };
}
