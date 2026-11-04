-- ============================================================================
-- PARVUS INTELLIGENCE // FASE 0 - PERSISTENCIA DE VENDAS (idempotente)
-- Cria/completa transactions e adiciona webhook_events, generation_log e
-- notification_log. O banco passa a ser a fonte da verdade (Maps em memoria
-- deixam de ser o armazenamento primario em producao).
-- ============================================================================

-- 1. TRANSACTIONS (canonica: cria se nao existir, completa se existir)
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

ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS mp_payment_id text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS mp_preference_id text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS qr_code text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS qr_code_base64 text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS ciclo text DEFAULT 'monthly';
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS valor_original numeric(10,2);
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS cupom_code text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS payment_method text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS installments int DEFAULT 1;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS user_name text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS user_email text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS user_phone text;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS approved_at timestamptz;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS refunded_at timestamptz;
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS mp_fee numeric(10,2);

-- Aceita os novos estados (a coluna e text; remove CHECK antigo se existir)
DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.transactions'::regclass AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE public.transactions DROP CONSTRAINT %I', c.conname);
  END LOOP;
END $$;

ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_status_check
  CHECK (status IN ('pending','approved','rejected','cancelled','refunded','charged_back','expired'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_mp_payment_id_unique
  ON public.transactions (mp_payment_id) WHERE mp_payment_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_transactions_user ON public.transactions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_status_created ON public.transactions (status, created_at DESC);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='transactions' AND policyname='transactions_select_own') THEN
    CREATE POLICY transactions_select_own ON public.transactions FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;
-- Escrita somente via service_role (sem policy de INSERT/UPDATE para clientes).

-- 2. WEBHOOK_EVENTS (historico bruto de todo webhook recebido)
CREATE TABLE IF NOT EXISTS public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL DEFAULT 'mercadopago',
  event_type text,
  mp_payment_id text,
  signature_ok boolean,
  result text,
  latency_ms int,
  payload jsonb DEFAULT '{}'::jsonb,
  received_at timestamptz DEFAULT now(),
  processed_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_webhook_events_payment ON public.webhook_events (mp_payment_id, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_events_received ON public.webhook_events (received_at DESC);
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY; -- sem policies: so service_role

-- 3. GENERATION_LOG (custo real por geracao; base do dashboard e do pool unico)
CREATE TABLE IF NOT EXISTS public.generation_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  kind text CHECK (kind IN ('hw','sw')),
  source text CHECK (source IN ('plan','avulso','free','byok','admin')),
  model text,
  tokens_in int,
  tokens_out int,
  custo_brl numeric(10,4),
  ok boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_generation_log_user ON public.generation_log (user_id, created_at DESC);
ALTER TABLE public.generation_log ENABLE ROW LEVEL SECURITY;

-- 4. NOTIFICATION_LOG (idempotencia dos avisos de renovacao - Fase 3)
CREATE TABLE IF NOT EXISTS public.notification_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL,
  channel text NOT NULL,
  period_key text NOT NULL,
  status text DEFAULT 'sent',
  sent_at timestamptz DEFAULT now(),
  UNIQUE (user_id, kind, channel, period_key)
);
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;
