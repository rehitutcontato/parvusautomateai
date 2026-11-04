-- ============================================================================
-- PARVUS INTELLIGENCE // MIGRAÇÃO V4.0 - MONETIZAÇÃO HÍBRIDA B2B & CENTRAL DE CAMPANHAS
-- Regra de Negócio:
-- 1. Plano Free: 1 geração de teste de software, exportação bloqueada
-- 2. Cota Avulsa (R$ 49,00): 6 gerações (3 hardware + 3 software) + 1 exportação ZIP liberada
-- 3. Planos Recorrentes: Studio Integrador (R$ 1.290), Corporate Squad (R$ 2.890), Industrial Enterprise (R$ 6.900)
-- 4. Central de Campanhas de Lançamento por Data e Cupons Promocionais / Vouchers VIP
-- 5. Sanitização integral de saldos e planos de usuários legados não-admin
-- ============================================================================

-- 1. ATUALIZAÇÃO DO SCHEMA DE PROFILES COM COTAS GRANULARES
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    -- Cotas dedicadas à camada de Hardware e IoT
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_limite INT DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_hardware_usados INT DEFAULT 0;

    -- Cotas dedicadas à camada de Software e Web
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_software_limite INT DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS creditos_software_usados INT DEFAULT 0;

    -- Controle de permissão e volume de exportação completa do pacote (.zip)
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exportacoes_limite INT DEFAULT 0;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS exportacoes_usadas INT DEFAULT 0;

    -- Suporte a planos temporários de teste (30 dias) e recursos corporativos
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plano_expira_em TIMESTAMPTZ DEFAULT NULL;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS empresa_assentos INT DEFAULT 1;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_whitelabel BOOLEAN DEFAULT false;
  END IF;
END $$;

-- 2. TABELA DE CAMPANHAS DE LANÇAMENTO POR DATA (CADASTRO AUTOMÁTICO)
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

-- Inserir registro padrão de campanha inicial se não existir
INSERT INTO public.launch_campaigns (nome, is_active, start_date, end_date, free_hardware_credits, free_software_credits, free_export_credits)
SELECT 'Campanha Oficial de Lançamento LinkedIn', false, now(), now() + interval '14 days', 3, 3, 3
WHERE NOT EXISTS (SELECT 1 FROM public.launch_campaigns LIMIT 1);

-- 3. TABELA DE CUPONS PROMOCIONAIS E VOUCHERS VIP
CREATE TABLE IF NOT EXISTS public.promotional_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  tipo TEXT NOT NULL, -- 'package', 'trial_plan', 'discount'
  beneficio_detalhes JSONB NOT NULL DEFAULT '{}'::jsonb,
  max_uses INT DEFAULT 100,
  current_uses INT DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir cupom VIP semente de exemplo para testes imediatos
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
  '{"plan": "studio", "duration_days": 30, "hardware_credits": 25, "software_credits": 25, "export_credits": 25, "description": "30 Dias de Acesso Gratuito ao Plano Studio Integrador"}'::jsonb,
  50,
  now() + interval '60 days',
  false
)
ON CONFLICT (code) DO NOTHING;

-- 4. TABELA DE AUDITORIA DE RESGATE DE CUPONS (EVITA USO DUPLICADO)
CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID REFERENCES public.promotional_coupons(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  beneficio_aplicado JSONB DEFAULT '{}'::jsonb,
  redeemed_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unq_coupon_user UNIQUE(coupon_id, user_id)
);

-- 5. ATIVAÇÃO DE RLS E POLÍTICAS DE SEGURANÇA
ALTER TABLE public.launch_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotional_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;

-- Políticas de launch_campaigns
DROP POLICY IF EXISTS "launch_campaigns_select_policy" ON public.launch_campaigns;
CREATE POLICY "launch_campaigns_select_policy" ON public.launch_campaigns
  FOR SELECT USING ( true );

DROP POLICY IF EXISTS "launch_campaigns_admin_modify" ON public.launch_campaigns;
CREATE POLICY "launch_campaigns_admin_modify" ON public.launch_campaigns
  FOR ALL USING (
    LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    OR COALESCE(current_setting('role', true), '') = 'service_role'
  );

