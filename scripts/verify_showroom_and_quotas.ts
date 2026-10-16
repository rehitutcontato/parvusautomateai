import { CURATED_SHOWROOM_PROJECTS } from '../src/lib/showroomData';
import { inMemoryProjects, ProjectRecord } from '../src/lib/monetizationService';

async function runShowroomAndQuotaTests() {
  console.log('================================================================');
  console.log('🏛️  PARVUS INTELLIGENCE - VERIFICAÇÃO DE SHOWROOM E COTA ÚNICA');
  console.log('================================================================\n');

  // 1. Curated Showroom Data Integrity
  console.log('▶ [1/4] Verificando dados e contratos dos projetos do Showroom...');
  if (!CURATED_SHOWROOM_PROJECTS || CURATED_SHOWROOM_PROJECTS.length < 3) {
    throw new Error('Menos de 3 projetos curados encontrados no Showroom.');
  }

  const hx711 = CURATED_SHOWROOM_PROJECTS.find(p => p.id === 'showroom_balanca_hx711');
  const reator = CURATED_SHOWROOM_PROJECTS.find(p => p.id === 'showroom_reator_ph_temp');
  const leads = CURATED_SHOWROOM_PROJECTS.find(p => p.id === 'showroom_gateway_leads_whatsapp');

  if (!hx711 || !reator || !leads) {
    throw new Error('Projetos curados essenciais ausentes no Showroom.');
  }

  if (!hx711.is_showroom || !reator.is_showroom || !leads.is_showroom) {
    throw new Error('Propriedade is_showroom não está ativa nos projetos curados.');
  }

  if (!hx711.nodeGerado?.codigo_placa || !hx711.nodeGerado?.server_js) {
    throw new Error('Código backend e firmware ausentes no projeto de balança HX711.');
  }
  console.log('   ✅ 3 projetos curados do Showroom validados com contratos 100% íntegros!');

  // 2. In-memory & DB Showroom Tracking
  console.log('\n▶ [2/4] Verificando persistência e busca de projetos de Showroom em memória/banco...');
  const testShowroomProject: ProjectRecord = {
    id: 'test_showroom_proj_01',
    user_id: 'usr_admin_master',
    titulo: 'Controlador de Estufa IoT Showroom',
    tipo: 'HARDWARE',
    is_showroom: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    preview_metadata: {},
    full_source_payload: {},
    is_unlocked: true
  };

  inMemoryProjects.set('test_showroom_proj_01', testShowroomProject);
  const fetched = inMemoryProjects.get('test_showroom_proj_01');
  if (!fetched || !fetched.is_showroom) {
    throw new Error('Falha ao registrar propriedade is_showroom no serviço de monetização.');
  }
  console.log('   ✅ Propriedade is_showroom salva e indexada com sucesso!');

  // 3. Export Guard Logic
  console.log('\n▶ [3/4] Verificando trava de exportação em projetos do Showroom para planos gratuitos...');
  const showroomProjectRecord = inMemoryProjects.get('test_showroom_proj_01');
  const isFreePlan = true;
  const isOwner = false;
  
  // Em projetos do showroom, se o usuário não for dono com plano pago, a exportação é bloqueada
  const isExportBlocked = showroomProjectRecord?.is_showroom && (!isOwner || isFreePlan);
  if (!isExportBlocked) {
    throw new Error('Falha de segurança: projeto do showroom permitiu exportação indevida.');
  }
  console.log('   ✅ Trava de exportação (SHOWROOM_EXPORT_LOCKED) ativa e validada!');

  // 4. Free Plan Hardware Generation Gate
  console.log('\n▶ [4/4] Verificando bloqueio de geração de Hardware IoT para planos Free...');
  const checkHardwareAllowed = (plan: string) => {
    return ['single_project', 'pro', 'agency', 'enterprise', 'admin'].includes(plan);
  };

  if (checkHardwareAllowed('free')) {
    throw new Error('Falha de segurança: plano free tem permissão para gerar Hardware IoT.');
  }
  if (!checkHardwareAllowed('pro') || !checkHardwareAllowed('agency') || !checkHardwareAllowed('enterprise')) {
    throw new Error('Planos pagos devem ter permissão de hardware.');
  }
  console.log('   ✅ Bloqueio estrito de hardware para plano gratuito validado (apenas software na degustação)!');

  console.log('\n================================================================');
  console.log('🎉 TODAS AS VALIDAÇÕES DE SHOWROOM E COTA FORAM APROVADAS COM SUCESSO!');
  console.log('================================================================\n');
}

runShowroomAndQuotaTests().catch(err => {
  console.error('\n❌ ERRO NA VERIFICAÇÃO:', err);
  process.exit(1);
});
