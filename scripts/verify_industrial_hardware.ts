/**
 * ============================================================================
 * PARVUS INTELLIGENCE // INDUSTRIAL HARDWARE TEST & VERIFICATION SUITE
 * Teste rigoroso das 8 famílias de silício, motor de dimensionamento elétrico,
 * modo pesquisador autônomo, geração PlatformIO e integridade SSOT.
 * ============================================================================
 */

import assert from 'assert';
import JSZip from 'jszip';
import { 
  SILICON_PROFILES, 
  getSiliconProfile, 
  resolveSiliconProfileKey 
} from '../src/lib/siliconProfiles';
import { 
  performIndustrialFeasibilityStudy, 
  generateIndustrialFeasibilityStudyMd 
} from '../src/lib/industrialSizingEngine';
import { 
  generatePlatformioIni, 
  generateHardwareConfigH, 
  generatePinoutCsv, 
  repairIncompleteIotProject,
  extractOrInferSimulationContract
} from '../src/lib/iotRepairHelper';
import { buildIotPackageZip } from '../src/lib/iotPackageExporter';

function pass(msg: string) {
  console.log(`  ✅ [PASS] ${msg}`);
}

async function runIndustrialHardwareTestSuite() {
  console.log('========================================================================');
  console.log('🏭  PARVUS INTELLIGENCE - SUÍTE DE TESTES DE ENGENHARIA INDUSTRIAL');
  console.log('    Validando Silício Multi-Placas, Arquiteto Autônomo e Dimensionamento');
  console.log('========================================================================\n');

  // --------------------------------------------------------------------------
  // TESTE 1: Catálogo de Silício das 8 Famílias Industriais
  // --------------------------------------------------------------------------
  console.log('▶ [1/6] Testando Registro das 8 Famílias de Silício...');
  const expectedKeys = [
    'esp32',
    'esp32_s3',
    'esp32_c3_c6',
    'stm32f103',
    'stm32f4',
    'rp2040_pico_w',
    'arduino_mega_nano',
    'arduino_opta'
  ];

  for (const key of expectedKeys) {
    const profile = getSiliconProfile(key);
    assert.ok(profile, `Perfil ${key} deve existir no catálogo de silício`);
    assert.ok(profile.clockMhz > 0, `Clock de ${key} deve ser maior que 0`);
    assert.ok(profile.flashKb > 0, `Flash de ${key} deve ser maior que 0`);
    assert.ok(profile.sramKb > 0, `SRAM de ${key} deve ser maior que 0`);
    assert.ok(profile.pinout.safeDigitalPins.length > 0, `Pinos seguros de ${key} devem estar mapeados`);
    assert.ok(profile.platformio.platform, `PlatformIO platform de ${key} deve estar configurada`);
    assert.ok(profile.platformio.board, `PlatformIO board de ${key} deve estar configurada`);
  }
  pass('Todas as 8 famílias de silício carregadas com pinout, clock, tensões e PlatformIO validados');

  // --------------------------------------------------------------------------
  // TESTE 2: Geração Determinística PlatformIO para Diferentes Arquiteturas
  // --------------------------------------------------------------------------
  console.log('▶ [2/6] Testando Geração de platformio.ini Determinístico por Silício...');

  // 2.1 STM32F103 (Blue Pill)
  const stm32Ini = generatePlatformioIni({ placa: 'STM32F103 (Blue Pill)' });
  assert.ok(stm32Ini.includes('platform = ststm32'), 'STM32 deve usar platform ststm32');
  assert.ok(stm32Ini.includes('board = bluepill_f103c8'), 'STM32 deve usar board bluepill_f103c8');
  assert.ok(stm32Ini.includes('framework = arduino'), 'STM32 deve usar framework arduino');
  pass('STM32F103 platformio.ini gerado com determinismo estrito');

  // 2.2 Arduino Mega 2560 PRO (5V AVR)
  const megaIni = generatePlatformioIni({ placa: 'Arduino Mega 2560 PRO / Nano (5V)' });
  assert.ok(megaIni.includes('platform = atmelavr'), 'Arduino Mega deve usar platform atmelavr');
  assert.ok(megaIni.includes('board = megaatmega2560'), 'Arduino Mega deve usar board megaatmega2560');
  pass('Arduino Mega 2560 PRO platformio.ini gerado com compatibilidade AVR 5V');

  // 2.3 Raspberry Pi Pico W (RP2040)
  const picoIni = generatePlatformioIni({ placa: 'Raspberry Pi Pico W (RP2040)' });
  assert.ok(picoIni.includes('platform = raspberrypi'), 'Pico W deve usar platform raspberrypi');
  assert.ok(picoIni.includes('board = rpipicow'), 'Pico W deve usar board rpipicow');
  pass('RP2040 Pico W platformio.ini gerado com plataforma oficial');

  // 2.4 Arduino Opta (Micro-CLP Industrial DIN 24V)
  const optaIni = generatePlatformioIni({ placa: 'Arduino Opta (Micro-CLP Industrial DIN 24V)' });
  assert.ok(optaIni.includes('board = opta'), 'Arduino Opta deve usar board opta');
  pass('Arduino Opta Micro-CLP platformio.ini gerado com suporte industrial');

  // --------------------------------------------------------------------------
  // TESTE 3: Sincronização SSOT de Tensão Lógica e Pinagem (3.3V vs 5.0V)
  // --------------------------------------------------------------------------
  console.log('▶ [3/6] Testando Sincronização de Níveis Lógicos e CSV de Pinagem...');
  
  const stmProject = {
    titulo: 'Controlador STM32',
    placa: 'STM32F103 (Blue Pill)',
    componentes: [{ nome: 'Sensor de Pressão', pino_sugerido: 'PA0' }]
  };
  const stmCsv = generatePinoutCsv(stmProject);
  assert.ok(stmCsv.includes('3.3V'), 'Pinout CSV do STM32 deve refletir nível lógico 3.3V');

  const megaProject = {
    titulo: 'Automação Legada Mega',
    placa: 'Arduino Mega 2560 PRO / Nano (5V)',
    componentes: [{ nome: 'Módulo de Relés 5V', pino_sugerido: 'D22' }]
  };
  const megaCsv = generatePinoutCsv(megaProject);
  assert.ok(megaCsv.includes('5V'), 'Pinout CSV do Arduino Mega deve refletir nível lógico 5.0V');
  pass('Tabela CSV de pinagem mantém fidelidade absoluta de tensão com o hardware selecionado');

  // --------------------------------------------------------------------------
  // TESTE 4: Modo Pesquisador Autônomo com Decisão Matemática e Dimensionamento
  // --------------------------------------------------------------------------
  console.log('▶ [4/6] Testando Modo Pesquisador e Auditor Autônomo...');
  
  const descricaoIndustrial = 'Linha de produção siderúrgica com alta vibração, inversores de frequência causando ruído eletromagnético severo, 4 transmissores de pressão 4-20mA, acionamento de contatores para bombas trifásicas e CLP em trilho DIN 24V.';
  const estudoAutonomo = performIndustrialFeasibilityStudy(descricaoIndustrial, 'autonomous');

  assert.ok(estudoAutonomo.controladora_eleita, 'Estudo deve eleger uma controladora');
  assert.ok(
    ['Arduino Opta (Micro-CLP Trilho DIN)', 'STM32F103 (BluePill Industrial)', 'STM32F4 (BlackPill Cortex-M4 + FPU)'].includes(estudoAutonomo.controladora_eleita.modelo) ||
    estudoAutonomo.controladora_eleita.modelo.includes('Opta') ||
    estudoAutonomo.controladora_eleita.modelo.includes('STM32'),
    `Em ambiente industrial severo, deve eleger microcontrolador robusto ou CLP DIN (eleito: ${estudoAutonomo.controladora_eleita.modelo})`
  );

  // Validação do Dimensionamento Elétrico (Margem >= 30%)
  const dim = estudoAutonomo.dimensionamento_eletrico;
  assert.ok(dim.margem_seguranca_industrial_pct >= 30, 'Margem de segurança deve ser de no mínimo 30%');
  assert.ok(dim.corrente_especificada_fonte_a > dim.corrente_total_pico_a, 'Fonte especificada deve ser maior que corrente de pico');
  assert.ok(dim.potencia_minima_fonte_w > 0, 'Potência mínima da fonte deve ser positiva');
  assert.ok(dim.especificacao_fonte_chaveada.length > 0, 'Fonte recomendada deve ter modelo e especificações claras');

  // Validação de Memória e Failsafe
  const mem = estudoAutonomo.perfil_memoria_firmware;
  assert.ok(mem.sram_ocupacao_pct < 85, 'Ocupação de SRAM deve ter folga segura (< 85%)');
  assert.ok(mem.flash_ocupacao_pct < 85, 'Ocupação de Flash deve ter folga segura (< 85%)');
  assert.ok(mem.medidas_anti_fragmentacao.length > 0, 'Medidas anti-fragmentação de heap devem estar ativas');

  // Validação da Tabela de Custos (BOM)
  const bom = estudoAutonomo.tabela_custos_bom;
  assert.ok(bom.itens.length > 0, 'BOM deve conter itens especificados');
  assert.ok(bom.custo_total_prototipo > 0, 'Custo unitário deve ser maior que 0');
  assert.ok(bom.custo_total_escala_1k > 0, 'Custo em escala deve ser maior que 0');
  assert.ok(bom.custo_total_escala_1k < bom.custo_total_prototipo, 'Custo em escala de 1.000 unidades deve apresentar desconto de volume');
  pass('Pesquisador Autônomo dimensionou matematicamente silício, estágio de potência, fonte e BOM com sucesso');

  // --------------------------------------------------------------------------
  // TESTE 5: Exportação de Markdown do Estudo de Viabilidade Industrial
  // --------------------------------------------------------------------------
  console.log('▶ [5/6] Testando Síntese de Documentação Técnica em Markdown...');
  const md = generateIndustrialFeasibilityStudyMd(estudoAutonomo);
  assert.ok(md.toUpperCase().includes('ESTUDO DE VIABILIDADE E DIMENSIONAMENTO INDUSTRIAL'), 'MD deve conter título principal');
  assert.ok(md.includes('1. SELEÇÃO E DECISÃO MATEMÁTICA DA CONTROLADORA'), 'MD deve conter Seção 1');
  assert.ok(md.includes('2. ESPECIFICAÇÃO DE SENSORES E TRANSDUTORES'), 'MD deve conter Seção 2');
  assert.ok(md.includes('3. ESTÁGIO DE POTÊNCIA E PROTEÇÕES DE ACIONAMENTO'), 'MD deve conter Seção 3');
  assert.ok(md.includes('4. CÁLCULO DE CARGA E DIMENSIONAMENTO ELÉTRICO'), 'MD deve conter Seção 4');
  assert.ok(md.includes('5. PERFILAMENTO DE MEMÓRIA E ROBUSTEZ CONTÍNUA'), 'MD deve conter Seção 5');
  assert.ok(md.includes('6. LISTA DE MATERIAIS (BOM) & ESTIMATIVA DE CUSTOS'), 'MD deve conter Seção 6');
  pass('Documento ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md estruturado e validado');

  // --------------------------------------------------------------------------
  // TESTE 6: Empacotamento de Hardware e Integridade do ZIP
  // --------------------------------------------------------------------------
  console.log('▶ [6/6] Testando Empacotamento ZIP com Estudo Industrial e PlatformIO...');
  
  const rawProject = {
    titulo: 'Sistema de Dosagem Química Industrial',
    descricao_tecnica: 'Automação de bombas dosadoras com monitoramento de vazão e pressão em ambiente corrosivo.',
    placa: 'STM32F4 (Black Pill)',
    codigo: {
      linguagem: 'C++',
      arquivo_principal: 'main.cpp',
      codigo_completo: '#include <Arduino.h>\nvoid setup() { Serial.begin(115200); }\nvoid loop() { delay(100); }'
    },
    componentes: [
      { nome: 'Sensor de Vazão Eletromagnético', pino_sugerido: 'PA0' },
      { nome: 'Relé de Estado Sólido SSR', pino_sugerido: 'PB0' }
    ]
  };

  const repairedProject = repairIncompleteIotProject(rawProject, rawProject.descricao_tecnica, rawProject.placa);
  assert.ok(repairedProject.estudo_viabilidade_industrial, 'Projeto reparado deve conter estudo_viabilidade_industrial');

  const { zipBlob } = await buildIotPackageZip(repairedProject);
  assert.ok(zipBlob, 'buildIotPackageZip deve retornar zipBlob');

  let zipBuffer: Buffer;
  if (Buffer.isBuffer(zipBlob)) {
    zipBuffer = zipBlob;
  } else if ((zipBlob as any).arrayBuffer) {
    zipBuffer = Buffer.from(await (zipBlob as any).arrayBuffer());
  } else {
    zipBuffer = Buffer.from(zipBlob as any);
  }
  const zip = await JSZip.loadAsync(zipBuffer);

  // Verificação de arquivos obrigatórios no pacote
  const requiredFiles = [
    'firmware/src/main.cpp',
    'firmware/include/config.h',
    'firmware/platformio.ini',
    'hardware/tabela_pinagem.csv',
    'hardware/esquema.svg',
    'hardware/ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md',
    'MANUAL_DE_ENGENHARIA_E_MONTAGEM.md',
    'AUDITORIA_TECNICA.md',
    'projeto.json',
    'README.md'
  ];

  for (const f of requiredFiles) {
    const fileEntry = zip.file(f);
    assert.ok(fileEntry, `Arquivo obrigatório '${f}' deve estar presente no pacote ZIP`);
    const content = await fileEntry.async('string');
    assert.ok(content.length > 20, `Arquivo '${f}' não pode estar vazio`);
  }

  // Verifica que platformio.ini dentro do zip reflete o STM32F4
  const zipPlatformio = await zip.file('firmware/platformio.ini')!.async('string');
  assert.ok(zipPlatformio.includes('ststm32'), 'platformio.ini no ZIP deve conter ststm32 para STM32F4');
  assert.ok(zipPlatformio.includes('blackpill_f401'), 'platformio.ini no ZIP deve conter blackpill_f401');

  pass('Pacote ZIP de engenharia gerado com 100% de paridade e todos os artefatos industriais presentes');

  console.log('\n========================================================================');
  console.log('🏆  TODOS OS TESTES DE ENGENHARIA INDUSTRIAL PASSARAM COM SUCESSO ABSOLUTO!');
  console.log('========================================================================\n');
}

runIndustrialHardwareTestSuite().catch((err) => {
  console.error('\n❌ [FALHA NA SUÍTE DE TESTES INDUSTRIAIS]:', err);
  process.exit(1);
});
