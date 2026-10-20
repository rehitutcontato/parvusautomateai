// scripts/apply_quality_remediation.js
// Executa as correções de qualidade e conformidade industrial de ponta a ponta
import fs from 'fs';
import path from 'path';

console.log('--- Aplicando Remediação das Diretrizes de Qualidade Parvus ---');

// 1. Atualizar src/lib/iotRepairHelper.ts
const repairHelperPath = path.resolve('src/lib/iotRepairHelper.ts');
let repairContent = fs.readFileSync(repairHelperPath, 'utf8').replace(/\r\n/g, '\n');

// 1.1 Garantir que na extração de contrato para Balança HX711, pinout inclua DT e SCK e Botão de Tara
const scaleSensorsHook = `    sensors.push({
      id: "adc_counts",
      label: "Leitura Bruta do Conversor ADC (Counts)",
      sensor_hardware: "HX711 ADC Diferencial 24-Bit",
      unit: "counts",
      min: 800000,
      max: 1600000,
      step: 100,
      default_value: 842100,
      nominal_min: 820000,
      nominal_max: 1550000,
      physical_principle: "Amostragem analógica sigma-delta com filtragem digital em 10 SPS"
    });`;

const scalePinoutInjection = `${scaleSensorsHook}

    // Injeção determinística de pinagem da balança HX711 e Botão de Tara
    const dtPin = pinDefines['LOADCELL_DOUT_PIN'] ? \`GPIO \${pinDefines['LOADCELL_DOUT_PIN']}\` : "GPIO 19";
    const sckPin = pinDefines['LOADCELL_SCK_PIN'] ? \`GPIO \${pinDefines['LOADCELL_SCK_PIN']}\` : "GPIO 18";
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "VCC",
      mcu_pin: "3V3",
      signal_type: "POWER",
      wire_color_hex: "#ef4444",
      notes: "Alimentação regulada de 3.3V"
    });
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "GND",
      mcu_pin: "GND",
      signal_type: "GROUND",
      wire_color_hex: "#475569",
      notes: "Terra comum"
    });
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "DT",
      mcu_pin: dtPin,
      signal_type: "DIGITAL",
      wire_color_hex: "#00d4ff",
      notes: "Linha de dados seriais de 24 bits (Data Output)"
    });
    pinout.push({
      component_name: "Célula HX711 5kg",
      component_pin: "SCK",
      mcu_pin: sckPin,
      signal_type: "DIGITAL",
      wire_color_hex: "#00ff88",
      notes: "Pulso de clock serial para amostragem"
    });
    pinout.push({
      component_name: "Botão de Tara",
      component_pin: "TARE",
      mcu_pin: "GPIO 4",
      signal_type: "DIGITAL",
      wire_color_hex: "#c084fc",
      notes: "Botão de calibração de tara com pull-up interno"
    });`;

if (repairContent.includes(scaleSensorsHook) && !repairContent.includes('Célula HX711 5kg')) {
  repairContent = repairContent.replace(scaleSensorsHook, scalePinoutInjection);
  console.log('✅ Injeção de pinout DT/SCK para HX711 aplicada em iotRepairHelper.ts');
}

// 1.2 Garantir que fallback de atuadores não injete relé fantasma quando não solicitado
const ghostRelayOld = `    } else {
      actuators.push({
        id: "rele_atuador_principal",
        label: "Relé de Controle Operacional",
        pin: "GPIO 16",
        states: ["DESLIGADO", "LIGADO"],
        default_state: "DESLIGADO",
        action_button_label: "Comutar Relé de Operação"
      });
    }`;

const ghostRelayFixed = `    } else {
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

if (repairContent.includes(ghostRelayOld)) {
  repairContent = repairContent.replace(ghostRelayOld, ghostRelayFixed);
  console.log('✅ Eliminação de relé fantasma quando não requisitado aplicada');
}

// 1.3 Garantir que fallback de pinout respeite I2C vs 1-Wire vs Analógico
const fallbackPinoutOld = `      sensors.forEach((s, idx) => {
        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "VCC",
          mcu_pin: s.sensor_hardware.includes('HC-SR04') || s.sensor_hardware.includes('5V') ? '5V' : '3V3',
          signal_type: "POWER",
          wire_color_hex: "#ff3366",
          notes: "Alimentação regulada"
        });
        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "GND",
          mcu_pin: "GND",
          signal_type: "GROUND",
          wire_color_hex: "#475569",
          notes: "Referência de terra comum"
        });
        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "OUT / SINAL",
          mcu_pin: idx === 0 ? "GPIO 34" : idx === 1 ? "GPIO 35" : "GPIO 36",
          signal_type: "ANALOG",
          wire_color_hex: "#ffaa00",
          notes: "Entrada de amostragem analógica"
        });
      });`;

const fallbackPinoutFixed = `      sensors.forEach((s, idx) => {
        const isI2c = /bme280|bmp280|aht10|aht20|mpu6050|ads1115|max3010|bh1750|ina219|pcf8574|oled/i.test(s.sensor_hardware);
        const is1Wire = /ds18b20|dht11|dht22|am2302/i.test(s.sensor_hardware);

        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "VCC",
          mcu_pin: s.sensor_hardware.includes('HC-SR04') || s.sensor_hardware.includes('5V') ? '5V' : '3V3',
          signal_type: "POWER",
          wire_color_hex: "#ef4444",
          notes: "Alimentação regulada"
        });
        pinout.push({
          component_name: s.sensor_hardware,
          component_pin: "GND",
          mcu_pin: "GND",
          signal_type: "GROUND",
          wire_color_hex: "#475569",
          notes: "Referência de terra comum"
        });

        if (isI2c) {
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "SDA",
            mcu_pin: "GPIO 21",
            signal_type: "I2C",
            wire_color_hex: "#00d4ff",
            notes: "Barramento I2C Dados (SDA)"
          });
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "SCL",
            mcu_pin: "GPIO 22",
            signal_type: "I2C",
            wire_color_hex: "#00ff88",
            notes: "Barramento I2C Clock (SCL)"
          });
        } else if (is1Wire) {
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "DATA",
            mcu_pin: idx === 0 ? "GPIO 4" : "GPIO 16",
            signal_type: "DIGITAL",
            wire_color_hex: "#00d4ff",
            notes: "Comunicação digital com resistor pull-up de 4.7kΩ para 3.3V"
          });
        } else {
          pinout.push({
            component_name: s.sensor_hardware,
            component_pin: "OUT / SINAL",
            mcu_pin: idx === 0 ? "GPIO 34" : idx === 1 ? "GPIO 35" : "GPIO 36",
            signal_type: "ANALOG",
            wire_color_hex: "#ffaa00",
            notes: "Entrada de amostragem analógica ADC (0 a 3.3V)"
          });
        }
      });`;

if (repairContent.includes(fallbackPinoutOld)) {
  repairContent = repairContent.replace(fallbackPinoutOld, fallbackPinoutFixed);
  console.log('✅ Fallback de pinout agora diferencia I2C e 1-Wire de Analógico');
}

fs.writeFileSync(repairHelperPath, repairContent, 'utf8');
console.log('✅ src/lib/iotRepairHelper.ts atualizado com sucesso.');
