-- ============================================================================
-- PARVUS INTELLIGENCE // SCRIPT DEFINITIVO DE BLINDAGEM DE BANCO DE DADOS
-- SUPABASE POSTGRESQL + ROW LEVEL SECURITY (RLS) HARDENING
-- REGISTRO OFICIAL NO INPI: LEI FEDERAL Nº 9.609/1998 & LEI Nº 9.279/1996
-- ============================================================================
-- Este script deve ser executado no SQL Editor do Supabase Dashboard.
-- Ele fecha todas as brechas de exposição pública (role anon), força RLS
-- mesmo para administradores/owners de tabela, e protege as colunas de plano
-- e cotas contra alterações maliciosas via REST API / Postman / cURL.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ATIVAÇÃO E FORÇAMENTO DE RLS EM TODAS AS TABELAS SENSÍVEIS
-- ----------------------------------------------------------------------------
-- FORCE ROW LEVEL SECURITY garante que as políticas se apliquem mesmo que
-- a conexão ocorra com o role dono da tabela, eliminando bypass acidental.
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.projects FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.iot_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.iot_devices FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.marketplace_listings FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.marketplace_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.marketplace_purchases FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.transactions FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.security_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.security_audit_logs FORCE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------------------
-- 2. REVOGAÇÃO DE PERMISSÕES PÚBLICAS / ANON INDEVIDAS (LEAST PRIVILEGE)
-- ----------------------------------------------------------------------------
-- Por padrão no PostgREST, o role 'anon' possui GRANT ALL se não revogado.
-- Revogamos tudo e concedemos estritamente o necessário.

REVOKE ALL ON TABLE public.profiles FROM anon, public;
REVOKE ALL ON TABLE public.projects FROM anon, public;
REVOKE ALL ON TABLE public.iot_devices FROM anon, public;
REVOKE ALL ON TABLE public.marketplace_purchases FROM anon, public;
REVOKE ALL ON TABLE public.transactions FROM anon, public;
REVOKE ALL ON TABLE public.security_audit_logs FROM anon, public;

-- Concede SELECT e UPDATE controlados para usuários logados (authenticated)
GRANT SELECT, UPDATE, INSERT ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.projects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.iot_devices TO authenticated;
GRANT SELECT, INSERT ON TABLE public.marketplace_purchases TO authenticated;
GRANT SELECT ON TABLE public.marketplace_listings TO authenticated;

-- Role anon só pode fazer SELECT estritamente onde RLS permitir (vitrines públicas)
GRANT SELECT ON TABLE public.projects TO anon;
GRANT SELECT ON TABLE public.marketplace_listings TO anon;

-- Apenas o backend Express com a Service Role Key pode ler/escrever livremente
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;


-- ----------------------------------------------------------------------------
-- 3. TRIGGER DE INTEGRIDADE ESTREITA EM PROFILES (ANTI-PRIVILEGE-ESCALATION)
-- ----------------------------------------------------------------------------
-- Impede categoricamente que qualquer usuário comum (authenticated ou anon)
-- altere as colunas: 'plano', 'is_admin', 'role', 'geracoes_limite' ou
-- diminua 'geracoes_usadas_mes'. Apenas 'service_role' ou o Master Admin
-- (rehitutcontato@gmail.com) têm permissão de alterar planos e cotas.

CREATE OR REPLACE FUNCTION public.enforce_profile_security()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_jwt_role text := COALESCE(current_setting('request.jwt.claim.role', true), '');
  v_jwt_email text := LOWER(TRIM(COALESCE(current_setting('request.jwt.claim.email', true), '')));
  v_is_service_role boolean := (v_jwt_role = 'service_role');
  v_is_master_admin boolean := (v_jwt_email = 'rehitutcontato@gmail.com');
BEGIN
  -- Se a operação foi disparada pelo backend autenticado (service_role) ou Master Admin:
  IF v_is_service_role OR v_is_master_admin THEN
    RETURN NEW;
  END IF;

  -- Para qualquer cliente web ou requisição REST via anon_key/user JWT:
  IF TG_OP = 'INSERT' THEN
    -- Novos usuários sempre entram em 'free' com 1 cota de teste
    NEW.plano := 'free';
    NEW.role := 'user';
    NEW.is_admin := false;
    NEW.geracoes_limite := 1;
    NEW.geracoes_usadas_mes := 0;
    NEW.mes_referencia := to_char(now(), 'YYYY-MM');
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Preserva integralmente os valores anteriores contra qualquer tentativa de spoofing
    NEW.plano := OLD.plano;
    NEW.role := OLD.role;
    NEW.is_admin := OLD.is_admin;
    NEW.geracoes_limite := OLD.geracoes_limite;
    
    -- O usuário não pode decrementar seu contador de uso
    IF COALESCE(NEW.geracoes_usadas_mes, 0) < COALESCE(OLD.geracoes_usadas_mes, 0) THEN
      NEW.geracoes_usadas_mes := OLD.geracoes_usadas_mes;
    END IF;

    -- Permite ao usuário atualizar apenas dados cadastrais seguros (nome, whatsapp, etc.)
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_profile_security ON public.profiles;
CREATE TRIGGER trg_enforce_profile_security
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_profile_security();


