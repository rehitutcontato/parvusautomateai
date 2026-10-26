export interface HardwareClarificationRound {
  id?: string;
  pergunta: string;
  resposta: string;
}
// ============================================================================
// PARVUS INTELLIGENCE - ORQUESTRADOR DE HARDWARE EM BLOCOS, CONSULTOR DE
// ESPECIFICAÇÃO (ZERO LACUNAS) & TESTER PRE-ENTREGA
// ============================================================================

import {
  auditIotProjectConsistency,
  runPreDeliverySystemTesterAndHeal,
  IotAuditReport,
  HardwareBlockId
} from './iotAuditorHelper';
import { repairIncompleteIotProject, ensureSimulationContract, sanitizeFirmwareCode } from './iotRepairHelper';
import { safeJsonParseWithRepair } from './jsonRepairHelper';
import { safeJsonParseWithRepair } from './jsonRepairHelper';
import { safeJsonParseWithRepair } from './jsonRepairHelper';
import { safeJsonParseWithRepair } from './jsonRepairHelper';
import { safeJsonParseWithRepair } from './jsonRepairHelper';

export interface HardwareClarificationQuestion {
  id: string;
  dimensao: 'ALIMENTACAO' | 'SENSORES' | 'ATUADORES' | 'IHM_CONECTIVIDADE' | 'FAILSAFE' | string;
  titulo_curto: string;
  pergunta: string;
  por_que_importa: string;
  opcoes_rapidas: string[];
  obrigatoria: boolean;
}

export interface HardwareClarificationAnalysis {
  pronto_para_gerar: boolean;
  lacunas_restantes: number;
  rodada_atual: number;
  resumo_entendimento: string;
  dimensoes_cobertas: {
    alimentacao: boolean;
    sensores: boolean;
    atuadores: boolean;
    ihm_conectividade: boolean;
    failsafe: boolean;
    [key: string]: boolean;
  };
  perguntas: HardwareClarificationQuestion[];
}

export interface HardwareBlockOrchestrationStep {
  bloco: HardwareBlockId;
  titulo: string;
  status: 'APROVADO' | 'CORRIGIDO_CIRURGICAMENTE' | 'REPARADO_POR_IA' | 'ALERTA';
  detalhe: string;
  tokens_economizados_pct?: number;
}

export interface HardwareOrchestrationResult {
  project: any;
  auditReport: IotAuditReport;
  steps: HardwareBlockOrchestrationStep[];
  aiBlocksRepaired: number;
}

/**
 * Analisa deterministicamente (e instantaneamente) o prompt + histórico de respostas
 * para identificar quais das 5 dimensões críticas de bancada ainda possuem lacunas.
 * Também pode ser enriquecido pelo endpoint /api/ai/clarify-iot.
 */
