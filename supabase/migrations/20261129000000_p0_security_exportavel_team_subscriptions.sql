-- =============================================================================
-- PARVUS INTELLIGENCE — P0 SECURITY HARDENING, PROJECTS.EXPORTAVEL,
-- STUDIO LAB 3-SEAT TEAM POOL & MERCADO PAGO PREAPPROVAL SUBSCRIPTIONS
-- Data: 2026-11-29
-- Resolves: P0-01, P0-04 (SQL), P0-07, P1-03, P2-06, AUD2-02
-- =============================================================================

BEGIN;

-- 1. GARANTIR COLUNAS DE RECORRÊNCIA, CONSENTIMENTO E EXPORTAÇÃO PERMANENTE
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS mp_preapproval_id text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS mp_preapproval_status text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS billing_whatsapp_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS billing_whatsapp_consent_at timestamptz DEFAULT NULL;

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS mp_preapproval_id text DEFAULT NULL;

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS exportavel boolean NOT NULL DEFAULT false;

-- Backfill: projetos já desbloqueados permanecem permanentemente exportáveis (.ZIP)
-- mesmo após eventual expiração da assinatura (P0-07)
UPDATE public.projects
SET exportavel = true
WHERE is_unlocked = true AND exportavel = false;

CREATE INDEX IF NOT EXISTS idx_projects_user_exportavel
  ON public.projects (user_id, exportavel)
  WHERE exportavel = true;

-- 2. TABELA DE EQUIPE / ASSENTOS DO PLANO STUDIO LAB (P1-03 — ATÉ 3 ASSENTOS)
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  member_email text NOT NULL,
  member_user_id uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'revoked')),
  invited_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_team_members_owner_email UNIQUE (owner_id, member_email)
);

CREATE INDEX IF NOT EXISTS idx_team_members_owner_id ON public.team_members (owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_member_user_id ON public.team_members (member_user_id) WHERE member_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_team_members_member_email ON public.team_members (lower(member_email));

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS team_members_owner_select ON public.team_members;
CREATE POLICY team_members_owner_select ON public.team_members
  FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR member_user_id = auth.uid());

DROP POLICY IF EXISTS team_members_owner_delete ON public.team_members;
CREATE POLICY team_members_owner_delete ON public.team_members
  FOR DELETE TO authenticated
  USING (owner_id = auth.uid());

-- 3. ATUALIZAR TRIGGER DE PROTEÇÃO DE PROFILES (INCLUI MP_PREAPPROVAL_*)
CREATE OR REPLACE FUNCTION public.protect_profile_entitlements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_db_role text := COALESCE(current_setting('role', true), '');
  v_trusted_rpc text := COALESCE(current_setting('parvus.trusted_rpc', true), '');
  v_jwt_role text := COALESCE(nullif(current_setting('request.jwt.claim.role', true), ''), '');
  v_jwt_email text := LOWER(TRIM(COALESCE(nullif(current_setting('request.jwt.claim.email', true), ''), '')));
  v_jwt_claims_text text := nullif(current_setting('request.jwt.claims', true), '');
  v_is_service_role boolean;
  v_is_master_admin boolean;
  v_is_trusted_rpc boolean;
