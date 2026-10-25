import express from 'express';
import { monetizationRouter, extractClientIp, safeUpdateSupabaseProfile } from '../src/lib/monetizationRoutes';
import { inMemoryCoupons, inMemoryCouponRedemptions, inMemoryProfiles, inMemoryLaunchCampaign } from '../src/lib/monetizationService';
import { checkGenerationLimit } from '../src/lib/services/generationLimitService';

async function runTests() {
  console.log('================================================================');
  console.log('TEST SUITE: SISTEMA DE CUPONS, ANTI-FRAUDE IP/EMAIL & CAMPANHAS');
  console.log('================================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, msg: string) {
    if (condition) {
      console.log(`[PASS] ${msg}`);
      passed++;
    } else {
      console.error(`[FAIL] ${msg}`);
      failed++;
    }
  }

  // --------------------------------------------------------------------------
  // TEST 1: Criação de cupom e persistência
  // --------------------------------------------------------------------------
  console.log('\n--- 1. Teste de Criação e Persistência de Cupons ---');
  const app = express();
  app.use(express.json());
  app.use(monetizationRouter);

  const server = app.listen(4999);

  try {
    const adminHeaders = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer mock_admin_token',
      'x-user-email': 'rehitutcontato@gmail.com',
      'x-dev-admin': 'true'
    };

    const testCode = 'TEST-LINKEDIN-' + Math.floor(Math.random() * 10000);
    const createRes = await fetch('http://127.0.0.1:4999/api/admin/coupons', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        code: testCode,
        tipo: 'generation_package',
        beneficio_detalhes: {
          hardware_credits: 3,
          software_credits: 3,
          export_credits: 3,
          description: 'Pacote VIP Teste 3 HW + 3 SW'
        },
        max_uses: 10,
        expires_at: new Date(Date.now() + 86400000).toISOString()
      })
    });
    const createData = await createRes.json();

    assert(createRes.status === 200 && createData.success === true, 'Cupom criado com status 200');
    assert(createData.coupon?.code === testCode, `Código do cupom é ${testCode}`);
    assert(/^[0-9a-f-]{36}$/i.test(createData.coupon?.id), `ID gerado é um UUID válido (${createData.coupon?.id})`);

    // Consulta de cupons
    const listRes = await fetch('http://127.0.0.1:4999/api/admin/coupons', {
      headers: adminHeaders
    });
    const listData = await listRes.json();
    assert(listData.success === true, 'Lista de cupons retornada com sucesso');
    assert(Array.isArray(listData.coupons) && listData.coupons.some((c: any) => c.code === testCode), 'Cupom recém-criado persiste na listagem');

    // --------------------------------------------------------------------------
    // TEST 2: Resgate de Cupom e Elevação de Plano Free -> cota_avulsa
    // --------------------------------------------------------------------------
    console.log('\n--- 2. Teste de Resgate de Cupom & Elevação de Plano ---');
    const mockUserId = 'user_client_1001';
    const mockEmail = 'cliente1@industria.com.br';
    const mockIp = '189.40.50.60';

    inMemoryProfiles.set(mockUserId, {
      id: mockUserId,
      email: mockEmail,
      nome: 'Cliente Industrial 1',
      plano: 'free',
      geracoes_limite: 1,
      geracoes_usadas_mes: 0,
      creditos_hardware_limite: 0,
      creditos_hardware_usados: 0,
      creditos_software_limite: 1,
      creditos_software_usados: 0,
      exportacoes_limite: 0,
      exportacoes_usadas: 0,
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    const redeemRes = await fetch('http://127.0.0.1:4999/api/coupons/redeem', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': mockUserId,
        'x-user-email': mockEmail,
        'x-forwarded-for': mockIp
      },
      body: JSON.stringify({ code: testCode })
    });
    const redeemData = await redeemRes.json();

    assert(redeemRes.status === 200 && redeemData.success === true, 'Cupom resgatado com sucesso pelo cliente');
    assert(redeemData.profile?.plano === 'cota_avulsa', 'Plano promovido de free para cota_avulsa para contornar paywall');
    assert(redeemData.profile?.creditos_hardware_limite === 3, '3 créditos de hardware concedidos');
    assert(redeemData.profile?.creditos_software_limite === 4, '1 crédito prévio + 3 software = 4 créditos');
    assert(redeemData.profile?.exportacoes_limite === 3, '3 créditos de exportação ZIP concedidos');

    // --------------------------------------------------------------------------
    // TEST 3: Anti-Fraude — Rejeição de Reuso pelo mesmo Usuário
    // --------------------------------------------------------------------------
    console.log('\n--- 3. Teste Anti-Fraude: Bloqueio por Usuário ---');
    const dupUserRes = await fetch('http://127.0.0.1:4999/api/coupons/redeem', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': mockUserId,
        'x-user-email': mockEmail,
        'x-forwarded-for': '189.40.50.99' // outro IP, mesmo user
      },
      body: JSON.stringify({ code: testCode })
    });
    const dupUserData = await dupUserRes.json();
    assert(dupUserRes.status === 400 && dupUserData.success === false, 'Reuso pelo mesmo usuário bloqueado');

    // --------------------------------------------------------------------------
    // TEST 4: Anti-Fraude — Rejeição de Reuso pelo mesmo E-mail (Conta burner)
    // --------------------------------------------------------------------------
    console.log('\n--- 4. Teste Anti-Fraude: Bloqueio por E-mail ---');
    inMemoryProfiles.set('user_burner_2002', {
      id: 'user_burner_2002',
      email: mockEmail,
      nome: 'Conta Burner 1',
      plano: 'free',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    const dupEmailRes = await fetch('http://127.0.0.1:4999/api/coupons/redeem', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'user_burner_2002', // outro user id
        'x-user-email': mockEmail,       // mesmo email
        'x-forwarded-for': '189.40.50.99'
      },
      body: JSON.stringify({ code: testCode })
    });
    const dupEmailData = await dupEmailRes.json();
    assert(dupEmailRes.status === 400 && dupEmailData.success === false, 'Reuso pelo mesmo e-mail bloqueado');

    // --------------------------------------------------------------------------
    // TEST 5: Anti-Fraude — Rejeição de Reuso pelo mesmo IP de Rede
    // --------------------------------------------------------------------------
    console.log('\n--- 5. Teste Anti-Fraude: Bloqueio por IP de Rede ---');
    inMemoryProfiles.set('user_burner_3003', {
      id: 'user_burner_3003',
      email: 'outro_email@teste.com',
      nome: 'Conta Burner 2',
      plano: 'free',
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    const dupIpRes = await fetch('http://127.0.0.1:4999/api/coupons/redeem', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'user_burner_3003', // outro user id
        'x-user-email': 'outro_email@teste.com', // outro email
        'x-forwarded-for': mockIp        // MESMO IP DA REDE
      },
      body: JSON.stringify({ code: testCode })
    });
    const dupIpData = await dupIpRes.json();
    assert(dupIpRes.status === 400 && dupIpData.success === false, 'Reuso pelo mesmo IP da rede bloqueado');
    assert(dupIpData.error.includes('dispositivo ou rede'), 'Mensagem explícita de limitação por rede');

    // --------------------------------------------------------------------------
    // TEST 6: Campanha de Lançamento — Persistência Bidirecional
    // --------------------------------------------------------------------------
    console.log('\n--- 6. Teste da Campanha de Lançamento ---');
    const campUpdateRes = await fetch('http://127.0.0.1:4999/api/admin/campaign', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        is_active: true,
        nome: 'Campanha Teste LinkedIn',
        free_generations_hardware: 5,
        free_generations_software: 5,
        free_exports: 5
      })
    });
    const campUpdateData = await campUpdateRes.json();
    assert(campUpdateRes.status === 200 && campUpdateData.success === true, 'Campanha atualizada com sucesso');
    assert(campUpdateData.campaign?.is_active === true, 'Campanha marcada como ativa');
    assert(campUpdateData.campaign?.free_hardware_credits === 5, 'Mapeamento free_hardware_credits = 5');

    // Endpoint público da campanha (usado no cadastro e UI)
    const publicCampRes = await fetch('http://127.0.0.1:4999/api/campaign/active');
    const publicCampData = await publicCampRes.json();
    assert(publicCampData.success === true && publicCampData.campaign?.is_active === true, 'Endpoint público /api/campaign/active retorna campanha ativa');

    // --------------------------------------------------------------------------
    // TEST 7: Resiliência de Schema (Safe Profile Update Fallback)
    // --------------------------------------------------------------------------
    console.log('\n--- 7. Teste de Degradação Graciosa do Schema ---');
    // Mock Supabase client that simulates PostgREST PGRST204 error on missing column
    let errorTriggered = false;
    const mockSb = {
      from: (_tableName: string) => ({
        update: (payload: any) => ({
          eq: async (_col: string, _val: string) => {
            if (payload.creditos_hardware_limite !== undefined) {
              errorTriggered = true;
              return { error: { message: "Could not find the 'creditos_hardware_limite' column of 'profiles' in the schema cache" } };
            }
            return { error: null };
          }
        })
      })
    };

    const safeResult = await safeUpdateSupabaseProfile(mockSb, 'user_test_fallback', {
      plano: 'studio',
      geracoes_limite: 25,
      creditos_hardware_limite: 25
    });

    assert(errorTriggered, 'Erro simulado de coluna inexistente disparado');
    assert(safeResult.success === true, 'safeUpdateSupabaseProfile recuperou automaticamente retirando a coluna ausente');

    // --------------------------------------------------------------------------
    // TEST 8: Permissões do Master Admin (rehitutcontato@gmail.com)
    // --------------------------------------------------------------------------
    console.log('\n--- 8. Teste de Acesso do Master Admin ---');
    const mockSbAdmin = {
      auth: {
        getSession: async () => ({
          data: {
            session: {
              user: { id: 'admin_id_001', email: 'rehitutcontato@gmail.com' }
            }
          }
        }),
        getUser: async () => ({
          data: {
            user: { id: 'admin_id_001', email: 'rehitutcontato@gmail.com' }
          }
        })
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: { id: 'admin_id_001', email: 'rehitutcontato@gmail.com', plano: 'admin' },
              error: null
            })
          })
        }),
        update: () => ({ eq: async () => ({ error: null }) })
      })
    };

    const adminLimit = await checkGenerationLimit('admin_id_001', mockSbAdmin);
    assert(adminLimit.allowed === true, 'Master Admin tem permissão de geração allowed: true');
    assert(adminLimit.plan === 'admin', 'Master Admin tem plano admin');
    assert(adminLimit.limit === 999999, 'Master Admin tem limite 999999 (infinito)');
    assert(adminLimit.canExport === true, 'Master Admin tem permissão total de exportação ZIP');

  } finally {
    server.close();
  }

  console.log('\n================================================================');
  console.log(`RESULTADO FINAL: ${passed} PASSOU, ${failed} FALHOU`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Erro na suíte de testes:', err);
  process.exit(1);
});
