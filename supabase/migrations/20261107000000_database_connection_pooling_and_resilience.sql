-- ============================================================================
-- PARVUS INTELLIGENCE — RESILIÊNCIA DE BANCO DE DADOS & POOLING DE CONEXÕES
-- Proteção contra avalanche de requisições simultâneas (Thundering Herd / Lock Pileup)
-- SCRIPT 100% INDEPENDENTE E IDEMPOTENTE (Pode ser executado múltiplas vezes sem erro)
-- ============================================================================
--
-- O problema que esta migração resolve:
-- "Seu SaaS não vai travar quando tiver 10.000 usuários cadastrados, vai travar
-- quando tiver 30 usuários clicando no mesmo botão que faz uma ação no banco."
--
-- Mecanismos aplicados:
-- 1. Auto-Repairing de colunas canônicas para garantir schema consistente.
-- 2. Timeouts de Sessão e Transação (statement_timeout, idle_in_transaction, lock_timeout).
-- 3. Índices cobrindo queries de alta frequência protegidos por verificações IF EXISTS.
-- 4. Procedure atômica com lock_timeout defensivo local (2.5s) tratando lock_not_available.

-- ----------------------------------------------------------------------------
-- 1. AUTO-REPAIRING: GARANTE AS COLUNAS CANÔNICAS ANTES DOS ÍNDICES
-- ----------------------------------------------------------------------------

-- Tabela Profiles
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS plano text DEFAULT 'free';
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS plano_expira_em timestamptz;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS current_period_end timestamptz;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS subscription_status text;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS geracoes_usadas_mes int DEFAULT 0;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS geracoes_limite int DEFAULT 1;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_limite int DEFAULT 1;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_usados int DEFAULT 0;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS creditos_software_limite int DEFAULT 1;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS creditos_software_usados int DEFAULT 0;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS exportacoes_limite int DEFAULT 0;
ALTER TABLE IF EXISTS public.profiles ADD COLUMN IF NOT EXISTS exportacoes_usadas int DEFAULT 0;

-- Tabela Webhook Events (padroniza processed_at e received_at)
ALTER TABLE IF EXISTS public.webhook_events ADD COLUMN IF NOT EXISTS processed_at timestamptz;
ALTER TABLE IF EXISTS public.webhook_events ADD COLUMN IF NOT EXISTS received_at timestamptz DEFAULT now();
ALTER TABLE IF EXISTS public.webhook_events ADD COLUMN IF NOT EXISTS mp_payment_id text;

-- ----------------------------------------------------------------------------
-- 2. TIMEOUTS DEFENSIVOS DE SESSÃO CONTRA CONEXÕES TRAVADAS
-- ----------------------------------------------------------------------------
-- Impede que conexões orfãs de containers Serverless fiquem presas ocupando slots.
-- Executado em blocos BEGIN..EXCEPTION para não falhar mesmo em instâncias sem permissão de superusuário.

DO $$
BEGIN
  -- Papel anônimo (anon)
  BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      ALTER ROLE anon SET statement_timeout = '8000ms';
      ALTER ROLE anon SET idle_in_transaction_session_timeout = '4000ms';
      ALTER ROLE anon SET lock_timeout = '3000ms';
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Aviso ao ajustar timeouts de anon: %', SQLERRM;
  END;

  -- Papel autenticado (authenticated)
  BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      ALTER ROLE authenticated SET statement_timeout = '8000ms';
      ALTER ROLE authenticated SET idle_in_transaction_session_timeout = '4000ms';
      ALTER ROLE authenticated SET lock_timeout = '3000ms';
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Aviso ao ajustar timeouts de authenticated: %', SQLERRM;
  END;

  -- Papel de serviço (service_role)
  BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
      ALTER ROLE service_role SET statement_timeout = '10000ms';
      ALTER ROLE service_role SET idle_in_transaction_session_timeout = '5000ms';
      ALTER ROLE service_role SET lock_timeout = '4000ms';
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Aviso ao ajustar timeouts de service_role: %', SQLERRM;
  END;
