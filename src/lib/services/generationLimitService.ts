export async function checkGenerationLimit(userId: string, supabaseClient: any) {
  try {
    const { data: userData } = await supabaseClient.auth.getUser();
    const userEmail = (userData?.user?.email || '').toLowerCase().trim();
    const isMasterAdmin = userEmail === 'rehitutcontato@gmail.com';

    const { data: profile, error } = await supabaseClient
      .from('profiles')
      .select('plano, geracoes_usadas_mes, geracoes_limite, mes_referencia, is_admin')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        if (isMasterAdmin) {
          return { allowed: true, usedThisMonth: 0, limit: 999999, plan: 'admin', remaining: 999999 };
        }
        // Retorno padrão caso perfil não exista: permite 1 free geração de teste
        return { allowed: true, usedThisMonth: 0, limit: 1, plan: 'free', remaining: 1 };
      }
      throw error;
    }

    // EXCLUSIVO: Apenas rehitutcontato@gmail.com possui plano Admin Master (999999)
    if (isMasterAdmin) {
      if (profile.plano !== 'admin' || profile.geracoes_limite !== 999999) {
        await supabaseClient
          .from('profiles')
          .update({ plano: 'admin', is_admin: true, geracoes_limite: 999999 })
          .eq('id', userId);
      }
      return {
        allowed: true,
        usedThisMonth: profile.geracoes_usadas_mes || 0,
        limit: 999999,
        plan: 'admin',
        remaining: 999999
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
          geracoes_usadas_mes: 0,
          mes_referencia: mesAtualSanitize
        })
        .eq('id', userId);

      profile.plano = 'free';
      profile.is_admin = false;
      profile.geracoes_limite = 1;
      profile.geracoes_usadas_mes = 0;
      profile.mes_referencia = mesAtualSanitize;
    }

    const planoLimpo = (profile.plano || 'free').toLowerCase();
    const mesAtual = new Date().toISOString().slice(0, 7);

    // Verificar se mudou de mês
    if (profile.mes_referencia && profile.mes_referencia !== mesAtual) {
      if (planoLimpo === 'single_project') {
        // Cota avulsa (R$ 97) expira na virada do mês e precisa ser recomprada ou migrada para plano
        await supabaseClient
          .from('profiles')
          .update({
            geracoes_usadas_mes: 0,
            geracoes_limite: 0,
            mes_referencia: mesAtual,
          })
          .eq('id', userId);
        profile.geracoes_usadas_mes = 0;
        profile.geracoes_limite = 0;
      } else if (['pro', 'agency', 'enterprise', 'starter', 'creator'].includes(planoLimpo)) {
        const defaultLimits: Record<string, number> = {
          pro: 25,
          agency: 75,
          enterprise: 150,
          starter: 5,
          creator: 10
        };
        const renewedLimit = defaultLimits[planoLimpo] || profile.geracoes_limite || 25;
        await supabaseClient
          .from('profiles')
          .update({
            geracoes_usadas_mes: 0,
            geracoes_limite: renewedLimit,
            mes_referencia: mesAtual,
          })
          .eq('id', userId);
        profile.geracoes_usadas_mes = 0;
        profile.geracoes_limite = renewedLimit;
      }
    } else if (!profile.mes_referencia) {
      await supabaseClient
        .from('profiles')
        .update({ mes_referencia: mesAtual })
        .eq('id', userId);
    }

    const isPaid = ['single_project', 'starter', 'creator', 'pro', 'agency', 'enterprise'].includes(planoLimpo);

    let limiteSeguro = 1;
    if (isPaid) {
      limiteSeguro = typeof profile.geracoes_limite === 'number' ? profile.geracoes_limite : 0;
    }
    const usadasSeguras = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    // Verificar limite real do banco
    const remaining = Math.max(0, limiteSeguro - usadasSeguras);
    const allowed = remaining > 0;

    return {
      allowed,
      usedThisMonth: usadasSeguras,
      limit: limiteSeguro,
      plan: planoLimpo,
      remaining,
    };
  } catch (error) {
    console.error('Erro ao verificar limite:', error);
    return { allowed: false, usedThisMonth: 0, limit: 0, plan: 'free', remaining: 0 };
  }
}

export async function incrementGenerationCount(userId: string, supabaseClient: any) {
  try {
    // M11: Prefer atomic PostgreSQL RPC (FOR UPDATE row lock) to prevent multi-tab race conditions
    if (typeof supabaseClient.rpc === 'function') {
      const { data: rpcResult, error: rpcError } = await supabaseClient.rpc('consume_generation_credit', {
        p_user_id: userId,
      });
      if (!rpcError && rpcResult) {
        return rpcResult;
      }
    }

    // Fallback caso a migration RPC ainda não tenha sido aplicada no banco remoto
    const { data: profile, error } = await supabaseClient
      .from('profiles')
      .select('geracoes_usadas_mes, geracoes_limite, plano')
      .eq('id', userId)
      .single();

    if (error) throw error;

    const currentUsed = typeof profile.geracoes_usadas_mes === 'number' ? profile.geracoes_usadas_mes : 0;

    await supabaseClient
      .from('profiles')
      .update({ geracoes_usadas_mes: currentUsed + 1 })
      .eq('id', userId);
  } catch (error) {
    console.error('Erro ao incrementar geração:', error);
  }
}