-- Políticas de promotional_coupons
DROP POLICY IF EXISTS "promotional_coupons_select_policy" ON public.promotional_coupons;
CREATE POLICY "promotional_coupons_select_policy" ON public.promotional_coupons
  FOR SELECT USING ( is_active = true OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com' );

DROP POLICY IF EXISTS "promotional_coupons_admin_modify" ON public.promotional_coupons;
CREATE POLICY "promotional_coupons_admin_modify" ON public.promotional_coupons
  FOR ALL USING (
    LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    OR COALESCE(current_setting('role', true), '') = 'service_role'
  );

-- Políticas de coupon_redemptions
DROP POLICY IF EXISTS "coupon_redemptions_select_policy" ON public.coupon_redemptions;
CREATE POLICY "coupon_redemptions_select_policy" ON public.coupon_redemptions
  FOR SELECT USING (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  );

DROP POLICY IF EXISTS "coupon_redemptions_insert_policy" ON public.coupon_redemptions;
CREATE POLICY "coupon_redemptions_insert_policy" ON public.coupon_redemptions
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
  );

-- 6. SANITIZAÇÃO INTEGRAL E RESET DE USUÁRIOS LEGADOS
-- Todos os usuários não-admin são migrados para o novo Plano Free (1 geração software, exportação bloqueada)
UPDATE public.profiles
SET
  plano = 'free',
  is_admin = false,
  role = 'user',
  geracoes_limite = 1,
  geracoes_usadas_mes = 0,
  creditos_hardware_limite = 0,
  creditos_hardware_usados = 0,
  creditos_software_limite = 1,
  creditos_software_usados = 0,
  exportacoes_limite = 0,
  exportacoes_usadas = 0,
  plano_expira_em = NULL,
  is_whitelabel = false,
  updated_at = now()
WHERE LOWER(TRIM(COALESCE(email, ''))) <> 'rehitutcontato@gmail.com'
  AND (is_admin IS DISTINCT FROM true OR plano <> 'admin');

-- Preserva a conta de Master Admin intacta com privilégios irrestritos
UPDATE public.profiles
SET
  plano = 'admin',
  is_admin = true,
  role = 'admin',
  geracoes_limite = 999999,
  creditos_hardware_limite = 999999,
  creditos_software_limite = 999999,
  exportacoes_limite = 999999,
  is_whitelabel = true,
  updated_at = now()
WHERE LOWER(TRIM(COALESCE(email, ''))) = 'rehitutcontato@gmail.com';

-- 7. FUNÇÃO DE GATILHO PARA NOVOS USUÁRIOS COM REGRA DA CAMPANHA DE LANÇAMENTO
CREATE OR REPLACE FUNCTION public.handle_new_user_v3()
RETURNS TRIGGER AS $$
DECLARE
  v_is_master BOOLEAN;
  v_camp RECORD;
  v_now TIMESTAMPTZ := now();
  v_hw_limit INT := 0;
  v_sw_limit INT := 1;
  v_exp_limit INT := 0;
BEGIN
  v_is_master := (LOWER(TRIM(COALESCE(NEW.email, ''))) = 'rehitutcontato@gmail.com');

  IF v_is_master THEN
    INSERT INTO public.profiles (
      id, email, nome, plano, role, is_admin,
      geracoes_limite, creditos_hardware_limite, creditos_software_limite, exportacoes_limite, is_whitelabel
    )
    VALUES (
      NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'nome', 'Administrador Master'),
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
    -- Novo usuário durante campanha ganha 3 gerações completas e 3 exportações gratuitas
    v_hw_limit := COALESCE(v_camp.free_hardware_credits, 3);
    v_sw_limit := COALESCE(v_camp.free_software_credits, 3);
    v_exp_limit := COALESCE(v_camp.free_export_credits, 3);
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
    'free',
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

-- Reassocia trigger em auth.users se a tabela existir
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

-- 8. RECARREGAMENTO FORÇADO DO SCHEMA CACHE DO POSTGREST
NOTIFY pgrst, 'reload schema';

