-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO V5.0 - AUDITORIA PRÉ-LANÇAMENTO & HARDENING
-- ============================================================================

-- 0. DEFENSIVE SCHEMA ENSURANCE (COTAS GRANULARES & EXPIRAÇÃO)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_limite int DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_software_limite int DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exportacoes_limite int DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_usados int DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_software_usados int DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exportacoes_usadas int DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plano_expira_em timestamptz;
  END IF;
END $$;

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

-- 3. TRIGGER DE PROTEÇÃO DE ENTITLEMENTS E COTAS GRANULARES (CRITICAL 1)
-- Bloqueia adulteração do plano pelo cliente (studio, corporate, pro, enterprise, etc.)
-- e congela todas as colunas de créditos granulares, expiração de plano e identidade.
CREATE OR REPLACE FUNCTION public.protect_profile_entitlements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_db_role text := COALESCE(current_setting('role', true), '');
  v_jwt_role text := COALESCE(nullif(current_setting('request.jwt.claim.role', true), ''), '');
  v_jwt_email text := LOWER(TRIM(COALESCE(nullif(current_setting('request.jwt.claim.email', true), ''), '')));
  v_jwt_claims_text text := nullif(current_setting('request.jwt.claims', true), '');
  v_is_service_role boolean;
  v_is_master_admin boolean;
BEGIN
  -- Extração segura de claims JSONB com tolerância a cabeçalhos malformados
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

  v_is_service_role := (v_db_role = 'service_role' OR v_jwt_role = 'service_role');
  v_is_master_admin := (v_jwt_email = 'rehitutcontato@gmail.com');

  -- Permite livremente chamadas do backend via service_role e operações do Master Admin
  IF v_is_service_role OR v_is_master_admin THEN
    RETURN NEW;
  END IF;

  -- Para inserções de novos perfis por usuários comuns ou trigger de auth:
  IF TG_OP = 'INSERT' THEN
    NEW.plano := 'free';
    NEW.role := 'user';
    NEW.is_admin := false;
    NEW.geracoes_limite := 1;
    NEW.geracoes_usadas_mes := 0;
    NEW.creditos_hardware_limite := 1;
    NEW.creditos_software_limite := 1;
    NEW.exportacoes_limite := 0;
    NEW.creditos_hardware_usados := 0;
    NEW.creditos_software_usados := 0;
    NEW.exportacoes_usadas := 0;
    NEW.empresa_assentos := 1;
    NEW.is_whitelabel := false;
    NEW.plano_expira_em := NULL;
    NEW.mes_referencia := to_char(now(), 'YYYY-MM');

    -- Bloqueia inserção forjada com email de master admin por cliente comum
    IF LOWER(TRIM(COALESCE(NEW.email, ''))) = 'rehitutcontato@gmail.com' THEN
      NEW.email := 'unverified_' || gen_random_uuid()::text;
    END IF;
    RETURN NEW;
  END IF;

  -- Para atualizações (UPDATE) por clientes / usuários comuns:
  IF TG_OP = 'UPDATE' THEN
    -- Impede auto-atribuição de admin ou alteração de role
    IF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
      NEW.is_admin := OLD.is_admin;
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      NEW.role := OLD.role;
    END IF;

    -- Impede alteração de email pelo cliente para evitar spoofing de master admin
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      NEW.email := OLD.email;
    END IF;

    -- Impede qualquer alteração de plano pelo cliente (incluindo studio, corporate, pro, enterprise)
    IF NEW.plano IS DISTINCT FROM OLD.plano THEN
      NEW.plano := OLD.plano;
    END IF;

    -- Congela data de expiração de plano
    IF NEW.plano_expira_em IS DISTINCT FROM OLD.plano_expira_em THEN
      NEW.plano_expira_em := OLD.plano_expira_em;
    END IF;

    -- Congela limite de gerações e cotas usadas no mês
    IF NEW.geracoes_limite IS DISTINCT FROM OLD.geracoes_limite THEN
      NEW.geracoes_limite := OLD.geracoes_limite;
    END IF;
    IF NEW.geracoes_usadas_mes IS DISTINCT FROM OLD.geracoes_usadas_mes THEN
      NEW.geracoes_usadas_mes := OLD.geracoes_usadas_mes;
    END IF;

    -- Congela todas as colunas de créditos granulares contra adulteração
    IF NEW.creditos_hardware_limite IS DISTINCT FROM OLD.creditos_hardware_limite THEN
      NEW.creditos_hardware_limite := OLD.creditos_hardware_limite;
    END IF;
    IF NEW.creditos_software_limite IS DISTINCT FROM OLD.creditos_software_limite THEN
      NEW.creditos_software_limite := OLD.creditos_software_limite;
    END IF;
    IF NEW.exportacoes_limite IS DISTINCT FROM OLD.exportacoes_limite THEN
      NEW.exportacoes_limite := OLD.exportacoes_limite;
    END IF;
    IF NEW.creditos_hardware_usados IS DISTINCT FROM OLD.creditos_hardware_usados THEN
      NEW.creditos_hardware_usados := OLD.creditos_hardware_usados;
    END IF;
    IF NEW.creditos_software_usados IS DISTINCT FROM OLD.creditos_software_usados THEN
      NEW.creditos_software_usados := OLD.creditos_software_usados;
    END IF;
    IF NEW.exportacoes_usadas IS DISTINCT FROM OLD.exportacoes_usadas THEN
      NEW.exportacoes_usadas := OLD.exportacoes_usadas;
    END IF;

    -- Congela recursos corporativos contra auto-atribuição
    IF NEW.empresa_assentos IS DISTINCT FROM OLD.empresa_assentos THEN
      NEW.empresa_assentos := OLD.empresa_assentos;
    END IF;
    IF NEW.is_whitelabel IS DISTINCT FROM OLD.is_whitelabel THEN
      NEW.is_whitelabel := OLD.is_whitelabel;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    -- Garante trigger canônico
    DROP TRIGGER IF EXISTS trg_protect_profile_entitlements ON public.profiles;
    CREATE TRIGGER trg_protect_profile_entitlements
    BEFORE INSERT OR UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_profile_entitlements();

    -- Remove trigger legado para evitar dupla execução redundante
    DROP TRIGGER IF EXISTS trg_enforce_profile_security ON public.profiles;
  END IF;
