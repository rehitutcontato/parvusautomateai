export const ACESSO_POR_RECURSO: Record<string, string[]> = {
  gerador_simples:   ['free', 'starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  marketplace:       ['free', 'starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  minhas_compras:    ['free', 'starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  iot_monitor:       ['starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  hardware_gen:      ['starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  agency_mode:       ['studio', 'studio_lab', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  whitelabel:        ['studio', 'studio_lab', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  export_unlimited:  ['starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  painel_admin:      ['admin']
};

export function temAcesso(planoUsuario: string, recurso: keyof typeof ACESSO_POR_RECURSO): boolean {
  if (!planoUsuario) return false;
  return ACESSO_POR_RECURSO[recurso]?.includes(planoUsuario.toLowerCase()) ?? false;
}

export function getBadgePlano(plano: string) {
  const badges: Record<string, { label: string; cor: string; bg: string }> = {
    free:           { label: 'FREE TRIAL',     cor: 'var(--fg-3)', bg: 'var(--bg-2)' },
    starter:        { label: 'STARTER',        cor: 'var(--fg-1)', bg: 'var(--bg-2)' },
    single_project: { label: 'STARTER',        cor: 'var(--fg-1)', bg: 'var(--bg-2)' },
    cota_avulsa:    { label: 'STARTER',        cor: 'var(--fg-1)', bg: 'var(--bg-2)' },
    maker:          { label: 'PRO BUILDER',    cor: 'var(--ok)',   bg: 'var(--ok-bg)' },
    pro_builder:    { label: 'PRO BUILDER',    cor: 'var(--ok)',   bg: 'var(--ok-bg)' },
    pro:            { label: 'PRO BUILDER',    cor: 'var(--ok)',   bg: 'var(--ok-bg)' },
    studio:         { label: 'STUDIO LAB',     cor: 'var(--info)', bg: 'var(--bg-2)' },
    studio_lab:     { label: 'STUDIO LAB',     cor: 'var(--info)', bg: 'var(--bg-2)' },
    corporate:      { label: 'STUDIO LAB',     cor: 'var(--info)', bg: 'var(--bg-2)' },
    agency:         { label: 'STUDIO LAB',     cor: 'var(--info)', bg: 'var(--bg-2)' },
    squad:          { label: 'STUDIO LAB',     cor: 'var(--info)', bg: 'var(--bg-2)' },
    enterprise:     { label: 'STUDIO LAB',     cor: 'var(--warn)', bg: 'var(--bg-2)' },
    admin:          { label: 'ADMIN MASTER',   cor: 'var(--err)',  bg: 'var(--bg-2)' }
  };
  return badges[plano?.toLowerCase()] || badges['free'];
}
