-- =============================================================================
-- PARVUS INTELLIGENCE — BLINDAGEM CISO (BOLA/IDOR RPC, PAYWALL RLS & SEGURANÇA)
-- Data: 2026-11-06
-- Execute este script completo no SQL Editor do Supabase.
-- =============================================================================

BEGIN;

-- 1. Garantir colunas de controle de assinatura, ciclo e segurança em public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plano text DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'inactive',
  ADD COLUMN IF NOT EXISTS plano_expira_em timestamptz DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS current_period_end timestamptz DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS geracoes_limite integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS geracoes_usadas_mes integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS creditos_hardware_limite integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS creditos_hardware_usados integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS creditos_software_limite integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS creditos_software_usados integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS exportacoes_limite integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS exportacoes_usadas integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS mes_referencia text DEFAULT to_char(now(), 'YYYY-MM'),
  ADD COLUMN IF NOT EXISTS terms_accepted boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS terms_version text DEFAULT 'v1.0-inpi-2026';

-- 2. [CRÍTICO-01] Blindagem Anti-BOLA / Anti-IDOR em public.get_user_billing_status
CREATE OR REPLACE FUNCTION public.get_user_billing_status(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_uid uuid := auth.uid();
  v_jwt_role text := coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'),
    ''
  );
  v_caller_email text := lower(coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email'),
    ''
  ));
  v_prof public.profiles%ROWTYPE;
  v_now timestamptz := now();
  v_expires timestamptz;
  v_days_left integer := 0;
  v_expired boolean := false;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('found', false, 'error', 'user_id_obrigatorio');
  END IF;

  -- Trava estrita Anti-BOLA / Anti-IDOR: apenas o próprio usuário, service_role ou Master Admin
  IF NOT (
    v_jwt_role = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
    OR (v_caller_uid IS NOT NULL AND v_caller_uid = p_user_id)
    OR v_caller_email = 'rehitutcontato@gmail.com'
  ) THEN
    RETURN jsonb_build_object(
      'found', false,
      'status', 403,
      'error', 'Acesso negado (IDOR/BOLA): você só pode consultar o faturamento da sua própria conta.'
    );
  END IF;

  SELECT * INTO v_prof FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  v_expires := COALESCE(v_prof.plano_expira_em, v_prof.current_period_end);

  -- Se o plano pago venceu e não foi renovado, expira automaticamente para 'free'
  IF COALESCE(v_prof.plano, 'free') <> 'free'
     AND v_expires IS NOT NULL
     AND v_now > v_expires THEN
    UPDATE public.profiles
    SET
      plano = 'free',
      subscription_status = 'expired',
      geracoes_limite = 1,
      creditos_hardware_limite = 1,
      creditos_software_limite = 1,
      exportacoes_limite = 0,
      updated_at = v_now
    WHERE id = p_user_id;

    v_prof.plano := 'free';
    v_prof.subscription_status := 'expired';
    v_prof.geracoes_limite := 1;
    v_prof.exportacoes_limite := 0;
    v_expired := true;
    v_days_left := 0;
  ELSIF v_expires IS NOT NULL AND v_expires > v_now THEN
    v_days_left := CEIL(EXTRACT(EPOCH FROM (v_expires - v_now)) / 86400.0)::integer;
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'plan', COALESCE(v_prof.plano, 'free'),
    'subscription_status', COALESCE(v_prof.subscription_status, 'inactive'),
    'expires_at', v_expires,
    'days_until_next_invoice', v_days_left,
    'was_expired_now', v_expired,
    'generations_used', COALESCE(v_prof.geracoes_usadas_mes, 0),
    'generations_limit', COALESCE(v_prof.geracoes_limite, 1),
    'can_export', (COALESCE(v_prof.plano, 'free') <> 'free' AND COALESCE(v_prof.exportacoes_limite, 0) > 0)
  );
END;
$$;

