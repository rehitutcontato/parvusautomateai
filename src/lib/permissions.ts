export const ACESSO_POR_RECURSO: Record<string, string[]> = {
  gerador_simples:   ['free', 'single_project', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  marketplace:       ['free', 'single_project', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  minhas_compras:    ['free', 'single_project', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  iot_monitor:       ['single_project', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  hardware_gen:      ['single_project', 'studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  agency_mode:       ['corporate', 'agency', 'squad', 'enterprise', 'admin'],
  whitelabel:        ['corporate', 'agency', 'squad', 'enterprise', 'admin'],
  export_unlimited:  ['studio', 'pro', 'corporate', 'agency', 'squad', 'enterprise', 'admin'],
  painel_admin:      ['admin']
};

export function temAcesso(planoUsuario: string, recurso: keyof typeof ACESSO_POR_RECURSO): boolean {
  if (!planoUsuario) return false;
  return ACESSO_POR_RECURSO[recurso]?.includes(planoUsuario.toLowerCase()) ?? false;
}

export function getBadgePlano(plano: string) {
  const badges: Record<string, { label: string, cor: string, bg: string }> = {
    free:           { label: 'FREE TRIAL',        cor: '#888888', bg: '#1a1a1a' },
    single_project: { label: 'COTA AVULSA',       cor: 'var(--fg-1)', bg: 'rgba(0,212,255,0.1)' },
    studio:         { label: 'STUDIO INTEGRADOR', cor: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
    pro:            { label: 'STUDIO INTEGRADOR', cor: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
    corporate:      { label: 'CORPORATE SQUAD',   cor: 'var(--ok)', bg: 'rgba(0,255,136,0.1)' },
    agency:         { label: 'CORPORATE SQUAD',   cor: 'var(--ok)', bg: 'rgba(0,255,136,0.1)' },
    squad:          { label: 'CORPORATE SQUAD',   cor: 'var(--ok)', bg: 'rgba(0,255,136,0.1)' },
    enterprise:     { label: 'ENTERPRISE',        cor: '#f1c40f', bg: 'rgba(241,196,15,0.1)' },
    admin:          { label: 'ADMIN MASTER',      cor: '#ff4444', bg: 'rgba(255,68,68,0.1)'  }
  };
  return badges[plano?.toLowerCase()] || badges['free'];
}
