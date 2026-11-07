-- ============================================================================
-- PARVUS INTELLIGENCE — RESILIÊNCIA DE BANCO DE DADOS & POOLING DE CONEXÕES
-- Proteção contra avalanche de requisições simultâneas (Thundering Herd / Lock Pileup)
-- ============================================================================
--
-- O problema que esta migração resolve:
-- "Seu SaaS não vai travar quando tiver 10.000 usuários cadastrados, vai travar
-- quando tiver 30 usuários clicando no mesmo botão que faz uma ação no banco."
--
-- Mecanismos aplicados:
-- 1. Timeouts de Sessão e Transação (statement_timeout, idle_in_transaction, lock_timeout).
-- 2. Índices cobrindo queries de alta frequência para eliminar scans sequenciais.
-- 3. Procedure atômica protegida contra enfileiramento de locks (lock_timeout local).

-- ----------------------------------------------------------------------------
-- 1. TIMEOUTS DEFENSIVOS DE SESSÃO CONTRA CONEXÕES TRAVADAS
-- ----------------------------------------------------------------------------
-- Impede que conexões orfãs de containers Serverless fiquem presas ocupando slots.

DO $$
BEGIN
  -- Papel anônimo (anon)
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    ALTER ROLE anon SET statement_timeout = '8000ms';
    ALTER ROLE anon SET idle_in_transaction_session_timeout = '4000ms';
    ALTER ROLE anon SET lock_timeout = '3000ms';
  END IF;

  -- Papel autenticado (authenticated)
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    ALTER ROLE authenticated SET statement_timeout = '8000ms';
    ALTER ROLE authenticated SET idle_in_transaction_session_timeout = '4000ms';
    ALTER ROLE authenticated SET lock_timeout = '3000ms';
  END IF;

  -- Papel administrativo de serviço (service_role)
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    ALTER ROLE service_role SET statement_timeout = '10000ms';
    ALTER ROLE service_role SET idle_in_transaction_session_timeout = '5000ms';
    ALTER ROLE service_role SET lock_timeout = '4000ms';
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 2. ÍNDICES DE ALTA CONCORRÊNCIA PARA EVITAR FULL-TABLE SCANS
-- ----------------------------------------------------------------------------

-- Otimização de busca por e-mail sanitizado em profiles
CREATE INDEX IF NOT EXISTS idx_profiles_email_clean 
ON public.profiles ((lower(trim(email))));

-- Otimização de status e expiração de assinaturas
CREATE INDEX IF NOT EXISTS idx_profiles_plano_expiracao 
ON public.profiles (plano, plano_expira_em);

-- Otimização de transações por usuário e status (lookup instantâneo em checagens de paywall)
CREATE INDEX IF NOT EXISTS idx_transactions_user_status_created 
ON public.transactions (user_id, status, created_at DESC);

-- Otimização da fila de webhooks para processamento idempotente
CREATE INDEX IF NOT EXISTS idx_webhook_events_unprocessed 
ON public.webhook_events (processed, created_at DESC)
WHERE processed IS FALSE OR processed IS NULL;

-- Otimização do log de gerações por usuário
CREATE INDEX IF NOT EXISTS idx_generation_log_user_created 
ON public.generation_log (user_id, created_at DESC);

-- Otimização de dispositivos IoT por usuário
CREATE INDEX IF NOT EXISTS idx_iot_devices_user_status 
ON public.iot_devices (user_id, status);

-- ----------------------------------------------------------------------------
-- 3. PROCEDURE ATÔMICA PROTEGIDA CONTRA LOCK PILEUP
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
SET search_path = public, pg_temp
AS $$
DECLARE
  v_prof record;
  v_jwt_role text := coalesce(current_setting('request.jwt.claim.role', true), '');
  v_caller_uid text := coalesce(current_setting('request.jwt.claim.sub', true), '');
  v_caller_email text := lower(trim(coalesce(current_setting('request.jwt.claim.email', true), '')));
  v_plan text;
  v_expires timestamptz;
  v_used integer;
  v_limit integer;
BEGIN
  -- Define timeouts defensivos para a transação corrente
  SET LOCAL lock_timeout = '2500ms';
  SET LOCAL statement_timeout = '5000ms';

  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'status', 400, 'error', 'p_user_id é obrigatório.');
  END IF;

  -- Validação estrita de autorização (BOLA / IDOR)
  IF NOT (
    v_jwt_role = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
    OR (v_caller_uid IS NOT NULL AND v_caller_uid = p_user_id::text)
    OR v_caller_email = 'rehitutcontato@gmail.com'
  ) THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Acesso negado (IDOR/BOLA): você não tem permissão para consultar ou debitar cotas de outro usuário.'
    );
  END IF;

  PERFORM set_config('parvus.trusted_rpc', 'true', true);

  -- Tenta obter lock exclusivo na linha do usuário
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

  -- Limite padrão por plano
  IF v_plan = 'free' THEN
    v_limit := 1;
  ELSIF v_plan IN ('starter', 'single_project', 'cota_avulsa') THEN
    v_limit := COALESCE(v_prof.geracoes_limite, 4);
  ELSIF v_plan = 'maker' THEN
    v_limit := COALESCE(v_prof.geracoes_limite, 20);
  ELSIF v_plan IN ('studio', 'pro', 'corporate', 'agency', 'enterprise') THEN
    v_limit := COALESCE(v_prof.geracoes_limite, 40);
  ELSE
    v_limit := COALESCE(v_prof.geracoes_limite, 1);
  END IF;

  -- Verificação de saldo de hardware vs software
  IF p_is_hardware THEN
    v_limit := COALESCE(v_prof.creditos_hardware_limite, v_limit);
    v_used := COALESCE(v_prof.creditos_hardware_usados, v_prof.geracoes_usadas_mes, 0);
  ELSE
    v_limit := COALESCE(v_prof.creditos_software_limite, v_limit);
    v_used := COALESCE(v_prof.creditos_software_usados, v_prof.geracoes_usadas_mes, 0);
  END IF;

  IF v_plan = 'free' AND v_used >= 1 THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Você já utilizou sua 1ª geração gratuita de teste (ou seu plano expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e download .ZIP), Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
    );
  END IF;

  IF v_plan <> 'free' AND v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'status', 403,
      'error', 'Saldo de gerações do ciclo atual esgotado. Renove seu plano ou faça upgrade para Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
    );
  END IF;

  -- Debita a cota atomicamente se solicitado
  IF p_consume THEN
    IF p_is_hardware THEN
      UPDATE public.profiles
      SET
        creditos_hardware_usados = v_used + 1,
        geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1,
        updated_at = now()
      WHERE id = p_user_id;
    ELSE
      UPDATE public.profiles
      SET
        creditos_software_usados = v_used + 1,
        geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1,
        updated_at = now()
      WHERE id = p_user_id;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'allowed', true,
    'plan', v_plan,
    'remaining', GREATEST(0, v_limit - (v_used + (CASE WHEN p_consume THEN 1 ELSE 0 END)))
  );
END;
$$;

REVOKE ALL ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) TO anon, authenticated, service_role;

COMMENT ON FUNCTION public.consume_generation_credit(uuid, boolean, boolean) IS 
'Debita cotas de forma atômica com lock_timeout defensivo de 2.5s para evitar travamento em concorrência de múltiplos cliques.';
