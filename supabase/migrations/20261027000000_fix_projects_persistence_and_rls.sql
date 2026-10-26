-- ==============================================================================
-- MIGRAÇÃO DE PERSISTÊNCIA & INTEGRIDADE: TABELA PUBLIC.PROJECTS & POLÍTICAS RLS
-- Garante colunas estruturais, payload jsonb completo e políticas de INSERT/SELECT
-- ==============================================================================

DO $$
BEGIN
  -- 1. Cria a tabela projects se não existir
  CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL DEFAULT 'Projeto Parvus',
    tipo TEXT NOT NULL DEFAULT 'SOFTWARE',
    complexidade TEXT DEFAULT 'INTERMEDIARIO',
    preview_metadata JSONB DEFAULT '{}'::jsonb,
    full_source_payload JSONB DEFAULT '{}'::jsonb,
    is_unlocked BOOLEAN DEFAULT false,
    is_showroom BOOLEAN DEFAULT false,
    unlocked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
  );

  -- 2. Assegura colunas fundamentais caso a tabela já existisse com schema legado
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS user_id UUID;
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS titulo TEXT DEFAULT 'Projeto Parvus';
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS tipo TEXT DEFAULT 'SOFTWARE';
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS complexidade TEXT DEFAULT 'INTERMEDIARIO';
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS preview_metadata JSONB DEFAULT '{}'::jsonb;
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS full_source_payload JSONB DEFAULT '{}'::jsonb;
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_unlocked BOOLEAN DEFAULT false;
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS is_showroom BOOLEAN DEFAULT false;
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS unlocked_at TIMESTAMPTZ;
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
  ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

  -- 3. Índices de alta performance
  CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
  CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_projects_is_unlocked ON public.projects(is_unlocked);
  CREATE INDEX IF NOT EXISTS idx_projects_is_showroom ON public.projects(is_showroom);

  -- 4. Habilitar RLS
  ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

  -- 5. Políticas RLS para garantir que usuários logados e o admin possam salvar e listar
  DROP POLICY IF EXISTS "projects_select_policy" ON public.projects;
  DROP POLICY IF EXISTS "Admin visualiza todos os projetos" ON public.projects;
  CREATE POLICY "projects_select_policy" ON public.projects
    FOR SELECT USING (
      auth.uid() = user_id 
      OR is_showroom = true 
      OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    );

  DROP POLICY IF EXISTS "projects_insert_policy" ON public.projects;
  CREATE POLICY "projects_insert_policy" ON public.projects
    FOR INSERT WITH CHECK (
      auth.uid() = user_id 
      OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    );

  DROP POLICY IF EXISTS "projects_update_policy" ON public.projects;
  CREATE POLICY "projects_update_policy" ON public.projects
    FOR UPDATE USING (
      auth.uid() = user_id 
      OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    ) WITH CHECK (
      auth.uid() = user_id 
      OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    );

  DROP POLICY IF EXISTS "projects_delete_policy" ON public.projects;
  CREATE POLICY "projects_delete_policy" ON public.projects
    FOR DELETE USING (
      auth.uid() = user_id 
      OR LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', ''))) = 'rehitutcontato@gmail.com'
    );

END $$;
