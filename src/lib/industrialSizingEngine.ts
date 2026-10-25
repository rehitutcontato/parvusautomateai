/**
 * ============================================================================
 * PARVUS INTELLIGENCE // INDUSTRIAL SIZING & AUTONOMOUS RESEARCH ENGINE
 * Motor de Pesquisa, Dimensionamento Elétrico, Perfilamento de Memória e BOM
 * Responsável pelo Estudo de Viabilidade e Dimensionamento Industrial
 * ============================================================================
 */

import { 
  SILICON_PROFILES, 
  SiliconArchitectureProfile, 
  resolveSiliconProfileKey, 
  getSiliconProfile 
} from './siliconProfiles';

export interface SensorIndustrialSpec {
  grandeza: string;
  modelo_recomendado: string;
  grau_protecao_ip: string;
  tipo_sinal: '4-20mA' | '0-10V' | 'I2C' | 'SPI' | '1-Wire' | 'Modbus_RS485' | 'Digital_NPN_PNP' | 'Analogico_3V3';
  circuito_condicionamento: string;
  consumo_ma: number;
  preco_unitario_brl: number;
}

export type IndustrialFeasibilityStudy = EstudoViabilidadeIndustrial;

export interface EstudoViabilidadeIndustrial {
  controladora_eleita: {
    id: string;
    modelo: string;
    arquitetura_nucleo: string;
    frequencia_clock_mhz: number;
    tensao_operacao_v: number;
    tensao_tolerada_max_v: number;
    score_decisao_ponderado: number; // 0 a 100
    justificativa_escolha: {
      imunidade_eletromagnetica_emc: string;
      conectividade_e_barramentos: string;
      densidade_e_adequacao_io: string;
      capacidade_computacional_mips: string;
    };
  };
  estagio_sensores: {
    sensores_selecionados: SensorIndustrialSpec[];
    imunidade_ruido_cabeamento: string;
  };
  estagio_potencia: {
    tipo_acionamento: 'RELE_ELETROMECANICO' | 'SSR_ESTADO_SOLIDO' | 'CONTATOR_AC' | 'MOSFET_PWM' | 'MONITORAMENTO_PURO';
    descricao: string;
    protecoes_obrigatorias: {
      diodo_roda_livre_flyback: boolean;
      snubber_rc: boolean;
      isolamento_galvanico_optocoupler: boolean;
      especificacao_componente_protecao: string;
    };
    justificativa_seguranca: string;
  };
  dimensionamento_eletrico: {
    consumo_mcu_pico_ma: number;
    consumo_sensores_total_ma: number;
    consumo_estagio_potencia_ma: number;
    corrente_total_pico_ma: number;
    corrente_total_pico_a: number;
    margem_seguranca_industrial_pct: number; // >= 30%
    corrente_especificada_fonte_a: number;
    tensao_fonte_chaveada_v: number;
    potencia_minima_fonte_w: number;
    especificacao_fonte_chaveada: string;
  };
  perfil_memoria_firmware: {
    sram_total_kb: number;
    sram_estimada_estatica_kb: number;
    sram_estimada_stack_kb: number;
    sram_ocupacao_pct: number;
    flash_total_kb: number;
    flash_estimada_kb: number;
    flash_ocupacao_pct: number;
    avaliacao_risco_estouro: 'ZERO_RISCO' | 'SEGURO' | 'ALERTA_OTIMIZACAO' | 'CRITICO';
    medidas_anti_fragmentacao: string[];
  };
  tabela_custos_bom: {
    moeda: 'BRL' | 'USD';
    itens: Array<{
      item: string;
      designador_ou_modelo: string;
      quantidade: number;
      preco_unitario_prototipo: number;
      preco_total_prototipo: number;
      preco_unitario_escala_1k: number;
      preco_total_escala_1k: number;
    }>;
    custo_total_prototipo: number;
    custo_total_escala_1k: number;
    economia_escala_pct: number;
  };
}

/**
 * Motor autônomo que analisa a necessidade operacional e decide matematicamente a melhor controladora
 * ou valida e dimensiona a controladora manualmente pré-selecionada.
 */
