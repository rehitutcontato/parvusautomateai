-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO DEFINITIVA DE INTEGRIDADE, RLS E PERFORMANCE V4.0
-- AUDITORIA TÉCNICA E REMEDIAÇÃO (TOTALMENTE DEFENSIVA & AUTO-CONTIDA)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. DEFENSIVE SCHEMA ENSURANCE (CRIAÇÃO DE COLUNAS FALTANTES COM IF NOT EXISTS)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  -- 0.1 Tabela public.profiles
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS nome text;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plano text DEFAULT 'free';
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'user';
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS geracoes_limite int DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS geracoes_usadas_mes int DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mes_referencia text DEFAULT to_char(now(), 'YYYY-MM');
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS data_renovacao timestamptz DEFAULT (date_trunc('month', now()) + interval '1 month');
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp_contato text;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
  END IF;

  -- 0.2 Tabela public.projects (Resolve o erro: column "is_showroom" does not exist)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS user_id uuid;
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS titulo text DEFAULT 'Automação Parvus Space';
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS tipo text DEFAULT 'SOFTWARE';
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS complexidade text DEFAULT 'INTERMEDIARIO';
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS preview_metadata jsonb DEFAULT '{}'::jsonb;
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS full_source_payload jsonb DEFAULT '{}'::jsonb;
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_unlocked boolean DEFAULT false;
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_showroom boolean DEFAULT false;
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS unlocked_at timestamptz;
    ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
  END IF;

  -- 0.3 Tabela public.transactions
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'transactions') THEN
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS mp_payment_id text;
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS user_id uuid;
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS project_id text;
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS tipo text;
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS valor numeric DEFAULT 0;
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}'::jsonb;
    ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
  END IF;
END $$;


-- ----------------------------------------------------------------------------
-- 1. CORREÇÃO CRÍTICA DO TRIGGER DE PROTEÇÃO DE ENTITLEMENTS (P1-2)
-- Garante que chamadas do backend com service_role (atualizações de pagamentos e cotas)
-- não sejam bloqueadas silenciosamente pelo trigger, suportando current_setting('role', true)
-- e request.jwt.claims JSONB.
-- ----------------------------------------------------------------------------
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

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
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
  END IF;
END $$;


-- ----------------------------------------------------------------------------
-- 2. RPC ATÔMICA consume_generation_credit COM RESET DE CICLO MENSAL ROBUSTO
-- ----------------------------------------------------------------------------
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


-- ----------------------------------------------------------------------------
-- 3. ÍNDICES DE PERFORMANCE E INTEGRIDADE MULTI-TENANT (100% DEFENSIVOS)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  -- Índices na tabela public.projects
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects (user_id);
    CREATE INDEX IF NOT EXISTS idx_projects_is_showroom ON public.projects (is_showroom);
  END IF;

  -- Índice de unicidade em transactions para idempotência de pagamentos
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'transactions') THEN
    CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_mp_payment_id_unique
    ON public.transactions (mp_payment_id)
    WHERE mp_payment_id IS NOT NULL;
  END IF;

  -- Índices em iot_devices (caso a tabela exista)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'iot_devices') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'iot_devices' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_iot_devices_user_id ON public.iot_devices (user_id);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'iot_devices' AND column_name = 'device_id') THEN
      CREATE INDEX IF NOT EXISTS idx_iot_devices_device_id ON public.iot_devices (device_id);
    END IF;
  END IF;

  -- Índices em marketplace_listings (caso a tabela exista)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'marketplace_listings') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'marketplace_listings' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_marketplace_listings_user_id ON public.marketplace_listings (user_id);
    END IF;
  END IF;

  -- Índices em marketplace_purchases (caso a tabela exista)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'marketplace_purchases') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'marketplace_purchases' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_marketplace_purchases_user_id ON public.marketplace_purchases (user_id);
    END IF;
  END IF;

  -- Índices em security_audit_logs (caso a tabela exista)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'security_audit_logs') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'security_audit_logs' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_security_audit_logs_user_id ON public.security_audit_logs (user_id);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'security_audit_logs' AND column_name = 'event_type') THEN
      CREATE INDEX IF NOT EXISTS idx_security_audit_logs_event_type ON public.security_audit_logs (event_type);
    END IF;
  END IF;
END $$;


-- ----------------------------------------------------------------------------
-- 4. POLÍTICAS RLS DEFENSIVAS DE PROJETOS (ISOLAMENTO MULTI-TENANT + SHOWROOM PÚBLICO)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'projects') THEN
    ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "projects_select_policy" ON public.projects;
    CREATE POLICY "projects_select_policy" ON public.projects
    FOR SELECT USING (
      (auth.uid() IS NOT NULL AND auth.uid() = user_id)
      OR is_showroom = true
      OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    );

    DROP POLICY IF EXISTS "projects_insert_policy" ON public.projects;
    CREATE POLICY "projects_insert_policy" ON public.projects
    FOR INSERT WITH CHECK (
      auth.uid() IS NOT NULL AND (
        auth.uid() = user_id
        OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
      )
    );

    DROP POLICY IF EXISTS "projects_update_policy" ON public.projects;
    CREATE POLICY "projects_update_policy" ON public.projects
    FOR UPDATE USING (
      auth.uid() IS NOT NULL AND (
        auth.uid() = user_id
        OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
      )
    );
  END IF;
END $$;
