-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO V5.0 DEFINITIVA
-- CORREÇÃO DE SCHEMA, BLINDAGEM ANTI-FRAUDE (IP + EMAIL) E CAMPANHA DE LANÇAMENTO
-- ============================================================================

-- 1. ATUALIZAÇÃO DA TABELA PROFILES (COTAS GRANULARES & STATUS CORPORATIVO)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_limite INT DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_usados INT DEFAULT 0;

    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_software_limite INT DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_software_usados INT DEFAULT 0;

    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exportacoes_limite INT DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exportacoes_usadas INT DEFAULT 0;

    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plano_expira_em TIMESTAMPTZ DEFAULT NULL;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS empresa_assentos INT DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_whitelabel BOOLEAN DEFAULT false;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp_contato TEXT DEFAULT NULL;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mes_referencia TEXT DEFAULT to_char(now(), 'YYYY-MM');
  END IF;
END $$;

-- 2. TABELA DE CAMPANHAS DE LANÇAMENTO POR DATA
CREATE TABLE IF NOT EXISTS public.launch_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL DEFAULT 'Campanha Oficial de Lançamento LinkedIn',
  is_active BOOLEAN DEFAULT false,
  start_date TIMESTAMPTZ DEFAULT now(),
  end_date TIMESTAMPTZ DEFAULT (now() + interval '14 days'),
  free_hardware_credits INT DEFAULT 3,
  free_software_credits INT DEFAULT 3,
  free_export_credits INT DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Garante existência da campanha inicial padrão
INSERT INTO public.launch_campaigns (nome, is_active, start_date, end_date, free_hardware_credits, free_software_credits, free_export_credits)
SELECT 'Campanha Oficial de Lançamento LinkedIn', false, now(), now() + interval '14 days', 3, 3, 3
WHERE NOT EXISTS (SELECT 1 FROM public.launch_campaigns LIMIT 1);

-- 3. TABELA DE CUPONS PROMOCIONAIS E VOUCHERS VIP
CREATE TABLE IF NOT EXISTS public.promotional_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  tipo TEXT NOT NULL,
  beneficio_detalhes JSONB NOT NULL DEFAULT '{}'::jsonb,
  max_uses INT DEFAULT 100,
  current_uses INT DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Cupons semente oficiais
INSERT INTO public.promotional_coupons (code, tipo, beneficio_detalhes, max_uses, expires_at, is_active)
VALUES (
  'VIP-LINKEDIN-LAUNCH',
  'package',
  '{"hardware_credits": 3, "software_credits": 3, "export_credits": 3, "description": "Pacote VIP de Lançamento: 3 gerações completas e 3 exportações gratuitas"}'::jsonb,
  500,
  now() + interval '30 days',
  false
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.promotional_coupons (code, tipo, beneficio_detalhes, max_uses, expires_at, is_active)
VALUES (
  'STUDIO-30DIAS-VIP',
  'trial_plan',
  '{"plan": "studio", "trial_days": 30, "hardware_credits": 25, "software_credits": 25, "export_credits": 25, "description": "30 Dias de Acesso Gratuito ao Plano Studio Integrador"}'::jsonb,
  50,
  now() + interval '60 days',
  false
)
ON CONFLICT (code) DO NOTHING;

-- 4. TABELA DE AUDITORIA DE RESGATE COM MOTOR ANTI-FRAUDE (IP + EMAIL)
CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID REFERENCES public.promotional_coupons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_email TEXT,
  ip_address TEXT,
  beneficio_aplicado JSONB DEFAULT '{}'::jsonb,
  redeemed_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unq_coupon_user UNIQUE(coupon_id, user_id)
);

-- Garante que colunas anti-fraude existam caso a tabela já tenha sido criada anteriormente
ALTER TABLE public.coupon_redemptions ADD COLUMN IF NOT EXISTS user_email TEXT;
ALTER TABLE public.coupon_redemptions ADD COLUMN IF NOT EXISTS ip_address TEXT;

-- Índices de consulta rápida anti-abuso
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon_ip ON public.coupon_redemptions(coupon_id, ip_address);
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon_email ON public.coupon_redemptions(coupon_id, user_email);

-- 5. POLÍTICAS DE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.launch_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotional_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "launch_campaigns_select_policy" ON public.launch_campaigns;
CREATE POLICY "launch_campaigns_select_policy" ON public.launch_campaigns
  FOR SELECT USING ( true );

DROP POLICY IF EXISTS "launch_campaigns_admin_modify" ON public.launch_campaigns;
CREATE POLICY "launch_campaigns_admin_modify" ON public.launch_campaigns
  FOR ALL USING (
    LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    OR COALESCE(current_setting('role', true), '') = 'service_role'
  );