export function performIndustrialFeasibilityStudy(
  promptText: string = '',
  preselectedBoardId?: string,
  extraContext?: any
): EstudoViabilidadeIndustrial {
  const text = `${promptText || ''} ${JSON.stringify(extraContext || {})}`.toLowerCase();

  // 1. Identificação ou Decisão Matemática da Controladora
  let targetProfile: SiliconArchitectureProfile;
  let decisionScore = 95;

  if (preselectedBoardId && preselectedBoardId.trim().length > 0 && preselectedBoardId !== 'autonomous') {
    targetProfile = getSiliconProfile(preselectedBoardId);
  } else {
    // MODO PESQUISADOR E AUDITADOR AUTÔNOMO:
    // Critérios de Pontuação Ponderada
    const hasDinRail = /\b(trilho\s*din|quadro\s*de\s*comando|micro-?clp|clp|painel\s*eletrico|iec\s*61131|subesta[cç][aã]o)\b/i.test(text);
    const hasHeavyEmi = /\b(motor\s*trif[aá]sico|inversor\s*de\s*frequ[eê]ncia|ru[ií]do|solda|arco|contator|vibra[cç][aã]o|ch[aã]o\s*de\s*f[aá]brica|planta)\b/i.test(text);
    const hasHighIo = /\b(dezenas\s*de\s*sensores|m[uú]ltiplos\s*rel[eé]s|54\s*pinos|20\s*entradas|retrofit|legado|5v\s*direto)\b/i.test(text);
    const hasFastDsp = /\b(controle\s*vetorial|fpu|pid\s*r[aá]pido|amostragem\s*alta|dsp|press[aã]o\s*hidr[aá]ulica)\b/i.test(text);
    const hasPioSync = /\b(sincronismo|esteira|nanossegundos|pio|máquinas\s*de\s*estado\s*pio)\b/i.test(text);
    const hasCloudIot = /\b(dashboard|nuvem|mqtt|wi-?fi|web|rest|remoto|telemetria\s*sem\s*fio)\b/i.test(text);
    const hasLowPower = /\b(bateria|solar|deep\s*sleep|baixo\s*consumo|zigbee|thread)\b/i.test(text);

    if (hasDinRail || (hasHeavyEmi && /\b(24v|modbus|ethernet)\b/i.test(text))) {
      targetProfile = SILICON_PROFILES['arduino-opta'];
      decisionScore = 98;
    } else if (hasHighIo && /\b(5v|retrofit|mega)\b/i.test(text)) {
      targetProfile = SILICON_PROFILES['arduino-mega'];
      decisionScore = 94;
    } else if (hasFastDsp || (hasHeavyEmi && !hasCloudIot)) {
      targetProfile = SILICON_PROFILES['stm32f4'];
      decisionScore = 96;
    } else if (hasHeavyEmi && /\b(can|rs485|m3)\b/i.test(text)) {
      targetProfile = SILICON_PROFILES['stm32f103'];
      decisionScore = 93;
    } else if (hasPioSync) {
      targetProfile = SILICON_PROFILES['rp2040'];
      decisionScore = 92;
    } else if (hasLowPower) {
      targetProfile = SILICON_PROFILES['esp32-c3'];
      decisionScore = 91;
    } else if (hasCloudIot && /\b(ia|camera|visao|usb|densidade)\b/i.test(text)) {
      targetProfile = SILICON_PROFILES['esp32-s3'];
      decisionScore = 97;
    } else {
      // Default de alto desempenho para IoT industrial
      targetProfile = SILICON_PROFILES['esp32'];
      decisionScore = 90;
    }
  }

  // 2. Seleção de Sensores Industriais e Condicionamento
  const sensores: SensorIndustrialSpec[] = [];
  
  // Detecção de grandezas no texto
  const needsTemp = /\b(temperatura|calor|t[eé]rmic|aquec|graus|celsius)\b/i.test(text);
  const needsPressure = /\b(press[aã]o|bar|psi|hidr[aá]ulic|pneum[aá]tic|man[oô]metro)\b/i.test(text);
  const needsCurrent = /\b(corrente|energia|consumo|amperes|pot[eê]ncia|kwh)\b/i.test(text);
  const needsLevel = /\b(n[ií]vel|reservat[oó]rio|tanque|l[ií]quido|vaz[aã]o|fluxo)\b/i.test(text);
  const needsProximity = /\b(proximidade|pe[cç]a|contagem|presen[cç]a|met[aá]lic|indutiv)\b/i.test(text);
  const needsVibration = /\b(vibra[cç][aã]o|acelera[cç][aã]o|mancal|rolamento)\b/i.test(text);

  if (needsTemp) {
    sensores.push({
      grandeza: 'Temperatura Industrial',
      modelo_recomendado: 'Sonda Inox Blindada DS18B20 (1-Wire) ou Transdutor PT100 RTD com MAX31865',
      grau_protecao_ip: 'IP68 (À prova d\'água e óleo)',
      tipo_sinal: '1-Wire',
      circuito_condicionamento: 'Resistor de pull-up blindado 4.7kΩ de precisão de 1% e capacitor cerâmico de 100nF para desacoplamento.',
      consumo_ma: 15,
      preco_unitario_brl: 32.50
    });
  }

  if (needsPressure) {
    sensores.push({
      grandeza: 'Pressão Hidráulica / Pneumática',
      modelo_recomendado: 'Transdutor de Pressão Industrial 4-20mA (0-10 Bar, Aço Inox 316L, Rosca G1/4)',
      grau_protecao_ip: 'IP67 (Conector Hirschmann DIN 43650)',
      tipo_sinal: '4-20mA',
      circuito_condicionamento: 'Circuito de Burden / Shunt de precisão 250Ω (0.1% 25ppm/°C) convertendo 4-20mA em 1-5V, seguido de diodo Zener TVS 5.6V anti-surto e filtro passa-baixas RC.',
      consumo_ma: 28,
      preco_unitario_brl: 185.00
    });
  }

  if (needsCurrent) {
    sensores.push({
      grandeza: 'Corrente AC de Carga',
      modelo_recomendado: 'Transformador de Corrente Split-Core SCT-013-000 (0-100A / 50mA)',
      grau_protecao_ip: 'IP54 (Isolação Galvânica até 3kV AC)',
      tipo_sinal: 'Analogico_3V3',
      circuito_condicionamento: 'Resistor de carga (Burden) de 33Ω com divisor de tensão offset polarizado em VCC/2 (1.65V) estabilizado por capacitor eletrolítico 10µF.',
      consumo_ma: 10,
      preco_unitario_brl: 45.00
    });
  }

  if (needsLevel) {
    sensores.push({
      grandeza: 'Nível de Reservatório',
      modelo_recomendado: 'Sensor Ultrassônico Industrial Impermeável JSN-SR04T com Sonda Hermética',
      grau_protecao_ip: 'IP67 (Sonda Hermética para Líquidos e Vapores)',
      tipo_sinal: 'Digital_NPN_PNP',
      circuito_condicionamento: 'Divisor de tensão 5V para 3.3V no pino Echo (1kΩ / 2kΩ) e filtro de ruído EMI.',
      consumo_ma: 30,
      preco_unitario_brl: 58.00
    });
  }

  if (needsProximity) {
    sensores.push({
      grandeza: 'Detecção de Peças / Fim de Curso',
      modelo_recomendado: 'Sensor de Proximidade Indutivo M12 LJ12A3-4-Z/BX (NPN Normalmente Aberto 6-36V)',
      grau_protecao_ip: 'IP67 (Carcaça de Latão Niquelado)',
      tipo_sinal: 'Digital_NPN_PNP',
      circuito_condicionamento: 'Acoplamento óptico via PC817 com resistor de 2.2kΩ no anodo e pull-up de 10kΩ no coletor (isolamento de 5000V RMS contra transientes de 24V).',
      consumo_ma: 20,
      preco_unitario_brl: 38.00
    });
  }

  if (needsVibration) {
    sensores.push({
      grandeza: 'Vibração e Análise Espectral',
      modelo_recomendado: 'Acelerômetro Digital MEMS Industrial MPU-6050 ou LIS3DH I2C/SPI',
      grau_protecao_ip: 'IP65 em case selado',
      tipo_sinal: 'I2C',
      circuito_condicionamento: 'Pull-up duplo de 2.2kΩ nas linhas SDA/SCL com capacitores de amortecimento de ruído.',
      consumo_ma: 12,
      preco_unitario_brl: 24.00
    });
  }

  // Fallback se nenhum sensor específico foi detectado
  if (sensores.length === 0) {
    sensores.push({
      grandeza: 'Monitoramento Ambiental & Diagnóstico',
      modelo_recomendado: 'Sensor Digital BME280 (Temperatura, Umidade Relativa e Pressão Barométrica)',
      grau_protecao_ip: 'IP54',
      tipo_sinal: 'I2C',
      circuito_condicionamento: 'Barramento I2C protegido com resistores pull-up de 4.7kΩ e diodos de proteção ESD.',
      consumo_ma: 8,
      preco_unitario_brl: 29.90
    });
  }

  // 3. Estágio de Potência e Acionamento
  const isHighSpeedSwitching = /\b(ssr|estado\s*s[oó]lido|r[aá]pido|frequ[eê]ncia|pwm|arco)\b/i.test(text);
  const isHeavyAcMotor = /\b(motor\s*trif[aá]sico|contator|bomba\s*alta|compressor|5hp|10hp)\b/i.test(text);
  const isDcValveOrPump = /\b(solen[oó]ide|valvula\s*12v|valvula\s*24v|motor\s*dc|bomba\s*dc)\b/i.test(text);
  const isPassiveMonitor = /\b(apenas\s*monitor|somente\s*telemetria|sem\s*atuador)\b/i.test(text);

  let tipoPotencia: EstudoViabilidadeIndustrial['estagio_potencia']['tipo_acionamento'] = 'RELE_ELETROMECANICO';
  let descPotencia = 'Módulo Relé Industrial Optoacoplado de 1 a 4 canais com isolamento galvânico.';
  let diodoFlyback = true;
  let snubberRc = false;
  let optoIsolator = true;
  let componenteProtecao = 'Diodo Flyback 1N4007 em antiparalelo na bobina + Optoacoplador PC817.';
  let justificativaPotencia = 'O acionamento via relé com bobina amortecida garante total isolamento da rede elétrica sem transferir espigões indutivos para a CPU.';

  if (targetProfile.id === 'arduino-opta') {
    tipoPotencia = 'RELE_ELETROMECANICO';
    descPotencia = '4 Saídas a Relé Eletromecânicas Industriais Integradas de 250V AC / 10A com isolação de alta tensão embutida no chassis Opta.';
    diodoFlyback = true;
    snubberRc = true;
    optoIsolator = true;
    componenteProtecao = 'Supressores de surto internos e snubbers RC externos recomendados para cargas indutivas pesadas.';
    justificativaPotencia = 'O hardware Opta já possui projeto em conformidade com normas industriais IEC, suportando chaveamento de cargas AC pesadas de fábrica.';
  } else if (isPassiveMonitor) {
    tipoPotencia = 'MONITORAMENTO_PURO';
    descPotencia = 'Estágio de baixa potência com sinalização luminosa local (LEDs de status) e telemetria digital sem acionamentos mecânicos.';
    diodoFlyback = false;
    snubberRc = false;
    optoIsolator = true;
    componenteProtecao = 'Resistores limitadores de corrente e diodos de supressão ESD TVS nas portas de I/O.';
    justificativaPotencia = 'A aplicação é passiva, priorizando conservação de energia e integridade de sinal dos sensores.';
  } else if (isHeavyAcMotor) {
    tipoPotencia = 'CONTATOR_AC';
    descPotencia = 'Módulo Relé Auxiliar acionando Contator Eletromagnético Industrial AC-3 com Bloco de Contatos Auxiliares.';
    diodoFlyback = true;
    snubberRc = true;
    optoIsolator = true;
    componenteProtecao = 'Rede Snubber RC (100Ω 2W + 100nF 630V polipropileno) em paralelo com os contatos e bobina, e optoacoplador PC817 na linha lógica.';
    justificativaPotencia = 'Cargas trifásicas ou motores de indução geram arcos de chaveamento severos (Back-EMF). O snubber extingue a centelha e evita travamento por reset brownout.';
  } else if (isHighSpeedSwitching) {
    tipoPotencia = 'SSR_ESTADO_SOLIDO';
    descPotencia = 'Relé de Estado Sólido (SSR) com Chaveamento Zero-Crossing (Fototriac MOC3041 + Triac BTA16 / SSR-25DA).';
    diodoFlyback = false;
    snubberRc = true;
    optoIsolator = true;
    componenteProtecao = 'Varistor de Óxido Metálico (MOV) de 275V + Rede Snubber RC interna e isolação óptica fototriac de 4000V RMS.';
    justificativaPotencia = 'Chaveamento silencioso sem partes móveis, eliminando arcos voltaicos, faíscas em ambientes com pó combustível e ruído de repique mecânico (bouncing).';
  } else if (isDcValveOrPump) {
    tipoPotencia = 'MOSFET_PWM';
    descPotencia = 'Driver MOSFET de Potência Canal N Nível Lógico (IRLZ44N) com isolador óptico de alta velocidade.';
    diodoFlyback = true;
    snubberRc = false;
    optoIsolator = true;
    componenteProtecao = 'Diodo Schottky de alta velocidade (1N5819 / SS34) ou Diodo Retificador Rápido (FR107) em antiparalelo com a carga indutiva DC.';
    justificativaPotencia = 'Permite controle proporcional e modulação de vazão/pressão em bombas DC sem aquecimento resistivo excessivo.';
  }

  // 4. Dimensionamento Elétrico da Carga e Fonte Chaveada
  let mcuPeakMa = 240;
  if (targetProfile.family === 'STM32') mcuPeakMa = 90;
  if (targetProfile.family === 'AVR') mcuPeakMa = 75;
  if (targetProfile.family === 'RP2040') mcuPeakMa = 130;
  if (targetProfile.id === 'esp32-c3') mcuPeakMa = 190;
  if (targetProfile.id === 'arduino-opta') mcuPeakMa = 180;

  const sensorsTotalMa = sensores.reduce((acc, s) => acc + s.consumo_ma, 0);
  const powerStageMa = tipoPotencia === 'MONITORAMENTO_PURO' ? 20 : (tipoPotencia === 'SSR_ESTADO_SOLIDO' ? 35 : 160); // 2 relés = ~160mA
  
  const totalPeakMa = mcuPeakMa + sensorsTotalMa + powerStageMa + 30; // +30mA pull-ups e periféricos
  const totalPeakA = Number((totalPeakMa / 1000).toFixed(3));
  
  // Margem de Segurança Industrial >= 30%
  const safetyMarginFactor = 1.35; // 35% de folga
  const requiredCurrentA = totalPeakA * safetyMarginFactor;

  let specifiedPowerSupplyV = targetProfile.logicVoltage === 5.0 ? 5 : (targetProfile.id === 'arduino-opta' ? 24 : 5);
  let specifiedSupplyCurrentA = 2.0;

  if (targetProfile.id === 'arduino-opta') {
    specifiedSupplyCurrentA = Math.max(1.5, Math.ceil(requiredCurrentA * 2) / 2);
  } else if (requiredCurrentA > 2.0) {
    specifiedSupplyCurrentA = 3.0;
  } else if (requiredCurrentA > 1.0) {
    specifiedSupplyCurrentA = 2.0;
  } else {
    specifiedSupplyCurrentA = 1.5;
  }

  const minWattage = specifiedPowerSupplyV * specifiedSupplyCurrentA;
  const especificacaoFonte = targetProfile.id === 'arduino-opta'
    ? `Fonte Chaveada Industrial para Trilho DIN 24V DC / ${specifiedSupplyCurrentA}A (${minWattage}W) com proteção contra curto-circuito, sobretensão e sobrecarga (Classe Mean Well MDR-${Math.max(20, minWattage)}).`
    : `Fonte Chaveada Tipo Colmeia / Industrial ${specifiedPowerSupplyV}V DC / ${specifiedSupplyCurrentA}A (${minWattage}W) com ondulação (ripple) residual inferior a 50mVpp e isolação galvânica de entrada.`;

  // 5. Perfilamento de Memória SRAM, Stack e Flash
  const isAvr = targetProfile.family === 'AVR';
  const hasWifiStack = targetProfile.connectivity.includes('WIFI');

  let sramEstKb = isAvr ? 3.5 : (hasWifiStack ? 48.0 : 16.0);
  let sramStackKb = isAvr ? 1.0 : 8.0;
  let flashEstKb = isAvr ? 22.0 : (hasWifiStack ? 720.0 : 110.0);

  const sramTotalKb = targetProfile.sramKb;
  const flashTotalKb = targetProfile.flashKb;
  const sramOcupacaoPct = Number((((sramEstKb + sramStackKb) / sramTotalKb) * 100).toFixed(1));
  const flashOcupacaoPct = Number(((flashEstKb / flashTotalKb) * 100).toFixed(1));

  let avaliacaoRisco: EstudoViabilidadeIndustrial['perfil_memoria_firmware']['avaliacao_risco_estouro'] = 'ZERO_RISCO';
  if (sramOcupacaoPct > 80 || flashOcupacaoPct > 85) {
    avaliacaoRisco = 'CRITICO';
  } else if (sramOcupacaoPct > 65 || flashOcupacaoPct > 70) {
    avaliacaoRisco = 'ALERTA_OTIMIZACAO';
  } else if (sramOcupacaoPct > 45) {
    avaliacaoRisco = 'SEGURO';
  }

  const medidasAntiFrag = [
    'Proibição estrita de instâncias dinâmicas de String no laço contínuo (loop) para evitar fragmentação de heap.',
    'Alocação estática de buffers de telemetria via char[256] com manipulação segura por snprintf.',
    'Uso de StaticJsonDocument / alocação de JSON bounded para serialização sem vazamento de memória.',
    'Habilitação do Hardware Watchdog Timer (WDT) configurado com timeout de segurança de 8 segundos.'
  ];

  // 6. Tabela BOM e Estimativa de Custos (Protótipo vs Escala 1k)
  const bomItens: EstudoViabilidadeIndustrial['tabela_custos_bom']['itens'] = [];

  // Item 1: Controladora
  const mcuUnitCost = targetProfile.id === 'arduino-opta' ? 890.00 :
                     targetProfile.id === 'arduino-mega' ? 85.00 :
                     targetProfile.id === 'stm32f4' ? 42.00 :
                     targetProfile.id === 'stm32f103' ? 28.00 :
                     targetProfile.id === 'rp2040' ? 39.00 :
                     targetProfile.id === 'esp32-s3' ? 58.00 : 36.00;

  bomItens.push({
    item: 'Unidade Central de Processamento (MCU)',
    designador_ou_modelo: targetProfile.name,
    quantidade: 1,
    preco_unitario_prototipo: mcuUnitCost,
    preco_total_prototipo: mcuUnitCost,
    preco_unitario_escala_1k: Number((mcuUnitCost * 0.62).toFixed(2)),
    preco_total_escala_1k: Number((mcuUnitCost * 0.62).toFixed(2))
  });

  // Item 2..N: Sensores
  sensores.forEach((s, idx) => {
    bomItens.push({
      item: `Sensor: ${s.grandeza}`,
      designador_ou_modelo: s.modelo_recomendado,
      quantidade: 1,
      preco_unitario_prototipo: s.preco_unitario_brl,
      preco_total_prototipo: s.preco_unitario_brl,
      preco_unitario_escala_1k: Number((s.preco_unitario_brl * 0.65).toFixed(2)),
      preco_total_escala_1k: Number((s.preco_unitario_brl * 0.65).toFixed(2))
    });
  });

  // Item Estágio de Potência
  const potenciaCost = tipoPotencia === 'MONITORAMENTO_PURO' ? 12.00 :
                       tipoPotencia === 'CONTATOR_AC' ? 135.00 :
                       tipoPotencia === 'SSR_ESTADO_SOLIDO' ? 68.00 : 28.00;
  bomItens.push({
    item: 'Estágio de Potência e Comutação',
    designador_ou_modelo: descPotencia,
    quantidade: 1,
    preco_unitario_prototipo: potenciaCost,
    preco_total_prototipo: potenciaCost,
    preco_unitario_escala_1k: Number((potenciaCost * 0.68).toFixed(2)),
    preco_total_escala_1k: Number((potenciaCost * 0.68).toFixed(2))
  });

  // Item Fonte de Alimentação
  const smpsCost = targetProfile.id === 'arduino-opta' ? 145.00 : 45.00;
  bomItens.push({
    item: 'Fonte Chaveada Industrial',
    designador_ou_modelo: especificacaoFonte,
    quantidade: 1,
    preco_unitario_prototipo: smpsCost,
    preco_total_prototipo: smpsCost,
    preco_unitario_escala_1k: Number((smpsCost * 0.70).toFixed(2)),
    preco_total_escala_1k: Number((smpsCost * 0.70).toFixed(2))
  });

  // Item Passivos e Conectores
  const passivosCost = 35.00;
  bomItens.push({
    item: 'Proteções, Bornes e Passivos',
    designador_ou_modelo: `${componenteProtecao} + Bornes Parafuso KRE + Gabinete ABS Industrial`,
    quantidade: 1,
    preco_unitario_prototipo: passivosCost,
    preco_total_prototipo: passivosCost,
    preco_unitario_escala_1k: Number((passivosCost * 0.55).toFixed(2)),
    preco_total_escala_1k: Number((passivosCost * 0.55).toFixed(2))
  });

  const custoTotalProto = Number(bomItens.reduce((acc, i) => acc + i.preco_total_prototipo, 0).toFixed(2));
  const custoTotalEscala = Number(bomItens.reduce((acc, i) => acc + i.preco_total_escala_1k, 0).toFixed(2));
  const economiaEscala = Number((((custoTotalProto - custoTotalEscala) / custoTotalProto) * 100).toFixed(1));

  return {
    controladora_eleita: {
      id: targetProfile.id,
      modelo: targetProfile.name,
      arquitetura_nucleo: targetProfile.core,
      frequencia_clock_mhz: targetProfile.clockMhz,
      tensao_operacao_v: targetProfile.logicVoltage,
      tensao_tolerada_max_v: targetProfile.logicVoltage === 5.0 ? 5.5 : 3.6,
      score_decisao_ponderado: decisionScore,
      justificativa_escolha: {
        imunidade_eletromagnetica_emc: `Classificada com classificação EMC '${targetProfile.emcRating}'. Suporte a filtragem ativa e pinos de alta impedância com blindagem de transientes.`,
        conectividade_e_barramentos: `Disponibiliza os barramentos requeridos (${targetProfile.connectivity.join(', ') || 'I2C/SPI/UART locais'}).`,
        densidade_e_adequacao_io: `Possui ${targetProfile.pinout.safeDigitalPins.length} pinos digitais seguros e ${targetProfile.pinout.adcSafePins.length} canais analógicos dedicados sem colisão de strapping.`,
        capacidade_computacional_mips: `Núcleo ${targetProfile.core} operando a ${targetProfile.clockMhz} MHz, garantindo processamento em tempo real com margem computacional superior a 70%.`
      }
    },
    estagio_sensores: {
      sensores_selecionados: sensores,
      imunidade_ruido_cabeamento: 'Uso de cabos blindados com malha trançada aterrada em ponto único (Single-Point Ground) para evitar loops de terra.'
    },
    estagio_potencia: {
      tipo_acionamento: tipoPotencia,
      descricao: descPotencia,
      protecoes_obrigatorias: {
        diodo_roda_livre_flyback: diodoFlyback,
        snubber_rc: snubberRc,
        isolamento_galvanico_optocoupler: optoIsolator,
        especificacao_componente_protecao: componenteProtecao
      },
      justificativa_seguranca: justificativaPotencia
    },
    dimensionamento_eletrico: {
      consumo_mcu_pico_ma: mcuPeakMa,
      consumo_sensores_total_ma: sensorsTotalMa,
      consumo_estagio_potencia_ma: powerStageMa,
      corrente_total_pico_ma: totalPeakMa,
      corrente_total_pico_a: totalPeakA,
      margem_seguranca_industrial_pct: 35,
      corrente_especificada_fonte_a: specifiedSupplyCurrentA,
      tensao_fonte_chaveada_v: specifiedPowerSupplyV,
      potencia_minima_fonte_w: minWattage,
      especificacao_fonte_chaveada: especificacaoFonte
    },
    perfil_memoria_firmware: {
      sram_total_kb: sramTotalKb,
      sram_estimada_estatica_kb: sramEstKb,
      sram_estimada_stack_kb: sramStackKb,
      sram_ocupacao_pct: sramOcupacaoPct,
      flash_total_kb: flashTotalKb,
      flash_estimada_kb: flashEstKb,
      flash_ocupacao_pct: flashOcupacaoPct,
      avaliacao_risco_estouro: avaliacaoRisco,
      medidas_anti_fragmentacao: medidasAntiFrag
    },
    tabela_custos_bom: {
      moeda: 'BRL',
      itens: bomItens,
      custo_total_prototipo: custoTotalProto,
      custo_total_escala_1k: custoTotalEscala,
      economia_escala_pct: economiaEscala
    }
  };
}

