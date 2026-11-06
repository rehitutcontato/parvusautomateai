export const ACESSO_POR_RECURSO: Record<string, string[]> = {
  gerador_simples:   ['free', 'starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  marketplace:       ['free', 'starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  minhas_compras:    ['free', 'starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  iot_monitor:       ['starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  hardware_gen:      ['starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  agency_mode:       ['studio', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  whitelabel:        ['studio', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  export_unlimited:  ['starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  painel_admin:      ['admin']
};

export function temAcesso(planoUsuario: string, recurso: keyof typeof ACESSO_POR_RECURSO): boolean {
  if (!planoUsuario) return false;
  return ACESSO_POR_RECURSO[recurso]?.includes(planoUsuario.toLowerCase()) ?? false;
}

export function getBadgePlano(plano: string) {
  const badges: Record<string, { label: string, cor: string, bg: string }> = {
    free:           { label: 'FREE TRIAL',        cor: '#888888', bg: '#1a1a1a' },
    starter:        { label: 'STARTER MENSAL',    cor: 'var(--fg-1)', bg: 'rgba(0,212,255,0.1)' },
    single_project: { label: 'STARTER MENSAL',    cor: 'var(--fg-1)', bg: 'rgba(0,212,255,0.1)' },
    cota_avulsa:    { label: 'STARTER MENSAL',    cor: 'var(--fg-1)', bg: 'rgba(0,212,255,0.1)' },
    maker:          { label: 'PRO BUILDER',       cor: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    studio:         { label: 'STUDIO LAB',        cor: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
    pro:            { label: 'STUDIO LAB',        cor: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
    corporate:      { label: 'STUDIO LAB',        cor: 'var(--ok)', bg: 'rgba(0,255,136,0.1)' },
    agency:         { label: 'STUDIO LAB',        cor: 'var(--ok)', bg: 'rgba(0,255,136,0.1)' },
    squad:          { label: 'STUDIO LAB',        cor: 'var(--ok)', bg: 'rgba(0,255,136,0.1)' },
    enterprise:     { label: 'ENTERPRISE',        cor: '#f1c40f', bg: 'rgba(241,196,15,0.1)' },
    admin:          { label: 'ADMIN MASTER',      cor: '#ff4444', bg: 'rgba(255,68,68,0.1)'  }
  };
  return badges[plano?.toLowerCase()] || badges['free'];
}
