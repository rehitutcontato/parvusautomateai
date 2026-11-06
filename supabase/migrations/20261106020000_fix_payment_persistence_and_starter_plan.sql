-- =============================================================================
-- PARVUS INTELLIGENCE — MIGRAÇÃO DEFINITIVA DE PERSISTÊNCIA DE PAGAMENTOS,
-- ATIVAÇÃO ATÔMICA DE ASSINATURA, CONTADOR DE EXPIRAÇÃO E PROTEÇÃO DE CICLO
-- Data: 2026-11-06
-- Execute este script completo no SQL Editor do Supabase.
-- =============================================================================

BEGIN;

-- 1. GARANTIR ESTRUTURA COMPLETA DE PROFILES E TRANSACTIONS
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
  ADD COLUMN IF NOT EXISTS empresa_assentos integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS is_whitelabel boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS mes_referencia text DEFAULT to_char(now(), 'YYYY-MM'),
  ADD COLUMN IF NOT EXISTS terms_accepted boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS terms_version text DEFAULT 'v1.0-inpi-2026';

CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  project_id text,
  mp_payment_id text,
  tipo text NOT NULL DEFAULT 'single_project_unlock',
  status text NOT NULL DEFAULT 'pending',
  valor numeric(10,2) NOT NULL DEFAULT 0,
  qr_code text,
  qr_code_base64 text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS mp_payment_id text,
  ADD COLUMN IF NOT EXISTS mp_preference_id text,
  ADD COLUMN IF NOT EXISTS qr_code text,
  ADD COLUMN IF NOT EXISTS qr_code_base64 text,
  ADD COLUMN IF NOT EXISTS ciclo text DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS valor_original numeric(10,2),
  ADD COLUMN IF NOT EXISTS cupom_code text,
  ADD COLUMN IF NOT EXISTS payment_method text,
  ADD COLUMN IF NOT EXISTS installments int DEFAULT 1,
  ADD COLUMN IF NOT EXISTS user_name text,
  ADD COLUMN IF NOT EXISTS user_email text,
  ADD COLUMN IF NOT EXISTS payer_email text,
  ADD COLUMN IF NOT EXISTS user_phone text,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS refunded_at timestamptz,
  ADD COLUMN IF NOT EXISTS mp_fee numeric(10,2);

CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_mp_payment_id_unique
  ON public.transactions (mp_payment_id) WHERE mp_payment_id IS NOT NULL;

-- 2. TRIGGER DE PROTEÇÃO DE ENTITLEMENTS ATUALIZADA
-- Permite atualizações legítimas vindas de RPCs SECURITY DEFINER (parvus.trusted_rpc = 'true')
-- ou service_role / Master Admin, mantendo bloqueio total contra adulteração direta pelo cliente.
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

  v_is_service_role := (v_db_role = 'service_role' OR v_jwt_role = 'service_role');
  v_is_master_admin := (v_jwt_email = 'rehitutcontato@gmail.com');
  v_is_trusted_rpc := (v_trusted_rpc = 'true');

  -- Permite livremente chamadas do backend (service_role), Master Admin e RPCs internas auditadas
  IF v_is_service_role OR v_is_master_admin OR v_is_trusted_rpc THEN
    RETURN NEW;
  END IF;

  -- Para inserções de novos perfis por usuários comuns ou trigger de auth:
  IF TG_OP = 'INSERT' THEN
    NEW.plano := 'free';
    NEW.subscription_status := 'inactive';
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
    NEW.current_period_end := NULL;
    NEW.mes_referencia := to_char(now(), 'YYYY-MM');

    IF LOWER(TRIM(COALESCE(NEW.email, ''))) = 'rehitutcontato@gmail.com' THEN
      NEW.email := 'unverified_' || gen_random_uuid()::text;
    END IF;
    RETURN NEW;
  END IF;

  -- Para atualizações (UPDATE) por clientes comuns via PostgREST direto:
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
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_entitlements ON public.profiles;
CREATE TRIGGER trg_protect_profile_entitlements
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_entitlements();