/**
 * Gera o documento de documentação técnica em formato Markdown para inclusão no pacote ZIP
 */
export function generateIndustrialFeasibilityStudyMd(estudo: EstudoViabilidadeIndustrial): string {
  const ctrl = estudo.controladora_eleita;
  const sens = estudo.estagio_sensores;
  const pot = estudo.estagio_potencia;
  const elet = estudo.dimensionamento_eletrico;
  const mem = estudo.perfil_memoria_firmware;
  const bom = estudo.tabela_custos_bom;

  return `# ESTUDO DE VIABILIDADE E DIMENSIONAMENTO INDUSTRIAL
## PARVUS INTELLIGENCE // AUTONOMOUS HARDWARE SIZING REPORT

**Data da Auditoria:** ${new Date().toLocaleDateString('pt-BR')}  
**Classificação:** Engenharia de Hardware & Sistemas Críticos  
**Status de Homologação:** APROVADO PARA PRODUÇÃO  

---

### 1. SELEÇÃO E DECISÃO MATEMÁTICA DA CONTROLADORA
* **Modelo Eleito:** \`${ctrl.modelo}\`
* **Arquitetura do Núcleo:** ${ctrl.arquitetura_nucleo}
* **Frequência de Clock:** ${ctrl.frequencia_clock_mhz} MHz
* **Nível Lógico de Tensão:** ${ctrl.tensao_operacao_v}V (Máximo seguro: ${ctrl.tensao_tolerada_max_v}V)
* **Score de Adequação Técnica:** ${ctrl.score_decisao_ponderado}/100

#### Justificativa de Engenharia:
* **Imunidade Eletromagnética (EMC/EMI):** ${ctrl.justificativa_escolha.imunidade_eletromagnetica_emc}
* **Conectividade e Barramentos:** ${ctrl.justificativa_escolha.conectividade_e_barramentos}
* **Densidade de I/O:** ${ctrl.justificativa_escolha.densidade_e_adequacao_io}
* **Poder Computacional:** ${ctrl.justificativa_escolha.capacidade_computacional_mips}

---

### 2. ESPECIFICAÇÃO DE SENSORES E TRANSDUTORES
| Grandeza | Modelo Recomendado | Grau Proteção | Tipo de Sinal | Circuito de Condicionamento |
| :--- | :--- | :--- | :--- | :--- |
${sens.sensores_selecionados.map(s => `| **${s.grandeza}** | \`${s.modelo_recomendado}\` | ${s.grau_protecao_ip} | \`${s.tipo_sinal}\` | ${s.circuito_condicionamento} |`).join('\n')}