BEGIN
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

  v_is_service_role := (v_db_role = 'service_role' OR v_jwt_role = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role'));
  v_is_master_admin := (v_jwt_email = 'rehitutcontato@gmail.com');
  v_is_trusted_rpc := (v_trusted_rpc = 'true');

  IF v_is_service_role OR v_is_master_admin OR v_is_trusted_rpc THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.plano := 'free';
    NEW.subscription_status := 'inactive';
    NEW.role := 'user';
    NEW.is_admin := false;
    NEW.geracoes_limite := 1;
    NEW.geracoes_usadas_mes := 0;
    NEW.creditos_hardware_limite := 1;
    NEW.creditos_hardware_usados := 0;
    NEW.creditos_software_limite := 1;
    NEW.creditos_software_usados := 0;
    NEW.exportacoes_limite := 0;
    NEW.exportacoes_usadas := 0;
    NEW.empresa_assentos := 1;
    NEW.is_whitelabel := false;
    NEW.plano_expira_em := NULL;
    NEW.current_period_end := NULL;
    NEW.mp_preapproval_id := NULL;
    NEW.mp_preapproval_status := NULL;
    NEW.mes_referencia := to_char(now(), 'YYYY-MM');

    IF LOWER(TRIM(COALESCE(NEW.email, ''))) = 'rehitutcontato@gmail.com' THEN
      NEW.email := 'unverified_' || gen_random_uuid()::text;
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN NEW.is_admin := OLD.is_admin; END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN NEW.role := OLD.role; END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN NEW.email := OLD.email; END IF;
    IF NEW.plano IS DISTINCT FROM OLD.plano THEN NEW.plano := OLD.plano; END IF;
    IF NEW.subscription_status IS DISTINCT FROM OLD.subscription_status THEN NEW.subscription_status := OLD.subscription_status; END IF;
    IF NEW.plano_expira_em IS DISTINCT FROM OLD.plano_expira_em THEN NEW.plano_expira_em := OLD.plano_expira_em; END IF;
    IF NEW.current_period_end IS DISTINCT FROM OLD.current_period_end THEN NEW.current_period_end := OLD.current_period_end; END IF;
    IF NEW.geracoes_limite IS DISTINCT FROM OLD.geracoes_limite THEN NEW.geracoes_limite := OLD.geracoes_limite; END IF;
    IF NEW.geracoes_usadas_mes IS DISTINCT FROM OLD.geracoes_usadas_mes THEN NEW.geracoes_usadas_mes := OLD.geracoes_usadas_mes; END IF;
    IF NEW.creditos_hardware_limite IS DISTINCT FROM OLD.creditos_hardware_limite THEN NEW.creditos_hardware_limite := OLD.creditos_hardware_limite; END IF;
    IF NEW.creditos_software_limite IS DISTINCT FROM OLD.creditos_software_limite THEN NEW.creditos_software_limite := OLD.creditos_software_limite; END IF;
    IF NEW.exportacoes_limite IS DISTINCT FROM OLD.exportacoes_limite THEN NEW.exportacoes_limite := OLD.exportacoes_limite; END IF;
    IF NEW.creditos_hardware_usados IS DISTINCT FROM OLD.creditos_hardware_usados THEN NEW.creditos_hardware_usados := OLD.creditos_hardware_usados; END IF;
    IF NEW.creditos_software_usados IS DISTINCT FROM OLD.creditos_software_usados THEN NEW.creditos_software_usados := OLD.creditos_software_usados; END IF;
    IF NEW.exportacoes_usadas IS DISTINCT FROM OLD.exportacoes_usadas THEN NEW.exportacoes_usadas := OLD.exportacoes_usadas; END IF;
    IF NEW.empresa_assentos IS DISTINCT FROM OLD.empresa_assentos THEN NEW.empresa_assentos := OLD.empresa_assentos; END IF;
    IF NEW.is_whitelabel IS DISTINCT FROM OLD.is_whitelabel THEN NEW.is_whitelabel := OLD.is_whitelabel; END IF;
    IF NEW.mp_preapproval_id IS DISTINCT FROM OLD.mp_preapproval_id THEN NEW.mp_preapproval_id := OLD.mp_preapproval_id; END IF;
    IF NEW.mp_preapproval_status IS DISTINCT FROM OLD.mp_preapproval_status THEN NEW.mp_preapproval_status := OLD.mp_preapproval_status; END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 4. BLINDAGEM DE PROJECTS.IS_UNLOCKED E PROJECTS.EXPORTAVEL (P0-07 / P2-04)
CREATE OR REPLACE FUNCTION public.prevent_project_unlock_tampering()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_trusted_rpc text := COALESCE(current_setting('parvus.trusted_rpc', true), '');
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
     OR v_trusted_rpc = 'true'
     OR current_user IN ('postgres', 'supabase_admin', 'service_role')
     OR v_caller_email = 'rehitutcontato@gmail.com' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.is_unlocked := false;
    NEW.exportavel := false;
    NEW.is_showroom := false;
    NEW.user_id := auth.uid();
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.is_unlocked := OLD.is_unlocked;
    NEW.exportavel := OLD.exportavel;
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

-- 5. [P0-01] HARDENING DE record_checkout_transaction — RESTRITO A service_role
CREATE OR REPLACE FUNCTION public.record_checkout_transaction(
  p_mp_payment_id text,
  p_user_id uuid DEFAULT NULL,
  p_user_email text DEFAULT NULL,
  p_user_name text DEFAULT NULL,
  p_user_phone text DEFAULT NULL,
  p_project_id text DEFAULT NULL,
  p_tipo text DEFAULT 'plan_starter',
  p_status text DEFAULT 'pending',
  p_valor numeric DEFAULT 97,
  p_payment_method text DEFAULT 'pix',
  p_installments integer DEFAULT 1,
  p_ciclo text DEFAULT 'monthly',
  p_qr_code text DEFAULT '',
  p_qr_code_base64 text DEFAULT '',
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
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
  v_txn_id uuid;
  v_now timestamptz := now();
BEGIN
  IF NOT (
    v_jwt_role = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
  ) THEN
    RAISE EXCEPTION 'Acesso negado (P0-01): record_checkout_transaction é restrito exclusivamente ao backend service_role.'
      USING ERRCODE = '42501';
  END IF;

  IF p_mp_payment_id IS NULL OR trim(p_mp_payment_id) = '' THEN
    RETURN jsonb_build_object('success', false, 'error', 'mp_payment_id_obrigatorio');
  END IF;

  INSERT INTO public.transactions (
    user_id,
    project_id,
    mp_payment_id,
    tipo,
    status,
    valor,
    valor_original,
    payment_method,
    installments,
    ciclo,
    qr_code,
    qr_code_base64,
    user_name,
    user_email,
    user_phone,
    expires_at,
    approved_at,
    metadata,
    created_at,
    updated_at
  )
  VALUES (
    p_user_id,
    p_project_id,
    trim(p_mp_payment_id),
    COALESCE(p_tipo, 'plan_starter'),
    COALESCE(p_status, 'pending'),
    COALESCE(p_valor, 97),
    COALESCE(p_valor, 97),
    COALESCE(p_payment_method, 'pix'),
    COALESCE(p_installments, 1),
    COALESCE(p_ciclo, 'monthly'),
    COALESCE(p_qr_code, ''),
    COALESCE(p_qr_code_base64, ''),
    p_user_name,
    LOWER(TRIM(COALESCE(p_user_email, ''))),
    p_user_phone,
    v_now + interval '30 minutes',
    CASE WHEN p_status = 'approved' THEN v_now ELSE NULL END,
    COALESCE(p_metadata, '{}'::jsonb),
    v_now,
    v_now
  )
  ON CONFLICT (mp_payment_id) WHERE mp_payment_id IS NOT NULL
  DO UPDATE SET
    status = CASE WHEN public.transactions.status = 'approved' THEN 'approved' ELSE EXCLUDED.status END,
    user_phone = COALESCE(NULLIF(EXCLUDED.user_phone, ''), public.transactions.user_phone),
    qr_code = COALESCE(NULLIF(EXCLUDED.qr_code, ''), public.transactions.qr_code),
    qr_code_base64 = COALESCE(NULLIF(EXCLUDED.qr_code_base64, ''), public.transactions.qr_code_base64),
    updated_at = v_now
  RETURNING id INTO v_txn_id;

  RETURN jsonb_build_object('success', true, 'transaction_id', v_txn_id);
END;
$$;

-- 6. [P0-01 / P0-04 / P0-07 / AUD2-02] HARDENING DE confirm_and_persist_payment
CREATE OR REPLACE FUNCTION public.confirm_and_persist_payment(
  p_mp_payment_id text,
  p_user_id uuid DEFAULT NULL,
  p_user_email text DEFAULT NULL,
  p_tipo text DEFAULT 'plan_starter',
  p_valor numeric DEFAULT 97,
  p_billing_cycle text DEFAULT 'monthly',
  p_project_id text DEFAULT NULL,
  p_payment_method text DEFAULT 'pix'
)
RETURNS jsonb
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
  v_now timestamptz := now();
  v_mes_atual text := to_char(v_now, 'YYYY-MM');
  v_duration interval := CASE WHEN LOWER(COALESCE(p_billing_cycle, 'monthly')) = 'annual' THEN interval '365 days' ELSE interval '30 days' END;
  v_expires timestamptz := v_now + v_duration;
  v_target_user_id uuid := p_user_id;
  v_existing_txn RECORD;
  v_already_credited boolean := false;
  v_clean_tipo text := LOWER(TRIM(COALESCE(p_tipo, 'plan_starter')));
  v_new_plan text := 'starter';
  v_new_limit integer := 4;
  v_new_seats integer := 1;
  v_new_whitelabel boolean := false;
  v_new_rank integer := 1;
  v_current_rank integer := 0;
  v_prof public.profiles%ROWTYPE;
BEGIN
  IF NOT (
    v_jwt_role = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
  ) THEN
    RAISE EXCEPTION 'Acesso negado (P0-01): confirm_and_persist_payment é restrito exclusivamente ao backend service_role.'
      USING ERRCODE = '42501';
  END IF;

  IF p_mp_payment_id IS NULL OR trim(p_mp_payment_id) = '' THEN
    RETURN jsonb_build_object('success', false, 'error', 'mp_payment_id_obrigatorio');
  END IF;

  PERFORM set_config('parvus.trusted_rpc', 'true', true);

  SELECT * INTO v_existing_txn
  FROM public.transactions
  WHERE mp_payment_id = trim(p_mp_payment_id)
  FOR UPDATE;

  IF FOUND THEN
    IF v_existing_txn.status = 'approved' AND COALESCE((v_existing_txn.metadata ->> 'profile_credited')::boolean, false) = true THEN
      v_already_credited := true;
    END IF;
    IF v_target_user_id IS NULL AND v_existing_txn.user_id IS NOT NULL THEN
      v_target_user_id := v_existing_txn.user_id;
    END IF;
    IF (p_user_email IS NULL OR trim(p_user_email) = '') AND v_existing_txn.user_email IS NOT NULL THEN
      p_user_email := v_existing_txn.user_email;
    END IF;
  END IF;

  IF v_target_user_id IS NOT NULL THEN
    SELECT * INTO v_prof FROM public.profiles WHERE id = v_target_user_id FOR UPDATE;
  END IF;

  IF NOT FOUND AND p_user_email IS NOT NULL AND trim(p_user_email) <> '' THEN
    SELECT * INTO v_prof
    FROM public.profiles
    WHERE LOWER(TRIM(email)) = LOWER(TRIM(p_user_email))
    FOR UPDATE;
    IF FOUND THEN
      v_target_user_id := v_prof.id;
    END IF;
  END IF;

  -- Mapeamento canônico (P0-04) + aliases legados documentados
  IF v_clean_tipo IN ('plan_pro_builder', 'pro_builder', 'plan_maker', 'maker', 'plan_builder', 'builder') THEN
    v_new_plan := 'maker';
    v_new_limit := 20;
    v_new_seats := 1;
    v_new_whitelabel := false;
    v_new_rank := 2;
  ELSIF v_clean_tipo IN ('plan_studio_lab', 'studio_lab', 'plan_studio', 'studio', 'plan_pro', 'plan_corporate', 'plan_agency', 'plan_enterprise', 'corporate', 'agency', 'squad', 'enterprise') THEN
    v_new_plan := 'studio';
    v_new_limit := 40;
    v_new_seats := 3;
    v_new_whitelabel := true;
    v_new_rank := 3;
  ELSE
    v_new_plan := 'starter';
    v_new_limit := 4;
    v_new_seats := 1;
    v_new_whitelabel := false;
    v_new_rank := 1;
  END IF;

  -- Extensão justa de renovação antecipada: nunca apaga dias pagos restantes do mesmo plano
  IF v_prof.id IS NOT NULL
     AND COALESCE(v_prof.plano_expira_em, v_prof.current_period_end) IS NOT NULL
     AND COALESCE(v_prof.plano_expira_em, v_prof.current_period_end) > v_now THEN
    v_current_rank := CASE
      WHEN LOWER(COALESCE(v_prof.plano, 'free')) IN ('studio', 'studio_lab', 'corporate', 'agency', 'enterprise') THEN 3
      WHEN LOWER(COALESCE(v_prof.plano, 'free')) IN ('maker', 'pro_builder', 'pro') THEN 2
      WHEN LOWER(COALESCE(v_prof.plano, 'free')) IN ('starter', 'single_project', 'cota_avulsa') THEN 1
      ELSE 0
    END;

    IF v_current_rank = v_new_rank THEN
      v_expires := COALESCE(v_prof.plano_expira_em, v_prof.current_period_end) + v_duration;
    ELSIF v_current_rank > v_new_rank THEN
      -- Impede que compra Starter reduza plano/limite de assinante Pro Builder ou Studio Lab ativo
      v_new_plan := v_prof.plano;
      v_new_limit := GREATEST(COALESCE(v_prof.geracoes_limite, v_new_limit), v_new_limit);
      v_new_seats := GREATEST(COALESCE(v_prof.empresa_assentos, 1), v_new_seats);
      v_new_whitelabel := (COALESCE(v_prof.is_whitelabel, false) OR v_new_whitelabel);
      v_expires := GREATEST(COALESCE(v_prof.plano_expira_em, v_now), v_expires);
    END IF;
  END IF;

  INSERT INTO public.transactions (
    user_id,
    project_id,
    mp_payment_id,
    tipo,
    status,
    valor,
    valor_original,
    payment_method,
    ciclo,
    user_email,
    approved_at,
    metadata,
    created_at,
    updated_at
  )
  VALUES (
    v_target_user_id,
    p_project_id,
    trim(p_mp_payment_id),
    v_clean_tipo,
    'approved',
    COALESCE(p_valor, CASE WHEN v_new_plan = 'studio' THEN 549 WHEN v_new_plan = 'maker' THEN 297 ELSE 97 END),
    COALESCE(p_valor, CASE WHEN v_new_plan = 'studio' THEN 549 WHEN v_new_plan = 'maker' THEN 297 ELSE 97 END),
    COALESCE(p_payment_method, 'pix'),
    COALESCE(p_billing_cycle, 'monthly'),
    LOWER(TRIM(COALESCE(p_user_email, v_prof.email, ''))),
    v_now,
    jsonb_build_object(
      'plan_activated', v_new_plan,
      'generations_limit', v_new_limit,
      'billing_cycle', COALESCE(p_billing_cycle, 'monthly'),
      'expires_at', v_expires,
      'profile_credited', true
    ),
    v_now,
    v_now
  )
  ON CONFLICT (mp_payment_id) WHERE mp_payment_id IS NOT NULL
  DO UPDATE SET
    user_id = COALESCE(public.transactions.user_id, EXCLUDED.user_id),
    project_id = COALESCE(public.transactions.project_id, EXCLUDED.project_id),
    status = 'approved',
    approved_at = COALESCE(public.transactions.approved_at, v_now),
    metadata = COALESCE(public.transactions.metadata, '{}'::jsonb) || jsonb_build_object(
      'plan_activated', v_new_plan,
      'generations_limit', v_new_limit,
      'expires_at', v_expires,
      'profile_credited', true
    ),
    updated_at = v_now;

  -- Desbloqueia e marca projeto como permanentemente exportável (.ZIP) (P0-07)
  IF p_project_id IS NOT NULL AND trim(p_project_id) <> '' THEN
    UPDATE public.projects
    SET is_unlocked = true,
        exportavel = true,
        unlocked_at = v_now,
        updated_at = v_now
    WHERE id::text = trim(p_project_id);
  END IF;

  IF v_target_user_id IS NOT NULL AND (NOT v_already_credited OR COALESCE(v_prof.plano, 'free') = 'free') THEN
    IF LOWER(TRIM(COALESCE(v_prof.email, ''))) = 'rehitutcontato@gmail.com' THEN
      v_new_plan := 'admin';
      v_new_limit := 999999;
    END IF;

    UPDATE public.profiles
    SET
      plano = v_new_plan,
      subscription_status = 'active',
      plano_expira_em = v_expires,
      current_period_end = v_expires,
      geracoes_limite = v_new_limit,
      creditos_hardware_limite = v_new_limit,
      creditos_software_limite = v_new_limit,
      exportacoes_limite = v_new_limit,
      geracoes_usadas_mes = 0,
      creditos_hardware_usados = 0,
      creditos_software_usados = 0,
      exportacoes_usadas = 0,
      empresa_assentos = GREATEST(COALESCE(empresa_assentos, 1), v_new_seats),
      is_whitelabel = (COALESCE(is_whitelabel, false) OR v_new_whitelabel),
      mes_referencia = v_mes_atual,
      updated_at = v_now
    WHERE id = v_target_user_id
    RETURNING * INTO v_prof;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'already_credited', v_already_credited,
    'user_id', v_target_user_id,
    'plan', COALESCE(v_prof.plano, v_new_plan),
    'subscription_status', COALESCE(v_prof.subscription_status, 'active'),
    'generations_limit', COALESCE(v_prof.geracoes_limite, v_new_limit),
    'generations_used', COALESCE(v_prof.geracoes_usadas_mes, 0),
    'expires_at', COALESCE(v_prof.plano_expira_em, v_expires),
    'days_until_next_invoice', CEIL(EXTRACT(EPOCH FROM (COALESCE(v_prof.plano_expira_em, v_expires) - v_now)) / 86400.0)::integer
  );
END;
$$;

-- 7. [P0-01 / P0-07 / P1-03] ATUALIZAR get_user_billing_status & consume_generation_credit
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
  v_has_exportable_projects boolean := false;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('found', false, 'error', 'user_id_obrigatorio');
  END IF;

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

  PERFORM set_config('parvus.trusted_rpc', 'true', true);

  SELECT * INTO v_prof FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  v_expires := COALESCE(v_prof.plano_expira_em, v_prof.current_period_end);

  IF COALESCE(v_prof.plano, 'free') NOT IN ('free', 'admin')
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

  SELECT EXISTS (
    SELECT 1 FROM public.projects
    WHERE user_id = p_user_id AND (exportavel = true OR is_unlocked = true)
  ) INTO v_has_exportable_projects;

  RETURN jsonb_build_object(
    'found', true,
    'plan', COALESCE(v_prof.plano, 'free'),
    'subscription_status', COALESCE(v_prof.subscription_status, 'inactive'),
    'expires_at', v_expires,
    'days_until_next_invoice', v_days_left,
    'was_expired_now', v_expired,
    'generations_used', COALESCE(v_prof.geracoes_usadas_mes, 0),
    'generations_limit', COALESCE(v_prof.geracoes_limite, 1),
    'can_export', ((COALESCE(v_prof.plano, 'free') <> 'free' AND COALESCE(v_prof.exportacoes_limite, 0) > 0) OR v_has_exportable_projects),
    'has_exportable_projects', v_has_exportable_projects
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_generation_credit(
  p_user_id uuid,
  p_is_hardware boolean DEFAULT true,
  p_consume boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
SET lock_timeout = '2500ms'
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
  v_team_owner_id uuid := NULL;
  v_effective_user_id uuid := p_user_id;
  v_plan text;
  v_expires timestamptz;
  v_used integer;
  v_limit integer;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'status', 400, 'error', 'p_user_id é obrigatório.');
  END IF;

  IF NOT (
    v_jwt_role = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
    OR (v_caller_uid IS NOT NULL AND v_caller_uid = p_user_id)
    OR v_caller_email = 'rehitutcontato@gmail.com'
  ) THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Acesso negado (IDOR/BOLA): você não tem permissão para consultar ou debitar cotas de outro usuário.'
    );
  END IF;

  PERFORM set_config('parvus.trusted_rpc', 'true', true);

  -- Se o usuário for membro ativo de uma equipe Studio Lab e seu próprio plano for free, compartilha o pool do owner (P1-03)
  SELECT tm.owner_id INTO v_team_owner_id
  FROM public.team_members tm
  JOIN public.profiles owner_p ON owner_p.id = tm.owner_id
  WHERE (tm.member_user_id = p_user_id OR lower(tm.member_email) = lower(COALESCE((SELECT email FROM public.profiles WHERE id = p_user_id), '')))
    AND tm.status = 'active'
    AND lower(COALESCE(owner_p.plano, 'free')) IN ('studio', 'studio_lab', 'corporate', 'agency', 'enterprise', 'admin')
    AND (COALESCE(owner_p.plano_expira_em, owner_p.current_period_end) IS NULL OR COALESCE(owner_p.plano_expira_em, owner_p.current_period_end) > now())
  LIMIT 1;

  BEGIN
    SELECT * INTO v_prof
    FROM public.profiles
    WHERE id = p_user_id
    FOR UPDATE;
  EXCEPTION WHEN lock_not_available THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 429,
      'error', 'Serviço sob alta demanda momentânea. Tente novamente em alguns segundos.'
    );
  END;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Perfil de usuário não encontrado no banco de dados. Faça login novamente.'
    );
  END IF;

  IF lower(trim(COALESCE(v_prof.email, ''))) = 'rehitutcontato@gmail.com' THEN
    RETURN jsonb_build_object('allowed', true, 'plan', 'admin', 'remaining', 999999);
  END IF;

  -- Se usuário free pertence a equipe Studio Lab ativa, usa a conta do owner para o pool de 40 gerações
  IF lower(trim(COALESCE(v_prof.plano, 'free'))) = 'free' AND v_team_owner_id IS NOT NULL AND v_team_owner_id <> p_user_id THEN
    v_effective_user_id := v_team_owner_id;
    BEGIN
      SELECT * INTO v_prof FROM public.profiles WHERE id = v_effective_user_id FOR UPDATE;
    EXCEPTION WHEN lock_not_available THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'status', 429,
        'error', 'Pool de equipe sob alta demanda momentânea. Tente novamente em alguns segundos.'
      );
    END;
  END IF;

  v_plan := lower(trim(COALESCE(v_prof.plano, 'free')));
  IF v_plan = 'admin' THEN
    v_plan := 'free';
  END IF;

  v_expires := COALESCE(v_prof.plano_expira_em, v_prof.current_period_end);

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
    WHERE id = v_effective_user_id;

    v_plan := 'free';
    v_prof.geracoes_limite := 1;
    v_prof.creditos_hardware_limite := 1;
    v_prof.creditos_software_limite := 1;
    v_prof.exportacoes_limite := 0;
  END IF;

  v_limit := COALESCE(
    v_prof.geracoes_limite,
    CASE
      WHEN v_plan = 'free' THEN 1
      WHEN v_plan IN ('starter', 'single_project', 'cota_avulsa') THEN 4
      WHEN v_plan IN ('pro', 'pro_builder', 'maker') THEN 20
      WHEN v_plan IN ('studio', 'studio_lab', 'corporate', 'agency', 'enterprise') THEN 40
      ELSE 1
    END
  );

  v_used := COALESCE(v_prof.geracoes_usadas_mes, 0);

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', CASE
        WHEN v_plan = 'free' THEN 'Você já utilizou sua 1ª geração gratuita de teste (ou seu plano expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e download .ZIP), Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
        ELSE 'Saldo de gerações do ciclo atual esgotado. Renove seu plano ou faça upgrade para Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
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
    WHERE id = v_effective_user_id;
    v_used := v_used + 1;
  END IF;

  RETURN jsonb_build_object(
    'allowed', true,
    'plan', v_plan,
    'remaining', GREATEST(0, v_limit - v_used),
    'expires_at', v_expires,
    'billed_owner_id', v_effective_user_id
  );
END;
$$;

-- 8. [P0-01] REVOGAR EXECUÇÃO PÚBLICA/ANON/AUTHENTICATED DAS RPCs FINANCEIRAS
REVOKE ALL ON FUNCTION public.record_checkout_transaction(text, uuid, text, text, text, text, text, text, numeric, text, integer, text, text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_checkout_transaction(text, uuid, text, text, text, text, text, text, numeric, text, integer, text, text, text, jsonb) TO service_role;

REVOKE ALL ON FUNCTION public.confirm_and_persist_payment(text, uuid, text, text, numeric, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_and_persist_payment(text, uuid, text, text, numeric, text, text, text) TO service_role;

REVOKE ALL ON FUNCTION public.get_user_billing_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_billing_status(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) TO authenticated, service_role;

COMMIT;
