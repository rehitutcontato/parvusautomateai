export async function checkGenerationLimit(userId: string, supabaseClient: any) {
  try {
    // 1. Identificação do usuário e verificação prioritária de Master Admin
    let userEmail = '';
    try {
      const { data: sessionData } = await supabaseClient.auth.getSession();
      userEmail = (sessionData?.session?.user?.email || '').toLowerCase().trim();
    } catch {}
    if (!userEmail) {
      try {
        const { data: userData } = await supabaseClient.auth.getUser();
        userEmail = (userData?.user?.email || '').toLowerCase().trim();
      } catch {}
    }
    if (!userEmail) {
      try {
        const { data: profEmail } = await supabaseClient.from('profiles').select('email').eq('id', userId).maybeSingle();
        if (profEmail?.email) userEmail = profEmail.email.toLowerCase().trim();
      } catch {}
    }

    const isMasterAdmin = userEmail === 'rehitutcontato@gmail.com';

    // Se for o Master Admin oficial, concede acesso infinito imediatamente sem depender do estado do schema
    if (isMasterAdmin) {
      try {
        await supabaseClient
          .from('profiles')
          .update({
            plano: 'admin',
            is_admin: true,
            geracoes_limite: 999999
          })
          .eq('id', userId);
      } catch {
        // Fallback não-bloqueante
      }

      return {
        allowed: true,
        usedThisMonth: 0,
        limit: 999999,
        plan: 'admin',
        remaining: 999999,
        hardwareRemaining: 999999,
        softwareRemaining: 999999,
        exportCreditsRemaining: 999999,
        canExport: true,
        isWhiteLabel: true,
        expiresAt: null,
        daysUntilNextInvoice: 999
      };
    }

    // 2. Consulta defensiva de perfil com degradação elegante de schema (Graceful Schema Degradation)
    let profile: any = null;
    let hasGranularColumns = true;

    const { data: granularProfile, error: granularError } = await supabaseClient
      .from('profiles')
      .select('email, plano, subscription_status, plano_expira_em, current_period_end, geracoes_usadas_mes, geracoes_limite, creditos_hardware_limite, creditos_hardware_usados, creditos_software_limite, creditos_software_usados, exportacoes_limite, exportacoes_usadas, mes_referencia, is_admin, is_whitelabel')
      .eq('id', userId)
      .maybeSingle();

    if (granularError) {
      hasGranularColumns = false;
      const { data: legacyProfile, error: legacyError } = await supabaseClient
        .from('profiles')
        .select('email, plano, plano_expira_em, geracoes_usadas_mes, geracoes_limite, mes_referencia, is_admin, is_whitelabel')
        .eq('id', userId)
        .maybeSingle();

      if (legacyError && legacyError.code !== 'PGRST116') {
        console.warn('[GENERATION LIMIT] Aviso na consulta legada de perfis:', legacyError.message);
      }
      profile = legacyProfile;
    } else {
      profile = granularProfile;
    }

    // 3. Se o perfil não existir ainda no banco (ex: novo cadastro pendente de trigger), concede 1 geração de degustação sem exportação
    if (!profile) {
      return {
        allowed: true,
        usedThisMonth: 0,
        limit: 1,
        plan: 'free',
        remaining: 1,
        hardwareRemaining: 1,
        softwareRemaining: 1,
        exportCreditsRemaining: 0,
        canExport: false,
        isWhiteLabel: false,
        expiresAt: null,
        daysUntilNextInvoice: 0
      };
    }

    // 4. Sanitização de segurança: apenas rehitutcontato@gmail.com pode ter plano admin
    const profileEmail = (profile.email || userEmail || '').toLowerCase().trim();
    const isProfileMasterAdmin = profileEmail === 'rehitutcontato@gmail.com' || isMasterAdmin;

    if (!isProfileMasterAdmin && (profile.plano === 'admin' || profile.is_admin || (profile.geracoes_limite && profile.geracoes_limite >= 99999))) {
      const mesAtualSanitize = new Date().toISOString().slice(0, 7);
      const safeSanitizeUpdate: any = {
        plano: 'free',
        is_admin: false,
        role: 'user',
        geracoes_limite: 1,
        geracoes_usadas_mes: 0,
        mes_referencia: mesAtualSanitize
      };

      if (hasGranularColumns) {
        Object.assign(safeSanitizeUpdate, {
          creditos_hardware_limite: 0,
          creditos_hardware_usados: 0,
          creditos_software_limite: 1,
          creditos_software_usados: 0,
          exportacoes_limite: 0,
          exportacoes_usadas: 0,
        });
      }

      try {
        await supabaseClient.from('profiles').update(safeSanitizeUpdate).eq('id', userId);
      } catch {}

      profile.plano = 'free';
      profile.is_admin = false;
      profile.geracoes_limite = 1;
      profile.geracoes_usadas_mes = 0;
      profile.mes_referencia = mesAtualSanitize;
    }

    // 5. Verificação de Expiração de Assinatura por Não Pagamento (Ciclo de 30 dias)
    const rawExpiration = profile.plano_expira_em || profile.current_period_end || null;
    const expDate = rawExpiration ? new Date(rawExpiration) : null;
    const now = new Date();
    let daysUntilNextInvoice = 0;
    let isPlanExpired = false;

    if (expDate && !isNaN(expDate.getTime())) {
      if (now > expDate) {
        isPlanExpired = true;
        daysUntilNextInvoice = 0;
      } else {
        daysUntilNextInvoice = Math.max(0, Math.ceil((expDate.getTime() - now.getTime()) / 86400000));
      }
    }

    let planoLimpo = (profile.plano || 'free').toLowerCase();

    if (isPlanExpired && planoLimpo !== 'free' && planoLimpo !== 'admin') {
      planoLimpo = 'free';
      profile.plano = 'free';
      profile.geracoes_limite = 1;
      profile.exportacoes_limite = 0;
      const expiredUpdate: any = {
        plano: 'free',
        geracoes_limite: 1,
        updated_at: now.toISOString()
      };
      if (hasGranularColumns) {
        Object.assign(expiredUpdate, {
          subscription_status: 'expired',
          creditos_hardware_limite: 0,
          creditos_software_limite: 1,
          exportacoes_limite: 0
        });
      }
      try {
        await supabaseClient.from('profiles').update(expiredUpdate).eq('id', userId);
      } catch {}
    }

    const isRecurringPlan = ['starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'corporate', 'enterprise', 'pro', 'agency', 'squad'].includes(planoLimpo);
    const isPaid = isRecurringPlan && !isPlanExpired;

    // 6. Cálculo dos limites e saldos (Galão Unificado: Starter 4, Pro/Maker 20, Studio 40)
    let limiteSeguro = 1;
    if (isPaid || (typeof profile.geracoes_limite === 'number' && profile.geracoes_limite > 1 && !isPlanExpired)) {
      limiteSeguro = typeof profile.geracoes_limite === 'number' ? profile.geracoes_limite : 1;
    }
    const usadasSeguras = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    const remaining = Math.max(0, limiteSeguro - usadasSeguras);
    const allowed = remaining > 0;

    // Cotas de hardware e software consomem do mesmo pool unificado
    const hwLim = profile.creditos_hardware_limite !== undefined && profile.creditos_hardware_limite !== null && !isPlanExpired
      ? profile.creditos_hardware_limite
      : (planoLimpo === 'free' ? 1 : (isPaid ? limiteSeguro : 1));
    const hwUsed = profile.creditos_hardware_usados || usadasSeguras;
    const hwRemaining = Math.max(0, Math.min(remaining, hwLim - hwUsed));

    const swLim = profile.creditos_software_limite !== undefined && profile.creditos_software_limite !== null && !isPlanExpired
      ? profile.creditos_software_limite
      : limiteSeguro;
    const swUsed = profile.creditos_software_usados || usadasSeguras;
    const swRemaining = Math.max(0, Math.min(remaining, swLim - swUsed));

    // Exportação do pacote ZIP completo: bloqueada no Free ou se o plano expirou por falta de pagamento
    const expLim = profile.exportacoes_limite !== undefined && profile.exportacoes_limite !== null && !isPlanExpired
      ? profile.exportacoes_limite
      : (isPaid ? 999999 : 0);
    const expUsed = profile.exportacoes_usadas || 0;
    const exportCreditsRemaining = isPaid ? 999999 : Math.max(0, expLim - expUsed);
    const canExport = isPaid || exportCreditsRemaining > 0;

    return {
      allowed,
      usedThisMonth: usadasSeguras,
      limit: limiteSeguro,
      plan: planoLimpo,
      remaining,
      hardwareRemaining: hwRemaining,
      softwareRemaining: swRemaining,
      exportCreditsRemaining,
      canExport,
      isWhiteLabel: Boolean(profile.is_whitelabel || ['studio', 'corporate', 'agency', 'enterprise'].includes(planoLimpo)),
      expiresAt: rawExpiration,
      daysUntilNextInvoice
    };
  } catch (error) {
    console.error('Erro ao verificar limite:', error);
    return {
      allowed: true,
      usedThisMonth: 0,
      limit: 1,
      plan: 'free',
      remaining: 1,
      hardwareRemaining: 1,
      softwareRemaining: 1,
      exportCreditsRemaining: 0,
      canExport: false,
      isWhiteLabel: false,
      expiresAt: null,
      daysUntilNextInvoice: 0
    };
  }
}

export async function incrementGenerationCount(userId: string, supabaseClient: any) {
  try {
    if (typeof supabaseClient.rpc === 'function') {
      const { data: rpcResult, error: rpcError } = await supabaseClient.rpc('consume_generation_credit', {
        p_user_id: userId,
      });
      if (!rpcError && rpcResult) {
        return rpcResult;
      }
    }

    const { data: profile, error } = await supabaseClient
      .from('profiles')
      .select('geracoes_usadas_mes, geracoes_limite, plano, creditos_software_usados')
      .eq('id', userId)
      .maybeSingle();

    if (error || !profile) return;

    const currentUsed = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    const { error: updateErr } = await supabaseClient
      .from('profiles')
      .update({
        geracoes_usadas_mes: currentUsed + 1,
        creditos_software_usados: (profile.creditos_software_usados || 0) + 1
      })
      .eq('id', userId);

    if (updateErr) {
      await supabaseClient
        .from('profiles')
        .update({
          geracoes_usadas_mes: currentUsed + 1
        })
        .eq('id', userId);
    }
  } catch (error) {
    console.error('Erro ao incrementar geração:', error);
  }
}