-- ----------------------------------------------------------------------------
-- 4. POLÍTICAS RLS: PROFILES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile or master admin all" ON public.profiles;
CREATE POLICY "profiles_select_policy" ON public.profiles
FOR SELECT USING (
  auth.uid() = id
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);

DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile safely" ON public.profiles;
CREATE POLICY "profiles_update_policy" ON public.profiles
FOR UPDATE USING (
  auth.uid() = id
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);

DROP POLICY IF EXISTS "profiles_insert_policy" ON public.profiles;
CREATE POLICY "profiles_insert_policy" ON public.profiles
FOR INSERT WITH CHECK (
  auth.uid() = id
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);


-- ----------------------------------------------------------------------------
-- 5. POLÍTICAS RLS: PROJECTS
-- ----------------------------------------------------------------------------
-- Usuário não logado (anon) só pode enxergar projetos explicitamente marcados como Showroom.
-- Usuário logado enxerga APENAS os seus próprios projetos + Showroom.
-- Master Admin enxerga tudo.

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

DROP POLICY IF EXISTS "projects_delete_policy" ON public.projects;
CREATE POLICY "projects_delete_policy" ON public.projects
FOR DELETE USING (
  auth.uid() IS NOT NULL AND (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  )
);


-- ----------------------------------------------------------------------------
-- 6. POLÍTICAS RLS: IOT_DEVICES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "iot_devices_select_policy" ON public.iot_devices;
CREATE POLICY "iot_devices_select_policy" ON public.iot_devices
FOR SELECT USING (
  auth.uid() IS NOT NULL AND (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  )
);

DROP POLICY IF EXISTS "iot_devices_insert_policy" ON public.iot_devices;
CREATE POLICY "iot_devices_insert_policy" ON public.iot_devices
FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  )
);

DROP POLICY IF EXISTS "iot_devices_update_policy" ON public.iot_devices;
CREATE POLICY "iot_devices_update_policy" ON public.iot_devices
FOR UPDATE USING (
  auth.uid() IS NOT NULL AND (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  )
);

DROP POLICY IF EXISTS "iot_devices_delete_policy" ON public.iot_devices;
CREATE POLICY "iot_devices_delete_policy" ON public.iot_devices
FOR DELETE USING (
  auth.uid() IS NOT NULL AND (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  )
);


-- ----------------------------------------------------------------------------
-- 7. POLÍTICAS RLS: MARKETPLACE_PURCHASES
-- ----------------------------------------------------------------------------
-- Compras e dados financeiros NUNCA podem ser lidos por anônimos ou por outros usuários.
-- Usuário só vê as compras que ele mesmo efetuou.
-- Alteração de status (ex: para 'paid') só é aceita via backend (service_role) ou Master Admin.

DROP POLICY IF EXISTS "marketplace_purchases_select_policy" ON public.marketplace_purchases;
CREATE POLICY "marketplace_purchases_select_policy" ON public.marketplace_purchases
FOR SELECT USING (
  auth.uid() IS NOT NULL AND (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  )
);

DROP POLICY IF EXISTS "marketplace_purchases_insert_policy" ON public.marketplace_purchases;
CREATE POLICY "marketplace_purchases_insert_policy" ON public.marketplace_purchases
FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND auth.uid() = user_id
);

DROP POLICY IF EXISTS "marketplace_purchases_update_policy" ON public.marketplace_purchases;
CREATE POLICY "marketplace_purchases_update_policy" ON public.marketplace_purchases
FOR UPDATE USING (
  LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);


-- ----------------------------------------------------------------------------
-- 8. POLÍTICAS RLS: MARKETPLACE_LISTINGS
-- ----------------------------------------------------------------------------
-- Apenas listagens aprovadas ficam visíveis ao público em geral.
-- Listagens pendentes só podem ser vistas pelo autor ou pelo Master Admin.

DROP POLICY IF EXISTS "marketplace_listings_select_policy" ON public.marketplace_listings;
CREATE POLICY "marketplace_listings_select_policy" ON public.marketplace_listings
FOR SELECT USING (
  status = 'approved'
  OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);

DROP POLICY IF EXISTS "marketplace_listings_insert_policy" ON public.marketplace_listings;
CREATE POLICY "marketplace_listings_insert_policy" ON public.marketplace_listings
FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND auth.uid() = user_id
);

DROP POLICY IF EXISTS "marketplace_listings_update_policy" ON public.marketplace_listings;
CREATE POLICY "marketplace_listings_update_policy" ON public.marketplace_listings
FOR UPDATE USING (
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);


-- ----------------------------------------------------------------------------
-- 9. POLÍTICAS RLS: TRANSACTIONS & SECURITY_AUDIT_LOGS
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "transactions_select_policy" ON public.transactions;
CREATE POLICY "transactions_select_policy" ON public.transactions
FOR SELECT USING (
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);

DROP POLICY IF EXISTS "security_audit_logs_select_policy" ON public.security_audit_logs;
CREATE POLICY "security_audit_logs_select_policy" ON public.security_audit_logs
FOR SELECT USING (
  LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
);


-- ----------------------------------------------------------------------------
-- 10. SANITIZAÇÃO DE CONTAS ADMIN ANÔMALAS E CONFIRMAÇÃO DO MASTER ADMIN
-- ----------------------------------------------------------------------------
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