-- 3. [CRÍTICO-01] Blindagem Anti-BOLA / Anti-IDOR em public.consume_generation_credit
CREATE OR REPLACE FUNCTION public.consume_generation_credit(
  p_user_id uuid,
  p_is_hardware boolean DEFAULT true,
  p_consume boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_uid uuid := auth.uid();
  v_jwt_role text := coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'),
    ''
  );
  v_caller_email text := lower(coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email'),
    ''
  ));
  v_prof public.profiles%ROWTYPE;
  v_plan text;
  v_expires timestamptz;
  v_used integer;
  v_limit integer;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'status', 400, 'error', 'p_user_id é obrigatório.');
  END IF;

  -- Trava estrita Anti-BOLA / Anti-IDOR (impede drenagem de cotas de terceiros via console/RPC)
  IF NOT (
    v_jwt_role = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
    OR (v_caller_uid IS NOT NULL AND v_caller_uid = p_user_id)
    OR v_caller_email = 'rehitutcontato@gmail.com'
  ) THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Acesso negado (IDOR/BOLA): você não tem permissão para consultar ou consumir créditos de outro usuário.'
    );
  END IF;

  SELECT * INTO v_prof
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Perfil de usuário não encontrado no banco de dados. Faça login novamente.'
    );
  END IF;

  -- Bypass administrativo do fundador
  IF lower(trim(COALESCE(v_prof.email, ''))) = 'rehitutcontato@gmail.com' THEN
    RETURN jsonb_build_object('allowed', true, 'plan', 'enterprise', 'remaining', 999999);
  END IF;

  v_plan := lower(trim(COALESCE(v_prof.plano, 'free')));
  IF v_plan = 'admin' THEN
    v_plan := 'free';
  END IF;

  v_expires := COALESCE(v_prof.plano_expira_em, v_prof.current_period_end);

  -- Expiração estrita por não pagamento após o fim do ciclo (30 dias mensal / 365 dias anual)
  IF v_plan <> 'free' AND v_expires IS NOT NULL AND now() > v_expires THEN
    UPDATE public.profiles
    SET
      plano = 'free',
      subscription_status = 'expired',
      geracoes_limite = 1,
      creditos_hardware_limite = 1,
      creditos_software_limite = 1,
      exportacoes_limite = 0,
      updated_at = now()
    WHERE id = p_user_id;

    v_plan := 'free';
    v_prof.geracoes_limite := 1;
    v_prof.creditos_hardware_limite := 1;
    v_prof.creditos_software_limite := 1;
    v_prof.exportacoes_limite := 0;
  END IF;

  -- Determina limite unificado da conta conforme o plano vigente
  v_limit := COALESCE(
    v_prof.geracoes_limite,
    CASE
      WHEN v_plan = 'free' THEN 1
      WHEN v_plan IN ('starter', 'single_project', 'cota_avulsa') THEN 4
      WHEN v_plan IN ('pro', 'maker') THEN 20
      WHEN v_plan IN ('studio', 'corporate', 'agency', 'enterprise') THEN 40
      ELSE 1
    END
  );

  v_used := COALESCE(v_prof.geracoes_usadas_mes, 0);

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', CASE
        WHEN v_plan = 'free' THEN 'Você já utilizou sua 1ª geração gratuita de teste (ou sua assinatura expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e download .ZIP), Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
        ELSE 'Suas gerações deste ciclo esgotaram. Renove seu ciclo ou faça upgrade para o Plano Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
      END
    );
  END IF;

  IF p_consume THEN
    UPDATE public.profiles
    SET
      geracoes_usadas_mes = v_used + 1,
      creditos_hardware_usados = CASE WHEN p_is_hardware THEN COALESCE(creditos_hardware_usados, 0) + 1 ELSE COALESCE(creditos_hardware_usados, 0) END,
      creditos_software_usados = CASE WHEN NOT p_is_hardware THEN COALESCE(creditos_software_usados, 0) + 1 ELSE COALESCE(creditos_software_usados, 0) END,
      updated_at = now()
    WHERE id = p_user_id;
    v_used := v_used + 1;
  END IF;

  RETURN jsonb_build_object(
    'allowed', true,
    'plan', v_plan,
    'remaining', GREATEST(0, v_limit - v_used),
    'expires_at', v_expires
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_user_billing_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_billing_status(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) TO authenticated, service_role;

-- 4. [ALTO-02] Blindagem de RLS na tabela public.projects:
-- Garante que um usuário autenticado no cliente (PostgREST direto) nunca consiga marcar
-- is_unlocked = true ou is_showroom = true por conta própria.
CREATE OR REPLACE FUNCTION public.prevent_project_unlock_tampering()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role text := coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'),
    ''
  );
  v_caller_email text := lower(coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email'),
    ''
  ));
BEGIN
  IF v_jwt_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin', 'service_role')
     OR v_caller_email = 'rehitutcontato@gmail.com' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.is_unlocked := false;
    NEW.is_showroom := false;
    NEW.user_id := auth.uid();
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.is_unlocked := OLD.is_unlocked;
    NEW.is_showroom := OLD.is_showroom;
    NEW.user_id := OLD.user_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_project_unlock_tampering ON public.projects;
CREATE TRIGGER trg_prevent_project_unlock_tampering
  BEFORE INSERT OR UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_project_unlock_tampering();

COMMIT;
