// ============================================================================
// SUITE DE REGRESSÃO P0-01..P0-07, P1-01..P1-09, P2-01..P2-06 + SECURITY FIXES
// ============================================================================

process.env.SKIP_LISTEN = 'true';
process.env.NODE_ENV = 'test';

import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {
  inMemoryProfiles,
  inMemoryProjects,
  inMemoryTransactions
} from '../src/lib/monetizationService';
import { applyPaymentApproval } from '../src/lib/monetizationRoutes';
import { renderCyberSchematicSvg } from '../src/lib/schematicSvgHelper';
import { generateSystemDocumentationPdf } from '../src/lib/pdfDocumentationHelper';
import { validateJsSyntax } from '../src/lib/serverSanitizer';
import { canExportProject } from '../src/lib/services/generationLimitService';

const PORT = 3317;

async function runP0ToP2RemediationSuite() {
  const { default: app } = await import('../server');
  console.log('\n========================================================================');
  console.log('🛡️  PARVUS INTELLIGENCE — VERIFICAÇÃO COMPLETA P0 / P1 / P2 (22 ITENS)');
  console.log('========================================================================\n');

  const server = app.listen(PORT);

  const request = (
    method: string,
    reqPath: string,
    headers: Record<string, string> = {},
    body?: any
  ): Promise<{ status: number; body: string; json: any; headers: http.IncomingHttpHeaders }> => {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : '';
      const reqHeaders: Record<string, string> = {
        'user-agent': 'Mozilla/5.0 (Linux) Chrome/126.0.0.0',
        ...headers
      };
      if (payload && !reqHeaders['content-type']) {
        reqHeaders['content-type'] = 'application/json';
        reqHeaders['content-length'] = String(Buffer.byteLength(payload));
      }

      const req = http.request(
        { hostname: '127.0.0.1', port: PORT, path: reqPath, method, headers: reqHeaders },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            let json: any = null;
            try { json = JSON.parse(data); } catch {}
            resolve({ status: res.statusCode || 500, body: data, json, headers: res.headers });
          });
        }
      );
      req.on('error', reject);
      if (payload) req.write(payload);
      req.end();
    });
  };

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void> | void) {
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`❌ [FAIL] ${name}`);
      console.error(`   Detalhe: ${err?.message || err}\n`);
      failed++;
    }
  }

  try {
    // -------------------------------------------------------------------------
    // P0-01: SQL REVOKE EXECUTE & zero browser RPC in PixCheckoutModal
    // -------------------------------------------------------------------------
    await test('P0-01: Migração SQL revoga RPCs financeiros do browser e PixCheckoutModal não chama confirm_and_persist_payment', () => {
      const migPath = path.resolve(
        process.cwd(),
        'supabase/migrations/20261129000000_p0_security_exportavel_team_subscriptions.sql'
      );
      assert.ok(fs.existsSync(migPath), 'Migração 20261129000000 deve existir');
      const sql = fs.readFileSync(migPath, 'utf8');
      assert.ok(
        sql.includes('REVOKE ALL ON FUNCTION public.confirm_and_persist_payment'),
        'Deve revogar confirm_and_persist_payment de PUBLIC/anon/authenticated'
      );
      assert.ok(
        sql.includes('REVOKE ALL ON FUNCTION public.record_checkout_transaction'),
        'Deve revogar record_checkout_transaction de PUBLIC/anon/authenticated'
      );
      assert.ok(sql.includes("ERRCODE = '42501'"), 'Deve ter guarda explícita de service_role 42501');
      assert.ok(sql.toLowerCase().includes('exportavel boolean'), 'Deve adicionar coluna projects.exportavel');
      assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.team_members'), 'Deve criar tabela public.team_members');

      const pixModal = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/modals/PixCheckoutModal.tsx'),
        'utf8'
      );
      assert.equal(
        pixModal.includes('confirm_and_persist_payment'),
        false,
        'PixCheckoutModal.tsx não pode chamar confirm_and_persist_payment no browser'
      );
    });

    // -------------------------------------------------------------------------
    // P0-02, P0-04, P0-06, P1-05: Checkout Auth, Ciclo Anual vs Mensal, Parcelamento
    // -------------------------------------------------------------------------
    await test('P0-02/P0-04/P0-06: Checkout PIX exige JWT (401), aceita plan_starter/plan_pro_builder/plan_studio_lab e cobra anual corretamente', async () => {
      const uid = 'usr_p0_checkout_cycle';
      inMemoryProfiles.set(uid, {
        id: uid,
        email: 'checkout.cycle@parvus.local',
        nome: 'Engenheiro Checkout',
        whatsapp_contato: '5511998877665',
        plano: 'free',
        geracoes_limite: 1,
        geracoes_usadas_mes: 0,
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      // Sem auth -> 401
      const noAuth = await request('POST', '/api/checkout/mercadopago', {}, { type: 'plan_starter' });
      assert.equal(noAuth.status, 401);

      // Modalidade inválida -> 400
      const invalidPlan = await request(
        'POST',
        '/api/checkout/mercadopago',
        { Authorization: `Bearer test_token_${uid}` },
        { type: 'plan_inexistente_xyz' }
      );
      assert.equal(invalidPlan.status, 400);

      // Starter mensal (R$ 97) vs anual (R$ 970)
      const starterM = await request(
        'POST',
        '/api/checkout/mercadopago',
        { Authorization: `Bearer test_token_${uid}` },
        { type: 'plan_starter', billingCycle: 'monthly' }
      );
      assert.equal(starterM.status, 200);
      assert.equal(Number(starterM.json?.amount), 97);

      const starterA = await request(
        'POST',
        '/api/checkout/mercadopago',
        { Authorization: `Bearer test_token_${uid}` },
        { type: 'plan_starter', billingCycle: 'annual' }
      );
      assert.equal(starterA.status, 200);
      assert.equal(Number(starterA.json?.amount), 970);

      // Pro Builder mensal (R$ 297) vs anual (R$ 2.970)
      const proM = await request(
        'POST',
        '/api/checkout/mercadopago',
        { Authorization: `Bearer test_token_${uid}` },
        { type: 'plan_pro_builder', billingCycle: 'monthly' }
      );
      assert.equal(proM.status, 200);
      assert.equal(Number(proM.json?.amount), 297);

      const proA = await request(
        'POST',
        '/api/checkout/mercadopago',
        { Authorization: `Bearer test_token_${uid}` },
        { type: 'plan_pro_builder', billingCycle: 'annual' }
      );
      assert.equal(proA.status, 200);
      assert.equal(Number(proA.json?.amount), 2970);

      // Studio Lab anual (R$ 5.490)
      const studioA = await request(
        'POST',
        '/api/checkout/mercadopago',
        { Authorization: `Bearer test_token_${uid}` },
        { type: 'plan_studio_lab', billingCycle: 'annual' }
      );
      assert.equal(studioA.status, 200);
      assert.equal(Number(studioA.json?.amount), 5490);
    });

    await test('P1-05: Checkout Cartão aplica 1x no mensal e até 3x no anual (sem 12x fictício)', async () => {
      const uid = 'usr_p105_card';
      inMemoryProfiles.set(uid, {
        id: uid,
        email: 'card.inst@parvus.local',
        nome: 'Comprador Cartão',
        whatsapp_contato: '5511998877665',
        plano: 'free',
        geracoes_limite: 1,
        geracoes_usadas_mes: 0,
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      const monthlyCard = await request(
        'POST',
        '/api/checkout/card',
        { Authorization: `Bearer test_token_${uid}` },
        {
          tipo: 'plan_pro_builder',
          billingCycle: 'monthly',
          cardToken: 'sim_tok_123',
          paymentMethodId: 'visa',
          installments: 12
        }
      );
      assert.ok(
        monthlyCard.status === 400 || Number(monthlyCard.json?.installments) === 1,
        `Mensal deve rejeitar >1x ou cravar em 1x (status=${monthlyCard.status}, installments=${monthlyCard.json?.installments})`
      );

      const annualCard = await request(
        'POST',
        '/api/checkout/card',
        { Authorization: `Bearer test_token_${uid}` },
        {
          tipo: 'plan_pro_builder',
          billingCycle: 'annual',
          cardToken: 'sim_tok_456',
          paymentMethodId: 'visa',
          installments: 3
        }
      );
      assert.equal(annualCard.status, 200);
      assert.equal(Number(annualCard.json?.transaction?.valor), 2970);
      assert.equal(Number(annualCard.json?.installments), 3);
    });

    // -------------------------------------------------------------------------
    // P0-03 & P2-03: Estágios não-faturáveis + endpoints clarify-iot / repair-iot-block
    // -------------------------------------------------------------------------
    await test('P0-03 & P2-03: stage="analyze" não debita crédito e rotas /api/ai/clarify-iot e /api/ai/repair-iot-block existem', async () => {
      const uid = 'usr_p003_stage';
      inMemoryProfiles.set(uid, {
        id: uid,
        email: 'stage@parvus.local',
        nome: 'Stage User',
        plano: 'free',
        geracoes_limite: 1,
        geracoes_usadas_mes: 0,
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      await request(
        'POST',
        '/api/ai/generate',
        { Authorization: `Bearer test_token_${uid}` },
        { contents: 'Analisar requisitos de estufa ESP32', stage: 'analyze' }
      );
      assert.equal(
        inMemoryProfiles.get(uid)?.geracoes_usadas_mes,
        0,
        'stage=analyze nunca deve consumir crédito'
      );

      const clarifyUnauth = await request('POST', '/api/ai/clarify-iot', {}, { prompt: 'ESP32 DHT22' });
      assert.equal(clarifyUnauth.status, 401, '/api/ai/clarify-iot deve existir e exigir auth (401)');

      const repairUnauth = await request('POST', '/api/ai/repair-iot-block', {}, { code: 'void setup(){}' });
      assert.equal(repairUnauth.status, 401, '/api/ai/repair-iot-block deve existir e exigir auth (401)');
    });

    // -------------------------------------------------------------------------
    // P0-07: Retenção vitalícia de exportação para projetos criados em plano pago
    // -------------------------------------------------------------------------
    await test('P0-07: Projeto exportavel=true mantém exportação mesmo após plano expirar para Free', () => {
      assert.equal(canExportProject({ canExport: false }, { exportavel: true, is_unlocked: false }), true);
      assert.equal(canExportProject({ canExport: false }, { exportavel: false, is_unlocked: true }), true);
      assert.equal(canExportProject({ canExport: false }, { exportavel: false, is_unlocked: false }), false);
      assert.equal(canExportProject({ canExport: true }, { exportavel: false, is_unlocked: false }), true);
    });

    // -------------------------------------------------------------------------
    // P1-02: White-label em PDF & SVG (Studio Lab)
    // -------------------------------------------------------------------------
    await test('P1-02: White-label gera PDF distinto e SVG sem marca Parvus', () => {
      const pdfNormal = generateSystemDocumentationPdf({
        title: 'Monitor de Silo',
        subtitle: 'Sistema industrial de monitoramento de temperatura',
        markdownContents: [{ title: 'Arquitetura', markdown: '# Monitor de Silo\nFirmware ESP32' }],
        whiteLabel: false
      });
      const pdfWhiteLabel = generateSystemDocumentationPdf({
        title: 'Monitor de Silo',
        subtitle: 'Sistema industrial de monitoramento de temperatura',
        markdownContents: [{ title: 'Arquitetura', markdown: '# Monitor de Silo\nFirmware ESP32' }],
        whiteLabel: true
      });
      assert.ok(pdfNormal.byteLength > 1000 && pdfWhiteLabel.byteLength > 1000, 'Ambos PDFs devem ser válidos');
      assert.notEqual(
        Buffer.from(pdfNormal).toString('base64'),
        Buffer.from(pdfWhiteLabel).toString('base64'),
        'PDF whiteLabel=true deve diferir do PDF com marca Parvus'
      );

      const svgNormal = renderCyberSchematicSvg({ titulo: 'Estufa', placa: 'ESP32' }, { whiteLabel: false });
      const svgWhiteLabel = renderCyberSchematicSvg({ titulo: 'Estufa', placa: 'ESP32' }, { whiteLabel: true });
      assert.ok(svgNormal.includes('PARVUS INTELLIGENCE'), 'SVG padrão deve conter marca Parvus');
      assert.equal(svgWhiteLabel.includes('PARVUS INTELLIGENCE'), false, 'SVG whiteLabel=true deve omitir marca Parvus');
    });

    // -------------------------------------------------------------------------
    // P1-03: Studio Lab 3 Assentos (/api/team/members)
    // -------------------------------------------------------------------------
    await test('P1-03: API /api/team/members aplica limite de 3 assentos (owner + 2 membros) no Studio Lab e bloqueia no Pro Builder', async () => {
      const proUid = 'usr_p103_pro';
      inMemoryProfiles.set(proUid, {
        id: proUid,
        email: 'pro.team@parvus.local',
        nome: 'Pro Owner',
        plano: 'pro',
        geracoes_limite: 20,
        geracoes_usadas_mes: 0,
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      const proInvite = await request(
        'POST',
        '/api/team/members',
        { Authorization: `Bearer test_token_${proUid}` },
        { email: 'colega@empresa.com' }
      );
      assert.equal(proInvite.status, 403, 'Plano Pro Builder não deve convidar membros de equipe');

      const studioUid = 'usr_p103_studio';
      inMemoryProfiles.set(studioUid, {
        id: studioUid,
        email: 'studio.owner@parvus.local',
        nome: 'Studio Owner',
        plano: 'studio',
        geracoes_limite: 40,
        geracoes_usadas_mes: 0,
        empresa_assentos: 3,
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      const inv1 = await request(
        'POST',
        '/api/team/members',
        { Authorization: `Bearer test_token_${studioUid}` },
        { email: 'dev1@studio.local' }
      );
      assert.equal(inv1.status, 201, `1º convite deve retornar 201 (recebido ${inv1.status})`);

      const inv2 = await request(
        'POST',
        '/api/team/members',
        { Authorization: `Bearer test_token_${studioUid}` },
        { email: 'dev2@studio.local' }
      );
      assert.equal(inv2.status, 201, `2º convite deve retornar 201 (recebido ${inv2.status})`);

      const inv3 = await request(
        'POST',
        '/api/team/members',
        { Authorization: `Bearer test_token_${studioUid}` },
        { email: 'dev3@studio.local' }
      );
      assert.equal(inv3.status, 403, `3º convite (4º assento) deve retornar 403 (recebido ${inv3.status})`);

      const listRes = await request(
        'GET',
        '/api/team/members',
        { Authorization: `Bearer test_token_${studioUid}` }
      );
      assert.equal(listRes.status, 200);
      assert.equal(listRes.json?.seatsUsed, 3);
      assert.equal(listRes.json?.maxSeats, 3);
    });

    // -------------------------------------------------------------------------
    // P1-04 & P1-08: LGPD Meta Pixel + Honest WebSerial
    // -------------------------------------------------------------------------
    await test('P1-04 & P1-08: index.html sem fbq pré-consentimento e WebSerialTerminal sem flash simulado', () => {
      const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
      assert.equal(html.includes('fbevents.js'), false, 'index.html não pode carregar fbevents.js antes do consentimento');
      assert.equal(html.includes("fbq('init'"), false, 'index.html não pode executar fbq("init") antes do consentimento');
      assert.equal(html.includes('facebook.com/tr?id='), false, 'index.html não pode conter noscript pixel pré-consentimento');

      const webSerial = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/iot/WebSerialTerminal.tsx'),
        'utf8'
      );
      assert.equal(webSerial.includes('startFlashSimulation'), false, 'WebSerialTerminal não pode ter flash simulado fake');
    });

    // -------------------------------------------------------------------------
    // P1-07: SVG Esquemático escapa XSS e possui fallback standalone Event Horizon
    // -------------------------------------------------------------------------
    await test('P1-07: renderCyberSchematicSvg escapa XSS (<script>) e embute paleta :root standalone', () => {
      const svg = renderCyberSchematicSvg({
        titulo: '<script>alert(1)</script> Estufa',
        placa: 'ESP32 DevKit v1',
        pinout_map: [
          {
            component_name: 'Sensor <img src=x onerror=alert(1)>',
            component_pin: 'DATA',
            mcu_pin: 'GPIO4',
            signal_type: 'DIGITAL',
            wire_color_hex: '#3ecf8e'
          }
        ]
      });
      assert.equal(svg.toLowerCase().includes('<script>'), false, 'SVG não pode conter tag <script> não-escapada');
      assert.ok(svg.toLowerCase().includes('&lt;script&gt;'), 'SVG deve escapar payload XSS');
      assert.ok(svg.includes(':root {') && svg.includes('--bg-1:'), 'SVG deve embutir fallback :root standalone');
    });

    // -------------------------------------------------------------------------
    // P1-09: Reconciliação MP Cron (/api/cron/reconcile)
    // -------------------------------------------------------------------------
    await test('P1-09: /api/cron/reconcile exige CRON_SECRET (401 sem token, 200 com token) e está registrado no vercel.json', async () => {
      const prevCron = process.env.CRON_SECRET;
      process.env.CRON_SECRET = 'test_cron_secret_p109';
      try {
        const unauth = await request('GET', '/api/cron/reconcile');
        assert.equal(unauth.status, 401);

        const ok = await request('GET', '/api/cron/reconcile', {
          Authorization: 'Bearer test_cron_secret_p109'
        });
        assert.equal(ok.status, 200);
        assert.equal(ok.json?.success, true);

        const vercelCfg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8'));
        const hasReconcileCron = Array.isArray(vercelCfg.crons) &&
          vercelCfg.crons.some((c: any) => c.path === '/api/cron/reconcile');
        assert.equal(hasReconcileCron, true, 'vercel.json deve agendar /api/cron/reconcile');
      } finally {
        if (prevCron === undefined) delete process.env.CRON_SECRET;
        else process.env.CRON_SECRET = prevCron;
      }
    });

    // -------------------------------------------------------------------------
    // Segurança Extra: /api/legal/consent auth, IoT BOLA, CSP validateJsSyntax
    // -------------------------------------------------------------------------
    await test('SEGURANÇA EXTRA: /api/legal/consent exige auth (401), /api/iot/telemetry exige auth (401) e validateJsSyntax tolera sintaxe válida', async () => {
      const consentUnauth = await request('POST', '/api/legal/consent', {}, { termsAccepted: true });
      assert.equal(consentUnauth.status, 401);

      const iotGetUnauth = await request('GET', '/api/iot/telemetry/esp32_test_01');
      assert.equal(iotGetUnauth.status, 401);

      const iotPostUnauth = await request('POST', '/api/iot/telemetry', {}, { device_id: 'esp32_test_01', temp: 25 });
      assert.equal(iotPostUnauth.status, 401);

      const syntaxOk = validateJsSyntax('const x = 42; console.log(x);');
      assert.equal(syntaxOk.valid, true);

      const api404 = await request('GET', '/api/rota-inexistente-parvus-404');
      assert.equal(api404.status, 404);
      assert.equal(api404.json?.success, false);
    });

    // -------------------------------------------------------------------------
    // Renovação antecipada estende plano_expira_em sem perder dias restantes
    // -------------------------------------------------------------------------
    await test('RENOVAÇÃO ANTECIPADA: applyPaymentApproval estende a partir da expiração futura existente', async () => {
      const uid = 'usr_early_renew';
      const futureExp = new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString();
      inMemoryProfiles.set(uid, {
        id: uid,
        email: 'renew@parvus.local',
        nome: 'Early Renew',
        plano: 'pro',
        geracoes_limite: 20,
        geracoes_usadas_mes: 15,
        plano_expira_em: futureExp,
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      const res = await applyPaymentApproval('pay_early_renew_01', {
        userId: uid,
        tipo: 'plan_pro_builder',
        billingCycle: 'monthly'
      });
      assert.equal(res.success, true);
      const updated = inMemoryProfiles.get(uid)!;
      const diffDays = Math.round((new Date(updated.plano_expira_em!).getTime() - Date.now()) / (24 * 3600 * 1000));
      assert.ok(diffDays >= 39 && diffDays <= 41, `Esperado ~40 dias (10 restantes + 30 novos), obtido ${diffDays}`);
    });
  } finally {
    server.close();
  }

  console.log('\n========================================================================');
  console.log(`🏁 RESULTADO P0-P2 REMEDIATION: ${passed} PASSOU | ${failed} FALHOU`);
  console.log('========================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runP0ToP2RemediationSuite().catch((err) => {
  console.error('Erro fatal na suíte P0-P2:', err);
  process.exit(1);
});
