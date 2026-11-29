// ============================================================================
// SUITE DE VERIFICAÇÃO INTEGRAL DE AUDITORIA & REMEDIAÇÃO RVUS 4.0
// 15 CENÁRIOS DE SEGURANÇA, ISOLAMENTO, WEBHOOKS, PAYWALL E COTAS
// ============================================================================

process.env.SKIP_LISTEN = 'true';

import assert from 'node:assert/strict';
import http from 'node:http';
import {
  inMemoryProfiles,
  inMemoryProjects,
  inMemoryTransactions,
  ProjectRecord,
  UserProfileRecord
} from '../src/lib/monetizationService';
import {
  applyPaymentApproval,
  applyPaymentRevocation,
  MASTER_ADMIN_EMAIL
} from '../src/lib/monetizationRoutes';

const PORT = 3199;

async function runRemediationAuditSuite() {
  const { default: app } = await import('../server');
  console.log('================================================================');
  console.log('🛡️  PARVUS INTELLIGENCE - BATERIA DE VERIFICAÇÃO DE REMEDIAÇÃO');
  console.log('    15 CENÁRIOS DE SEGURANÇA, PAYWALL, BOLA E WEBHOOKS');
  console.log('================================================================\n');

  const server = app.listen(PORT);

  const request = (
    method: string,
    path: string,
    headers: Record<string, string> = {},
    body?: any
  ): Promise<{ status: number; body: string; json: any; headers: http.IncomingHttpHeaders }> => {
    return new Promise((resolve, reject) => {
      const payload = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : '';
      const reqHeaders: Record<string, string> = {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
        ...headers
      };
      if (payload && !reqHeaders['content-type']) {
        reqHeaders['content-type'] = 'application/json';
        reqHeaders['content-length'] = String(Buffer.byteLength(payload));
      }

      const req = http.request(
        {
          hostname: '127.0.0.1',
          port: PORT,
          path,
          method,
          headers: reqHeaders
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            let json = null;
            try {
              json = JSON.parse(data);
            } catch {
              // not json
            }
            resolve({
              status: res.statusCode || 0,
              body: data,
              json,
              headers: res.headers
            });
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

  async function test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`❌ [FAIL] ${name}`);
      console.error(`   Detalhe: ${err.message}\n`);
      failed++;
    }
  }

  try {
    // SETUP DE USUÁRIOS DE TESTE EM MEMÓRIA
    const userAlice: UserProfileRecord = {
      id: 'usr_alice_free',
      email: 'alice@example.com',
      nome: 'Alice Silva',
      plano: 'free',
      geracoes_limite: 1,
      geracoes_usadas_mes: 0,
      role: 'user',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const userBob: UserProfileRecord = {
      id: 'usr_bob_pro',
      email: 'bob@example.com',
      nome: 'Bob Souza',
      plano: 'pro',
      geracoes_limite: 25,
      geracoes_usadas_mes: 0,
      role: 'user',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const userCharlie: UserProfileRecord = {
      id: 'usr_charlie_free',
      email: 'charlie@example.com',
      nome: 'Charlie Dias',
      plano: 'free',
      geracoes_limite: 1,
      geracoes_usadas_mes: 0,
      role: 'user',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    inMemoryProfiles.set('usr_alice_free', userAlice);
    inMemoryProfiles.set('usr_bob_pro', userBob);
    inMemoryProfiles.set('usr_charlie_free', userCharlie);

    // SETUP DE PROJETO PRIVADO DE ALICE
    const aliceProject: ProjectRecord = {
      id: 'proj_alice_private_01',
      user_id: 'usr_alice_free',
      titulo: 'Automação Privada Alice',
      tipo: 'SOFTWARE',
      complexidade: 'INTERMEDIARIO',
      preview_metadata: {},
      full_source_payload: {
        htmlGerado: '<!DOCTYPE html><html><body><h1>Alice Secret</h1></body></html>',
        nodeGerado: {
          server_js: Array.from({ length: 30 }, (_, i) => `const aliceVar${i} = ${i};`).join('\n')
        }
      },
      is_unlocked: false,
      is_showroom: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    inMemoryProjects.set('proj_alice_private_01', aliceProject);

    // -------------------------------------------------------------------------
    // CENÁRIO 1: Rejeição de requisição sem autenticação em projetos privados
    // -------------------------------------------------------------------------
    await test('Cenário 1: Rejeição de requisição sem autenticação para projeto privado (401)', async () => {
      const res = await request('GET', '/api/projects/proj_alice_private_01');
      assert.equal(res.status, 401, 'Deve retornar HTTP 401');
      assert.equal(res.json?.code, 'UNAUTHORIZED');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 2: IDOR / BOLA entre dois usuários diferentes (Bob tenta ver projeto da Alice)
    // -------------------------------------------------------------------------
    await test('Cenário 2: BOLA / IDOR bloqueado entre usuários distintos (403 ACCESS_DENIED_NOT_OWNER)', async () => {
      const res = await request('GET', '/api/projects/proj_alice_private_01', {
        'x-user-id': 'usr_bob_pro'
      });
      assert.equal(res.status, 403, 'Deve retornar HTTP 403 para usuário não-proprietário');
      assert.equal(res.json?.code, 'ACCESS_DENIED_NOT_OWNER');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 3: Admin spoofing via header falso x-user-email sem Bearer JWT/Secret
    // -------------------------------------------------------------------------
    await test('Cenário 3: Tentativa de admin spoofing via headers forjados é neutralizada', async () => {
      const res = await request('GET', '/api/projects/proj_alice_private_01', {
        'x-user-id': 'usr_hacker_anon',
        'x-user-email': MASTER_ADMIN_EMAIL
      });
      // Como o header forjado tenta ser admin sem JWT/chave, resolveRequestIdentity desclassifica
      assert.ok(res.status === 401 || res.status === 403, 'Acesso de admin forjado deve ser bloqueado');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 4: Sobrescrita de projeto existente de outro usuário (Tampering)
    // -------------------------------------------------------------------------
    await test('Cenário 4: Sobrescrita/adulteração de projeto alheio via POST /api/projects é rejeitada (403)', async () => {
      const res = await request(
        'POST',
        '/api/projects',
        { 'x-user-id': 'usr_charlie_free' },
        {
          id: 'proj_alice_private_01',
          titulo: 'Sobrescrita Maliciosa de Charlie',
          isUnlocked: true
        }
      );
      assert.equal(res.status, 403, 'Deve impedir modificação de projeto de terceiro');
      assert.equal(res.json?.code, 'ACCESS_DENIED_NOT_OWNER');
      // Confirma integridade do projeto de Alice
      assert.equal(inMemoryProjects.get('proj_alice_private_01')?.titulo, 'Automação Privada Alice');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 5: Usuário comum tentando marcar is_showroom: true
    // -------------------------------------------------------------------------
    await test('Cenário 5: Tentativa de publicar no showroom por usuário não-admin é desarmada', async () => {
      const res = await request(
        'POST',
        '/api/projects',
        { 'x-user-id': 'usr_alice_free' },
        {
          id: 'proj_alice_showroom_attempt',
          titulo: 'Projeto Showroom Fraudulento',
          is_showroom: true
        }
      );
      assert.equal(res.status, 200);
      const saved = inMemoryProjects.get('proj_alice_showroom_attempt');
      assert.equal(saved?.is_showroom, false, 'is_showroom deve permanecer false para não-admin');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 6: Forjar isUnlocked: true em projeto gratuito
    // -------------------------------------------------------------------------
    await test('Cenário 6: Tentativa de auto-desbloqueio (isUnlocked: true) no client é bloqueada', async () => {
      const res = await request(
        'POST',
        '/api/projects',
        { 'x-user-id': 'usr_alice_free' },
        {
          id: 'proj_alice_unlocked_attempt',
          titulo: 'Tentativa de Desbloqueio Gratuito',
          isUnlocked: true
        }
      );
      assert.equal(res.status, 200);
      const saved = inMemoryProjects.get('proj_alice_unlocked_attempt');
      assert.equal(saved?.is_unlocked, false, 'is_unlocked deve permanecer false para usuário free');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 7: Visualização pública do Showroom oficial (leitura liberada)
    // -------------------------------------------------------------------------
    await test('Cenário 7: Showroom público acessível para leitura sem paywall na interface', async () => {
      const res = await request('GET', '/api/projects/showroom_balanca_hx711');
      assert.equal(res.status, 200);
      assert.equal(res.json?.success, true);
      assert.equal(res.json?.project?.is_showroom, true);
      assert.equal(res.json?.project?.paywall_active, false);
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 8: Tentativa de exportar projeto do Showroom sem plano pago (403)
    // -------------------------------------------------------------------------
    await test('Cenário 8: Exportação de projeto do Showroom bloqueada para plano gratuito (403)', async () => {
      const res = await request('GET', '/api/projects/showroom_balanca_hx711/export', {
        'x-user-id': 'usr_alice_free'
      });
      assert.equal(res.status, 403);
      assert.equal(res.json?.code, 'SHOWROOM_EXPORT_LOCKED');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 9: Exportação de projeto do Showroom com Plano Pro Maker (200 ZIP)
    // -------------------------------------------------------------------------
    await test('Cenário 9: Exportação de projeto do Showroom liberada para usuário Pro Maker (200 ZIP)', async () => {
      const res = await request('GET', '/api/projects/showroom_balanca_hx711/export', {
        'x-user-id': 'usr_bob_pro'
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['content-type'], 'application/zip');
      assert.ok(Buffer.byteLength(res.body) > 500, 'Tamanho do ZIP deve ser superior a 500 bytes');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 10: Exportação de projeto próprio desbloqueado
    // -------------------------------------------------------------------------
    await test('Cenário 10: Exportação de projeto próprio desbloqueado entregue em ZIP com sucesso', async () => {
      const bobProject: ProjectRecord = {
        id: 'proj_bob_unlocked_01',
        user_id: 'usr_bob_pro',
        titulo: 'Projeto Bob Pro Desbloqueado',
        tipo: 'SOFTWARE',
        preview_metadata: {},
        full_source_payload: {
          htmlGerado: '<html><body>Bob Project</body></html>'
        },
        is_unlocked: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      inMemoryProjects.set('proj_bob_unlocked_01', bobProject);

      const res = await request('GET', '/api/projects/proj_bob_unlocked_01/export', {
        'x-user-id': 'usr_bob_pro'
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers['content-type'], 'application/zip');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 11: Webhook MP com pagamento aprovado (concessão idempotente)
    // -------------------------------------------------------------------------
    await test('Cenário 11: Webhook MP de aprovação concede cotas de forma estrita e idempotente', async () => {
      const buyerId = 'usr_test_buyer_wh';
      const userBuyer: UserProfileRecord = {
        id: buyerId,
        email: 'buyer@example.com',
        nome: 'Buyer Test',
        plano: 'free',
        geracoes_limite: 1,
        geracoes_usadas_mes: 0,
        role: 'user',
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      inMemoryProfiles.set(buyerId, userBuyer);

      // Aplica aprovação via serviço de monetização
      const paymentId = 'mp_audit_pay_1001';
      const firstApproval = await applyPaymentApproval(paymentId, {
        userId: buyerId,
        tipo: 'plan_pro'
      });
      assert.equal(firstApproval.success, true);
      assert.equal(firstApproval.tipo, 'plan_pro');
      assert.equal(inMemoryProfiles.get(buyerId)?.plano, 'studio');
      assert.equal(inMemoryProfiles.get(buyerId)?.geracoes_limite, 40);

      // Reenvio do mesmo pagamento (Idempotência)
      const secondApproval = await applyPaymentApproval(paymentId, {
        userId: buyerId,
        tipo: 'plan_pro'
      });
      assert.equal(secondApproval.duplicate, true);
      assert.equal(inMemoryProfiles.get(buyerId)?.geracoes_limite, 40);
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 12: Webhook MP com pagamento reembolsado / estornado (revogação)
    // -------------------------------------------------------------------------
    await test('Cenário 12: Webhook MP de reembolso/estorno revoga plano e bloqueia projeto (applyPaymentRevocation)', async () => {
      const victimId = 'usr_refund_target';
      inMemoryProfiles.set(victimId, {
        id: victimId,
        email: 'refund@example.com',
        nome: 'Refund Target',
        plano: 'pro',
        geracoes_limite: 25,
        geracoes_usadas_mes: 2,
        role: 'user',
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      const refundProj: ProjectRecord = {
        id: 'proj_refund_locked',
        user_id: victimId,
        titulo: 'Projeto Alvo de Reembolso',
        tipo: 'SOFTWARE',
        preview_metadata: {},
        full_source_payload: {},
        is_unlocked: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      inMemoryProjects.set('proj_refund_locked', refundProj);

      await applyPaymentRevocation('mp_audit_pay_1001', {
        userId: victimId,
        projectId: 'proj_refund_locked',
        tipo: 'plan_pro'
      });

      const profileAfterRevocation = inMemoryProfiles.get(victimId);
      assert.equal(profileAfterRevocation?.plano, 'free', 'Plano deve ser rebaixado para free');
      assert.equal(profileAfterRevocation?.geracoes_limite, 1, 'Limite de gerações deve voltar para 1');
      assert.equal(inMemoryProjects.get('proj_refund_locked')?.is_unlocked, false, 'Projeto deve ser bloqueado');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 13: Bloqueio de simulação de cartão em produção (P0-06 Auth + P0-05 Fail-Closed)
    // -------------------------------------------------------------------------
    await test('Cenário 13: Checkout de cartão exige auth (401) e falha fechado em produção (HTTP 503 Fail-Closed)', async () => {
      const prevEnv = process.env.NODE_ENV;
      const prevToken = process.env.MP_ACCESS_TOKEN;
      process.env.NODE_ENV = 'production';
      delete process.env.MP_ACCESS_TOKEN;

      // 13a. Sem Authorization -> 401 (P0-06)
      const unauthRes = await request(
        'POST',
        '/api/checkout/card',
        {},
        {
          tipo: 'plan_starter',
          projectId: 'proj_123',
          cardToken: 'fake_card_token_123'
        }
      );

      // 13b. Com Authorization em produção sem credenciais Supabase/MP -> 503 fail-closed (P0-05)
      const authRes = await request(
        'POST',
        '/api/checkout/card',
        { Authorization: 'Bearer prod_fake_jwt_token' },
        {
          tipo: 'plan_starter',
          projectId: 'proj_123',
          cardToken: 'fake_card_token_123'
        }
      );

      process.env.NODE_ENV = prevEnv;
      if (prevToken) process.env.MP_ACCESS_TOKEN = prevToken;

      assert.equal(unauthRes.status, 401, 'Checkout de cartão anônimo deve retornar HTTP 401');
      assert.equal(authRes.status, 503, 'Deve retornar HTTP 503 em produção quando Supabase/MP não configurado');
      assert.equal(authRes.json?.success, false);
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 14: Consumo automático, reembolso em erro de provedor (P0-03) e bloqueio sem saldo
    // -------------------------------------------------------------------------
    await test('Cenário 14: Geração sem x-consume-credit aplica cota automaticamente e estorna em falha de provedor (P0-03)', async () => {
      const quotaUser: UserProfileRecord = {
        id: 'usr_quota_test_auto',
        email: 'quota_auto@example.com',
        nome: 'Quota Auto',
        plano: 'free',
        geracoes_limite: 1,
        geracoes_usadas_mes: 0,
        role: 'user',
        is_admin: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      inMemoryProfiles.set('usr_quota_test_auto', quotaUser);

      // 14a. Chamada sem x-consume-credit quando provedores de IA falham (sem chaves em CI) -> estorna o crédito (P0-03)
      const res = await request(
        'POST',
        '/api/ai/generate',
        {
          Authorization: 'Bearer test_token_usr_quota_test_auto'
        },
        {
          contents: 'Criar dashboard simples de controle financeiro'
        }
      );
      assert.ok(res.status >= 400, 'Sem chaves de IA no ambiente de teste deve retornar erro');
      const afterFailedGen = inMemoryProfiles.get('usr_quota_test_auto');
      assert.equal(
        afterFailedGen?.geracoes_usadas_mes,
        0,
        'P0-03: Crédito pré-debitado deve ser estornado quando o provedor de IA falha'
      );

      // 14b. Quando o saldo real já está esgotado (geracoes_usadas_mes = 1), geração sem x-consume-credit é barrada com 403
      quotaUser.geracoes_usadas_mes = 1;
      inMemoryProfiles.set('usr_quota_test_auto', quotaUser);

      const res2 = await request(
        'POST',
        '/api/ai/generate',
        {
          Authorization: 'Bearer test_token_usr_quota_test_auto'
        },
        {
          contents: 'Segunda geração sem saldo'
        }
      );
      assert.equal(res2.status, 403, 'Segunda requisição sem saldo deve ser barrada com 403 mesmo sem x-consume-credit');
      assert.equal(res2.json?.code, 'QUOTA_OR_AUTH_DENIED');
    });

    // -------------------------------------------------------------------------
    // CENÁRIO 15: Bloqueio de comando IoT sem token válido (rejeição 401 sem bypass)
    // -------------------------------------------------------------------------
    await test('Cenário 15: Comando IoT /api/iot/command sem credencial ou com bypass falso é rejeitado com 401', async () => {
      // 1. Sem header
      const res1 = await request('POST', '/api/iot/command', {}, {
        device_id: 'esp32_device_01',
        command: 'reboot'
      });
      assert.equal(res1.status, 401, 'Requisição anônima deve receber 401');

      // 2. Com o antigo bypass x-parvus-client: web-ui (deve ser rejeitado)
      const res2 = await request(
        'POST',
        '/api/iot/command',
        {
          'x-parvus-client': 'web-ui'
        },
        {
          device_id: 'esp32_device_01',
          command: 'reboot'
        }
      );
      assert.equal(res2.status, 401, 'Antigo bypass x-parvus-client: web-ui deve receber 401');

      // 3. Com token válido de dispositivo
      const res3 = await request(
        'POST',
        '/api/iot/command',
        {
          'x-device-token': 'token_esp32_secure_1234'
        },
        {
          device_id: 'esp32_device_01',
          command: 'set_relay_on'
        }
      );
      assert.equal(res3.status, 200, 'Requisição com token válido de dispositivo deve ter sucesso');
      assert.equal(res3.json?.success, true);
    });

    console.log('\n================================================================');
    console.log(`🏁 RESULTADO DA AUDITORIA: ${passed} PASSOU | ${failed} FALHOU`);
    console.log('================================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } finally {
    server.close();
  }
}

runRemediationAuditSuite().catch((err) => {
  console.error('\n❌ ERRO CRÍTICO NA EXECUÇÃO DOS TESTES DE AUDITORIA:', err);
  process.exit(1);
});
