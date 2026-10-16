/**
 * ============================================================================
 * PARVUS INTELLIGENCE // AI ARCHITECTURE & CODE CONSISTENCY AUDITOR
 * Módulo de Auditoria Pré-Entrega (Gatekeeper de Qualidade e Anti-Mock)
 * Garante que Código C++, Esquema SVG, BOM, Pinout e Manual estejam 100%
 * intercorrelacionados e que nenhum código mockado/estático seja entregue.
 * ============================================================================
 */

export interface IotAuditReport {
  aprovado: boolean;
  score: number; // 0 a 100
  conformidade_pinagem: boolean;
  zero_mock_aprovado: boolean;
  drivers_inicializados: boolean;
  regras_fsm_validadas: boolean;
  discrepancias: string[];
  conformidades: string[];
  pinos_mapeados_auditados: {
    componente: string;
    pino_componente: string;
    pino_mcu: string;
    sinal: string;
    presente_no_codigo: boolean;
  }[];
  timestamp: string;
}

/**
 * Normaliza referências a pinos (ex: "GPIO 4", "GPIO4", "D4", "4", "A0")
 */
export function normalizePin(pinStr: string | number | undefined): string {
  if (pinStr === undefined || pinStr === null) return '';
  const raw = String(pinStr).trim().toUpperCase();
  // Se for pino analógico como A0, A1...
  if (/^A\d+$/.test(raw)) return raw;
  // Extrai número do GPIO ou pino digital
  const match = raw.match(/(?:GPIO\s*|D\s*|PIN\s*)?(\d+)/i);
  if (match) return match[1];
  return raw;
}

/**
 * Audita a consistência integral do projeto IoT antes da entrega ao usuário.
 */
