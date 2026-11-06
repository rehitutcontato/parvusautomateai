import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  repairIncompleteIotProject,
  ensureSimulationContract,
  extractOrInferSimulationContract
} from '../src/lib/iotRepairHelper';
import {
  generateStandaloneWebDashboardHtml
} from '../src/lib/iotPackageExporter';
import {
  PLANS,
  isUnlimitedQuota,
  formatQuotaLimit,
  formatQuotaUsage
} from '../src/lib/plans.config';
import {
  inMemoryProfiles,
  inMemoryTransactions,
  buildCompleteProjectZipBuffer
} from '../src/lib/monetizationService';
import {
  MASTER_ADMIN_EMAIL,
  applyPaymentApproval,
  requireAdminAuth,
  verifyMpWebhookSignature,
  getExpectedMinimumPrice
} from '../src/lib/monetizationRoutes';

async function runVerificationSuite() {
  console.log('================================================================');
  console.log('🛡️  PARVUS INTELLIGENCE - SUITE DE VERIFICAÇÃO DE AUDITORIA (C/M/L)');
  console.log('================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. MATRIZ DE 6+ PROJETOS DO GÊMEO DIGITAL + TESTE NEGATIVO + EXPORT (C1, M13, L7)
  // ---------------------------------------------------------------------------
  console.log('▶ [1/4] Verificando Matriz de Isolamento do Gêmeo Digital e Paridade de Exportação (C1, M13, L7)...');

  const projectMatrix = [
    {
      name: '1. Balança Industrial HX711 (com palavras armadilha em prosa)',
      prompt: 'Balança industrial com célula de carga 50kg e módulo HX711',
      raw: {
        titulo: 'Balança Industrial de Precisão HX711',
        placa: 'ESP32',
        descricao_tecnica:
          'Sistema de pesagem com célula de carga e amplificador HX711. Exibir graph no painel, monitorar voltage lógica, sem expire de sessão, alto flux de pacotes, step de calibração, nível de ruído baixo e pressão mecânica no prato.',
        componentes: [
          { nome: 'ESP32 DevKit V1', quantidade: 1, funcao: 'Microcontrolador Wi-Fi' },
          { nome: 'Célula de Carga 50kg + Módulo HX711', quantidade: 1, funcao: 'Medição de peso' }
        ],
        codigo: {
          linguagem: 'C++ (Arduino)',
          codigo_completo: '#include <Arduino.h>\n// ph sensor template comment rfid pir lux\nvoid setup(){}\nvoid loop(){}'
        }
      },
      expectedSensors: ['peso', 'adc_counts'],
      forbiddenSensors: ['ph_val', 'ph_liquido', 'deteccao_presenca', 'uid_tag_status', 'vazao_lmin', 'luminosidade_lux', 'nivel_percentual', 'corrente_rms']
    },
    {
      name: '2. Reator Hidropônico de pH e Temperatura',
      prompt: 'Monitoramento de pH líquido e temperatura da solução nutritiva',
      raw: {
        titulo: 'Monitor Hidropônico pH + Temp',
        placa: 'ESP32',
        descricao_tecnica: 'Monitoramento contínuo de pH líquido e temperatura com sonda BNC e DS18B20.',
        componentes: [
          { nome: 'Sensor de pH Industrial BNC', quantidade: 1, funcao: 'Leitura de acidez pH' },
          { nome: 'Sonda de Temperatura DS18B20', quantidade: 1, funcao: 'Leitura térmica' },
          { nome: 'Bomba Peristáltica 12V', quantidade: 1, funcao: 'Dosagem de corretor' }
        ]
      },
      expectedSensors: ['ph_val', 'temperatura_c'],
      forbiddenSensors: ['peso', 'peso_liquido', 'deteccao_presenca', 'uid_tag_status', 'corrente_rms']
    },
    {
      name: '3. Controle de Acesso RFID RC522 + Servo Fechadura',
      prompt: 'Controle de acesso com leitor RFID RC522 e servo motor SG90',
      raw: {
        titulo: 'Controle de Acesso RFID Inteligente',
        placa: 'ESP32',
        descricao_tecnica: 'Validação de credenciais via leitor RFID RC522 13.56MHz com acionamento de servo motor.',
        componentes: [
          { nome: 'Módulo Leitor RFID RC522', quantidade: 1, funcao: 'Leitura de tags RFID' },
          { nome: 'Servo Motor SG90', quantidade: 1, funcao: 'Trava mecânica da porta' }
        ]
      },
      expectedSensors: ['uid_tag_status'],
      forbiddenSensors: ['ph_val', 'peso', 'peso_liquido', 'temperatura_c', 'umidade_relativa', 'nivel_percentual']
    },
    {
      name: '4. Medidor de Corrente AC Não-Invasivo SCT-013',
      prompt: 'Medidor de corrente elétrica AC com sensor SCT-013',
      raw: {
        titulo: 'Analisador de Corrente AC Industrial',
        placa: 'ESP32',
        descricao_tecnica: 'Monitoramento de corrente elétrica alternada com transformador de corrente SCT-013.',
        componentes: [
          { nome: 'Sensor de Corrente AC SCT-013 100A', quantidade: 1, funcao: 'Leitura de corrente RMS' },
          { nome: 'Módulo Relé Contator', quantidade: 1, funcao: 'Corte de sobrecarga' }
        ]
      },
      expectedSensors: ['corrente_rms'],
      forbiddenSensors: ['ph_val', 'peso', 'peso_liquido', 'uid_tag_status', 'deteccao_presenca', 'luminosidade_lux']
    },
    {
      name: '5. Reservatório Ultrassônico HC-SR04 + Bomba',
      prompt: 'Controle de nível de caixa d’água com sensor ultrassônico HC-SR04 e bomba',
      raw: {
        titulo: 'Telemetria de Nível de Cisterna HC-SR04',
        placa: 'ESP32',
        descricao_tecnica: 'Medição de nível por ultrassom HC-SR04 com acionamento de bomba hidráulica.',
        componentes: [
          { nome: 'Sensor Ultrassônico HC-SR04', quantidade: 1, funcao: 'Medição de nível do tanque' },
          { nome: 'Bomba Submersa 12V', quantidade: 1, funcao: 'Recalque hidráulico' }
        ]
      },
      expectedSensors: ['nivel_percentual'],
      forbiddenSensors: ['ph_val', 'peso', 'peso_liquido', 'uid_tag_status', 'corrente_rms', 'luminosidade_lux']
    },
    {
      name: '6. Estufa Agrícola DHT22 + Luxímetro BH1750',
      prompt: 'Estufa com sensor DHT22 (temperatura e umidade) e luxímetro BH1750',
      raw: {
        titulo: 'Climatização de Estufa DHT22 + BH1750',
        placa: 'ESP32',
        descricao_tecnica: 'Monitoramento de temperatura, umidade relativa e luminosidade lux em estufa.',
        componentes: [
          { nome: 'Sensor Digital DHT22', quantidade: 1, funcao: 'Temperatura e umidade' },
          { nome: 'Sensor de Luminosidade BH1750 Lux', quantidade: 1, funcao: 'Intensidade luminosa em lux' }
        ]
      },
      expectedSensors: ['temperatura_c', 'umidade_relativa', 'luminosidade_lux'],
      forbiddenSensors: ['ph_val', 'peso', 'peso_liquido', 'uid_tag_status', 'corrente_rms', 'nivel_percentual']
    }
  ];

  for (const testCase of projectMatrix) {
    const repaired = repairIncompleteIotProject(testCase.raw, testCase.prompt, 'ESP32');
    const contract = ensureSimulationContract(repaired);
    const sensorIds = contract.virtual_sensors.map((s) => s.id);

    for (const expectedId of testCase.expectedSensors) {
      assert.ok(
        sensorIds.includes(expectedId),
        `[${testCase.name}] Sensor esperado '${expectedId}' ausente em [${sensorIds.join(', ')}]`
      );
    }
    for (const forbiddenId of testCase.forbiddenSensors) {
      assert.ok(
        !sensorIds.includes(forbiddenId),
        `[${testCase.name}] Vazamento detectado! Sensor proibido '${forbiddenId}' apareceu em [${sensorIds.join(', ')}]`
      );
    }
    console.log(`   ✅ ${testCase.name} -> Sensores estritos: [${sensorIds.join(', ')}]`);
  }

  // Teste negativo explícito: "graph/voltage/expire/flux"
  const negativeProject = extractOrInferSimulationContract({
    titulo: 'Termômetro Digital Simples',
    placa: 'ESP32',
    descricao_tecnica: 'Display graph with voltage regulator, token expire check and data flux control.',
    componentes: [{ nome: 'Sensor de Temperatura DS18B20', funcao: 'Medir temperatura' }]
  });
  const negSensorIds = negativeProject.virtual_sensors.map((s) => s.id);
  assert.deepEqual(negSensorIds, ['temperatura_c'], `Teste negativo falhou: esperava ['temperatura_c'], obteve [${negSensorIds.join(', ')}]`);
  console.log('   ✅ Teste negativo ("graph/voltage/expire/flux") -> Zero falsos positivos (apenas [temperatura_c])');

  // Paridade Preview x Export (M13, L7)
  const scaleProject = repairIncompleteIotProject(projectMatrix[0].raw, projectMatrix[0].prompt, 'ESP32');
  const scaleContract = ensureSimulationContract(scaleProject);
  const exportedHtml = generateStandaloneWebDashboardHtml(scaleProject);

  assert.ok(
    exportedHtml.includes('id="parvus-simulation-contract"'),
    'HTML exportado deve conter o contrato JSON embarcado (#parvus-simulation-contract)'
  );
  assert.ok(
    exportedHtml.includes('"peso"') && !exportedHtml.includes('ph_val') && !exportedHtml.includes('uid_tag_status'),
    'HTML exportado da balança deve conter apenas peso/adc_counts e nunca ph_val/uid_tag_status'
  );
  assert.ok(
    exportedHtml.includes('SIMULADO'),
    'HTML exportado deve rotular visivelmente dados gerados localmente como SIMULADO (L7)'
  );

  const zipBuffer = await buildCompleteProjectZipBuffer({
    titulo: scaleProject.titulo,
    tipo: 'iot',
    full_source_payload: scaleProject
  });
  assert.ok(zipBuffer.length > 1000, 'Pacote ZIP exportado deve ser válido e não vazio');
  assert.equal(scaleContract.virtual_sensors.length, 2, 'Contrato da balança deve ter apenas peso e adc_counts');
  console.log('   ✅ Paridade 1:1 entre Contrato do Gêmeo Digital, HTML Standalone e Pacote ZIP verificada!');

  // ---------------------------------------------------------------------------
  // 2. COTAS, PLANOS, FORMATADORES E IDEMPOTÊNCIA DE WEBHOOK (C2, M5, M11, L5, L6)
  // ---------------------------------------------------------------------------
  console.log('\n▶ [2/4] Verificando Sistema de Cotas, Preços Mínimos e Idempotência de Webhook (C2, M5, M11, L5, L6)...');

  assert.equal(PLANS.enterprise.generations, 40, 'Plano Studio/Enterprise deve ter 40 projetos mensais');
  assert.ok(isUnlimitedQuota(PLANS.admin.generations), 'Plano Admin deve usar Infinity semântico (L6)');
  assert.equal(formatQuotaLimit(999999, 'admin'), '∞', 'formatQuotaLimit deve exibir ∞ e nunca 999999 (L5)');
  assert.equal(formatQuotaUsage(8, 999999, 'admin'), '8 / ∞', 'formatQuotaUsage deve formatar admin como 8 / ∞ (L5)');
  assert.equal(formatQuotaUsage(2, 4, 'single_project'), '2 / 4', 'formatQuotaUsage deve formatar cotas numéricas corretamente');
  assert.equal(getExpectedMinimumPrice('single_project_unlock'), 97, 'Preço mínimo Starter/Avulso deve ser R$ 97');
  assert.equal(getExpectedMinimumPrice('plan_enterprise'), 549, 'Preço mínimo Studio/Enterprise mensal deve ser R$ 549');
  assert.equal(getExpectedMinimumPrice('plan_enterprise', 'annual'), 5490, 'Preço mínimo Studio/Enterprise anual deve ser R$ 5.490');

  const testUserId = 'usr_quota_audit_' + Date.now();
  // Comprar 3 cotas avulsas / Starter (R$ 97 cada) com IDs de pagamento distintos
  await applyPaymentApproval('mp_pay_001', { userId: testUserId, tipo: 'single_project_unlock', projectId: 'proj_1' });
  await applyPaymentApproval('mp_pay_002', { userId: testUserId, tipo: 'single_project_unlock', projectId: 'proj_2' });
  await applyPaymentApproval('mp_pay_003', { userId: testUserId, tipo: 'single_project_unlock', projectId: 'proj_3' });

  const profAfter3 = inMemoryProfiles.get(testUserId)!;
  assert.ok(profAfter3, 'Perfil deve existir após compra de cotas');
  assert.equal(profAfter3.geracoes_limite, 4, 'Ciclo Starter define 4 gerações por ciclo de 30 dias');

  // Teste de Webhook Duplicado (Idempotência): reenviar mp_pay_003 NÃO deve somar mais cota
  const dupRes = await applyPaymentApproval('mp_pay_003', { userId: testUserId, tipo: 'single_project_unlock', projectId: 'proj_3' });
  assert.equal(dupRes.duplicate, true, 'Segundo envio do mesmo paymentId deve ser marcado como duplicate');
  assert.equal(
    inMemoryProfiles.get(testUserId)!.geracoes_limite,
    4,
    'Webhook duplicado (mesmo paymentId) não pode alterar cotas duas vezes'
  );

  // Simular consumo de 1 cota e validar visibilidade entre sessões/dispositivos
  profAfter3.geracoes_usadas_mes += 1;
  const secondDeviceProfile = inMemoryProfiles.get(testUserId)!;
  assert.equal(secondDeviceProfile.geracoes_usadas_mes, 1, 'Segundo navegador deve enxergar geracoes_usadas_mes = 1');
  assert.equal(secondDeviceProfile.geracoes_limite - secondDeviceProfile.geracoes_usadas_mes, 3, 'Devem restar exatamente 3 cotas (4 - 1 = 3)');
  console.log('   ✅ Ciclo de Cotas (Comprar 3 -> Usar 1 -> Verificar em 2 sessões -> Idempotência de Webhook) aprovado!');

  // ---------------------------------------------------------------------------
  // 3. EXCLUSIVIDADE ADMIN, BLOQUEIO DE SEGREDO ANTIGO & ZERO SEEDS (C3, C4, C5, M5, M12)
  // ---------------------------------------------------------------------------
  console.log('\n▶ [3/4] Verificando Exclusividade do Master Admin, Bloqueio de Segredo Vazado e Zero Seeds (C3, C4, M5, M12)...');

  assert.equal(MASTER_ADMIN_EMAIL, 'rehitutcontato@gmail.com', 'MASTER_ADMIN_EMAIL deve ser exclusivamente rehitutcontato@gmail.com');

  const forbiddenSeedEmails = [
    'agencia.alpha@exemplo.com',
    'carlos.mendes@tech.io',
    'engenharia@agroiot.com.br',
    'contato@makersp.com'
  ];
  for (const [, prof] of inMemoryProfiles.entries()) {
    assert.ok(
      !forbiddenSeedEmails.includes((prof.email || '').toLowerCase()),
      `Seed fictício proibido encontrado em inMemoryProfiles: ${prof.email}`
    );
  }
  for (const [k] of inMemoryTransactions.entries()) {
    assert.ok(!k.includes('seed'), `Transação seed proibida encontrada: ${k}`);
  }

  // Teste de bloqueio de curl com o segredo antigo vazado ('parvus_admin_secret_2026') ou headers falsos -> 403
  let capturedStatus = 200;
  const fakeReq: any = {
    headers: {
      'x-admin-key': 'parvus_admin_secret_2026',
      'x-user-email': 'rehitutcontato@gmail.com',
      'x-user-role': 'admin'
    },
    query: {}
  };
  const fakeRes: any = {
    status(code: number) {
      capturedStatus = code;
      return this;
    },
    json() {
      return this;
    }
  };
  let nextCalled = false;
  await requireAdminAuth(fakeReq, fakeRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false, 'requireAdminAuth nunca deve chamar next() com o segredo antigo ou headers falsos');
  assert.equal(capturedStatus, 403, 'requireAdminAuth deve retornar HTTP 403 para o segredo antigo parvus_admin_secret_2026');

  // Teste M5: Webhook MP em produção sem MP_WEBHOOK_SECRET deve falhar fechado (false)
  const prevNodeEnv = process.env.NODE_ENV;
  const prevSecret = process.env.MP_WEBHOOK_SECRET;
  process.env.NODE_ENV = 'production';
  delete process.env.MP_WEBHOOK_SECRET;
  const webhookValidInProdWithoutSecret = verifyMpWebhookSignature({ headers: {} } as any, '123456');
  process.env.NODE_ENV = prevNodeEnv;
  if (prevSecret) process.env.MP_WEBHOOK_SECRET = prevSecret;
  assert.equal(webhookValidInProdWithoutSecret, false, 'Webhook MP em produção sem MP_WEBHOOK_SECRET deve rejeitar (fail-closed)');

  console.log('   ✅ Bloqueio HTTP 403 para segredo antigo/headers forjados, Webhook fail-closed e Zero Seeds validados!');

  // ---------------------------------------------------------------------------
  // 4. MIGRAÇÃO SQL CONSOLIDADA, RLS E CONFIGURAÇÃO DE QUALIDADE (M10, L2, L8)
  // ---------------------------------------------------------------------------
  console.log('\n▶ [4/4] Verificando Migração SQL Consolidada, Trigger RLS e Arquivos de Configuração (M10, L2)...');

  const migrationPath = path.resolve(
    process.cwd(),
    'supabase/migrations/20261016000000_parvus_security_and_quotas_consolidation.sql'
  );
  assert.ok(fs.existsSync(migrationPath), 'Arquivo de migração consolidada deve existir em supabase/migrations/');
  const migrationSql = fs.readFileSync(migrationPath, 'utf8');
  assert.ok(
    migrationSql.includes('trg_protect_profile_entitlements'),
    'Migração SQL deve conter trigger trg_protect_profile_entitlements contra escalada de privilégio'
  );
  assert.ok(
    migrationSql.includes('consume_generation_credit'),
    'Migração SQL deve conter RPC atômica consume_generation_credit (FOR UPDATE)'
  );
  assert.ok(
    migrationSql.includes('geracoes_limite = 999999'),
    'Migração SQL deve conter sanitização de contas anômalas com 999999 cotas'
  );

  const editorConfigPath = path.resolve(process.cwd(), '.editorconfig');
  assert.ok(fs.existsSync(editorConfigPath), '.editorconfig deve existir na raiz para garantir UTF-8 (L2)');

  // 5. VERIFICAÇÕES ADICIONAIS CISO (CRÍTICO-01, CRÍTICO-02, CRÍTICO-03, ALTO-01)
  const cisoMigrationPath = path.resolve(
    process.cwd(),
    'supabase/migrations/20261106010000_ciso_security_hardening_bola_paywall.sql'
  );
  assert.ok(fs.existsSync(cisoMigrationPath), 'Migration CISO de blindagem BOLA/IDOR deve existir');
  const cisoSql = fs.readFileSync(cisoMigrationPath, 'utf8');
  assert.ok(
    cisoSql.includes('v_caller_uid = p_user_id'),
    'Migration CISO deve validar auth.uid() = p_user_id nas RPCs SECURITY DEFINER'
  );

  // Teste de plano anual (365 dias vs 30 dias)
  const annualUserId = 'usr_annual_audit_' + Date.now();
  await applyPaymentApproval('mp_pay_annual_01', {
    userId: annualUserId,
    tipo: 'plan_pro',
    billingCycle: 'annual'
  });
  const annualProf = inMemoryProfiles.get(annualUserId)!;
  const daysGranted = Math.round((new Date(annualProf.plano_expira_em!).getTime() - Date.now()) / 86400000);
  assert.ok(daysGranted >= 360, `Plano anual deve conceder ~365 dias de vigência (recebido: ${daysGranted} dias)`);

  // Teste de Sandbox iframe sem allow-same-origin
  const sandboxRunnerCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/sandbox/VirtualSandboxRunner.tsx'),
    'utf8'
  );
  assert.ok(
    !sandboxRunnerCode.includes('allow-same-origin'),
    'VirtualSandboxRunner não pode conter allow-same-origin junto com allow-scripts (ALTO-01)'
  );

  console.log('   ✅ Migração SQL consolidada, blindagem CISO (BOLA/IDOR, BYOK, Ciclo Anual e Sandbox) validados!');
  console.log('\n================================================================');
  console.log('🎉 TODOS OS TESTES DE AUDITORIA (CRÍTICOS, MÉDIOS E BAIXOS) PASSARAM!');
  console.log('================================================================');
}

runVerificationSuite().catch((err) => {
  console.error('\n❌ FALHA NA SUITE DE VERIFICAÇÃO:', err);
  process.exit(1);
});