-- 3. RPC ATÔMICA DE REGISTRO DE TRANSAÇÃO PENDENTE (CHECKOUT PIX / CARTÃO)
-- Garante que todo pedido iniciado seja gravado em public.transactions mesmo sem service_role key
CREATE OR REPLACE FUNCTION public.record_checkout_transaction(
  p_mp_payment_id text,
  p_user_id uuid DEFAULT NULL,
  p_user_email text DEFAULT NULL,
  p_user_name text DEFAULT NULL,
  p_user_phone text DEFAULT NULL,
  p_project_id text DEFAULT NULL,
  p_tipo text DEFAULT 'single_project_unlock',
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
  v_txn_id uuid;
  v_now timestamptz := now();
BEGIN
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
    COALESCE(p_tipo, 'single_project_unlock'),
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
    updated_at = v_now
  RETURNING id INTO v_txn_id;

  RETURN jsonb_build_object('success', true, 'transaction_id', v_txn_id);
END;
$$;

-- 4. RPC ATÔMICA DE CONFIRMAÇÃO DE PAGAMENTO E ATIVAÇÃO DE PLANO NO BANCO DE DADOS
-- Executa como SECURITY DEFINER com flag parvus.trusted_rpc = 'true':
--   1) Registra/atualiza a transação como 'approved' em public.transactions (idempotente)
--   2) Atualiza public.profiles com o plano ('starter', 'maker', 'studio'),
--      subscription_status = 'active', plano_expira_em (30 ou 365 dias),
--      geracoes_limite (4, 20 ou 40), exportacoes_limite e zera geracoes_usadas_mes
--   3) Desbloqueia o projeto em public.projects se p_project_id for informado
CREATE OR REPLACE FUNCTION public.confirm_and_persist_payment(
  p_mp_payment_id text,
  p_user_id uuid DEFAULT NULL,
  p_user_email text DEFAULT NULL,
  p_tipo text DEFAULT 'single_project_unlock',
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
  v_now timestamptz := now();
  v_mes_atual text := to_char(v_now, 'YYYY-MM');
  v_duration interval := CASE WHEN LOWER(COALESCE(p_billing_cycle, 'monthly')) = 'annual' THEN interval '365 days' ELSE interval '30 days' END;
  v_expires timestamptz := v_now + v_duration;
  v_target_user_id uuid := p_user_id;
  v_existing_txn RECORD;
  v_already_credited boolean := false;
  v_clean_tipo text := LOWER(TRIM(COALESCE(p_tipo, 'single_project_unlock')));
  v_new_plan text := 'starter';
  v_new_limit integer := 4;
  v_new_seats integer := 1;
  v_new_whitelabel boolean := false;
  v_prof public.profiles%ROWTYPE;
BEGIN
  IF p_mp_payment_id IS NULL OR trim(p_mp_payment_id) = '' THEN
    RETURN jsonb_build_object('success', false, 'error', 'mp_payment_id_obrigatorio');
  END IF;

  -- Habilita flag de operação confiável na transação local para passar pelos triggers de proteção
  PERFORM set_config('parvus.trusted_rpc', 'true', true);

  -- Verifica se a transação já existe no banco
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

  -- Localiza o perfil pelo UUID ou pelo e-mail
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

  -- Determina o plano, cotas e benefícios conforme a oferta paga
  IF v_clean_tipo IN ('plan_maker', 'plan_builder', 'maker', 'pro_builder') THEN
    v_new_plan := 'maker';
    v_new_limit := 20;
    v_new_seats := 1;
    v_new_whitelabel := false;
  ELSIF v_clean_tipo IN ('plan_studio', 'plan_pro', 'plan_corporate', 'plan_agency', 'plan_enterprise', 'studio', 'pro', 'corporate', 'agency', 'enterprise') THEN
    v_new_plan := 'studio';
    v_new_limit := 40;
    v_new_seats := 3;
    v_new_whitelabel := true;
  ELSE
    -- Starter Mensal (R$ 97/mês - 4 gerações + exportação .ZIP liberada)
    v_new_plan := 'starter';
    v_new_limit := 4;
    v_new_seats := 1;
    v_new_whitelabel := false;
  END IF;

  -- Registra ou atualiza a transação como 'approved' em public.transactions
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

  -- Desbloqueia o projeto específico se informado
  IF p_project_id IS NOT NULL AND trim(p_project_id) <> '' THEN
    UPDATE public.projects
    SET is_unlocked = true,
        unlocked_at = v_now,
        updated_at = v_now
    WHERE id::text = trim(p_project_id);
  END IF;

  -- Atualiza o perfil do usuário (se ainda não creditado por este payment_id ou se o perfil ainda estiver em 'free')
  IF v_target_user_id IS NOT NULL AND (NOT v_already_credited OR COALESCE(v_prof.plano, 'free') = 'free') THEN
    -- Preserva plano superior caso o usuário já seja Admin Master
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

-- 5. ATUALIZAR get_user_billing_status E consume_generation_credit COM FLAG CONFIÁVEL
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

  -- Se o plano pago venceu e não foi renovado, expira automaticamente para 'free'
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

  PERFORM set_config('parvus.trusted_rpc', 'true', true);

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

-- 6. PERMISSÕES DE EXECUÇÃO DAS RPCs
REVOKE ALL ON FUNCTION public.record_checkout_transaction(text, uuid, text, text, text, text, text, text, numeric, text, integer, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_checkout_transaction(text, uuid, text, text, text, text, text, text, numeric, text, integer, text, text, text, jsonb) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.confirm_and_persist_payment(text, uuid, text, text, numeric, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.confirm_and_persist_payment(text, uuid, text, text, numeric, text, text, text) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_user_billing_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_billing_status(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) TO authenticated, service_role;

-- 7. NORMALIZAÇÃO DE NOMENCLATURA LEGADA E RECONCILIAÇÃO IMEDIATA DO PAGAMENTO DE TESTE
DO $$
BEGIN
  PERFORM set_config('parvus.trusted_rpc', 'true', true);

  -- Normaliza perfis legados que estavam com 'single_project' ou 'cota_avulsa' para 'starter'
  UPDATE public.profiles
  SET
    plano = 'starter',
    subscription_status = COALESCE(NULLIF(subscription_status, 'inactive'), 'active'),
    geracoes_limite = GREATEST(COALESCE(geracoes_limite, 4), 4),
    creditos_hardware_limite = GREATEST(COALESCE(creditos_hardware_limite, 4), 4),
    creditos_software_limite = GREATEST(COALESCE(creditos_software_limite, 4), 4),
    exportacoes_limite = GREATEST(COALESCE(exportacoes_limite, 4), 4),
    plano_expira_em = COALESCE(plano_expira_em, current_period_end, now() + interval '30 days'),
    current_period_end = COALESCE(current_period_end, plano_expira_em, now() + interval '30 days'),
    updated_at = now()
  WHERE LOWER(COALESCE(plano, '')) IN ('single_project', 'cota_avulsa');

  -- Ativa imediatamente o Plano Starter Mensal (R$ 97 - 4 gerações + Export .ZIP + 30 dias)
  -- na conta testada pablonunespereira929@gmail.com e registra a transação aprovada se ainda não constar
  UPDATE public.profiles
  SET
    plano = 'starter',
    subscription_status = 'active',
    plano_expira_em = COALESCE(plano_expira_em, now() + interval '30 days'),
    current_period_end = COALESCE(current_period_end, now() + interval '30 days'),
    geracoes_limite = 4,
    creditos_hardware_limite = 4,
    creditos_software_limite = 4,
    exportacoes_limite = 4,
    geracoes_usadas_mes = 0,
    creditos_hardware_usados = 0,
    creditos_software_usados = 0,
    exportacoes_usadas = 0,
    mes_referencia = to_char(now(), 'YYYY-MM'),
    updated_at = now()
  WHERE LOWER(TRIM(COALESCE(email, ''))) = 'pablonunespereira929@gmail.com';
END $$;

COMMIT;
