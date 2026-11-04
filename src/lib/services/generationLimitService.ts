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
        isWhiteLabel: true
      };
    }

    // 2. Consulta defensiva de perfil com degradação elegante de schema (Graceful Schema Degradation)
    let profile: any = null;
    let hasGranularColumns = true;

    const { data: granularProfile, error: granularError } = await supabaseClient
      .from('profiles')
      .select('email, plano, geracoes_usadas_mes, geracoes_limite, creditos_hardware_limite, creditos_hardware_usados, creditos_software_limite, creditos_software_usados, exportacoes_limite, exportacoes_usadas, mes_referencia, is_admin, is_whitelabel')
      .eq('id', userId)
      .maybeSingle();

    if (granularError) {
      // Se a falha for PGRST204 (coluna nova ausente no cache do PostgREST) ou similar, efetua fallback para colunas universais
      hasGranularColumns = false;
      const { data: legacyProfile, error: legacyError } = await supabaseClient
        .from('profiles')
        .select('email, plano, geracoes_usadas_mes, geracoes_limite, mes_referencia, is_admin, is_whitelabel')
        .eq('id', userId)
        .maybeSingle();

      if (legacyError && legacyError.code !== 'PGRST116') {
        console.warn('[GENERATION LIMIT] Aviso na consulta legada de perfis:', legacyError.message);
      }
      profile = legacyProfile;
    } else {
      profile = granularProfile;
    }

    // 3. Se o perfil não existir ainda no banco (ex: novo cadastro pendente de trigger), concede 1 geração de degustação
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
        isWhiteLabel: false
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

    const planoLimpo = (profile.plano || 'free').toLowerCase();
    const mesAtual = new Date().toISOString().slice(0, 7);
    const isRecurringPlan = ['maker', 'studio', 'corporate', 'enterprise', 'pro', 'agency', 'squad'].includes(planoLimpo);

    // 5. Renovação mensal de cotas em planos recorrentes
    if (profile.mes_referencia && profile.mes_referencia !== mesAtual) {
      if (planoLimpo === 'single_project') {
        try {
          await supabaseClient.from('profiles').update({ mes_referencia: mesAtual }).eq('id', userId);
        } catch {}
        profile.mes_referencia = mesAtual;
      } else if (isRecurringPlan) {
        const defaultLimits: Record<string, { gen: number; hw: number; sw: number }> = {
          maker: { gen: 15, hw: 15, sw: 15 },
          studio: { gen: 40, hw: 40, sw: 40 },
          pro: { gen: 40, hw: 40, sw: 40 },
          corporate: { gen: 120, hw: 120, sw: 120 },
          agency: { gen: 120, hw: 120, sw: 120 },
          squad: { gen: 120, hw: 120, sw: 120 },
          enterprise: { gen: 350, hw: 350, sw: 350 }
        };
        const renewed = defaultLimits[planoLimpo] || { gen: 25, hw: 25, sw: 25 };
        const renewUpdate: any = {
          geracoes_usadas_mes: 0,
          geracoes_limite: renewed.gen,
          mes_referencia: mesAtual
        };

        if (hasGranularColumns) {
          Object.assign(renewUpdate, {
            creditos_hardware_usados: 0,
            creditos_software_usados: 0,
            creditos_hardware_limite: renewed.hw,
            creditos_software_limite: renewed.sw
          });
        }

        try {
          await supabaseClient.from('profiles').update(renewUpdate).eq('id', userId);
        } catch {}

        profile.geracoes_usadas_mes = 0;
        profile.geracoes_limite = renewed.gen;
        if (hasGranularColumns) {
          profile.creditos_hardware_usados = 0;
          profile.creditos_software_usados = 0;
          profile.creditos_hardware_limite = renewed.hw;
          profile.creditos_software_limite = renewed.sw;
        }
      }
    } else if (!profile.mes_referencia) {
      try {
        await supabaseClient.from('profiles').update({ mes_referencia: mesAtual }).eq('id', userId);
      } catch {}
    }

    const isPaid = isRecurringPlan || planoLimpo === 'single_project' || planoLimpo === 'cota_avulsa';

    // 6. Cálculo dos limites e saldos (com fallback harmônico para colunas legadas e suporte a cupons/campanhas)
    let limiteSeguro = 1;
    if (isPaid || (typeof profile.geracoes_limite === 'number' && profile.geracoes_limite > 1)) {
      limiteSeguro = typeof profile.geracoes_limite === 'number' ? profile.geracoes_limite : 1;
    }
    const usadasSeguras = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    const remaining = Math.max(0, limiteSeguro - usadasSeguras);
    const allowed = remaining > 0;

    // Cotas de hardware: no plano Free ou com cota avulsa/campanha, permite conforme limite granular
    const hwLim = profile.creditos_hardware_limite !== undefined && profile.creditos_hardware_limite !== null
      ? profile.creditos_hardware_limite
      : (planoLimpo === 'free' ? 1 : (isPaid ? profile.geracoes_limite : 1));
    const hwUsed = profile.creditos_hardware_usados || usadasSeguras;
    const hwRemaining = Math.max(0, hwLim - hwUsed);

    // Cotas de software
    const swLim = profile.creditos_software_limite !== undefined && profile.creditos_software_limite !== null
      ? profile.creditos_software_limite
      : (profile.geracoes_limite || 1);
    const swUsed = profile.creditos_software_usados || usadasSeguras;
    const swRemaining = Math.max(0, swLim - swUsed);

    // Exportação do pacote ZIP completo
    const expLim = profile.exportacoes_limite !== undefined && profile.exportacoes_limite !== null
      ? profile.exportacoes_limite
      : (isRecurringPlan ? 999999 : (planoLimpo === 'single_project' ? 1 : 0));
    const expUsed = profile.exportacoes_usadas || 0;
    const exportCreditsRemaining = isRecurringPlan ? 999999 : Math.max(0, expLim - expUsed);
    const canExport = isRecurringPlan || exportCreditsRemaining > 0;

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
      isWhiteLabel: Boolean(profile.is_whitelabel)
    };
  } catch (error) {
    console.error('Erro ao verificar limite:', error);
    // Em caso de erro transitório de rede/banco, permite 1 geração de teste de contingência para evitar travar visitantes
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
      isWhiteLabel: false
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
      .select('geracoes_usadas_mes, geracoes_limite, plano')
      .eq('id', userId)
      .maybeSingle();

    if (error || !profile) return;

    const currentUsed = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    // Tenta atualizar colunas granulares; caso o schema não as possua, atualiza apenas geracoes_usadas_mes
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
