// scripts/apply_quality_remediation.js
import fs from 'fs';
import path from 'path';

console.log('--- Aplicando Remediação das Diretrizes de Qualidade Parvus ---');

const repairHelperPath = path.resolve('src/lib/iotRepairHelper.ts');
let repairContent = fs.readFileSync(repairHelperPath, 'utf8').replace(/\r\n/g, '\n');

// 1. Atualizar regex de isScale para incluir 'scale'
repairContent = repairContent.replace(
  /const isScale = \/\\b\(balan\[çc\]a\|balan\[çc\]as\|pesagem\|c\[eé\]lula\\s\*de\\s\*carga\|celula\\s\*de\\s\*carga\|load\\s\*cell\|hx711\|strain\\s\*gauge\)\\b\/i\.test\(intentText\);/g,
  `const isScale = /\\b(balan[çc]a|balan[çc]as|pesagem|c[eé]lula\\s*de\\s*carga|celula\\s*de\\s*carga|load\\s*cell|hx711|strain\\s*gauge|scale)\\b/i.test(intentText);`
);

// 2. Atualizar bloco de atuadores quando compActuators.length === 0 para sintetizar atuador contextual por categoria
const actuatorElseOld = `    } else {
      const needsActuator = /\\b(rel[eé]|atuador|acionamento|comutar|ligar|desligar|ativar|controlar|bomba|valvula|v[aá]lvula|motor|fechadura|trava)\\b/i.test(intentText) ||
                            /\\bdigitalWrite\\s*\\(\\s*(?:PIN_RELE|RELAY|ACTUATOR|VALVE|PUMP|[0-9]+)\\b/i.test(code);
      if (needsActuator) {
        actuators.push({
          id: "rele_atuador_principal",
          label: "Relé de Controle Operacional",
          pin: "GPIO 16",
          states: ["DESLIGADO", "LIGADO"],
          default_state: "DESLIGADO",
          action_button_label: "Comutar Relé de Operação"
        });
      }
    }`;

const actuatorElseNew = `    } else {
      const category = detectDeviceCategory({ titulo: rawTitle, descricao: intentText });
      if (category === 'weather' || /\\b(clima|estufa|cooler|ventilador|aquecedor|temperatura)\\b/i.test(intentText)) {
        actuators.push({
          id: "cooler_termostato",
          label: "Exaustor / Cooler Termostático",
          pin: "GPIO 16",
          states: ["DESLIGADO", "LIGADO"],
          default_state: "DESLIGADO",
          action_button_label: "Comutar Exaustor"
        });
      } else if (category === 'medical' || /\\b(medico|médico|pressao|pressão|sistol|diastol|arterial|cardiac|bpm)\\b/i.test(intentText)) {
        actuators.push({
          id: "valvula_alivio",
          label: "Válvula Solenoide de Alívio",
          pin: "GPIO 16",
          states: ["ABERTA_ALIVIO", "FECHADA"],
          default_state: "ABERTA_ALIVIO",
          action_button_label: "Comutar Válvula"
        });
        actuators.push({
          id: "bomba_insuflacao",
          label: "Bomba de Ar Diafragma",
          pin: "GPIO 17",
          states: ["DESLIGADA", "INFLANDO"],
          default_state: "DESLIGADA",
          action_button_label: "Ligar/Desligar Bomba"
        });
      } else if (category === 'energy' || /\\b(energia|corrente|disjuntor|potencia)\\b/i.test(intentText)) {
        actuators.push({
          id: "rele_disjuntor_corte",
          label: "Relé Disjuntor de Proteção",
          pin: "GPIO 16",
          states: ["FECHADO_LIGADO", "ABERTO_DESARMADO"],
          default_state: "FECHADO_LIGADO",
          action_button_label: "Desarmar/Armar Disjuntor"
        });
      } else if (category === 'tank' || /\\b(tanque|nivel|nível|reservatorio|reservatório|bomba)\\b/i.test(intentText)) {
        actuators.push({
          id: "bomba_reservatorio",
          label: "Bomba de Enchimento do Reservatório",
          pin: "GPIO 16",
          states: ["DESLIGADA", "LIGADA"],
          default_state: "DESLIGADA",
          action_button_label: "Ligar/Desligar Bomba"
        });
      } else if (category === 'access' || /\\b(rfid|catraca|fechadura|trava|acesso)\\b/i.test(intentText)) {
        actuators.push({
          id: "trava_solenoide",
          label: "Solenoide da Trava de Acesso",
          pin: "GPIO 16",
          states: ["TRAVADA", "LIBERADA"],
          default_state: "TRAVADA",
          action_button_label: "Liberar Acesso"
        });
      } else {
        actuators.push({
          id: "rele_atuador_principal",
          label: "Relé de Controle Operacional",
          pin: "GPIO 16",
          states: ["DESLIGADO", "LIGADO"],
          default_state: "DESLIGADO",
          action_button_label: "Comutar Relé de Operação"
        });
      }
    }`;

if (repairContent.includes(actuatorElseOld)) {
  repairContent = repairContent.replace(actuatorElseOld, actuatorElseNew);
  console.log('✅ Atuadores contextuais por categoria física aplicados com sucesso.');
}

fs.writeFileSync(repairHelperPath, repairContent, 'utf8');
console.log('✅ iotRepairHelper.ts salvo.');
