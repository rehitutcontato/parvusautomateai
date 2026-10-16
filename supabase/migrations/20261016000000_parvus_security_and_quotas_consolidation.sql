-- ============================================================================
-- PARVUS INTELLIGENCE V3.0 - MIGRAÇÃO CONSOLIDADA DE SEGURANÇA, RLS E COTAS
-- Substitui scripts legados (RLS_FIX, RLS_NUKE, MONETIZATION_RLS)
-- ============================================================================

-- 1. AUDITORIA E SANITIZAÇÃO IMEDIATA DE PERFIS (FASE 0)
-- Garante que APENAS rehitutcontato@gmail.com possua plano 'admin' ou limite 999999
UPDATE public.profiles
SET
  plano = CASE WHEN plano = 'admin' THEN 'free' ELSE plano END,
  is_admin = false,
  role = 'user',
  geracoes_limite = CASE
    WHEN plano = 'enterprise' THEN 150
    WHEN plano = 'agency' THEN 75
    WHEN plano = 'pro' THEN 25
    WHEN geracoes_limite >= 99999 THEN 1
    ELSE GREATEST(COALESCE(geracoes_limite, 1), 0)
  END
WHERE LOWER(TRIM(COALESCE(email, ''))) <> 'rehitutcontato@gmail.com'
  AND (plano = 'admin' OR is_admin = true OR role = 'admin' OR geracoes_limite >= 99999);

UPDATE public.profiles
SET
  plano = 'admin',
  is_admin = true,
  role = 'admin',
  geracoes_limite = 999999
WHERE LOWER(TRIM(COALESCE(email, ''))) = 'rehitutcontato@gmail.com';

-- 2. TRIGGER DE PROTEÇÃO DE COLUNAS SENSÍVEIS EM PROFILES (BLOQUEIA ESCALAÇÃO DE PRIVILÉGIO NO CLIENTE)
CREATE OR REPLACE FUNCTION public.protect_profile_entitlements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_jwt_role text := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_jwt_email text := LOWER(TRIM(COALESCE(current_setting('request.jwt.claim.email', true), '')));
BEGIN
  -- Permite livremente service_role (backend/webhooks) e o Master Admin
  IF v_jwt_role = 'service_role' OR v_jwt_email = 'rehitutcontato@gmail.com' THEN
    RETURN NEW;
  END IF;

  -- Para usuários autenticados comuns, bloqueia auto-promoção de plano, is_admin, role ou aumento manual de geracoes_limite
  IF TG_OP = 'UPDATE' THEN
    IF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
      NEW.is_admin := OLD.is_admin;
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      NEW.role := OLD.role;
    END IF;
    IF NEW.plano IS DISTINCT FROM OLD.plano AND NEW.plano IN ('admin', 'pro', 'agency', 'enterprise', 'single_project') THEN
      NEW.plano := OLD.plano;
    END IF;
    IF COALESCE(NEW.geracoes_limite, 0) > COALESCE(OLD.geracoes_limite, 1) THEN
      NEW.geracoes_limite := OLD.geracoes_limite;
    END IF;
    IF COALESCE(NEW.geracoes_usadas_mes, 0) < COALESCE(OLD.geracoes_usadas_mes, 0) THEN
      NEW.geracoes_usadas_mes := OLD.geracoes_usadas_mes;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_entitlements ON public.profiles;
CREATE TRIGGER trg_protect_profile_entitlements
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_entitlements();

-- 3. RPC ATÔMICA PARA CONSUMO DE COTA (M11 / C2 - PREVINE RACE CONDITION ENTRE ABAS)
CREATE OR REPLACE FUNCTION public.consume_generation_credit(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_profile RECORD;
  v_now timestamptz := now();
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

  -- Master Admin exclusivo
  IF LOWER(TRIM(COALESCE(v_profile.email, ''))) = 'rehitutcontato@gmail.com' THEN
    UPDATE public.profiles
    SET geracoes_usadas_mes = COALESCE(geracoes_usadas_mes, 0) + 1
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

  -- Verifica expiração mensal / renovação de ciclo
  IF v_profile.data_renovacao IS NOT NULL AND v_now > v_profile.data_renovacao THEN
    v_used := 0;
    IF v_plan = 'single_project' THEN
      -- Cota avulsa expira na virada do mês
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
      data_renovacao = v_next_month
    WHERE id = p_user_id;
  END IF;

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'plan', v_plan,
      'used_this_month', v_used,
      'limit', v_limit
    );
  END IF;

  v_used := v_used + 1;

  UPDATE public.profiles
  SET geracoes_usadas_mes = v_used
  WHERE id = p_user_id;

  RETURN jsonb_build_object(
    'allowed', true,
    'plan', v_plan,
    'used_this_month', v_used,
    'limit', v_limit
  );
END;
$$;

-- 4. POLÍTICAS RLS CONSOLIDADAS E SEGURAS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile or master admin all" ON public.profiles;
CREATE POLICY "Users can view own profile or master admin all"
ON public.profiles FOR SELECT
USING (
  auth.uid() = id
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);

DROP POLICY IF EXISTS "Users can update own profile safely" ON public.profiles;
CREATE POLICY "Users can update own profile safely"
ON public.profiles FOR UPDATE
USING (
  auth.uid() = id
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);

-- 5. SHOWROOM DINÂMICO E VISIBILIDADE DE PROJETOS DEMONSTRATIVOS
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_showroom BOOLEAN DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_projects_is_showroom ON public.projects(is_showroom);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "projects_select_policy" ON public.projects;
CREATE POLICY "projects_select_policy" ON public.projects
  FOR SELECT USING (
    auth.uid() = user_id 
    OR is_showroom = true 
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  );

DROP POLICY IF EXISTS "projects_update_policy" ON public.projects;
CREATE POLICY "projects_update_policy" ON public.projects
  FOR UPDATE USING (
    auth.uid() = user_id 
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  );

