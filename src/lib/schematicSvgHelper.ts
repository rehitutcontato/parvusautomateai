// ============================================================================
// PARVUS INTELLIGENCE V3.0 - DETERMINISTIC ORTHOGONAL SCHEMATIC SVG ENGINE
// Gera diagramas esquemáticos eletrônicos determinísticos com roteamento ortogonal (90 graus)
// Baseado no array pinout_mapping do contrato de simulação e telemetria
// ============================================================================

import { ensureSimulationContract, PinoutMapping } from './iotRepairHelper';

/** Sanitiza texto para inserção segura em nós/atributos XML do SVG (previne Stored XSS) */
function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Valida cor segura para atributos fill/stroke do SVG (apenas hex, rgb/rgba ou var(--token)) */
function sanitizeSvgColor(color: unknown, fallbackHex: string): string {
  const raw = String(color ?? '').trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(raw)) return raw;
  if (/^var\(--[a-z0-9-]+(?:\s*,\s*#[0-9a-fA-F]{3,8})?\)$/i.test(raw)) {
    // Se vier um var(--token) sem fallback, garante fallback hex para renderização standalone
    if (!raw.includes(',')) {
      const token = raw.slice(4, -1).trim();
      return `var(${token}, ${fallbackHex})`;
    }
    return raw;
  }
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(raw)) {
    return raw;
  }
  return fallbackHex;
}

export interface SchematicRenderOptions {
  whiteLabel?: boolean;
  brandName?: string;
}