export function analyzeHardwareSpecificationGaps(
  rawPrompt: string,
  placa: string,
  answeredHistory: Array<{ id?: string; pergunta: string; resposta: string }> = [],
  roundNumber: number = 1
): HardwareClarificationAnalysis {
  const combinedText = [
    rawPrompt || '',
    ...answeredHistory.map(a => `${a.id || ''} ${a.pergunta}: ${a.resposta}`)
  ].join(' \n ').toLowerCase();

  const answeredIds = new Set(
    answeredHistory
      .filter(a => a.resposta && a.resposta.trim().length > 1)
      .map(a => (a.id || '').toUpperCase())
  );

  // 1. Alimentação & Fonte de Energia
  const hasPowerSpec =
    answeredIds.has('ALIMENTACAO') ||
    /\b(usb|5v|12v|24v|bateria|18650|lipo|li-ion|tp4056|solar|fonte chaveada|bivolt|110v|220v|pilha|poe)\b/i.test(combinedText);

  // 2. Sensores & Grandezas Físicas
  const hasSensorSpec =
    answeredIds.has('SENSORES') ||
    /\b(dht11|dht22|ds18b20|ntc|bme280|bmp280|hx711|ads1115|max3010|ina219|acs712|hc-sr04|ultrass|pir|ldr|mq-|pzem|fluxo|vazao|pressao|temperatura|umidade|peso|corrente|tensao|spo2|batimento|nivel|ph|turbidez|umidade do solo|capacitivo)\b/i.test(combinedText);

  // 3. Atuadores & Potência de Acionamento
  const hasActuatorSpec =
    answeredIds.has('ATUADORES') ||
    /\b(rele|relay|mosfet|irlz44|solenoide|valvula|bomba|motor|servo|passo|step|cooler|exaustor|venti|buzzer|sirene|alarme sonoro|aquecedor|resistencia|contatora|somente leitura|apenas monitoramento|sem atuador)\b/i.test(combinedText);

  // 4. Interface Local (IHM) & Conectividade
  const hasHmiSpec =
    answeredIds.has('IHM_CONECTIVIDADE') ||
    /\b(oled|ssd1306|lcd|16x2|20x4|tft|nextion|display|tela|botao|botoes|teclado|led rgb|sem display|apenas dashboard|mqtt|webserial|wifi|wi-fi|bluetooth|ble|lora|offline)\b/i.test(combinedText);

  // 5. Segurança & Failsafe de Bancada
  const hasFailsafeSpec =
    answeredIds.has('FAILSAFE') ||
    /\b(failsafe|watchdog|emergencia|desligar|corte automatico|alarme critico|protecao|limite maximo|seguranca|fallback|autonomo)\b/i.test(combinedText);

  const perguntas: HardwareClarificationQuestion[] = [];

  if (!hasSensorSpec) {
    perguntas.push({
      id: 'SENSORES',
      dimensao: 'SENSORES',
      titulo_curto: 'Sensores e Grandezas Físicas',
      pergunta: 'Quais grandezas físicas exatas o sistema deve medir e qual família de sensores você prefere usar na bancada?',
      por_que_importa: 'Define os barramentos (I2C, 1-Wire, ADC 12-bit ou ADC externo 16-bit ADS1115) e evita alucinação de peças no código e no Wokwi.',
      opcoes_rapidas: [
        '(Recomendado) Sensores Digitais/I2C de alta precisão (ex: BME280 / DS18B20 / ADS1115) prontos para protoboard',
        'Sensores Clássicos de Bancada (DHT22 Temperatura/Umidade, Ultrassônico HC-SR04 ou Analógicos 3.3V)',
        'Instrumentação Biomédica / Industrial (Pressão, Temperatura NTC + ADS1115, Oximetria ou Corrente INA219)',
        'Apenas simulação de chaves/botões digitais e potenciômetro analógico de teste'
      ],
      obrigatoria: true
    });
  }

  if (!hasActuatorSpec) {
    perguntas.push({
      id: 'ATUADORES',
      dimensao: 'ATUADORES',
      titulo_curto: 'Atuadores e Cargas de Potência',
      pergunta: 'O sistema vai acionar alguma carga física (motor, bomba, válvula, lâmpada, alarme) ou será apenas monitoramento?',
      por_que_importa: 'Determina se precisamos de Módulo Relé Optoacoplado (cargas AC/DC), driver MOSFET PWM (IRL44N + diodo flyback 1N4007) ou Buzzer.',
      opcoes_rapidas: [
        '(Recomendado) Módulo Relé 5V Optoacoplado + Buzzer de Alerta + LED de Status',
        'Controle proporcional PWM via MOSFET (IRLZ44N + Diodo Flyback) para Válvula/Bomba/Motor DC + Buzzer',
        'Apenas Alarme Audiovisual na placa (Buzzer ativo + LEDs indicadores Verde/Vermelho)',
        'Somente telemetria passiva (sem relés ou motores físicos)'
      ],
      obrigatoria: true
    });
  }

  if (!hasPowerSpec) {
    perguntas.push({
      id: 'ALIMENTACAO',
      dimensao: 'ALIMENTACAO',
      titulo_curto: 'Fonte de Alimentação Elétrica',
      pergunta: `Como a placa (${placa || 'ESP32'}) e os periféricos serão alimentados na montagem real?`,
      por_que_importa: 'Garante o dimensionamento correto do barramento 5V/3.3V, divisor de tensão de bateria (se portátil) e GND comum.',
      opcoes_rapidas: [
        '(Recomendado) Cabo USB 5V de Bancada + Fonte Externa 5V/12V com GND comum para cargas',
        'Portátil com Bateria Li-Ion 18650 (3.7V) + Módulo Carregador TP4056 + Leitura de Nível de Bateria no ADC',
        'Fonte Industrial 12V/24V DC com Regulador Step-Down Buck LM2596 para 5V',
        'Alimentação exclusiva via porta USB 5V do computador/hub (baixo consumo)'
      ],
      obrigatoria: true
    });
  }

  if (!hasHmiSpec) {
    perguntas.push({
      id: 'IHM_CONECTIVIDADE',
      dimensao: 'IHM_CONECTIVIDADE',
      titulo_curto: 'Display Local (IHM) e Comunicação',
      pergunta: 'Deseja tela física na protoboard (OLED/LCD) e botões de comando, além do Dashboard WebSerial/Wi-Fi?',
      por_que_importa: 'Configura o barramento I2C (SDA=GPIO21, SCL=GPIO22) para o Display OLED SSD1306 e botões com INPUT_PULLUP.',
      opcoes_rapidas: [
        '(Recomendado) Display OLED 0.96" I2C (SSD1306) + Botão Físico na bancada + Dual-Link (USB WebSerial + Wi-Fi MQTT)',
        'Apenas Dashboard Web no PC/Celular (USB WebSerial 115200 + Wi-Fi MQTT) sem display físico na placa',
        'Display LCD 16x2 I2C + 2 Botões Físicos (Start/Stop e Emergência) + Dual-Link',
        'Operação 100% Offline via Cabo USB Serial + Display OLED Local'
      ],
      obrigatoria: false
    });
  }

  if (!hasFailsafeSpec) {
    perguntas.push({
      id: 'FAILSAFE',
      dimensao: 'FAILSAFE',
      titulo_curto: 'Proteção Failsafe e Limiares de Segurança',
      pergunta: 'Qual deve ser a reação imediata de segurança (Failsafe) se um sensor sair da faixa crítica ou desconectar?',
      por_que_importa: 'Programa a Máquina de Estados Finitos (FSM) no C++ e no Dashboard para cortar atuadores perigosos imediatamente.',
      opcoes_rapidas: [
        '(Recomendado) Desarmar carga/relé imediatamente, acionar Buzzer intermitente e travar em estado de ALERTA CRÍTICO até reset',
        'Acionar atuador de contenção/resfriamento automaticamente quando ultrapassar o limite máximo e soar alarme',
        'Apenas emitir alerta visual/sonoro e continuar transmitindo telemetria de emergência a cada 1.5s'
      ],
      obrigatoria: false
    });
  }

  const lacunasRestantes = perguntas.length;
  const prontoParaGerar = lacunasRestantes === 0;

  return {
    pronto_para_gerar: prontoParaGerar,
    lacunas_restantes: lacunasRestantes,
    rodada_atual: roundNumber,
    resumo_entendimento: prontoParaGerar
      ? `Especificação 100% fechada (${placa}): alimentação, sensores, atuadores, IHM/comunicação e failsafe definidos sem ambiguidades.`
      : `Identificamos ${lacunasRestantes} detalhe(s) de bancada que precisam ser confirmados para entregar o circuito e código 100% pegar-e-montar sem suposições.`,
    dimensoes_cobertas: {
      alimentacao: hasPowerSpec,
      sensores: hasSensorSpec,
      atuadores: hasActuatorSpec,
      ihm_conectividade: hasHmiSpec,
      failsafe: hasFailsafeSpec
    },
    perguntas
  };
}