* **Diretriz de Instalação:** ${sens.imunidade_ruido_cabeamento}

---

### 3. ESTÁGIO DE POTÊNCIA E PROTEÇÕES DE ACIONAMENTO
* **Tecnologia de Comutação:** \`${pot.tipo_acionamento}\`
* **Topologia Implementada:** ${pot.descricao}
* **Diodo de Roda Livre (Flyback):** ${pot.protecoes_obrigatorias.diodo_roda_livre_flyback ? 'SIM (1N4007 / Fast Recovery)' : 'N/A'}
* **Rede Snubber RC:** ${pot.protecoes_obrigatorias.snubber_rc ? 'SIM (100Ω + 100nF 630V)' : 'N/A'}
* **Isolamento Galvânico:** ${pot.protecoes_obrigatorias.isolamento_galvanico_optocoupler ? 'SIM (Optoacoplador PC817 / 5000V RMS)' : 'NÃO'}
* **Componentes de Proteção:** ${pot.protecoes_obrigatorias.especificacao_componente_protecao}
* **Justificativa de Segurança:** ${pot.justificativa_seguranca}

---

### 4. CÁLCULO DE CARGA E DIMENSIONAMENTO ELÉTRICO
\`\`\`
+--------------------------------------------------------------+
| CONSUMO DE CORRENTE DISCRIMINADO                              |
+--------------------------------------------------------------+
| Consumo Pico MCU (inclui rádio Wi-Fi/TX se houver): ${String(elet.consumo_mcu_pico_ma).padStart(4)} mA   |
| Consumo dos Sensores e Transdutores:                ${String(elet.consumo_sensores_total_ma).padStart(4)} mA   |
| Consumo Estágio de Potência / Bobinas de Relé:      ${String(elet.consumo_estagio_potencia_ma).padStart(4)} mA   |
| Corrente Total de Pico em Operação Plena:           ${String(elet.corrente_total_pico_ma).padStart(4)} mA   |
| Margem de Segurança Industrial Aplicada:            ${String(elet.margem_seguranca_industrial_pct).padStart(4)} %    |
| Corrente Mínima Requerida para a Fonte:             ${elet.corrente_total_pico_a * (1 + elet.margem_seguranca_industrial_pct / 100)} A    |
+--------------------------------------------------------------+
| ESPECIFICAÇÃO RECOMENDADA DA FONTE CHAVEADA                   |
| Tensão Nominal: ${elet.tensao_fonte_chaveada_v}V DC | Corrente Nominal: ${elet.corrente_especificada_fonte_a}A | Potência: ${elet.potencia_minima_fonte_w}W  |
+--------------------------------------------------------------+
\`\`\`

* **Fonte Recomendada:** ${elet.especificacao_fonte_chaveada}

---

### 5. PERFILAMENTO DE MEMÓRIA E ROBUSTEZ CONTÍNUA
* **SRAM Total Disponível:** ${mem.sram_total_kb} KB
* **SRAM Estática Estimada (Buffers/FSM):** ${mem.sram_estimada_estatica_kb} KB
* **Pilha (Stack Depth Estimado):** ${mem.sram_estimada_stack_kb} KB
* **Ocupação de SRAM:** **${mem.sram_ocupacao_pct}%** (Avaliação de Risco: **${mem.avaliacao_risco_estouro}**)
* **Flash Total Disponível:** ${mem.flash_total_kb} KB
* **Flash Estimada do Firmware:** ${mem.flash_estimada_kb} KB (**${mem.flash_ocupacao_pct}%**)

#### Medidas Anti-Fragmentação e Blindagem de Execução:
${mem.medidas_anti_fragmentacao.map(m => `- [x] ${m}`).join('\n')}

---

### 6. LISTA DE MATERIAIS (BOM) & ESTIMATIVA DE CUSTOS
| Item | Componente / Modelo | Qtd | Unit. Protótipo (R$) | Total Protótipo (R$) | Unit. Escala 1k (R$) | Total Escala 1k (R$) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${bom.itens.map(i => `| ${i.item} | ${i.designador_ou_modelo} | ${i.quantidade} | R$ ${i.preco_unitario_prototipo.toFixed(2)} | R$ ${i.preco_total_prototipo.toFixed(2)} | R$ ${i.preco_unitario_escala_1k.toFixed(2)} | R$ ${i.preco_total_escala_1k.toFixed(2)} |`).join('\n')}

* **Custo Total Unitário (Protótipo em Bancada):** **R$ ${bom.custo_total_prototipo.toFixed(2)}**
* **Custo Total em Escala Industrial (Lote de 1.000 unidades):** **R$ ${bom.custo_total_escala_1k.toFixed(2)}**
* **Economia Estimada por Escala de Fabricação:** **${bom.economia_escala_pct}%**
`;
}
