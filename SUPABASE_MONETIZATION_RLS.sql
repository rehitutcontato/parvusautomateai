-- ============================================================================
-- PARVUS INTELLIGENCE V2.0 - MONETIZATION, PROJECTS & RLS SECURITY MIGRATION
-- Arquivo: SUPABASE_MONETIZATION_RLS.sql
-- ============================================================================

-- 1. EXTENSÕES & FUNÇÃO ANTI-RECURSÃO JWT (GOD MODE ADMIN)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE OR REPLACE FUNCTION public.is_admin_jwt()
RETURNS BOOLEAN AS $$
DECLARE
  jwt_email text;
  jwt_role text;
BEGIN
  jwt_email := current_setting('request.jwt.claims', true)::jsonb ->> 'email';
  jwt_role  := current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role';
  
  -- Master Admin Hardcoded + Role Admin no JWT
  IF jwt_email = 'rehitutcontato@gmail.com' OR jwt_role = 'admin' THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 2. TABELA DE PERFIS (PROFILES)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  nome TEXT,
  empresa TEXT,
  whatsapp_contato TEXT,
  plano TEXT DEFAULT 'free',
  role TEXT DEFAULT 'user',
  geracoes_usadas_mes INT DEFAULT 0,
  geracoes_limite INT DEFAULT 1,
  mes_referencia TEXT,
  is_admin BOOLEAN DEFAULT false,
  gemini_key_propria TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Garantir colunas essenciais caso a tabela profiles já existisse
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plano TEXT DEFAULT 'free';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS geracoes_usadas_mes INT DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS geracoes_limite INT DEFAULT 1;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mes_referencia TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- 3. TABELA DE PROJETOS COM SEPARAÇÃO DE PAYLOAD E PAYWALL (PROJECTS)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'SOFTWARE',
  complexidade TEXT DEFAULT 'INTERMEDIARIO',
  preview_metadata JSONB DEFAULT '{}'::jsonb,
  full_source_payload JSONB DEFAULT '{}'::jsonb,
  is_unlocked BOOLEAN DEFAULT false,
  unlocked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Garantir colunas na tabela projects caso já exista
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS preview_metadata JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS full_source_payload JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_unlocked BOOLEAN DEFAULT false;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS unlocked_at TIMESTAMPTZ;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- 4. TABELA DE TRANSAÇÕES MERCADO PAGO PIX (TRANSACTIONS)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  mp_payment_id TEXT UNIQUE,
  mp_preference_id TEXT,
  tipo TEXT NOT NULL, -- 'single_project_unlock', 'plan_pro', 'plan_agency', 'plan_enterprise'
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'cancelled'
  valor NUMERIC(10,2) NOT NULL,
  qr_code TEXT,
  qr_code_base64 TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. TABELA DE AUDITORIA E SEGURANÇA (SECURITY_AUDIT_LOGS)
CREATE TABLE IF NOT EXISTS public.security_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  event_type TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. ÍNDICES DE PERFORMANCE E INTEGRIDADE
CREATE INDEX IF NOT EXISTS idx_profiles_plano ON public.profiles(plano);
CREATE INDEX IF NOT EXISTS idx_projects_user ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_is_unlocked ON public.projects(is_unlocked);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_mp_payment_id ON public.transactions(mp_payment_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event ON public.security_audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.security_audit_logs(created_at DESC);

-- 7. ATIVAÇÃO DE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;

-- 8. POLÍTICAS RLS ANTI-INVASÃO E ANTI-RECURSÃO

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
CREATE POLICY "profiles_select_policy" ON public.profiles
  FOR SELECT USING ( auth.uid() = id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "profiles_insert_policy" ON public.profiles;
CREATE POLICY "profiles_insert_policy" ON public.profiles
  FOR INSERT WITH CHECK ( auth.uid() = id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
CREATE POLICY "profiles_update_policy" ON public.profiles
  FOR UPDATE USING ( auth.uid() = id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "profiles_delete_policy" ON public.profiles;
CREATE POLICY "profiles_delete_policy" ON public.profiles
  FOR DELETE USING ( public.is_admin_jwt() );

-- PROJECTS
DROP POLICY IF EXISTS "projects_select_policy" ON public.projects;
CREATE POLICY "projects_select_policy" ON public.projects
  FOR SELECT USING ( auth.uid() = user_id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "projects_insert_policy" ON public.projects;
CREATE POLICY "projects_insert_policy" ON public.projects
  FOR INSERT WITH CHECK ( auth.uid() = user_id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "projects_update_policy" ON public.projects;
CREATE POLICY "projects_update_policy" ON public.projects
  FOR UPDATE USING ( auth.uid() = user_id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "projects_delete_policy" ON public.projects;
CREATE POLICY "projects_delete_policy" ON public.projects
  FOR DELETE USING ( auth.uid() = user_id OR public.is_admin_jwt() );

-- TRANSACTIONS
DROP POLICY IF EXISTS "transactions_select_policy" ON public.transactions;
CREATE POLICY "transactions_select_policy" ON public.transactions
  FOR SELECT USING ( auth.uid() = user_id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "transactions_insert_policy" ON public.transactions;
CREATE POLICY "transactions_insert_policy" ON public.transactions
  FOR INSERT WITH CHECK ( auth.uid() = user_id OR public.is_admin_jwt() );

DROP POLICY IF EXISTS "transactions_update_policy" ON public.transactions;
-- Apenas admin ou backend (service role) pode aprovar pagamentos
CREATE POLICY "transactions_update_policy" ON public.transactions
  FOR UPDATE USING ( public.is_admin_jwt() );

DROP POLICY IF EXISTS "transactions_delete_policy" ON public.transactions;
CREATE POLICY "transactions_delete_policy" ON public.transactions
  FOR DELETE USING ( public.is_admin_jwt() );

-- SECURITY AUDIT LOGS
DROP POLICY IF EXISTS "audit_logs_select_policy" ON public.security_audit_logs;
CREATE POLICY "audit_logs_select_policy" ON public.security_audit_logs
  FOR SELECT USING ( public.is_admin_jwt() );

DROP POLICY IF EXISTS "audit_logs_insert_policy" ON public.security_audit_logs;
CREATE POLICY "audit_logs_insert_policy" ON public.security_audit_logs
  FOR INSERT WITH CHECK ( true );

-- 9. TRIGGER DE AUTO-CRIAÇÃO DE PERFIL COM ADMIN DEFAULT
CREATE OR REPLACE FUNCTION public.handle_new_user_v2()
RETURNS TRIGGER AS $$
DECLARE
  is_master BOOLEAN;
BEGIN
  is_master := (new.email = 'rehitutcontato@gmail.com');

  INSERT INTO public.profiles (
    id,
    email,
    nome,
    plano,
    role,
    geracoes_limite,
    is_admin
  )
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    CASE WHEN is_master THEN 'admin' ELSE 'free' END,
    CASE WHEN is_master THEN 'admin' ELSE 'user' END,
    CASE WHEN is_master THEN 999999 ELSE 1 END,
    is_master
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    nome = COALESCE(public.profiles.nome, EXCLUDED.nome),
    updated_at = now();

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_v2();

-- 10. TRIGGER PARA AUTO ATUALIZAÇÃO DO UPDATED_AT
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  new.updated_at = now();
  RETURN new;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_projects_updated_at ON public.projects;
CREATE TRIGGER set_projects_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_transactions_updated_at ON public.transactions;
CREATE TRIGGER set_transactions_updated_at BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
