-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO V6.0 — GALAO UNIFICADO & RECORRÊNCIA
-- ============================================================================
-- 1. Garante colunas de status de assinatura e permissão de exportação por projeto
-- 2. Atualiza a RPC consume_generation_credit para o modelo de galão unificado:
--    Hardware e Software consomem da mesma torneira.
--    Usuário com plano expirado (lapsed) NÃO pode gerar, mas pode exportar
--    seus projetos (.ZIP) gerados e desbloqueados.

-- 1. COLUNAS EM PROFILES E PROJECTS
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'active';
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS current_period_end timestamptz;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS exportavel boolean DEFAULT true;
  END IF;
END $$;

-- 2. NOVA RPC ATÔMICA consume_generation_credit — GALAO UNIFICADO (MESMA TORNEIRA)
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
  v_db_role text := COALESCE(current_setting('role', true), '');
  v_jwt_role text := COALESCE(nullif(current_setting('request.jwt.claim.role', true), ''), '');
  v_jwt_email text := LOWER(TRIM(COALESCE(nullif(current_setting('request.jwt.claim.email', true), ''), '')));
  v_auth_sub text := COALESCE(nullif(current_setting('request.jwt.claim.sub', true), ''), '');
  v_jwt_claims_text text := nullif(current_setting('request.jwt.claims', true), '');
  v_is_service_role boolean;
  v_is_master_admin boolean;
  v_is_owner boolean;
  v_profile RECORD;
  v_now timestamptz := now();
  v_current_month text := to_char(v_now, 'YYYY-MM');
  v_limit int;
  v_used int;
  v_plan text;
  v_is_recurring boolean;
BEGIN
  -- Extração segura de claims JSONB
  IF v_jwt_role = '' AND v_jwt_claims_text IS NOT NULL THEN
    BEGIN
      v_jwt_role := COALESCE((v_jwt_claims_text::jsonb ->> 'role'), '');
    EXCEPTION WHEN OTHERS THEN
      v_jwt_role := '';
    END;
  END IF;

  IF v_jwt_email = '' AND v_jwt_claims_text IS NOT NULL THEN
    BEGIN
      v_jwt_email := LOWER(TRIM(COALESCE((v_jwt_claims_text::jsonb ->> 'email'), '')));
    EXCEPTION WHEN OTHERS THEN
      v_jwt_email := '';
    END;
  END IF;

  IF v_auth_sub = '' AND v_jwt_claims_text IS NOT NULL THEN
    BEGIN
      v_auth_sub := COALESCE((v_jwt_claims_text::jsonb ->> 'sub'), '');
    EXCEPTION WHEN OTHERS THEN
      v_auth_sub := '';
    END;
  END IF;

  v_is_service_role := (v_db_role = 'service_role' OR v_jwt_role = 'service_role');
  v_is_master_admin := (v_jwt_email = 'rehitutcontato@gmail.com');
  v_is_owner := (
    (auth.uid() IS NOT NULL AND auth.uid() = p_user_id)
    OR (v_auth_sub <> '' AND v_auth_sub = p_user_id::text)
  );

  -- Defesa BOLA / IDOR
  IF NOT (v_is_owner OR v_is_service_role OR v_is_master_admin) THEN
    RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Acesso negado: IDOR/BOLA detectado');
  END IF;

  SELECT * INTO v_profile
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('allowed', false, 'status', 403, 'error', 'Perfil não encontrado');
  END IF;

  -- Master Admin tem livre acesso irrestrito
  IF (v_is_master_admin OR (v_is_service_role AND LOWER(TRIM(COALESCE(v_profile.email, ''))) = 'rehitutcontato@gmail.com')) THEN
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
      'limit', 999999,
      'remaining', 999999
    );
  END IF;

  v_plan := LOWER(COALESCE(v_profile.plano, 'free'));
  IF v_plan = 'admin' THEN
    v_plan := 'free';
  END IF;

  -- Verifica se o plano expirou (C4 / Regra de Assinatura Recorrente)
  -- Se o plano expirou, o usuário não pode mais gerar, mas seus projetos continuam exportáveis
  IF v_profile.plano_expira_em IS NOT NULL AND v_now > v_profile.plano_expira_em THEN
    v_plan := 'free';
    UPDATE public.profiles
    SET plano = 'free',
        subscription_status = 'lapsed',
        plano_expira_em = NULL,
        updated_at = now()
    WHERE id = p_user_id;
  END IF;

  v_is_recurring := v_plan IN ('maker', 'studio', 'corporate', 'enterprise', 'pro', 'agency', 'squad');

  -- Reset mensal SOMENTE para planos recorrentes no mesmo ciclo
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

  -- REGRA DA MESMA TORNEIRA (GALAO UNIFICADO):
  -- O limite e o consumo usam o pool comum unificado (geracoes_limite e geracoes_usadas_mes)
  v_limit := COALESCE(
    v_profile.geracoes_limite,
    CASE 
      WHEN v_plan = 'free' THEN 1
      WHEN v_plan IN ('single_project', 'cota_avulsa') THEN 4
      WHEN v_plan = 'maker' THEN 15
      WHEN v_plan IN ('studio', 'pro') THEN 40
      WHEN v_plan IN ('corporate', 'agency', 'squad') THEN 120
      WHEN v_plan = 'enterprise' THEN 350
      ELSE 1
    END
  );

  v_used := COALESCE(v_profile.geracoes_usadas_mes, 0);

  IF v_plan = 'free' AND v_used >= 1 THEN
    RETURN jsonb_build_object(
      'allowed', false, 
      'status', 403, 
      'error', 'Você já utilizou sua geração gratuita de degustação. Adquira um Passe de Projeto Avulso (R$ 97) ou assine um plano para continuar gerando.'
    );
  END IF;

  IF v_plan <> 'free' AND v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', false, 
      'status', 403, 
      'error', 'Saldo de cotas esgotado no ciclo atual. Adquira um Passe Avulso ou faça upgrade do seu plano.'
    );
  END IF;

  IF p_consume THEN
    -- Debita 1 crédito da mesma torneira (atualiza ambos os contadores granulares e o total)
    UPDATE public.profiles
    SET
      geracoes_usadas_mes = v_used + 1,
      creditos_hardware_usados = CASE WHEN p_is_hardware THEN COALESCE(creditos_hardware_usados, 0) + 1 ELSE COALESCE(creditos_hardware_usados, 0) END,
      creditos_software_usados = CASE WHEN NOT p_is_hardware THEN COALESCE(creditos_software_usados, 0) + 1 ELSE COALESCE(creditos_software_usados, 0) END,
      mes_referencia = v_current_month,
      updated_at = now()
    WHERE id = p_user_id;

    RETURN jsonb_build_object(
      'allowed', true, 
      'remaining', v_limit - (v_used + 1),
      'used', v_used + 1,
      'limit', v_limit
    );
  ELSE
    RETURN jsonb_build_object(
      'allowed', true, 
      'remaining', v_limit - v_used,
      'used', v_used,
      'limit', v_limit
    );
  END IF;
END;
$$;