END $$;

-- 4. RPC ATÔMICA consume_generation_credit COM SUPORTE A EXPIRAÇÃO, COTAS GRANULARES E BOLA CHECK (CRITICAL 2)
DROP FUNCTION IF EXISTS public.consume_generation_credit(uuid);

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
  -- Extração segura de claims JSONB com tolerância a cabeçalhos malformados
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

  -- Verificação de autorização e posse (BOLA / IDOR Defense)
  -- Exige: auth.uid() = p_user_id OR role = 'service_role' OR jwt->email = 'rehitutcontato@gmail.com'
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

  -- Master Admin exclusivo possui acesso ilimitado sem trava (validado pelo JWT ou service_role)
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
      'limit', 999999
    );
  END IF;

  v_plan := LOWER(COALESCE(v_profile.plano, 'free'));
  IF v_plan = 'admin' THEN
    v_plan := 'free';
  END IF;

  -- Verifica se o plano expirou (C4) e redefine cotas para o padrão free
  IF v_profile.plano_expira_em IS NOT NULL AND v_now > v_profile.plano_expira_em THEN
    v_plan := 'free';
    UPDATE public.profiles
    SET plano = 'free',
        plano_expira_em = NULL,
        creditos_hardware_limite = 1,
        creditos_software_limite = 1,
        exportacoes_limite = 0,
        updated_at = now()
    WHERE id = p_user_id;
    v_profile.creditos_hardware_limite := 1;
    v_profile.creditos_software_limite := 1;
    v_profile.exportacoes_limite := 0;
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
