-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO V5.0 - AUDITORIA PRÉ-LANÇAMENTO & HARDENING
-- ============================================================================

-- 1. DESATIVAÇÃO ESTRITA DE CUPONS SEMENTE PÚBLICOS (C5)
UPDATE public.promotional_coupons
SET is_active = false,
    updated_at = now()
WHERE code IN ('VIP-LINKEDIN-LAUNCH', 'STUDIO-30DIAS-VIP');

-- 2. ÍNDICE UNIQUE EM TRANSACTIONS PARA GARANTIR IDEMPOTÊNCIA ENTRE INSTÂNCIAS (C3)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'transactions') THEN
    CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_mp_payment_id_unique
    ON public.transactions (mp_payment_id)
    WHERE mp_payment_id IS NOT NULL;
  END IF;
END $$;

-- 3. RPC ATÔMICA consume_generation_credit COM SUPORTE A EXPIRAÇÃO E COTAS GRANULARES (C1, C4, H1)
CREATE OR REPLACE FUNCTION public.consume_generation_credit(
  p_user_id uuid,
  p_is_hardware boolean DEFAULT false,
  p_consume boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_profile RECORD;
  v_now timestamptz := now();
  v_current_month text := to_char(v_now, 'YYYY-MM');
  v_limit int;
  v_used int;
  v_plan text;
  v_is_recurring boolean;
BEGIN
  SELECT * INTO v_profile
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Perfil não encontrado');
  END IF;

  -- Master Admin exclusivo possui acesso ilimitado sem trava
  IF LOWER(TRIM(COALESCE(v_profile.email, ''))) = 'rehitutcontato@gmail.com' THEN
    IF p_consume THEN
      UPDATE public.profiles
      SET geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1,
          updated_at = now()
      WHERE id = p_user_id;
    END IF;

    RETURN jsonb_build_object(
      'allowed', true,
      'plan', 'admin',
      'used_this_month', COALESCE(v_profile.geracoes_usadas_mes, 0),
      'limit', 999999
    );
  END IF;

  v_plan := LOWER(COALESCE(v_profile.plano, 'free'));
  IF v_plan = 'admin' THEN
    v_plan := 'free';
  END IF;

  -- Verifica se o plano expirou (C4)
  IF v_profile.plano_expira_em IS NOT NULL AND v_now > v_profile.plano_expira_em THEN
    v_plan := 'free';
    UPDATE public.profiles
    SET plano = 'free',
        plano_expira_em = NULL,
        updated_at = now()
    WHERE id = p_user_id;
  END IF;

  v_is_recurring := v_plan IN ('studio', 'corporate', 'enterprise', 'pro', 'agency');

  -- Reset mensal SOMENTE para planos recorrentes. Cota avulsa / single_project NUNCA reseta (H1)
  IF v_is_recurring AND (v_profile.mes_referencia IS NOT NULL AND v_profile.mes_referencia <> v_current_month) THEN
    UPDATE public.profiles
    SET
      geracoes_usadas_mes = 0,
      creditos_hardware_usados = 0,
      creditos_software_usados = 0,
      mes_referencia = v_current_month,
      updated_at = now()
    WHERE id = p_user_id;
    v_profile.geracoes_usadas_mes := 0;
    v_profile.creditos_hardware_usados := 0;
    v_profile.creditos_software_usados := 0;
  END IF;

  IF p_is_hardware THEN
    v_limit := COALESCE(v_profile.creditos_hardware_limite, CASE WHEN v_plan = 'free' THEN 1 WHEN v_plan IN ('single_project', 'cota_avulsa') THEN 3 ELSE 25 END);
    v_used := COALESCE(v_profile.creditos_hardware_usados, v_profile.geracoes_usadas_mes, 0);

    IF v_plan = 'free' AND v_used >= 1 THEN
      RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Você já utilizou sua degustação gratuita de hardware.');
    END IF;

    IF v_plan <> 'free' AND v_used >= v_limit THEN
      RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Saldo de cotas de hardware esgotado.');
    END IF;

    IF p_consume THEN
      UPDATE public.profiles
      SET
        creditos_hardware_usados = v_used + 1,
        geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1,
        mes_referencia = v_current_month,
        updated_at = now()
      WHERE id = p_user_id;

      RETURN jsonb_build_object('allowed', true, 'remaining', v_limit - (v_used + 1));
    ELSE
      RETURN jsonb_build_object('allowed', true, 'remaining', v_limit - v_used);
    END IF;
  ELSE
    v_limit := COALESCE(v_profile.creditos_software_limite, v_profile.geracoes_limite, CASE WHEN v_plan = 'free' THEN 1 ELSE 25 END);
    v_used := COALESCE(v_profile.creditos_software_usados, v_profile.geracoes_usadas_mes, 0);

    IF v_plan = 'free' AND v_used >= 1 THEN
      RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Você já utilizou sua degustação gratuita de software.');
    END IF;

    IF v_plan <> 'free' AND v_used >= v_limit THEN
      RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Saldo de cotas de software esgotado.');
    END IF;

    IF p_consume THEN
      UPDATE public.profiles
      SET
        creditos_software_usados = v_used + 1,
        geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1,
        mes_referencia = v_current_month,
        updated_at = now()
      WHERE id = p_user_id;

      RETURN jsonb_build_object('allowed', true, 'remaining', v_limit - (v_used + 1));
    ELSE
      RETURN jsonb_build_object('allowed', true, 'remaining', v_limit - v_used);
    END IF;
  END IF;
END;
$$;
