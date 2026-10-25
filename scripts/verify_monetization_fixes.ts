import assert from 'assert';
import { checkGenerationLimit } from '../src/lib/services/generationLimitService';
import { safeUpdateSupabaseProfile } from '../src/lib/monetizationRoutes';

async function runMonetizationFixVerification() {
  console.log('\n========================================================================');
  console.log('🛡️  PARVUS INTELLIGENCE - AUDITORIA DE TESTES DE MONETIZAÇÃO & RESILIÊNCIA');
  console.log('   Validando Resolução dos 3 Bugs Críticos e Fallback de Schema Cache');
  console.log('========================================================================\n');

  // -------------------------------------------------------------------------
  // TESTE 1: Master Admin (rehitutcontato@gmail.com) - Acesso Absoluto Imediato
  // -------------------------------------------------------------------------
  console.log('▶ [1/5] Testando Bypass Imediato e Acesso Infinito do Master Admin...');
  const mockAdminSupabase = {
    auth: {
      getUser: async () => ({
        data: { user: { id: 'admin_master_id', email: 'rehitutcontato@gmail.com' } },
        error: null
      })
    },
    from: (table: string) => ({
      update: () => ({ eq: async () => ({ error: null }) }),
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            // Simula erro PGRST204 de schema cache desatualizado para provar que o admin NUNCA é bloqueado
            return {
              data: null,
              error: { code: 'PGRST204', message: "Could not find the 'creditos_hardware_limite' column of 'profiles' in the schema cache" }
            };
          }
        })
      })
    })
  };

  const adminResult = await checkGenerationLimit('admin_master_id', mockAdminSupabase);
  assert.strictEqual(adminResult.allowed, true, 'Master Admin deve estar sempre permitido');
  assert.strictEqual(adminResult.remaining, 999999, 'Master Admin deve ter 999999 de saldo');
  assert.strictEqual(adminResult.canExport, true, 'Master Admin deve ter exportação liberada');
  assert.strictEqual(adminResult.plan, 'admin', 'Plano do Master Admin deve ser admin');
  console.log('  ✅ [PASS] Master Admin rehitutcontato@gmail.com acessa com 999999 cotas mesmo com schema desatualizado!');

  // -------------------------------------------------------------------------
  // TESTE 2: Fallback Elegante de Schema Cache (PGRST204) para Usuário Comum
  // -------------------------------------------------------------------------
  console.log('\n▶ [2/5] Testando Degradação Elegante de Schema (PGRST204 -> Fallback Canônico)...');
  const mockStaleSchemaSupabase = {
    auth: {
      getUser: async () => ({
        data: { user: { id: 'user_regular_id', email: 'cliente@empresa.com' } },
        error: null
      })
    },
    from: (table: string) => ({
      select: (cols: string) => ({
        eq: () => ({
          maybeSingle: async () => {
            if (cols.includes('creditos_hardware_limite')) {
              // Primeira tentativa com colunas granulares: falha com PGRST204
              return {
                data: null,
                error: { code: 'PGRST204', message: "Could not find the 'creditos_hardware_limite' column" }
              };
            }
            // Segunda tentativa (fallback com colunas canônicas): sucesso
            return {
              data: {
                id: 'user_regular_id',
                plano: 'free',
                geracoes_limite: 1,
                geracoes_usadas_mes: 0,
                mes_referencia: new Date().toISOString().slice(0, 7)
              },
              error: null
            };
          }
        })
      })
    })
  };

  const fallbackResult = await checkGenerationLimit('user_regular_id', mockStaleSchemaSupabase);
  assert.strictEqual(fallbackResult.allowed, true, 'Usuário novo no Free deve ter 1 geração permitida');
  assert.strictEqual(fallbackResult.remaining, 1, 'Saldo restante deve ser 1');
  assert.strictEqual(fallbackResult.hardwareRemaining, 1, 'Deve permitir 1 degustação de hardware');
  assert.strictEqual(fallbackResult.softwareRemaining, 1, 'Deve permitir 1 degustação de software');
  assert.strictEqual(fallbackResult.canExport, false, 'Exportação deve estar bloqueada no Free');
  console.log('  ✅ [PASS] Fallback automático para colunas universais aprovado sem estourar PGRST204!');

  // -------------------------------------------------------------------------
  // TESTE 3: Regra de Negócio do Plano Free (1ª Geração Permitida, 2ª Bloqueada)
  // -------------------------------------------------------------------------
  console.log('\n▶ [3/5] Testando Ciclo de Degustação do Plano Free (1 permitida, bloqueio subsequente)...');
  const mockUsedFreeSupabase = {
    auth: {
      getUser: async () => ({
        data: { user: { id: 'user_used_free', email: 'teste@exemplo.com' } },
        error: null
      })
    },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: {
              id: 'user_used_free',
              plano: 'free',
              geracoes_limite: 1,
              geracoes_usadas_mes: 1, // Já consumiu sua 1ª geração gratuita
              mes_referencia: new Date().toISOString().slice(0, 7)
            },
            error: null
          })
        })
      })
    })
  };

  const usedFreeResult = await checkGenerationLimit('user_used_free', mockUsedFreeSupabase);
  assert.strictEqual(usedFreeResult.allowed, false, 'Usuário que usou a 1ª geração Free deve ser bloqueado');
  assert.strictEqual(usedFreeResult.remaining, 0, 'Saldo restante deve ser 0');
  console.log('  ✅ [PASS] Bloqueio correto após 1ª geração de degustação consumida!');

  // -------------------------------------------------------------------------
  // TESTE 4: safeUpdateSupabaseProfile - Resiliência a Colunas Inexistentes
  // -------------------------------------------------------------------------
  console.log('\n▶ [4/5] Testando safeUpdateSupabaseProfile com Fallback em Erro de Coluna...');
  let updateAttempts = 0;
  let finalSavedData: any = null;

  const mockDbWithStaleSchema = {
    from: (table: string) => ({
      update: (payload: any) => ({
        eq: async (col: string, val: string) => {
          updateAttempts++;
          if (payload.creditos_hardware_limite !== undefined) {
            // Rejeita colunas granulares
            return { error: { code: 'PGRST204', message: "column 'creditos_hardware_limite' does not exist" } };
          }
          finalSavedData = payload;
          return { error: null };
        }
      })
    })
  };

  const updateResult = await safeUpdateSupabaseProfile(mockDbWithStaleSchema, 'target_user_id', {
    plano: 'studio',
    geracoes_limite: 25,
    creditos_hardware_limite: 25,
    creditos_software_limite: 25,
    exportacoes_limite: 25
  });

  assert.strictEqual(updateResult.success, true, 'Atualização deve ter sucesso via fallback');
  assert.strictEqual(updateAttempts, 2, 'Deve ter tentado primeiro com colunas granulares e depois com canônicas');
  assert.strictEqual(finalSavedData.plano, 'studio', 'Plano deve ter sido atualizado para studio');
  assert.strictEqual(finalSavedData.geracoes_limite, 25, 'Limite deve ter sido atualizado para 25');
  console.log('  ✅ [PASS] safeUpdateSupabaseProfile interceptou o erro e salvou dados canônicos sem falhar!');

  // -------------------------------------------------------------------------
  // TESTE 5: Plano Cota Avulsa (single_project) - 6 Gerações (3 HW + 3 SW) e 1 Exportação
  // -------------------------------------------------------------------------
  console.log('\n▶ [5/5] Testando Modelo Híbrido: Cota Avulsa (6 gerações, 1 exportação)...');
  const mockSingleProjectSupabase = {
    auth: {
      getUser: async () => ({
        data: { user: { id: 'cota_avulsa_user', email: 'avulso@cliente.com' } },
        error: null
      })
    },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: {
              id: 'cota_avulsa_user',
              plano: 'single_project',
              geracoes_limite: 6,
              geracoes_usadas_mes: 2,
              creditos_hardware_limite: 3,
              creditos_hardware_usados: 1,
              creditos_software_limite: 3,
              creditos_software_usados: 1,
              exportacoes_limite: 1,
              exportacoes_usadas: 0,
              mes_referencia: new Date().toISOString().slice(0, 7)
            },
            error: null
          })
        })
      })
    })
  };

  const singleProjResult = await checkGenerationLimit('cota_avulsa_user', mockSingleProjectSupabase);
  assert.strictEqual(singleProjResult.allowed, true, 'Usuário com cota avulsa deve poder gerar');
  assert.strictEqual(singleProjResult.remaining, 4, 'Saldo geral restante deve ser 4');
  assert.strictEqual(singleProjResult.hardwareRemaining, 2, 'Saldo de hardware restante deve ser 2');
  assert.strictEqual(singleProjResult.softwareRemaining, 2, 'Saldo de software restante deve ser 2');
  assert.strictEqual(singleProjResult.canExport, true, 'Usuário com cota avulsa tem direito a exportar');
  console.log('  ✅ [PASS] Cota Avulsa validada: 6 gerações (3 HW + 3 SW) e 1 exportação ZIP liberada!');

  console.log('\n========================================================================');
  console.log('🏆  TODOS OS 5 TESTES DE MONETIZAÇÃO, RESILIÊNCIA E BLINDAGEM PASSARAM!');
  console.log('========================================================================\n');
}

runMonetizationFixVerification().catch((err) => {
  console.error('\n❌ Falha na bateria de testes:', err);
  process.exit(1);
});
