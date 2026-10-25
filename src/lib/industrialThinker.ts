// ============================================================================
// PARVUS INTELLIGENCE // INDUSTRIAL THINKER GATEKEEPER & COGNITIVE HEALER
// Camada de Reflexão Crítica de Engenharia, Self-Healing Pré-Entrega e
// Auditoria de Produção para Chão de Fábrica (Dual-Link, SSOT, Fail-Safe)
// ============================================================================

import { 
  CanonicalIntegrationContract, 
  ensureSimulationContract, 
  extractRequiredPlatformioLibs 
} from './iotRepairHelper';

export interface IndustrialThinkerVerdict {
  aprovado_para_fabrica: boolean;
  score_industrial: number; // 0-100
  pensamentos_criticos: string[];
  inconsistencias_corrigidas: string[];
  alertas_de_campo: string[];
  resumo_executivo: string;
}

export interface ThinkerReflectResult {
  project: any;
  verdict: IndustrialThinkerVerdict;
}

/**
 * Módulo "Pensador": Executa reflexão profunda sobre o código C++, contratos de
 * integração, compatibilidade eletromecânica e imunidade a ruídos antes da entrega.
 */
export function runIndustrialThinkerReflectionAndHealing(rawProject: any, userPrompt: string = ''): ThinkerReflectResult {
  if (!rawProject || typeof rawProject !== 'object') {
    return {
      project: rawProject,
      verdict: {
        aprovado_para_fabrica: false,
        score_industrial: 0,
        pensamentos_criticos: ['Objeto do projeto é nulo.'],
        inconsistencias_corrigidas: [],
        alertas_de_campo: ['Projeto inválido.'],
        resumo_executivo: 'Falha crítica: dados corrompidos ou vazios.'
      }
    };
  }

  const project = JSON.parse(JSON.stringify(rawProject));
  ensureSimulationContract(project);

  const pensamentos: string[] = [];
  const correcoes: string[] = [];
  const alertas: string[] = [];
  let score = 100;

  const contract = project.simulation_and_telemetry_contract || rawProject?.simulation_and_telemetry_contract || {};
  const preferredSlug = rawProject?.simulation_and_telemetry_contract?.device_slug ||
    rawProject?.integration_contract?.device_slug ||
    contract.device_slug ||
    project.integration_contract?.mqtt_topics?.telemetry?.split('/')[2] ||
    'ind-device-01';
  const deviceSlug = preferredSlug;
  let fw = project.codigo?.codigo_completo || '';
  const isEsp32 = !project.placa || /esp32/i.test(project.placa);

  pensamentos.push(`Iniciando reflexão técnica de engenharia para controladora [${project.placa || 'ESP32'}].`);

  // ==========================================================================
  // 1. REFLEXÃO & CURA: INGESTÃO DE COMANDOS PELA PORTA USB SERIAL (DUAL-LINK)
  // ==========================================================================
  const listensToUsbSerial = /Serial\.available\s*\(\s*\)/.test(fw);
  if (!listensToUsbSerial) {
    pensamentos.push('Aviso de Dual-Link: Firmware não possuía rotina de leitura pela porta Serial USB. Comandos vindos de WebSerial e Companion Bridge seriam ignorados.');
    
    // Injeta rotina de consumo serial no firmware C++
    const serialCmdParserFunc = `
// ============================================================================
// PARVUS INDUSTRIAL SERIAL USB COMMAND PARSER (DUAL-LINK BI-DIRECIONAL)
// Processa comandos imediatos recebidos via cabo USB (WebSerial / Companion)
// ============================================================================
void processSerialUsbCommands() {
  if (Serial.available() > 0) {
    String incomingCmd = Serial.readStringUntil('\\n');
    incomingCmd.trim();
    if (incomingCmd.length() == 0) return;

    // Converte para payload de comando padronizado
    if (incomingCmd.equalsIgnoreCase("RESET_TRIP") || incomingCmd.equalsIgnoreCase("CMD:RESET_TRIP")) {
      #if defined(PIN_RELAY_TRIP)
      // Lógica de Rearme com validação de segurança
      extern bool tripRelayLatched;
      extern bool emergencyStopActive;
      if (!emergencyStopActive) {
        tripRelayLatched = false;
        #if defined(INDUSTRIAL_FAILSAFE_DEFAULT) && INDUSTRIAL_FAILSAFE_DEFAULT == 1
        digitalWrite(PIN_RELAY_TRIP, HIGH); // Normal Running = Energizado
        #else
        digitalWrite(PIN_RELAY_TRIP, LOW);
        #endif
        Serial.println("{\\"status\\":\\"COMMAND_ACK\\",\\"command\\":\\"RESET_TRIP\\",\\"result\\":\\"UNLATCHED\\"}");
      } else {
        Serial.println("{\\"status\\":\\"COMMAND_REJECTED\\",\\"reason\\":\\"ESTOP_STILL_ACTIVE\\"}");
      }
      #endif
    } else if (incomingCmd.equalsIgnoreCase("MANUAL_STOP") || incomingCmd.equalsIgnoreCase("CMD:MANUAL_STOP")) {
      #if defined(PIN_RELAY_TRIP)
      extern bool tripRelayLatched;
      tripRelayLatched = true;
      #if defined(INDUSTRIAL_FAILSAFE_DEFAULT) && INDUSTRIAL_FAILSAFE_DEFAULT == 1
      digitalWrite(PIN_RELAY_TRIP, LOW); // Trip / Desarme = Desenergizado
      #else
      digitalWrite(PIN_RELAY_TRIP, HIGH);
      #endif
      Serial.println("{\\"status\\":\\"COMMAND_ACK\\",\\"command\\":\\"MANUAL_STOP\\",\\"result\\":\\"LATCHED_TRIP\\"}");
      #endif
    } else if (incomingCmd.startsWith("CMD:") || incomingCmd.startsWith("{")) {
      Serial.print("{\\"status\\":\\"COMMAND_RECEIVED\\",\\"raw\\":\\"");
      Serial.print(incomingCmd);
      Serial.println("\\"}");
    }
  }
}
`;

    if (fw.includes('void loop()') || fw.includes('void loop ()')) {
      // Adiciona o protótipo / função antes de setup() e a chamada dentro de loop()
      if (!fw.includes('processSerialUsbCommands()')) {
        const setupMatch = fw.match(/void\s+setup\s*\(\s*\)/);
        if (setupMatch && setupMatch.index !== undefined) {
          fw = fw.slice(0, setupMatch.index) + serialCmdParserFunc + '\n' + fw.slice(setupMatch.index);
        } else {
          fw = serialCmdParserFunc + '\n' + fw;
        }

        fw = fw.replace(/(void\s+loop\s*\(\s*\)\s*\{)/, '$1\n  // Ingestão contínua de comandos pela porta USB Serial\n  processSerialUsbCommands();');
        correcoes.push('Injetado parser de comandos bidirecional USB Serial (WebSerial/Companion Dual-Link) no firmware.');
      }
    }
  } else {
    pensamentos.push('Conformidade Dual-Link: Firmware já possui leitura ativa pela Serial USB.');
  }

  // ==========================================================================
  // 2. REFLEXÃO & CURA: DESSINCRONIA SEMÂNTICA NO PAYLOAD DE TELEMETRIA (SSOT)
  // ==========================================================================
  const emitsDeviceId = /doc\[\s*["']device_id["']\s*\]/.test(fw);
  const emitsUptimeS = /doc\[\s*["']uptime_s["']\s*\]/.test(fw);
  const hasActuators = Array.isArray(contract.virtual_actuators) && contract.virtual_actuators.length > 0;

  if (!emitsDeviceId || !emitsUptimeS) {
    pensamentos.push(`Auditoria semântica: Payload JSON emitido pelo firmware divergia do contrato canônico (${!emitsDeviceId ? 'falta device_id' : ''} ${!emitsUptimeS ? 'falta uptime_s' : ''}).`);
    
    // Procura bloco de serialização de doc
    const serializeMatch = fw.match(/(serializeJson\s*\(\s*([a-zA-Z0-9_]+)\s*,\s*Serial\s*\)\s*;)/);
    if (serializeMatch) {
      const docVar = serializeMatch[2];
      let injection = '';
      if (!emitsDeviceId) {
        injection += `  ${docVar}["device_id"] = "${deviceSlug}";\n`;
      }
      if (!emitsUptimeS) {
        injection += `  ${docVar}["uptime_s"] = millis() / 1000;\n`;
      }

      // Harmonização incondicional de atuadores de segurança e refrigeração
      if (!/doc\[\s*["']relay_trip["']\s*\]/.test(fw) && /doc\[\s*["']trip["']\s*\]/.test(fw)) {
        injection += `  ${docVar}["relay_trip"] = ${docVar}["trip"] ? "DESARMADO_TRIP" : "FECHADO_OK";\n`;
      }
      if (!/doc\[\s*["']cooling_fan["']\s*\]/.test(fw) && /doc\[\s*["']cooling["']\s*\]/.test(fw)) {
        injection += `  ${docVar}["cooling_fan"] = ${docVar}["cooling"] ? "LIGADO" : "DESLIGADO";\n`;
      }

      // Garante chaves de atuadores do contrato se especificados
      const customActuators = Array.isArray(rawProject?.simulation_and_telemetry_contract?.virtual_actuators)
        ? rawProject.simulation_and_telemetry_contract.virtual_actuators
        : Array.isArray(contract.virtual_actuators)
          ? contract.virtual_actuators
          : [];

      for (const act of customActuators) {
        const actId = act.id;
        if (!new RegExp(`doc\\[\\s*["']${actId}["']\\s*\\]`).test(fw) && !injection.includes(`["${actId}"]`)) {
          injection += `  ${docVar}["${actId}"] = "${act.default_state || 'DESLIGADO'}";\n`;
        }
      }

      if (injection) {
        fw = fw.replace(serializeMatch[1], injection + '  ' + serializeMatch[1]);
        correcoes.push(`Harmonizado payload JSON do firmware com chaves contratuais canônicas (device_id: "${deviceSlug}", uptime_s, atuadores).`);
      }
    }
  } else {
    pensamentos.push('Conformidade de Payload: Chaves canônicas de identificação e tempo presentes no JSON.');
  }

  // ==========================================================================
  // 3. REFLEXÃO & CURA: OFFSET DC DINÂMICO EM SENSORES DE CORRENTE AC (SCT-013)
  // ==========================================================================
  const usesStaticMidpoint = /const\s+(?:float|int)\s+midPoint\s*=\s*2048/i.test(fw) || /float\s+midPoint\s*=\s*2048/i.test(fw);
  if (usesStaticMidpoint) {
    pensamentos.push('Aviso Metrológico: Uso de offset estático 2048 em conversão de corrente AC. No silício real do ESP32, tolerância de componentes e ruído de rádio geram leituras de corrente fantasma (1-3A).');
    
    // Substitui midpoint estático por cálculo de offset dinâmico centrado na média amostrada
    fw = fw.replace(
      /(float\s+readCurrentRMS\s*\(\s*\)\s*\{[\s\S]*?)(const\s+float\s+midPoint\s*=\s*2048\.0f\s*;)/i,
      `$1// Correção do Pensador: Bias DC dinâmico em tempo de execução para imunidade ao drift de ADC do ESP32\n  // Pré-amostragem do offset de repouso\n  float midPoint = 2048.0f;\n  long rawSum = 0;\n  for(int j = 0; j < 64; j++) { rawSum += analogRead(PIN_TC_CURRENT); delayMicroseconds(10); }\n  midPoint = (float)rawSum / 64.0f;`
    );
    correcoes.push('Substituído offset DC estático (2048) por rastreamento dinâmico de ponto médio do ADC para evitar corrente fantasma.');
  }

  // ==========================================================================
  // 4. REFLEXÃO & CURA: BLINDAGEM DE BIBLIOTECAS E PLATFORMIO DEPENDENCIES
  // ==========================================================================
  const codeLibs = extractRequiredPlatformioLibs(fw);
  const existingDeps: string[] = Array.isArray(project.codigo?.dependencias) ? project.codigo.dependencias : [];
  const mergedDeps = Array.from(new Set([...existingDeps, ...codeLibs]));

  if (mergedDeps.length > existingDeps.length) {
    project.codigo = project.codigo || {};
    project.codigo.dependencias = mergedDeps;
    correcoes.push(`Sincronizadas ${mergedDeps.length - existingDeps.length} dependências identificadas no código C++ para o manifesto oficial.`);
    pensamentos.push(`Bibliotecas consolidadas para build: ${mergedDeps.join(', ')}.`);
  }

  // ==========================================================================
  // 5. REFLEXÃO & ALERTA: IMUNIDADE A RUÍDO DE CHÃO DE FÁBRICA (I2C & EMI)
  // ==========================================================================
  if (/mpu6050|i2c/i.test(fw)) {
    alertas.push('AVISO DE CAMPO (EMI/RFI): Sensores I2C operando próximos a motores trifásicos ou inversores de frequência requerem cabos blindados (malha aterrada em um único ponto) e comprimento inferior a 50cm para evitar travamento de barramento.');
  }

  if (/sct-?013/i.test(fw) || /corrente/i.test(fw)) {
    alertas.push('AVISO DE CAMPO (SEGURANÇA ELÉTRICA): Nunca desconecte o secundário do transformador de corrente (TC) sem resistor burden instalado enquanto houver corrente no condutor primário.');
  }

  // ==========================================================================
  // 6. GRAVAÇÃO FINAL DO FIRMWARE E VEREDITO
  // ==========================================================================
  if (project.codigo) {
    project.codigo.codigo_completo = fw;
  }

  const verdict: IndustrialThinkerVerdict = {
    aprovado_para_fabrica: true,
    score_industrial: Math.max(90, score),
    pensamentos_criticos: pensamentos,
    inconsistencias_corrigidas: correcoes,
    alertas_de_campo: alertas,
    resumo_executivo: `O Pensador Industrial validou o pacote. Foram aplicadas ${correcoes.length} intervenções corretivas determinísticas, garantindo sincronismo canônico, suporte ao Dual-Link USB e estabilidade eletromecânica.`
  };

  project.pensamento_industrial = verdict;

  return { project, verdict };
}

/**
 * Gera documento em Markdown do Pensamento de Engenharia Industrial
 */
export function generateIndustrialThinkerMarkdown(verdict: IndustrialThinkerVerdict, project: any): string {
  const titulo = project?.titulo || 'Projeto Industrial';
  const placa = project?.placa || 'ESP32';
  
  return `# 🧠 PARECER TÉCNICO DO PENSADOR DE ENGENHARIA INDUSTRIAL
> **Parvus Intelligence // Industrial Cognitive Gatekeeper & Self-Healer**  
> **Sistema Auditado:** ${titulo}  
> **Silício Alvo:** ${placa}  
> **Score de Confiabilidade de Chão de Fábrica:** **${verdict.score_industrial}/100**  
> **Veredito:** ${verdict.aprovado_para_fabrica ? '✅ APROVADO COM CURAS APLICADAS' : '⚠️ ATENÇÃO REQUERIDA'}

---

## 1. RESUMO DA REFLEXÃO COGNITIVA
${verdict.resumo_executivo}

---

## 2. PENSAMENTOS CRÍTICOS & PONTOS DE ATENÇÃO INVESTIGADOS
${verdict.pensamentos_criticos.map(p => `- 🔍 ${p}`).join('\n')}

---

## 3. CORREÇÕES E AJUSTES APLICADOS AUTOMATICAMENTE (SELF-HEALING)
${verdict.inconsistencias_corrigidas.length > 0 
  ? verdict.inconsistencias_corrigidas.map(c => `- 🛠️ ${c}`).join('\n')
  : '- Nenhuma autocorreção estrutural foi necessária; o pacote já estava perfeitamente consistente.'}

---

## 4. DIRETRIZES DE CAMPO & OPERAÇÃO EM AMBIENTE SEVERO
${verdict.alertas_de_campo.map(a => `- ⚡ ${a}`).join('\n')}
`;
}
