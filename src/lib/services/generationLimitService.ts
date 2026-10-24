export async function checkGenerationLimit(userId: string, supabaseClient: any) {
  try {
    const { data: userData } = await supabaseClient.auth.getUser();
    const userEmail = (userData?.user?.email || '').toLowerCase().trim();
    const isMasterAdmin = userEmail === 'rehitutcontato@gmail.com';

    const { data: profile, error } = await supabaseClient
      .from('profiles')
      .select('plano, geracoes_usadas_mes, geracoes_limite, creditos_hardware_limite, creditos_hardware_usados, creditos_software_limite, creditos_software_usados, exportacoes_limite, exportacoes_usadas, mes_referencia, is_admin, is_whitelabel')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        if (isMasterAdmin) {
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
        // Retorno padrão caso perfil não exista: permite 1 free geração de teste
        return {
          allowed: true,
          usedThisMonth: 0,
          limit: 1,
          plan: 'free',
          remaining: 1,
          hardwareRemaining: 0,
          softwareRemaining: 1,
          exportCreditsRemaining: 0,
          canExport: false,
          isWhiteLabel: false
        };
      }
      throw error;
    }

    // EXCLUSIVO: Apenas rehitutcontato@gmail.com possui plano Admin Master (999999)
    if (isMasterAdmin) {
      if (profile.plano !== 'admin' || profile.geracoes_limite !== 999999) {
        await supabaseClient
          .from('profiles')
          .update({
            plano: 'admin',
            is_admin: true,
            geracoes_limite: 999999,
            creditos_hardware_limite: 999999,
            creditos_software_limite: 999999,
            exportacoes_limite: 999999
          })
          .eq('id', userId);
      }
      return {
        allowed: true,
        usedThisMonth: profile.geracoes_usadas_mes || 0,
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

    // Se uma conta comum herdou indevidamente 'admin' ou 999999 no banco, sanitiza imediatamente para 'free' (1 cota)
    if (profile.plano === 'admin' || profile.is_admin || (profile.geracoes_limite && profile.geracoes_limite >= 99999)) {
      const mesAtualSanitize = new Date().toISOString().slice(0, 7);
      await supabaseClient
        .from('profiles')
        .update({
          plano: 'free',
          is_admin: false,
          role: 'user',
          geracoes_limite: 1,
          creditos_hardware_limite: 0,
          creditos_hardware_usados: 0,
          creditos_software_limite: 1,
          creditos_software_usados: 0,
          exportacoes_limite: 0,
          exportacoes_usadas: 0,
          geracoes_usadas_mes: 0,
          mes_referencia: mesAtualSanitize
        })
        .eq('id', userId);

      profile.plano = 'free';
      profile.is_admin = false;
      profile.geracoes_limite = 1;
      profile.creditos_hardware_limite = 0;
      profile.creditos_hardware_usados = 0;
      profile.creditos_software_limite = 1;
      profile.creditos_software_usados = 0;
      profile.exportacoes_limite = 0;
      profile.exportacoes_usadas = 0;
      profile.geracoes_usadas_mes = 0;
      profile.mes_referencia = mesAtualSanitize;
    }

    const planoLimpo = (profile.plano || 'free').toLowerCase();
    const mesAtual = new Date().toISOString().slice(0, 7);
    const isRecurringPlan = ['studio', 'corporate', 'enterprise', 'pro', 'agency', 'squad'].includes(planoLimpo);

    // Verificar se mudou de mês para renovação recorrente
    if (profile.mes_referencia && profile.mes_referencia !== mesAtual) {
      if (planoLimpo === 'single_project') {
        // Cota avulsa mantém saldo não utilizado
        await supabaseClient
          .from('profiles')
          .update({ mes_referencia: mesAtual })
          .eq('id', userId);
        profile.mes_referencia = mesAtual;
      } else if (isRecurringPlan) {
        const defaultLimits: Record<string, { gen: number; hw: number; sw: number }> = {
          studio: { gen: 25, hw: 25, sw: 25 },
          pro: { gen: 25, hw: 25, sw: 25 },
          corporate: { gen: 80, hw: 80, sw: 80 },
          agency: { gen: 80, hw: 80, sw: 80 },
          squad: { gen: 80, hw: 80, sw: 80 },
          enterprise: { gen: 250, hw: 250, sw: 250 }
        };
        const renewed = defaultLimits[planoLimpo] || { gen: 25, hw: 25, sw: 25 };
        await supabaseClient
          .from('profiles')
          .update({
            geracoes_usadas_mes: 0,
            creditos_hardware_usados: 0,
            creditos_software_usados: 0,
            geracoes_limite: renewed.gen,
            creditos_hardware_limite: renewed.hw,
            creditos_software_limite: renewed.sw,
            mes_referencia: mesAtual,
          })
          .eq('id', userId);

        profile.geracoes_usadas_mes = 0;
        profile.creditos_hardware_usados = 0;
        profile.creditos_software_usados = 0;
        profile.geracoes_limite = renewed.gen;
        profile.creditos_hardware_limite = renewed.hw;
        profile.creditos_software_limite = renewed.sw;
      }
    } else if (!profile.mes_referencia) {
      await supabaseClient
        .from('profiles')
        .update({ mes_referencia: mesAtual })
        .eq('id', userId);
    }

    const isPaid = isRecurringPlan || planoLimpo === 'single_project';

    let limiteSeguro = 1;
    if (isPaid) {
      limiteSeguro = typeof profile.geracoes_limite === 'number' ? profile.geracoes_limite : 0;
    }
    const usadasSeguras = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    // Verificar limite real do banco
    const remaining = Math.max(0, limiteSeguro - usadasSeguras);
    const allowed = remaining > 0;

    const hwLim = profile.creditos_hardware_limite !== undefined ? profile.creditos_hardware_limite : (isPaid ? profile.geracoes_limite : 0);
    const hwUsed = profile.creditos_hardware_usados || 0;
    const hwRemaining = isMasterAdmin ? 999999 : Math.max(0, hwLim - hwUsed);

    const swLim = profile.creditos_software_limite !== undefined ? profile.creditos_software_limite : (profile.geracoes_limite || 1);
    const swUsed = profile.creditos_software_usados || usadasSeguras;
    const swRemaining = isMasterAdmin ? 999999 : Math.max(0, swLim - swUsed);

    const expLim = profile.exportacoes_limite || 0;
    const expUsed = profile.exportacoes_usadas || 0;
    const exportCreditsRemaining = isMasterAdmin ? 999999 : (isRecurringPlan ? 999999 : Math.max(0, expLim - expUsed));
    const canExport = isMasterAdmin || isRecurringPlan || exportCreditsRemaining > 0;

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
    return {
      allowed: false,
      usedThisMonth: 0,
      limit: 0,
      plan: 'free',
      remaining: 0,
      hardwareRemaining: 0,
      softwareRemaining: 0,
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
      .single();

    if (error) throw error;

    const currentUsed = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    await supabaseClient
      .from('profiles')
      .update({
        geracoes_usadas_mes: currentUsed + 1,
        creditos_software_usados: (profile.creditos_software_usados || 0) + 1
      })
      .eq('id', userId);
  } catch (error) {
    console.error('Erro ao incrementar geração:', error);
  }
}
