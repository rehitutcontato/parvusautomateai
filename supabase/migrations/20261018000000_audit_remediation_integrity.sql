-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO DE INTEGRIDADE, RLS E PERFORMANCE V4.0
-- AUDITORIA TÉCNICA E REMEDIAÇÃO DEFINITIVA (OUTUBRO 2026)
-- ============================================================================

-- 1. CORREÇÃO CRÍTICA DO TRIGGER DE PROTEÇÃO DE ENTITLEMENTS (P1-2)
-- Garante que chamadas do backend com service_role (atualizações de pagamentos e cotas)
-- não sejam bloqueadas silenciosamente pelo trigger, suportando current_setting('role', true)
-- e request.jwt.claims JSONB.

CREATE OR REPLACE FUNCTION public.protect_profile_entitlements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_db_role text := COALESCE(current_setting('role', true), '');
  v_jwt_role text := COALESCE(
    current_setting('request.jwt.claim.role', true),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'),
    ''
  );
  v_jwt_email text := LOWER(TRIM(COALESCE(
    current_setting('request.jwt.claim.email', true),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email'),
    ''
  )));
  v_is_service_role boolean := (v_db_role = 'service_role' OR v_jwt_role = 'service_role');
  v_is_master_admin boolean := (v_jwt_email = 'rehitutcontato@gmail.com');
BEGIN
  -- Permite livremente chamadas do backend via service_role e operações do Master Admin
  IF v_is_service_role OR v_is_master_admin THEN
    RETURN NEW;
  END IF;

  -- Para usuários autenticados comuns ou requisições cliente:
  IF TG_OP = 'INSERT' THEN
    NEW.plano := 'free';
    NEW.role := 'user';
    NEW.is_admin := false;
    NEW.geracoes_limite := 1;
    NEW.geracoes_usadas_mes := 0;
    NEW.mes_referencia := to_char(now(), 'YYYY-MM');
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Impede auto-atribuição de admin ou alteração de role
    IF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
      NEW.is_admin := OLD.is_admin;
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      NEW.role := OLD.role;
    END IF;
    -- Impede upgrade de plano gratuito pelo cliente
    IF NEW.plano IS DISTINCT FROM OLD.plano AND NEW.plano IN ('admin', 'pro', 'agency', 'enterprise', 'single_project') THEN
      NEW.plano := OLD.plano;
    END IF;
    -- Impede inflar limite de gerações
    IF COALESCE(NEW.geracoes_limite, 0) > COALESCE(OLD.geracoes_limite, 1) THEN
      NEW.geracoes_limite := OLD.geracoes_limite;
    END IF;
    -- Impede zerar uso de cotas no mês pelo cliente
    IF COALESCE(NEW.geracoes_usadas_mes, 0) < COALESCE(OLD.geracoes_usadas_mes, 0) THEN
      NEW.geracoes_usadas_mes := OLD.geracoes_usadas_mes;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_entitlements ON public.profiles;
CREATE TRIGGER trg_protect_profile_entitlements
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_entitlements();

DROP TRIGGER IF EXISTS trg_enforce_profile_security ON public.profiles;
CREATE TRIGGER trg_enforce_profile_security
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_entitlements();


-- 2. RPC ATÔMICA consume_generation_credit COM RESET DE CICLO MENSAL ROBUSTO
CREATE OR REPLACE FUNCTION public.consume_generation_credit(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_profile RECORD;
  v_now timestamptz := now();
  v_current_month text := to_char(v_now, 'YYYY-MM');
  v_next_month timestamptz := (date_trunc('month', now()) + interval '1 month');
  v_limit int;
  v_used int;
  v_plan text;
BEGIN
  SELECT * INTO v_profile
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('allowed', false, 'error', 'Perfil não encontrado');
  END IF;

  -- Master Admin exclusivo possui acesso ilimitado sem trava
  IF LOWER(TRIM(COALESCE(v_profile.email, ''))) = 'rehitutcontato@gmail.com' THEN
    UPDATE public.profiles
    SET geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1,
        updated_at = now()
    WHERE id = p_user_id;

    RETURN jsonb_build_object(
      'allowed', true,
      'plan', 'admin',
      'used_this_month', COALESCE(v_profile.geracoes_usadas_mes, 0) + 1,
      'limit', 999999
    );
  END IF;

  v_plan := LOWER(COALESCE(v_profile.plano, 'free'));
  v_limit := COALESCE(v_profile.geracoes_limite, 1);
  v_used := COALESCE(v_profile.geracoes_usadas_mes, 0);

  -- Verifica renovação por virada de mês (mes_referencia ou data_renovacao)
  IF (v_profile.mes_referencia IS NOT NULL AND v_profile.mes_referencia <> v_current_month)
     OR (v_profile.data_renovacao IS NOT NULL AND v_now > v_profile.data_renovacao) THEN
    v_used := 0;
    IF v_plan = 'single_project' THEN
      v_limit := 0;
    ELSIF v_plan = 'pro' THEN
      v_limit := 25;
    ELSIF v_plan = 'agency' THEN
      v_limit := 75;
    ELSIF v_plan = 'enterprise' THEN
      v_limit := 150;
    ELSE
      v_limit := 1;
    END IF;

    UPDATE public.profiles
    SET
      geracoes_usadas_mes = 0,
      geracoes_limite = v_limit,
      mes_referencia = v_current_month,
      data_renovacao = v_next_month,
      updated_at = now()
    WHERE id = p_user_id;
  END IF;

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'plan', v_plan,
      'used_this_month', v_used,
      'limit', v_limit,
      'error', 'Saldo de cotas insuficiente para gerar projetos.'
    );
  END IF;

  v_used := v_used + 1;

  UPDATE public.profiles
  SET
    geracoes_usadas_mes = v_used,
    mes_referencia = v_current_month,
    updated_at = now()
  WHERE id = p_user_id;

  RETURN jsonb_build_object(
    'allowed', true,
    'plan', v_plan,
    'used_this_month', v_used,
    'limit', v_limit,
    'remaining', v_limit - v_used
  );
END;
$$;


-- 3. CONSTRAINT DE UNICIDADE EM TRANSACTIONS PARA EVITAR COBRANÇAS DUPLICADAS (IDEMPOTÊNCIA)
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_mp_payment_id_unique
ON public.transactions (mp_payment_id)
WHERE mp_payment_id IS NOT NULL;


-- 4. ÍNDICES DE PERFORMANCE E ISOLAMENTO MULTI-TENANT (IDOR MITIGATION)
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects (user_id);
CREATE INDEX IF NOT EXISTS idx_projects_is_showroom ON public.projects (is_showroom);
CREATE INDEX IF NOT EXISTS idx_iot_devices_user_id ON public.iot_devices (user_id);
CREATE INDEX IF NOT EXISTS idx_iot_devices_device_id ON public.iot_devices (device_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_user_id ON public.marketplace_listings (user_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_purchases_user_id ON public.marketplace_purchases (user_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_logs_user_id ON public.security_audit_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_logs_event_type ON public.security_audit_logs (event_type);