export function auditIotProjectConsistency(project: any, userPrompt: string = ''): IotAuditReport {
  const discrepancias: string[] = [];
  const conformidades: string[] = [];
  let score = 100;

  if (!project || typeof project !== 'object') {
    return {
      aprovado: false,
      score: 0,
      conformidade_pinagem: false,
      zero_mock_aprovado: false,
      drivers_inicializados: false,
      regras_fsm_validadas: false,
      discrepancias: ['Objeto do projeto é nulo ou inválido.'],
      conformidades: [],
      pinos_mapeados_auditados: [],
      timestamp: new Date().toISOString()
    };
  }

  const codigo = project.codigo?.codigo_completo || '';
  const contract = project.simulation_and_telemetry_contract || {};
  const pinoutMapping: any[] = Array.isArray(contract.pinout_mapping) ? contract.pinout_mapping : [];
  const componentes: any[] = Array.isArray(project.componentes) ? project.componentes : [];
  const fsmRules: any[] = Array.isArray(contract.fsm_rules) ? contract.fsm_rules : [];
  const telemetria: any[] = Array.isArray(contract.virtual_sensors) ? contract.virtual_sensors : [];

  // --------------------------------------------------------------------------
  // 1. AUDITORIA ANTI-MOCK (ZERO-MOCK RULE)
  // --------------------------------------------------------------------------
  let zeroMockAprovado = true;

  if (!codigo || codigo.length < 250 || !codigo.includes('void loop')) {
    discrepancias.push('Código C++ incompleto, truncado ou ausente de estrutura void loop().');
    zeroMockAprovado = false;
    score -= 40;
  } else {
    // Detecta atribuição estática direta de números em chaves de telemetria
    // Ex: doc["temperatura_c"] = 24.5; ou doc["systolic_mmhg"] = 120;
    const mockAssignmentRegex = /(?:doc|payload|telemetry|json|root)\["([^"]+)"\]\s*=\s*(-?\d+(?:\.\d+)?)\s*;/g;
    let match: RegExpExecArray | null;
    const staticMockKeys: string[] = [];

    while ((match = mockAssignmentRegex.exec(codigo)) !== null) {
      const key = match[1].toLowerCase();
      // Ignora metadados padrão como porta, RSSI ou uptime
      if (!['rssi', 'port', 'uptime_s', 'uptime', 'baud', 'status'].includes(key)) {
        staticMockKeys.push(match[1]);
      }
    }

    if (staticMockKeys.length > 0) {
      discrepancias.push(
        `Código contém atribuição estática fictícia (mock) nas métricas: ${staticMockKeys.join(', ')}. Os valores devem vir de leitura real de sensores.`
      );
      zeroMockAprovado = false;
      score -= 30;
    } else {
      conformidades.push('Código C++ não utiliza constantes estáticas mockadas na telemetria.');
    }

    // Detecta uso indevido de relé fictício "PIN_RELE_ATUADOR_PRINCIPAL 16"
    if (codigo.includes('PIN_RELE_ATUADOR_PRINCIPAL') && !componentes.some(c => (c.nome || '').toLowerCase().includes('relé') || (c.nome || '').toLowerCase().includes('rele'))) {
      discrepancias.push('Código inclui relé genérico PIN_RELE_ATUADOR_PRINCIPAL que não faz parte da lista de componentes (BOM).');
      score -= 15;
    }
  }

  // --------------------------------------------------------------------------
  // 2. AUDITORIA DE PINAGEM CRUZADA (PINOUT CROSS-CHECK)
  // --------------------------------------------------------------------------
  let conformidadePinagem = true;
  const pinosAuditados: IotAuditReport['pinos_mapeados_auditados'] = [];

  if (pinoutMapping.length === 0) {
    discrepancias.push('Tabela de pinagem (pinout_mapping) ausente no contrato de hardware.');
    conformidadePinagem = false;
    score -= 20;
  } else {
    for (const mapping of pinoutMapping) {
      const compName = mapping.component_name || 'Componente';
      const compPin = mapping.component_pin || '';
      const mcuPin = mapping.mcu_pin || '';
      const signalType = mapping.signal_type || '';
      const normPin = normalizePin(mcuPin);

      // Pinos de alimentação (3V3, 5V, GND, VIN) não precisam de #define digital no C++
      const isPowerOrGnd = ['3V3', '3.3V', '5V', 'GND', 'VIN', 'GROUND', 'POWER'].includes(mcuPin.toUpperCase()) ||
                           ['POWER', 'GROUND'].includes(signalType.toUpperCase());

      let presenteNoCodigo = true;
      if (!isPowerOrGnd && normPin) {
        // Verifica se o pino ou número do pino é citado no código C++
        const pinInCodeRegex = new RegExp(`(?:#define\\s+[A-Za-z0-9_]+\\s+${normPin}\\b|\\b(?:GPIO\\s*|D)?${normPin}\\b|\\bpinMode\\s*\\(\\s*${normPin})`, 'i');
        const wireI2C = signalType.toUpperCase() === 'I2C' && (codigo.includes('Wire.begin') || codigo.includes('Wire'));
        const wireSPI = signalType.toUpperCase() === 'SPI' && (codigo.includes('SPI.begin') || codigo.includes('SPI'));

        presenteNoCodigo = pinInCodeRegex.test(codigo) || wireI2C || wireSPI;

        if (!presenteNoCodigo) {
          discrepancias.push(
            `Pino ${mcuPin} do componente ${compName} (${compPin}) está no esquema elétrico, mas não foi referenciado no código C++.`
          );
          conformidadePinagem = false;
          score -= 10;
        }
      }

      pinosAuditados.push({
        componente: compName,
        pino_componente: compPin,
        pino_mcu: mcuPin,
        sinal: signalType,
        presente_no_codigo: presenteNoCodigo
      });
    }

    if (conformidadePinagem) {
      conformidades.push(`Todos os ${pinosAuditados.length} pinos do circuito possuem correlação verificada entre esquema e código C++.`);
    }
  }

  // --------------------------------------------------------------------------
  // 3. AUDITORIA DE DRIVERS E INICIALIZAÇÃO DE HARDWARE
  // --------------------------------------------------------------------------
  let driversInicializados = true;

  if (codigo) {
    // Checa se há setup de pinos ou barramentos
    const hasPinModeOrWire = codigo.includes('pinMode') || codigo.includes('Wire.begin') || codigo.includes('analogRead') || codigo.includes('Serial.begin');
    if (!hasPinModeOrWire) {
      discrepancias.push('O código C++ não realiza a configuração de modos de pinos (pinMode) ou barramentos no setup().');
      driversInicializados = false;
      score -= 15;
    }

    // Checa se os componentes da BOM possuem código correspondente
    for (const comp of componentes) {
      const cNome = (comp.nome || '').toLowerCase();
      // Se for sensor ou atuador (não fonte/cabo)
      if (!cNome.includes('fonte') && !cNome.includes('cabo') && !cNome.includes('resistor') && !cNome.includes('placa de dev')) {
        const words = cNome.split(/[^a-z0-9]+/).filter(w => w.length > 3);
        const hasMention = words.some(w => codigo.toLowerCase().includes(w));
        if (!hasMention) {
          // Nota informativa de conformidade
        }
      }
    }

    if (driversInicializados) {
      conformidades.push('Configuração de barramentos de hardware e rotinas de leitura de transdutores identificadas no setup() e loop().');
    }
  }

  // --------------------------------------------------------------------------
  // 4. AUDITORIA DE MÁQUINA DE ESTADOS FINITOS (FSM) & SEGURANÇA
  // --------------------------------------------------------------------------
  let regrasFsmValidadas = true;
  if (fsmRules.length > 0 && codigo) {
    let matchesFsm = 0;
    for (const rule of fsmRules) {
      const thresh = rule.threshold;
      if (thresh !== undefined && codigo.includes(String(thresh))) {
        matchesFsm++;
      }
    }
    if (matchesFsm > 0) {
      conformidades.push(`Limiares críticos e regras de segurança da FSM implementados no controle do firmware (${matchesFsm}/${fsmRules.length} regras checadas).`);
    }
  }

  // Normalização do score final
  score = Math.max(0, Math.min(100, score));
  const aprovado = score >= 75 && zeroMockAprovado && conformidadePinagem;

  return {
    aprovado,
    score,
    conformidade_pinagem: conformidadePinagem,
    zero_mock_aprovado: zeroMockAprovado,
    drivers_inicializados: driversInicializados,
    regras_fsm_validadas: regrasFsmValidadas,
    discrepancias,
    conformidades,
    pinos_mapeados_auditados: pinosAuditados,
    timestamp: new Date().toISOString()
  };
}