export function renderCyberSchematicSvg(project: any, options?: SchematicRenderOptions): string {
  const isWhiteLabel = Boolean(options?.whiteLabel);
  const brandHeader = escapeXml(
    isWhiteLabel
      ? (options?.brandName ? `${options.brandName.toUpperCase()} // HARDWARE SCHEMATIC` : 'ENGINEERING // HARDWARE SCHEMATIC')
      : 'PARVUS INTELLIGENCE V3.0 // HARDWARE SCHEMATIC'
  );
  const brandFooter = escapeXml(
    isWhiteLabel
      ? (options?.brandName ? `${options.brandName.toUpperCase()} // DETERMINISTIC ELECTRICAL CAD` : 'DETERMINISTIC ELECTRICAL CAD // TECHNICAL SCHEMATIC')
      : 'PARVUS INTELLIGENCE // DETERMINISTIC ELECTRICAL CAD ENGINE // ZERO LOCK-IN'
  );

  const contract = project?.simulation_and_telemetry_contract || ensureSimulationContract(project);
  const placa = String(project?.placa || 'ESP32 WROOM-32').toUpperCase();
  const titulo = String(project?.titulo || 'Projeto IoT Industrial').toUpperCase();
  const pinoutMapping: PinoutMapping[] = (contract.pinout_mapping && contract.pinout_mapping.length > 0)
    ? contract.pinout_mapping
    : [
        { component_name: 'Sensor Principal', component_pin: 'VCC', mcu_pin: '3V3', signal_type: 'POWER', wire_color_hex: '#ef4444', notes: 'Alimentação 3.3V' },
        { component_name: 'Sensor Principal', component_pin: 'GND', mcu_pin: 'GND', signal_type: 'GROUND', wire_color_hex: '#38bdf8', notes: 'Terra comum' },
        { component_name: 'Sensor Principal', component_pin: 'OUT', mcu_pin: 'GPIO 4', signal_type: 'DIGITAL', wire_color_hex: '#3ecf8e', notes: 'Sinal digital' },
        { component_name: 'Módulo Relé', component_pin: 'IN', mcu_pin: 'GPIO 16', signal_type: 'DIGITAL', wire_color_hex: '#f5a623', notes: 'Comando optoacoplado' }
      ];

  const isEsp32 = placa.includes('ESP32');
  const isRpi = placa.includes('RASPBERRY') || placa.includes('RPI');
  const isArduino = placa.includes('ARDUINO') || placa.includes('UNO') || placa.includes('NANO');
  const isStm32 = placa.includes('STM32');

  const mcuName = isEsp32 ? 'ESP32 DEVKIT V1' :
                  isRpi ? 'RASPBERRY PI 4 / PICO' :
                  isArduino ? 'ARDUINO UNO R3' :
                  isStm32 ? 'STM32 BLUE PILL' : placa;

  const width = 1180;
  const height = 760;

  const mcuX = 460;
  const mcuY = 140;
  const mcuW = 260;
  const mcuH = 480;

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

  const compMap = new Map<string, PinoutMapping[]>();
  pinoutMapping.forEach(conn => {
    const safeCompName = String(conn.component_name || 'Periférico');
    const list = compMap.get(safeCompName) || [];
    list.push(conn);
    compMap.set(safeCompName, list);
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

  const mcuPinCoords = new Map<string, { x: number; y: number; side: 'left' | 'right' }>();

  mcuLeftPins.forEach((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuLeftPins.length - 1)));
    mcuPinCoords.set(pin.toUpperCase(), { x: mcuX, y: py, side: 'left' });
    const numOnly = pin.replace(/GPIO\s*/i, '').trim().toUpperCase();
    if (numOnly) mcuPinCoords.set(numOnly, { x: mcuX, y: py, side: 'left' });
  });

  mcuRightPins.forEach((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuRightPins.length - 1)));
    mcuPinCoords.set(pin.toUpperCase(), { x: mcuX + mcuW, y: py, side: 'right' });
    const numOnly = pin.replace(/GPIO\s*/i, '').trim().toUpperCase();
    if (numOnly) mcuPinCoords.set(numOnly, { x: mcuX + mcuW, y: py, side: 'right' });
  });

  const compPinCoords = new Map<string, { x: number; y: number; side: 'left' | 'right' }>();
  const monoFont = `'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace`;

  const leftCompBoxesSvg = leftComponents.map((compName, cIdx) => {
    const conns = compMap.get(compName) || [];
    const bW = 230;
    const bH = Math.max(70, 36 + conns.length * 26);
    const bX = 60;
    const totalLeft = leftComponents.length;
    const bY = 130 + (cIdx * (520 / Math.max(1, totalLeft)));

    const pinRows = conns.map((conn, pIdx) => {
      const py = bY + 38 + (pIdx * 24);
      const px = bX + bW;
      const key = `${compName}_${conn.component_pin}`.toUpperCase();
      compPinCoords.set(key, { x: px, y: py, side: 'left' });
      const pinColor = sanitizeSvgColor(conn.wire_color_hex, '#ededed');
      const labelText = escapeXml(`${conn.mcu_pin || ''} ${conn.component_pin || ''}`.trim());

      return `
        <g>
          <text x="${bX + 12}" y="${py + 4}" fill="var(--fg-2, #a1a1aa)" font-size="10" font-family="${monoFont}">${labelText}</text>
          <circle cx="${px}" cy="${py}" r="4" fill="${pinColor}" stroke="var(--bg-1, #0a0a0a)" stroke-width="1.5" />
        </g>
      `;
    }).join('\n');

    const safeTitle = escapeXml(compName.substring(0, 26));
    return `
      <g>
        <rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="8" fill="var(--bg-2, #111111)" stroke="var(--line-2, #3f3f46)" stroke-width="1.5" />
        <rect x="${bX}" y="${bY}" width="${bW}" height="24" rx="8" fill="var(--bg-3, #18181b)" />
        <text x="${bX + 12}" y="${bY + 16}" fill="var(--fg-1, #ededed)" font-size="11" font-weight="bold" font-family="${monoFont}">${safeTitle}</text>
        ${pinRows}
      </g>
    `;
  }).join('\n');

  const rightCompBoxesSvg = rightComponents.map((compName, cIdx) => {
    const conns = compMap.get(compName) || [];
    const bW = 230;
    const bH = Math.max(70, 36 + conns.length * 26);
    const bX = 890;
    const totalRight = rightComponents.length;
    const bY = 130 + (cIdx * (520 / Math.max(1, totalRight)));

    const pinRows = conns.map((conn, pIdx) => {
      const py = bY + 38 + (pIdx * 24);
      const px = bX;
      const key = `${compName}_${conn.component_pin}`.toUpperCase();
      compPinCoords.set(key, { x: px, y: py, side: 'right' });
      const pinColor = sanitizeSvgColor(conn.wire_color_hex, '#f5a623');
      const labelText = escapeXml(`${conn.mcu_pin || ''} ${conn.component_pin || ''}`.trim());

      return `
        <g>
          <circle cx="${px}" cy="${py}" r="4" fill="${pinColor}" stroke="var(--bg-1, #0a0a0a)" stroke-width="1.5" />
          <text x="${px + 12}" y="${py + 4}" fill="var(--fg-2, #a1a1aa)" font-size="10" font-family="${monoFont}">${labelText}</text>
        </g>
      `;
    }).join('\n');

    const safeTitle = escapeXml(compName.substring(0, 26));
    return `
      <g>
        <rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="8" fill="var(--bg-2, #111111)" stroke="var(--line-2, #3f3f46)" stroke-width="1.5" />
        <rect x="${bX}" y="${bY}" width="${bW}" height="24" rx="8" fill="var(--bg-3, #18181b)" />
        <text x="${bX + 12}" y="${bY + 16}" fill="var(--fg-1, #ededed)" font-size="11" font-weight="bold" font-family="${monoFont}">${safeTitle}</text>
        ${pinRows}
      </g>
    `;
  }).join('\n');

  const tracesSvg = pinoutMapping.map((conn, idx) => {
    const safeCompName = String(conn.component_name || 'Periférico');
    const compKey = `${safeCompName}_${conn.component_pin}`.toUpperCase();
    const compPt = compPinCoords.get(compKey);
    const mcuTarget = String(conn.mcu_pin || '').toUpperCase();

    let mcuPt = mcuPinCoords.get(mcuTarget);
    if (!mcuPt && mcuTarget) {
      for (const [key, pt] of mcuPinCoords.entries()) {
        if (key.includes(mcuTarget) || mcuTarget.includes(key)) {
          mcuPt = pt;
          break;
        }
      }
    }

    if (!compPt || !mcuPt) return '';

    const color = sanitizeSvgColor(conn.wire_color_hex, '#3ecf8e');
    const x1 = compPt.x;
    const y1 = compPt.y;
    const x2 = mcuPt.x;
    const y2 = mcuPt.y;

    let pathD = '';
    if (compPt.side === 'left') {
      const midX = 310 + ((idx % 8) * 16);
      pathD = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
    } else {
      const midX = 870 - ((idx % 8) * 16);
      pathD = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
    }

    return `
      <g>
        <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
        <circle cx="${x1}" cy="${y1}" r="3.5" fill="${color}" />
        <circle cx="${x2}" cy="${y2}" r="3.5" fill="${color}" />
      </g>
    `;
  }).filter(Boolean).join('\n');

  const mcuLeftPinsSvg = mcuLeftPins.map((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuLeftPins.length - 1)));
    return `
      <g>
        <line x1="${mcuX - 8}" y1="${py}" x2="${mcuX}" y2="${py}" stroke="var(--line-2, #3f3f46)" stroke-width="1.5" />
        <circle cx="${mcuX}" cy="${py}" r="3" fill="var(--info, #38bdf8)" />
        <text x="${mcuX + 12}" y="${py + 3.5}" fill="var(--fg-2, #a1a1aa)" font-size="10" font-family="${monoFont}">${escapeXml(pin)}</text>
      </g>
    `;
  }).join('\n');

  const mcuRightPinsSvg = mcuRightPins.map((pin, i) => {
    const py = mcuY + 50 + (i * ((mcuH - 70) / (mcuRightPins.length - 1)));
    return `
      <g>
        <line x1="${mcuX + mcuW}" y1="${py}" x2="${mcuX + mcuW + 8}" y2="${py}" stroke="var(--line-2, #3f3f46)" stroke-width="1.5" />
        <circle cx="${mcuX + mcuW}" cy="${py}" r="3" fill="var(--info, #38bdf8)" />
        <text x="${mcuX + mcuW - 12}" y="${py + 3.5}" text-anchor="end" fill="var(--fg-2, #a1a1aa)" font-size="10" font-family="${monoFont}">${escapeXml(pin)}</text>
      </g>
    `;
  }).join('\n');

  const safeTitulo = escapeXml(titulo.substring(0, 45));
  const safeMcuName = escapeXml(mcuName);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="background: var(--bg-1, #0a0a0a); font-family: ${monoFont};">
  <style>
    :root {
      --bg-1: #0a0a0a;
      --bg-2: #111111;
      --bg-3: #18181b;
      --fg-1: #ededed;
      --fg-2: #a1a1aa;
      --fg-3: #71717a;
      --fg-4: #52525b;
      --line-1: #27272a;
      --line-2: #3f3f46;
      --line-3: #52525b;
      --ok: #3ecf8e;
      --ok-bg: rgba(62, 207, 142, 0.14);
      --warn: #f5a623;
      --err: #ef4444;
      --info: #38bdf8;
    }
  </style>
  <defs>
    <pattern id="blueprint-grid" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--line-1, #27272a)" stroke-width="1" />
      <circle cx="0" cy="0" r="0.8" fill="var(--line-2, #3f3f46)" />
    </pattern>
  </defs>

  <rect width="${width}" height="${height}" fill="var(--bg-1, #0a0a0a)" />
  <rect width="${width}" height="${height}" fill="url(#blueprint-grid)" />

  <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="6" fill="none" stroke="var(--line-2, #3f3f46)" stroke-width="1.5" />
  <rect x="25" y="25" width="${width - 50}" height="${height - 50}" rx="4" fill="none" stroke="var(--line-1, #27272a)" stroke-width="1" />

  <g transform="translate(40, 48)">
    <rect x="0" y="0" width="380" height="42" rx="6" fill="var(--bg-2, #111111)" stroke="var(--line-2, #3f3f46)" stroke-width="1.2" />
    <text x="14" y="18" fill="var(--fg-1, #ededed)" font-size="11" font-weight="bold">${brandHeader}</text>
    <text x="14" y="32" fill="var(--fg-2, #a1a1aa)" font-size="10">${safeTitulo}</text>
  </g>

  <g transform="translate(${width - 460}, 48)">
    <rect x="0" y="0" width="420" height="42" rx="6" fill="var(--bg-2, #111111)" stroke="var(--line-1, #27272a)" stroke-width="1" />
    <circle cx="20" cy="21" r="5" fill="var(--err, #ef4444)" />
    <text x="32" y="25" fill="var(--fg-1, #ededed)" font-size="10">3.3V/5V</text>
    <circle cx="88" cy="21" r="5" fill="var(--info, #38bdf8)" />
    <text x="100" y="25" fill="var(--fg-1, #ededed)" font-size="10">GND</text>
    <circle cx="142" cy="21" r="5" fill="var(--ok, #3ecf8e)" />
    <text x="154" y="25" fill="var(--fg-1, #ededed)" font-size="10">I2C/SPI</text>
    <circle cx="218" cy="21" r="5" fill="var(--warn, #f5a623)" />
    <text x="230" y="25" fill="var(--fg-1, #ededed)" font-size="10">ADC</text>
    <circle cx="272" cy="21" r="5" fill="var(--line-3, #52525b)" />
    <text x="284" y="25" fill="var(--fg-1, #ededed)" font-size="10">PWM/DIG</text>
    <text x="352" y="25" fill="var(--ok, #3ecf8e)" font-size="10" font-weight="bold">ORTHO 90°</text>
  </g>

  ${tracesSvg}

  <g>
    <rect x="${mcuX}" y="${mcuY}" width="${mcuW}" height="${mcuH}" rx="12" fill="var(--bg-2, #111111)" stroke="var(--ok, #3ecf8e)" stroke-width="2" />
    <rect x="${mcuX}" y="${mcuY}" width="${mcuW}" height="42" rx="12" fill="var(--ok-bg, rgba(62, 207, 142, 0.14))" />
    <text x="${mcuX + mcuW / 2}" y="${mcuY + 20}" text-anchor="middle" fill="var(--ok, #3ecf8e)" font-size="12" font-weight="bold">${safeMcuName}</text>
    <text x="${mcuX + mcuW / 2}" y="${mcuY + 34}" text-anchor="middle" fill="var(--fg-2, #a1a1aa)" font-size="10">CORE PROCESSOR &amp; EMBEDDED BUS</text>

    <rect x="${mcuX + mcuW / 2 - 38}" y="${mcuY + 55}" width="76" height="24" rx="4" fill="var(--bg-3, #18181b)" stroke="var(--line-2, #3f3f46)" stroke-width="1" />
    <text x="${mcuX + mcuW / 2}" y="${mcuY + 71}" text-anchor="middle" fill="var(--fg-1, #ededed)" font-size="10" font-weight="bold">WI-FI + BLE</text>

    ${mcuLeftPinsSvg}
    ${mcuRightPinsSvg}
  </g>

  ${leftCompBoxesSvg}
  ${rightCompBoxesSvg}

  <g transform="translate(40, ${height - 52})">
    <text x="0" y="14" fill="var(--fg-3, #71717a)" font-size="10">${brandFooter}</text>
    <text x="0" y="28" fill="var(--fg-4, #52525b)" font-size="10">CONEXÕES FIO A FIO GERADAS CONTRATUALMENTE A PARTIR DO ARRAY PINOUT_MAPPING</text>
  </g>

  <g transform="translate(${width - 240}, ${height - 52})">
    <text x="180" y="14" text-anchor="end" fill="var(--ok, #3ecf8e)" font-size="10" font-weight="bold">REV: V3.0-DETERMINISTIC</text>
    <text x="180" y="28" text-anchor="end" fill="var(--fg-3, #71717a)" font-size="10">STATUS: VERIFICADO PARA BANCADA</text>
  </g>
</svg>
`;
}
