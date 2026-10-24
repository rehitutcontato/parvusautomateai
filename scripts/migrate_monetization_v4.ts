import dotenv from 'dotenv';
dotenv.config();

import { getSupabaseAdmin, inMemoryProfiles } from '../src/lib/monetizationService';

export const MASTER_ADMIN_EMAIL = 'rehitutcontato@gmail.com';

export async function runMonetizationV4Migration() {
  console.log('================================================================');
  console.log('PARVUS INTELLIGENCE // MIGRAÇÃO V4.0 DE SALDOS E COTAS HÍBRIDAS');
  console.log('================================================================');

  const sb = await getSupabaseAdmin(false);

  let updatedDbCount = 0;
  let preservedAdminCount = 0;

  if (sb) {
    console.log('[SUPABASE] Conectado ao banco de dados. Iniciando varredura de usuários...');
    try {
      // 1. Busca todos os perfis cadastrados
      const { data: profiles, error: fetchErr } = await sb
        .from('profiles')
        .select('*');

      if (fetchErr) {
        console.warn('[SUPABASE] Erro ao listar perfis:', fetchErr.message);
      } else if (profiles && profiles.length > 0) {
        console.log(`[SUPABASE] Total de perfis encontrados: ${profiles.length}`);

        for (const user of profiles) {
          const userEmail = (user.email || '').toLowerCase().trim();
          const isMaster = userEmail === MASTER_ADMIN_EMAIL;

          if (isMaster) {
            // Preserva e consolida privilégios ilimitados do Master Admin
            await sb.from('profiles').update({
              plano: 'admin',
              is_admin: true,
              role: 'admin',
              geracoes_limite: 999999,
              creditos_hardware_limite: 999999,
              creditos_hardware_usados: user.creditos_hardware_usados || 0,
              creditos_software_limite: 999999,
              creditos_software_usados: user.creditos_software_usados || 0,
              exportacoes_limite: 999999,
              exportacoes_usadas: user.exportacoes_usadas || 0,
              is_whitelabel: true,
              updated_at: new Date().toISOString()
            }).eq('id', user.id);

            preservedAdminCount++;
            console.log(`[ADMIN PRESERVADO] ${userEmail} (ID: ${user.id}) -> Mantido como Admin Ilimitado`);
          } else {
            // Converte usuário comum para o novo Plano Free (1 geração software, 0 exportações)
            await sb.from('profiles').update({
              plano: 'free',
              is_admin: false,
              role: 'user',
              geracoes_limite: 1,
              geracoes_usadas_mes: 0,
              creditos_hardware_limite: 0,
              creditos_hardware_usados: 0,
              creditos_software_limite: 1,
              creditos_software_usados: 0,
              exportacoes_limite: 0,
              exportacoes_usadas: 0,
              plano_expira_em: null,
              is_whitelabel: false,
              updated_at: new Date().toISOString()
            }).eq('id', user.id);

            updatedDbCount++;
            console.log(`[MIGRADO PARA FREE] ${userEmail || user.id} -> Plano Free (1 geração, 0 exportações)`);
          }
        }
      } else {
        console.log('[SUPABASE] Nenhum perfil encontrado no banco para migração.');
      }
    } catch (err: any) {
      console.error('[SUPABASE] Falha na execução da migração remota:', err.message);
    }
  } else {
    console.log('[INFO] Supabase não configurado neste ambiente. Aplicando migração nos perfis em memória...');
  }

  // Sanitiza perfis em memória
  let inMemCount = 0;
  for (const [id, prof] of inMemoryProfiles.entries()) {
    const email = (prof.email || '').toLowerCase().trim();
    if (email === MASTER_ADMIN_EMAIL) {
      prof.plano = 'admin';
      prof.is_admin = true;
      prof.role = 'admin';
      prof.geracoes_limite = 999999;
      prof.creditos_hardware_limite = 999999;
      prof.creditos_software_limite = 999999;
      prof.exportacoes_limite = 999999;
    } else {
      prof.plano = 'free';
      prof.is_admin = false;
      prof.role = 'user';
      prof.geracoes_limite = 1;
      prof.geracoes_usadas_mes = 0;
      prof.creditos_hardware_limite = 0;
      prof.creditos_hardware_usados = 0;
      prof.creditos_software_limite = 1;
      prof.creditos_software_usados = 0;
      prof.exportacoes_limite = 0;
      prof.exportacoes_usadas = 0;
      inMemCount++;
    }
    inMemoryProfiles.set(id, prof);
  }

  console.log('================================================================');
  console.log(`MIGRAÇÃO CONCLUÍDA COM SUCESSO!`);
  console.log(`- Usuários convertidos para Plano Free no Supabase: ${updatedDbCount}`);
  console.log(`- Administradores preservados no Supabase: ${preservedAdminCount}`);
  console.log(`- Perfis em memória sanitizados: ${inMemCount}`);
  console.log('================================================================');

  return { updatedDbCount, preservedAdminCount, inMemCount };
}

// Execução direta via CLI se chamado como script
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  runMonetizationV4Migration()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Erro fatal na migração:', err);
      process.exit(1);
    });
}