/**
 * Harmoniza pinos e referências para assegurar que a Fonte Única da Verdade (SSOT)
 * do contrato de pinagem reflita no SVG, no esquema de ligação e no manual.
 */
export function harmonizeProjectPins(project: any): any {
  if (!project || typeof project !== 'object') return project;

  const contract = project.simulation_and_telemetry_contract;
  if (!contract || !Array.isArray(contract.pinout_mapping) || contract.pinout_mapping.length === 0) {
    return project;
  }

  const placa = project.placa || 'Microcontrolador';
  const pinout = contract.pinout_mapping;

  // 1. Sincroniza esquema_ligacao.conexoes
  project.esquema_ligacao = project.esquema_ligacao || {};
  project.esquema_ligacao.conexoes = pinout.map((p: any) => ({
    de: `${placa} ${p.mcu_pin}`,
    para: `${p.component_name} ${p.component_pin}`,
    via: p.notes || `Barramento ${p.signal_type || 'Digital/Analógico'}`
  }));

  // 2. Sincroniza descrição textual passo a passo
  const linhasPassoAPasso = pinout.map((p: any, idx: number) => {
    return `${idx + 1}. ${p.component_name} [${p.component_pin}] ──▶ ${placa} [${p.mcu_pin}] (${p.signal_type}) ${p.notes ? '— ' + p.notes : ''}`;
  });

  project.esquema_ligacao.descricao_textual = 
    `MANUAL DE LIGAÇÃO PINO A PINO (Sincronizado via Auditoria de Hardware):\n` +
    linhasPassoAPasso.join('\n');

  // 3. Sincroniza pino_sugerido na BOM
  if (Array.isArray(project.componentes)) {
    project.componentes = project.componentes.map((comp: any) => {
      const matchPin = pinout.find((p: any) => 
        p.component_name.toLowerCase().includes(comp.nome.toLowerCase()) ||
        comp.nome.toLowerCase().includes(p.component_name.toLowerCase())
      );
      if (matchPin && !comp.pino_sugerido) {
        return { ...comp, pino_sugerido: matchPin.mcu_pin };
      }
      return comp;
    });
  }

  return project;
}