END $$;

-- ----------------------------------------------------------------------------
-- 3. ÍNDICES DE ALTA CONCORRÊNCIA COM VERIFICAÇÃO DEFENSIVA DE TABELA/COLUNA
-- ----------------------------------------------------------------------------

DO $$
BEGIN
  -- 1. Profiles
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'email') THEN
      CREATE INDEX IF NOT EXISTS idx_profiles_email_clean ON public.profiles ((lower(trim(email))));
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'plano') THEN
      CREATE INDEX IF NOT EXISTS idx_profiles_plano_expiracao ON public.profiles (plano, plano_expira_em);
    END IF;
  END IF;

  -- 2. Transactions
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'transactions') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'transactions' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_transactions_user_status_created ON public.transactions (user_id, status, created_at DESC);
    END IF;
  END IF;

  -- 3. Webhook Events (usa processed_at para identificar eventos pendentes de processamento)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'webhook_events') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'webhook_events' AND column_name = 'processed_at') THEN
      CREATE INDEX IF NOT EXISTS idx_webhook_events_unprocessed 
      ON public.webhook_events (processed_at, received_at DESC) 
      WHERE processed_at IS NULL;
    END IF;
  END IF;

  -- 4. Generation Log
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'generation_log') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'generation_log' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_generation_log_user_created ON public.generation_log (user_id, created_at DESC);
    END IF;
  END IF;

  -- 5. IoT Devices
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'iot_devices') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'iot_devices' AND column_name = 'user_id') THEN
      CREATE INDEX IF NOT EXISTS idx_iot_devices_user_status ON public.iot_devices (user_id, status);
    END IF;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 4. PROCEDURE ATÔMICA PROTEGIDA CONTRA LOCK PILEUP
-- ----------------------------------------------------------------------------
-- Se 30 usuários disputarem a mesma linha ou o banco sofrer contenção transitória,
-- o lock_timeout aborta em 2.5s com retorno amigável (429) em vez de travar o banco.

CREATE OR REPLACE FUNCTION public.consume_generation_credit(
  p_user_id uuid,
  p_is_hardware boolean DEFAULT false,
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
  -- Define timeouts defensivos para a transação corrente
  SET LOCAL lock_timeout = '2500ms';
  SET LOCAL statement_timeout = '6000ms';

  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'status', 400, 'error', 'p_user_id é obrigatório.');
  END IF;

  -- Validação estrita de autorização (BOLA / IDOR)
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

  -- Tenta obter lock exclusivo na linha do usuário com timeout defensivo de 2.5s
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

  -- Master Admin tem privilégio absoluto ilimitado
  IF lower(trim(COALESCE(v_prof.email, ''))) = 'rehitutcontato@gmail.com' THEN
    RETURN jsonb_build_object('allowed', true, 'plan', 'enterprise', 'remaining', 999999);
  END IF;

  v_plan := lower(trim(COALESCE(v_prof.plano, 'free')));
  IF v_plan = 'admin' THEN
    v_plan := 'free';
  END IF;

  v_expires := COALESCE(v_prof.plano_expira_em, v_prof.current_period_end);

  -- Expiração estrita por não pagamento após o ciclo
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

  -- Limite por plano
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
        WHEN v_plan = 'free' THEN 'Você já utilizou sua 1ª geração gratuita de teste (ou seu plano expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e download .ZIP), Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
        ELSE 'Saldo de gerações do ciclo atual esgotado. Renove seu plano ou faça upgrade para Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
      END
    );
  END IF;

  -- Debita a cota atomicamente se solicitado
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

REVOKE ALL ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) TO anon, authenticated, service_role;

COMMENT ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) IS 
'Debita cotas com lock_timeout defensivo de 2.5s para evitar travamento em concorrência de múltiplos cliques.';