DROP POLICY IF EXISTS "promotional_coupons_select_policy" ON public.promotional_coupons;
CREATE POLICY "promotional_coupons_select_policy" ON public.promotional_coupons
  FOR SELECT USING ( is_active = true OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com' );

DROP POLICY IF EXISTS "promotional_coupons_admin_modify" ON public.promotional_coupons;
CREATE POLICY "promotional_coupons_admin_modify" ON public.promotional_coupons
  FOR ALL USING (
    LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    OR COALESCE(current_setting('role', true), '') = 'service_role'
  );

DROP POLICY IF EXISTS "coupon_redemptions_select_policy" ON public.coupon_redemptions;
CREATE POLICY "coupon_redemptions_select_policy" ON public.coupon_redemptions
  FOR SELECT USING (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    OR COALESCE(current_setting('role', true), '') = 'service_role'
  );

DROP POLICY IF EXISTS "coupon_redemptions_insert_policy" ON public.coupon_redemptions;
CREATE POLICY "coupon_redemptions_insert_policy" ON public.coupon_redemptions
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    OR COALESCE(current_setting('role', true), '') = 'service_role'
  );

-- 6. TRIGGER AUTOMÁTICO DE CRIAÇÃO DE USUÁRIOS COM SUPORTE A CAMPANHAS
CREATE OR REPLACE FUNCTION public.handle_new_user_v3()
RETURNS TRIGGER AS $$
DECLARE
  v_camp RECORD;
  v_now TIMESTAMPTZ := now();
  v_hw_limit INT := 0;
  v_sw_limit INT := 1;
  v_exp_limit INT := 0;
  v_plan TEXT := 'free';
BEGIN
  -- Master Admin oficial tem imunidade e permissões irrestritas (999999)
  IF LOWER(TRIM(COALESCE(NEW.email, ''))) = 'rehitutcontato@gmail.com' THEN
    INSERT INTO public.profiles (
      id, email, nome, plano, role, is_admin,
      geracoes_limite, creditos_hardware_limite, creditos_software_limite, exportacoes_limite,
      is_whitelabel
    )
    VALUES (
      NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'nome', 'Master Admin'),
      'admin', 'admin', true,
      999999, 999999, 999999, 999999, true
    )
    ON CONFLICT (id) DO UPDATE SET
      plano = 'admin', is_admin = true, role = 'admin',
      geracoes_limite = 999999, creditos_hardware_limite = 999999, creditos_software_limite = 999999, exportacoes_limite = 999999;
    RETURN NEW;
  END IF;

  -- Verifica se existe campanha de lançamento ativa por data
  SELECT * INTO v_camp
  FROM public.launch_campaigns
  WHERE is_active = true
    AND (v_now BETWEEN start_date AND end_date)
  LIMIT 1;

  IF FOUND THEN
    v_hw_limit := COALESCE(v_camp.free_hardware_credits, 3);
    v_sw_limit := COALESCE(v_camp.free_software_credits, 3);
    v_exp_limit := COALESCE(v_camp.free_export_credits, 3);
    v_plan := 'cota_avulsa';
  END IF;

  INSERT INTO public.profiles (
    id, email, nome, plano, role, is_admin,
    geracoes_limite, geracoes_usadas_mes,
    creditos_hardware_limite, creditos_hardware_usados,
    creditos_software_limite, creditos_software_usados,
    exportacoes_limite, exportacoes_usadas,
    is_whitelabel
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)),
    v_plan,
    'user',
    false,
    v_hw_limit + v_sw_limit,
    0,
    v_hw_limit,
    0,
    v_sw_limit,
    0,
    v_exp_limit,
    0,
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Reassocia trigger em auth.users
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'auth' AND table_name = 'users') THEN
    DROP TRIGGER IF EXISTS on_auth_user_created_v2 ON auth.users;
    DROP TRIGGER IF EXISTS on_auth_user_created_v3 ON auth.users;
    CREATE TRIGGER on_auth_user_created_v3
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_v3();
  END IF;
END $$;

-- 7. RESTAURAÇÃO IMEDIATA DA CONTA MASTER ADMIN
UPDATE public.profiles
SET
  plano = 'admin',
  is_admin = true,
  role = 'admin',
  geracoes_limite = 999999,
  creditos_hardware_limite = 999999,
  creditos_software_limite = 999999,
  exportacoes_limite = 999999
WHERE LOWER(TRIM(email)) = 'rehitutcontato@gmail.com';

-- 8. RECARREGAMENTO FORÇADO DO SCHEMA CACHE DO POSTGREST
NOTIFY pgrst, 'reload schema';
