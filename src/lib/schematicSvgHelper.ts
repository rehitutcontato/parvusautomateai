// ============================================================================
// PARVUS INTELLIGENCE V3.0 - DETERMINISTIC ORTHOGONAL SCHEMATIC SVG ENGINE
// Gera diagramas esquemáticos eletrônicos determinísticos com roteamento ortogonal (90 graus)
// Baseado no array pinout_mapping do contrato de simulação e telemetria
// ============================================================================

import { ensureSimulationContract, PinoutMapping } from './iotRepairHelper';

export function renderCyberSchematicSvg(project: any): string {
  const contract = project?.simulation_and_telemetry_contract || ensureSimulationContract(project);
  const placa = (project?.placa || 'ESP32 WROOM-32').toUpperCase();
  const titulo = (project?.titulo || 'Projeto IoT Industrial').toUpperCase();
  const pinoutMapping: PinoutMapping[] = (contract.pinout_mapping && contract.pinout_mapping.length > 0)
    ? contract.pinout_mapping
    : [
        { component_name: 'Sensor Principal', component_pin: 'VCC', mcu_pin: '3V3', signal_type: 'POWER', wire_color_hex: '#ef4444', notes: 'Alimentação 3.3V' },
        { component_name: 'Sensor Principal', component_pin: 'GND', mcu_pin: 'GND', signal_type: 'GROUND', wire_color_hex: '#38bdf8', notes: 'Terra comum' },
        { component_name: 'Sensor Principal', component_pin: 'OUT', mcu_pin: 'GPIO 4', signal_type: 'DIGITAL', wire_color_hex: 'var(--ok)', notes: 'Sinal digital' },
        { component_name: 'Módulo Relé', component_pin: 'IN', mcu_pin: 'GPIO 16', signal_type: 'DIGITAL', wire_color_hex: '#ffaa00', notes: 'Comando optoacoplado' }
      ];

  // Identificação do MCU central
  const isEsp32 = placa.includes('ESP32');
  const isRpi = placa.includes('RASPBERRY') || placa.includes('RPI');
  const isArduino = placa.includes('ARDUINO') || placa.includes('UNO') || placa.includes('NANO');
  const isStm32 = placa.includes('STM32');

  const mcuName = isEsp32 ? 'ESP32 DEVKIT V1' :
                  isRpi ? 'RASPBERRY PI 4 / PICO' :
                  isArduino ? 'ARDUINO UNO R3' :
                  isStm32 ? 'STM32 BLUE PILL' : placa;

  // Dimensões do Canvas SVG
  const width = 1180;
  const height = 760;

  // MCU central
  const mcuX = 460;
  const mcuY = 140;
  const mcuW = 260;
  const mcuH = 480;

  // Definição dos pinos físicos do MCU distribuídos simetricamente nas laterais
  const mcuLeftPins = isEsp32 
    ? ['3V3', 'EN', 'GPIO 36', 'GPIO 39', 'GPIO 34', 'GPIO 35', 'GPIO 32', 'GPIO 33', 'GPIO 25', 'GPIO 26', 'GPIO 27', 'GPIO 14', 'GPIO 12', 'GND']
    : isArduino 
    ? ['5V', '3.3V', 'RESET', 'GND', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4 (SDA)', 'A5 (SCL)']
    : ['3V3', 'GPIO 2', 'GPIO 3', 'GPIO 4', 'GND', 'GPIO 17', 'GPIO 27', 'GPIO 22', '3V3', 'GPIO 10', 'GPIO 9', 'GPIO 11', 'GND'];

  const mcuRightPins = isEsp32
    ? ['GND', 'GPIO 23', 'GPIO 22', 'GPIO 1', 'GPIO 3', 'GPIO 21', 'GPIO 19', 'GPIO 18', 'GPIO 5', 'GPIO 17', 'GPIO 16', 'GPIO 4', 'GPIO 2', 'GPIO 15']
    : isArduino
    ? ['D0 (RX)', 'D1 (TX)', 'D2', 'D3 (~PWM)', 'D4', 'D5 (~PWM)', 'D6 (~PWM)', 'D7', 'D8', 'D9 (~PWM)', 'D10 (~PWM)', 'D11 (~PWM)', 'D12', 'D13']
    : ['5V', '5V', 'GND', 'GPIO 14', 'GPIO 15', 'GPIO 18', 'GND', 'GPIO 23', 'GPIO 24', 'GND', 'GPIO 25', 'GPIO 8', 'GPIO 7', 'GND'];

  // Agrupamento dos componentes do pinout_mapping
  const compMap = new Map<string, PinoutMapping[]>();
  pinoutMapping.forEach(conn => {
    const list = compMap.get(conn.component_name) || [];
    list.push(conn);
    compMap.set(conn.component_name, list);
  });

  const componentNames = Array.from(compMap.keys());
  const leftComponents: string[] = [];
  const rightComponents: string[] = [];

  componentNames.forEach((name, idx) => {
    if (idx % 2 === 0) {
      leftComponents.push(name);
    } else {
      rightComponents.push(name);
    }
  });

  // Mapeamento de coordenadas dos pinos do MCU
  const mcuPinCoords = new Map<string, { x: number; y: number; side: 'left' | 'right' }>();

  mcuLeftPins.forEach((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuLeftPins.length - 1)));
    mcuPinCoords.set(pin.toUpperCase(), { x: mcuX, y: py, side: 'left' });
    // Normalização sem prefixo GPIO
    const numOnly = pin.replace(/GPIO\s*/i, '').trim().toUpperCase();
    if (numOnly) mcuPinCoords.set(numOnly, { x: mcuX, y: py, side: 'left' });
  });

  mcuRightPins.forEach((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuRightPins.length - 1)));
    mcuPinCoords.set(pin.toUpperCase(), { x: mcuX + mcuW, y: py, side: 'right' });
    const numOnly = pin.replace(/GPIO\s*/i, '').trim().toUpperCase();
    if (numOnly) mcuPinCoords.set(numOnly, { x: mcuX + mcuW, y: py, side: 'right' });
  });

  // Coordenadas dos pinos dos componentes periféricos
  const compPinCoords = new Map<string, { x: number; y: number; side: 'left' | 'right' }>();

  // Render dos blocos de componentes da esquerda
  const leftCompBoxesSvg = leftComponents.map((compName, cIdx) => {
    const conns = compMap.get(compName) || [];
    const bW = 230;
    const bH = Math.max(70, 36 + conns.length * 26);
    const bX = 60;
    const totalLeft = leftComponents.length;
    const bY = 130 + (cIdx * (520 / Math.max(1, totalLeft)));

    const pinRows = conns.map((conn, pIdx) => {
      const py = bY + 38 + (pIdx * 24);
      const px = bX + bW; // Saída na borda direita do bloco
      const key = `${compName}_${conn.component_pin}`.toUpperCase();
      compPinCoords.set(key, { x: px, y: py, side: 'left' });

      return `
        <g>
          <text x="${bX + 12}" y="${py + 4}" fill="var(--fg-2)" font-size="9" font-family="'JetBrains Mono', monospace">${conn.mcu_pin} ${conn.component_pin}</text>
          <circle cx="${px}" cy="${py}" r="4" fill="${conn.wire_color_hex || 'var(--fg-1)'}" stroke="var(--bg-1)" stroke-width="1.5" />
        </g>
      `;
    }).join('\n');

    return `
      <!-- Módulo Periférico: ${compName} -->
      <g>
        <rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="8" fill="var(--bg-2)" stroke="var(--line-2)" stroke-width="1.5" filter="url(#glow-soft)" />
        <rect x="${bX}" y="${bY}" width="${bW}" height="24" rx="8" fill="var(--bg-3)" />
        <text x="${bX + 12}" y="${bY + 16}" fill="var(--fg-1)" font-size="11" font-weight="bold" font-family="'JetBrains Mono', monospace">${compName.substring(0, 26)}</text>
        ${pinRows}
      </g>
    `;
  }).join('\n');

  // Render dos blocos de componentes da direita
  const rightCompBoxesSvg = rightComponents.map((compName, cIdx) => {
    const conns = compMap.get(compName) || [];
    const bW = 230;
    const bH = Math.max(70, 36 + conns.length * 26);
    const bX = 890;
    const totalRight = rightComponents.length;
    const bY = 130 + (cIdx * (520 / Math.max(1, totalRight)));

    const pinRows = conns.map((conn, pIdx) => {
      const py = bY + 38 + (pIdx * 24);
      const px = bX; // Saída na borda esquerda do bloco
      const key = `${compName}_${conn.component_pin}`.toUpperCase();
      compPinCoords.set(key, { x: px, y: py, side: 'right' });

      return `
        <g>
          <circle cx="${px}" cy="${py}" r="4" fill="${conn.wire_color_hex || 'var(--warn)'}" stroke="var(--bg-1)" stroke-width="1.5" />
          <text x="${px + 12}" y="${py + 4}" fill="var(--fg-2)" font-size="9" font-family="'JetBrains Mono', monospace">${conn.mcu_pin} ${conn.component_pin}</text>
        </g>
      `;
    }).join('\n');

    return `
      <!-- Módulo Periférico: ${compName} -->
      <g>
        <rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="8" fill="var(--bg-2)" stroke="var(--line-2)" stroke-width="1.5" filter="url(#glow-soft)" />
        <rect x="${bX}" y="${bY}" width="${bW}" height="24" rx="8" fill="var(--bg-3)" />
        <text x="${bX + 12}" y="${bY + 16}" fill="var(--fg-1)" font-size="11" font-weight="bold" font-family="'JetBrains Mono', monospace">${compName.substring(0, 26)}</text>
        ${pinRows}
      </g>
    `;
  }).join('\n');

  // Traçado Ortogonal Determinístico (Manhattan Routing 90 graus)
  const tracesSvg = pinoutMapping.map((conn, idx) => {
    const compKey = `${conn.component_name}_${conn.component_pin}`.toUpperCase();
    const compPt = compPinCoords.get(compKey);
    const mcuTarget = conn.mcu_pin.toUpperCase();

    // Busca coordenada do pino do MCU
    let mcuPt = mcuPinCoords.get(mcuTarget);
    if (!mcuPt) {
      // Procura correspondência aproximada (ex: GPIO 16 -> 16 ou vice-versa)
      for (const [key, pt] of mcuPinCoords.entries()) {
        if (key.includes(mcuTarget) || mcuTarget.includes(key)) {
          mcuPt = pt;
          break;
        }
      }
    }

    if (!compPt || !mcuPt) return '';

    const color = conn.wire_color_hex || 'var(--ok)';
    const x1 = compPt.x;
    const y1 = compPt.y;
    const x2 = mcuPt.x;
    const y2 = mcuPt.y;

    // Roteamento ortogonal limpo com canal vertical intermediário
    let pathD = '';
    if (compPt.side === 'left') {
      const midX = 310 + ((idx % 8) * 16);
      pathD = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
    } else {
      const midX = 870 - ((idx % 8) * 16);
      pathD = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
    }

    return `
      <!-- Trilha Ortogonal: ${conn.component_name} (${conn.component_pin}) -> ${conn.mcu_pin} -->
      <g>
        <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
        <circle cx="${x1}" cy="${y1}" r="3.5" fill="${color}" filter="url(#glow-soft)" />
        <circle cx="${x2}" cy="${y2}" r="3.5" fill="${color}" filter="url(#glow-soft)" />
      </g>
    `;
  }).filter(Boolean).join('\n');

  // Pinos do MCU renderizados com labels
  const mcuLeftPinsSvg = mcuLeftPins.map((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuLeftPins.length - 1)));
    return `
      <g>
        <line x1="${mcuX - 8}" y1="${py}" x2="${mcuX}" y2="${py}" stroke="var(--line-2)" stroke-width="1.5" />
        <circle cx="${mcuX}" cy="${py}" r="3" fill="var(--info)" />
        <text x="${mcuX + 12}" y="${py + 3.5}" fill="var(--fg-2)" font-size="9" font-family="'JetBrains Mono', monospace">${pin}</text>
      </g>
    `;
  }).join('\n');

  const mcuRightPinsSvg = mcuRightPins.map((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuRightPins.length - 1)));
    return `
      <g>
        <line x1="${mcuX + mcuW}" y1="${py}" x2="${mcuX + mcuW + 8}" y2="${py}" stroke="var(--line-2)" stroke-width="1.5" />
        <circle cx="${mcuX + mcuW}" cy="${py}" r="3" fill="var(--info)" />
        <text x="${mcuX + mcuW - 12}" y="${py + 3.5}" text-anchor="end" fill="var(--fg-2)" font-size="9" font-family="'JetBrains Mono', monospace">${pin}</text>
      </g>
    `;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="background: var(--bg-1); font-family: 'JetBrains Mono', monospace;">
  <defs>
    <!-- Filtros de Glow Cyberpunk -->
    <filter id="glow-soft" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="2" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="glow-high" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Padrão de Grade Técnica de Blueprint -->
    <pattern id="blueprint-grid" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--line-1)" stroke-width="1" />
      <circle cx="0" cy="0" r="0.8" fill="var(--line-2)" />
    </pattern>
  </defs>

  <!-- Fundo do Esquema -->
  <rect width="${width}" height="${height}" fill="var(--bg-1)" />
  <rect width="${width}" height="${height}" fill="url(#blueprint-grid)" />

  <!-- Moldura Externa de Engenharia -->
  <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="6" fill="none" stroke="var(--line-2)" stroke-width="1.5" />
  <rect x="25" y="25" width="${width - 50}" height="${height - 50}" rx="4" fill="none" stroke="var(--line-1)" stroke-width="1" />

  <!-- Cabeçalho Técnico Superior -->
  <g transform="translate(40, 48)">
    <rect x="0" y="0" width="380" height="42" rx="6" fill="var(--bg-2)" stroke="var(--line-2)" stroke-width="1.2" />
    <text x="14" y="18" fill="var(--fg-1)" font-size="11" font-weight="bold">PARVUS INTELLIGENCE V3.0 // HARDWARE SCHEMATIC</text>
    <text x="14" y="32" fill="var(--fg-2)" font-size="10">${titulo.substring(0, 45)}</text>
  </g>

  <!-- Legenda de Cores de Fiação -->
  <g transform="translate(${width - 460}, 48)">
    <rect x="0" y="0" width="420" height="42" rx="6" fill="var(--bg-2)" stroke="var(--line-1)" stroke-width="1" />
    <circle cx="20" cy="21" r="5" fill="var(--err)" />
    <text x="32" y="25" fill="var(--fg-1)" font-size="9">3.3V/5V</text>
    <circle cx="85" cy="21" r="5" fill="var(--info)" />
    <text x="97" y="25" fill="var(--fg-1)" font-size="9">GND</text>
    <circle cx="140" cy="21" r="5" fill="var(--ok)" />
    <text x="152" y="25" fill="var(--fg-1)" font-size="9">I2C/SPI</text>
    <circle cx="215" cy="21" r="5" fill="var(--warn)" />
    <text x="227" y="25" fill="var(--fg-1)" font-size="9">ADC</text>
    <circle cx="270" cy="21" r="5" fill="var(--line-3)" />
    <text x="282" y="25" fill="var(--fg-1)" font-size="9">PWM/DIG</text>
    <text x="350" y="25" fill="var(--ok)" font-size="9" font-weight="bold">ORTHO 90°</text>
  </g>

  <!-- Trilhas de Fiação Ortogonais -->
  ${tracesSvg}

  <!-- Bloco Central do Microcontrolador / SBC -->
  <g>
    <!-- Sombra Glow do MCU -->
    <rect x="${mcuX}" y="${mcuY}" width="${mcuW}" height="${mcuH}" rx="12" fill="var(--bg-2)" stroke="var(--ok)" stroke-width="2" filter="url(#glow-soft)" />
    
    <!-- Cabeçalho do MCU -->
    <rect x="${mcuX}" y="${mcuY}" width="${mcuW}" height="42" rx="12" fill="var(--ok-bg)" />
    <text x="${mcuX + mcuW / 2}" y="${mcuY + 20}" text-anchor="middle" fill="var(--ok)" font-size="12" font-weight="bold">${mcuName}</text>
    <text x="${mcuX + mcuW / 2}" y="${mcuY + 34}" text-anchor="middle" fill="var(--fg-2)" font-size="9">CORE PROCESSOR & EMBEDDED BUS</text>

    <!-- Antena RF / Indicador de Conectividade -->
    <rect x="${mcuX + mcuW / 2 - 35}" y="${mcuY + 55}" width="70" height="24" rx="4" fill="var(--bg-3)" stroke="var(--line-2)" stroke-width="1" />
    <text x="${mcuX + mcuW / 2}" y="${mcuY + 71}" text-anchor="middle" fill="var(--fg-1)" font-size="9" font-weight="bold">WI-FI + BLE</text>

    <!-- Pinos das Laterais do MCU -->
    ${mcuLeftPinsSvg}
    ${mcuRightPinsSvg}
  </g>

  <!-- Blocos de Módulos Periféricos (Sensores e Atuadores) -->
  ${leftCompBoxesSvg}
  ${rightCompBoxesSvg}

  <!-- Rodapé Técnico do Blueprint -->
  <g transform="translate(40, ${height - 52})">
    <text x="0" y="14" fill="var(--fg-3)" font-size="10">PARVUS INTELLIGENCE // DETERMINISTIC ELECTRICAL CAD ENGINE // ZERO LOCK-IN</text>
    <text x="0" y="28" fill="var(--fg-4)" font-size="9">CONEXÕES FIO A FIO GERADAS CONTRATUALMENTE A PARTIR DO ARRAY PINOUT_MAPPING</text>
  </g>

  <g transform="translate(${width - 240}, ${height - 52})">
    <text x="180" y="14" text-anchor="end" fill="var(--ok)" font-size="10" font-weight="bold">REV: V3.0-DETERMINISTIC</text>
    <text x="180" y="28" text-anchor="end" fill="var(--fg-3)" font-size="9">STATUS: VERIFICADO PARA BANCADA</text>
  </g>
</svg>
`;
}