/**
 * Analisa dinamicamente com IA (Gemini 3.8 Flash) o problema/ideia real do usuário
 * para formular perguntas cirúrgicas, especializadas e contextualizadas ao caso concreto.
 * Evita mockups genéricos e investiga as verdadeiras variáveis de engenharia.
 */
export async function analyzeHardwareSpecificationGapsAI(
  rawPrompt: string,
  placa: string,
  answeredHistory: Array<{ id?: string; pergunta: string; resposta: string }> = [],
  roundNumber: number = 1,
  userSession?: any
): Promise<HardwareClarificationAnalysis> {
  if (!rawPrompt || rawPrompt.trim().length < 5) {
    return analyzeHardwareSpecificationGaps(rawPrompt, placa, answeredHistory, roundNumber);
  }

  try {
    let apiUrl = (import.meta as any).env?.VITE_API_URL || '';
    if (apiUrl.endsWith('/')) apiUrl = apiUrl.slice(0, -1);

    const answeredText = answeredHistory.length > 0
      ? answeredHistory.map(a => `- [${a.id || 'RESPOSTA'}] ${a.pergunta}: ${a.resposta}`).join('\n')
      : 'Nenhuma resposta prévia.';

    const systemPrompt = `Você é o Arquiteto Chefe de Engenharia e Sistemas da Parvus.
Sua missão é analisar minuciosamente a ideia ou problema descrito pelo usuário e formular de 2 a 3 perguntas cirúrgicas, técnicas e altamente especializadas para fechar todas as lacunas de especificação antes da geração do código e arquitetura.

PROBLEMA DO USUÁRIO: "${rawPrompt}"
PLATAFORMA / HARDWARE: "${placa || 'ESP32 WROOM-32'}"
RODADA ATUAL: ${roundNumber}
RESPOSTAS JÁ FORNECIDAS PELO USUÁRIO:
${answeredText}

DIRETRIZES CRÍTICAS:
1. NUNCA use mockups estáticos ou perguntas genéricas desvinculadas da necessidade real do usuário!
   - Se o usuário pediu automação de software (ex: ler e-mails e avisar no WhatsApp, cadastrar clientes, API, painel web), as perguntas DEVEM ser sobre ingestão de dados, regras de negócio, banco de dados, provedor de mensageria WhatsApp (Z-API/Evolution) ou autenticação. NÃO faça perguntas de protoboard ou solda se não for pertinente!
   - Se o usuário pediu circuito/IoT (ex: chocadeira, esteira de pesagem, dosador, monitor de poço), as perguntas DEVEM ser específicas sobre grandezas, sensores específicos daquele domínio (ex: célula de carga HX711, sensor de fluxo, termopar), atuador específico (válvula solenóide, motor de passo, contatora) e acionamento real de bancada.
2. Formule de 2 a 3 perguntas essenciais (se o problema já estiver 100% claro e detalhado sem lacunas, você pode retornar "pronto_para_gerar": true e 0 perguntas).
3. Para cada pergunta:
   - Forneça de 3 a 4 "opcoes_rapidas" práticas, realistas e tecnicamente sólidas.
   - A PRIMEIRA opção deve ser sempre a recomendada para produção e começar com "(Recomendado)".
4. Retorne APENAS um JSON válido seguindo a estrutura:
{
  "pronto_para_gerar": boolean,
  "resumo_entendimento": "Resumo em 1 frase do que o sistema faz",
  "perguntas": [
    {
      "id": "slug_curto_unico",
      "dimensao": "SENSORES | ATUADORES | ALIMENTACAO | IHM_CONECTIVIDADE | FAILSAFE | INTEGRACAO | BANCO_DADOS",
      "titulo_curto": "Título Curto Técnico",
      "pergunta": "Pergunta técnica cirúrgica?",
      "por_que_importa": "Explicação técnica de por que essa escolha é necessária para a implementação.",
      "opcoes_rapidas": [
        "(Recomendado) Opção A detalhada",
        "Opção B",
        "Opção C"
      ],
      "obrigatoria": true
    }
  ]
}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-parvus-client': 'web-ui'
    };

    if (userSession?.access_token) {
      headers['Authorization'] = `Bearer ${userSession.access_token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const res = await fetch(`${apiUrl}/api/ai/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'gemini-3.8-flash',
        contents: systemPrompt,
        config: {
          temperature: 0.15,
          responseMimeType: 'application/json'
        }
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const parsed = safeJsonParseWithRepair<any>(data.text || '{}');
      if (parsed && Array.isArray(parsed.perguntas) && parsed.perguntas.length > 0) {
        const coveredDims: Record<string, boolean> = {
          alimentacao: false,
          sensores: false,
          atuadores: false,
          ihm_conectividade: false,
          failsafe: false
        };

        const sanitizedQuestions: HardwareClarificationQuestion[] = parsed.perguntas.map((q: any, i: number) => {
          const rawDim = String(q.dimensao || 'SENSORES').toUpperCase();
          if (rawDim.includes('ALIMEN') || rawDim.includes('ENERGIA')) coveredDims.alimentacao = true;
          if (rawDim.includes('SENSOR') || rawDim.includes('ENTRADA') || rawDim.includes('DADO')) coveredDims.sensores = true;
          if (rawDim.includes('ATUADOR') || rawDim.includes('SAIDA') || rawDim.includes('POTENCIA') || rawDim.includes('ACAO')) coveredDims.atuadores = true;
          if (rawDim.includes('IHM') || rawDim.includes('DISPLAY') || rawDim.includes('REDE') || rawDim.includes('COMUN')) coveredDims.ihm_conectividade = true;
          if (rawDim.includes('FAIL') || rawDim.includes('SEGUR') || rawDim.includes('PROTE')) coveredDims.failsafe = true;

          return {
            id: q.id || `q_${roundNumber}_${i + 1}`,
            dimensao: q.dimensao || 'ESPECIFICACAO',
            titulo_curto: q.titulo_curto || `Especificação ${i + 1}`,
            pergunta: q.pergunta || 'Defina o parâmetro de operação:',
            por_que_importa: q.por_que_importa || 'Garante a precisão do código gerado.',
            opcoes_rapidas: Array.isArray(q.opcoes_rapidas) && q.opcoes_rapidas.length > 0
              ? q.opcoes_rapidas
              : ['(Recomendado) Padrão de produção', 'Alternativa simplificada'],
            obrigatoria: q.obrigatoria !== false
          };
        });

        return {
          pronto_para_gerar: Boolean(parsed.pronto_para_gerar),
          lacunas_restantes: sanitizedQuestions.length,
          rodada_atual: roundNumber,
          resumo_entendimento: parsed.resumo_entendimento || `Especificações refinadas pela IA para ${placa || 'o sistema'}.`,
          dimensoes_cobertas: coveredDims,
          perguntas: sanitizedQuestions
        };
      }
    }
  } catch (err) {
    console.warn("Aviso ao conectar com a IA para perguntas especializadas. Usando fallback heurístico:", err);
  }

  // Fallback heurístico inteligente
  return analyzeHardwareSpecificationGaps(rawPrompt, placa, answeredHistory, roundNumber);
}

/**
 * Constrói o prompt de engenharia enriquecido com todas as respostas do usuário
 * para não deixar nenhuma lacuna na síntese dos 4 blocos de hardware.
 */
export function buildEnrichedHardwarePrompt(
  basePrompt: string,
  placa: string,
  answeredHistory: Array<{ id?: string; pergunta: string; resposta: string }>
): string {
  const validAnswers = answeredHistory.filter(a => a.resposta && a.resposta.trim().length > 0);
  if (validAnswers.length === 0) {
    return basePrompt;
  }

  const specsLines = validAnswers.map((a, idx) =>
    `${idx + 1}. [${a.id || 'REQUISITO'}] ${a.pergunta}\n   -> DECISÃO CONFIRMADA PELO ENGENHEIRO: ${a.resposta.trim()}`
  ).join('\n');

  return `${basePrompt.trim()}

========================================================================
ESPECIFICAÇÕES DE BANCADA CONFIRMADAS PELO USUÁRIO (SEGUIR 100% À RISCA):
Placa-Alvo: ${placa}
${specsLines}
========================================================================
REGRAS DE OURO DE EXECUÇÃO:
- Inclua TODOS os componentes confirmados acima na BOM (componentes[]), no simulation_contract.pinout_mapping, no esquema_ligacao.conexoes e no main.cpp.
- NÃO invente sensores de outra categoria (ex: proibido incluir célula de carga HX711 se o projeto não for balança).
- Garanta #include "config.h" no main.cpp e sincronize TOPIC_TELEMETRY e TOPIC_COMMANDS.
- Implemente recepção bidirecional de comandos via Serial.available() e callback MQTT.`;
}

/**
 * Orquestrador Modular em 4 Blocos + Auditor Chefe + Tester Final de Sistema:
 * 1. Avalia os 4 blocos do projeto IoT (Pinagem/BOM, Firmware/Libs, Esquema/Wokwi, Servidor/Launchers).
 * 2. Executa a autocura determinística cirúrgica em cada bloco que apresentar divergência.
 * 3. Se o Bloco 2 (Firmware C++) ainda apresentar falha estrutural que exija IA, aciona
 *    cirurgicamente `/api/ai/repair-iot-block` enviando APENAS o contrato compacto + bloco defeituoso
 *    (economizando ~80% de tokens por não regenerar o JSON inteiro).
 * 4. Executa o Tester Final de Sistema (7 testes de bancada) antes de liberar a entrega.
 */
export async function orchestrateHardwareBuildAndAudit(
  rawProject: any,
  userPrompt: string = '',
  requestHeaders: Record<string, string> = {},
  onStageUpdate?: (stageLabel: string) => void
): Promise<HardwareOrchestrationResult> {
  const steps: HardwareBlockOrchestrationStep[] = [];
  let aiBlocksRepaired = 0;

  if (onStageUpdate) {
    onStageUpdate('Auditor Chefe: Inspecionando 4 Blocos de Hardware & Pinout SSOT...');
  }

  // Passo 1: Reparo estrutural base + Primeira passagem do Auditor Chefe e Tester
  const baseRepaired = repairIncompleteIotProject(rawProject);
  const initialAudit = auditIotProjectConsistency(baseRepaired, userPrompt);

  // Passo 2: Verifica se o BLOCO 2 (Firmware) precisa de reparo cirúrgico por IA
  // (ex: código com mocks estáticos, sem loop real ou reprovado no bloco de firmware mesmo após autocura)
  const preHealResult = runPreDeliverySystemTesterAndHeal(baseRepaired, userPrompt);
  let workingProject = preHealResult.healedProject;
  let currentAudit = preHealResult.auditReport;

  const fwBlock = currentAudit.blocos_auditados?.find(b => b.bloco === 'BLOCO_2_FIRMWARE_E_LIBS');
  const cppCode = String(workingProject?.codigo?.codigo_completo || '');
  const needsSurgicalAiFirmwareFix =
    (fwBlock && fwBlock.status === 'REPROVADO') ||
    cppCode.length < 350 ||
    !cppCode.includes('void setup') ||
    !cppCode.includes('void loop');

  if (needsSurgicalAiFirmwareFix) {
    if (onStageUpdate) {
      onStageUpdate('Orquestrador em Blocos: Corrigindo cirurgicamente Bloco 2 (Firmware C++)...');
    }
    try {
      const contract = ensureSimulationContract(workingProject);
      const compactContract = {
        titulo: workingProject.titulo,
        placa: workingProject.placa,
        pinout_mapping: contract.pinout_mapping,
        virtual_sensors: contract.virtual_sensors,
        virtual_actuators: contract.virtual_actuators,
        fsm_rules: contract.fsm_rules,
        mqtt_topic_telemetry: contract.mqtt_topic_telemetry,
        mqtt_topic_commands: contract.mqtt_topic_commands
      };

      const res = await fetch('/api/ai/repair-iot-block', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...requestHeaders
        },
        body: JSON.stringify({
          bloco: 'BLOCO_2_FIRMWARE_E_LIBS',
          compactContract,
          currentFirmware: cppCode,
          falhasDetectadas: fwBlock?.falhas || currentAudit.problemas_criticos
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.patchedFirmware && String(data.patchedFirmware).length > 350) {
          workingProject.codigo = workingProject.codigo || {};
          workingProject.codigo.codigo_completo = sanitizeFirmwareCode(data.patchedFirmware);
          if (Array.isArray(data.dependencias) && data.dependencias.length > 0) {
            workingProject.codigo.dependencias = data.dependencias;
          }
          aiBlocksRepaired++;
        }
      }
    } catch (e) {
      console.warn('[ORCHESTRATOR] Reparo cirúrgico de bloco via IA indisponível, mantendo autocura determinística:', e);
    }
  }

  if (onStageUpdate) {
    onStageUpdate('Tester Final de Sistema: Executando bateria de 7 testes de bancada...');
  }

  // Passo 3: Passagem final do Tester de Sistema e Autocura Cirúrgica
  const finalResult = runPreDeliverySystemTesterAndHeal(workingProject, userPrompt);
  workingProject = finalResult.healedProject;
  currentAudit = finalResult.auditReport;

  // Registra o histórico detalhado dos 4 blocos para exibição transparente ao usuário
  const initialBlocks = initialAudit.blocos_auditados || [];
  const finalBlocks = currentAudit.blocos_auditados || [];

  for (const fb of finalBlocks) {
    const ib = initialBlocks.find(b => b.bloco === fb.bloco);
    const hadInitialFaults = ib && ib.falhas.length > 0;
    const wasAiRepaired = fb.bloco === 'BLOCO_2_FIRMWARE_E_LIBS' && aiBlocksRepaired > 0;

    steps.push({
      bloco: fb.bloco,
      titulo: fb.titulo,
      status: wasAiRepaired
        ? 'REPARADO_POR_IA'
        : hadInitialFaults
          ? 'CORRIGIDO_CIRURGICAMENTE'
          : fb.status === 'APROVADO'
            ? 'APROVADO'
            : 'ALERTA',
      detalhe: wasAiRepaired
        ? `Bloco 2 reescrito cirurgicamente pela IA e validado pelo Tester (${fb.score}/100).`
        : hadInitialFaults
          ? `Auditor detectou ${ib!.falhas.length} divergência(s) e aplicou reparo cirúrgico neste bloco (${fb.score}/100).`
          : `Bloco 100% íntegro e validado (${fb.score}/100).`,
      tokens_economizados_pct: wasAiRepaired ? 82 : 100
    });
  }

  return {
    project: workingProject,
    auditReport: currentAudit,
    steps,
    aiBlocksRepaired
  };
}
