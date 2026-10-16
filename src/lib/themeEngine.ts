/**
 * PARVUS INTELLIGENCE 4.0 // ALGORITHMIC TONAL THEME ENGINE
 * Sistema de geração de temas tonais e paletas harmônicas derivadas de cor semente.
 * Em conformidade estrita com padrões WCAG AAA/AA de contraste para interfaces profissionais.
 */

export type ThemeMode = 'dark-oled' | 'mineral-light' | 'balanced';

export interface SeedPalette {
  id: string;
  name: string;
  hue: number;
  hex: string;
  description: string;
}

export const SEED_PALETTES: SeedPalette[] = [
  { id: 'emerald', name: 'Emerald Precision', hue: 158, hex: '#10b981', description: 'Verde esmeralda de alta precisão' },
  { id: 'cyan', name: 'Cyan Quantum', hue: 195, hex: '#06b6d4', description: 'Azul ciano cibernético de alta condutividade' },
  { id: 'indigo', name: 'Electric Indigo', hue: 235, hex: '#6366f1', description: 'Índigo profundo para engenharia de software' },
  { id: 'violet', name: 'Hyper Violet', hue: 270, hex: '#a855f7', description: 'Púrpura elegante para agências e white-label' },
  { id: 'amber', name: 'Solar Amber', hue: 38, hex: '#f59e0b', description: 'Âmbar dinâmico para hardware e sensores industriais' },
  { id: 'rose', name: 'Coral Horizon', hue: 345, hex: '#f43f5e', description: 'Coral energizante para dashboards clínicos' },
];

export function getInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem('parvus_theme_mode') as ThemeMode;
    if (saved === 'dark-oled' || saved === 'mineral-light' || saved === 'balanced') {
      return saved;
    }
  } catch {
    // fallback
  }
  return 'dark-oled';
}

export function getInitialSeedHue(): number {
  try {
    const saved = localStorage.getItem('parvus_seed_hue');
    if (saved) {
      const hue = parseInt(saved, 10);
      if (!isNaN(hue) && hue >= 0 && hue <= 360) return hue;
    }
  } catch {
    // fallback
  }
  return 158; // Emerald Precision
}

export function applyTheme(mode: ThemeMode, hue: number) {
  const root = document.documentElement;
  const body = document.body;

  // 1. Aplica variáveis CSS da cor semente
  root.style.setProperty('--pv-accent-h', String(hue));
  root.style.setProperty('--pv-accent', `hsl(${hue}, 85%, 48%)`);
  root.style.setProperty('--pv-accent-subtle', `hsla(${hue}, 85%, 48%, 0.12)`);
  root.style.setProperty('--pv-accent-glow', `hsla(${hue}, 85%, 48%, 0.35)`);

  // 2. Aplica Superfícies, Contrastes e Classes de acordo com o Modo
  root.setAttribute('data-theme', mode);

  if (mode === 'mineral-light') {
    body.classList.add('theme-mineral');
    root.classList.remove('dark');
    root.style.setProperty('color-scheme', 'light');

    root.style.setProperty('--pv-bg-app', '#f8f9fa');
    root.style.setProperty('--pv-bg-surface', '#ffffff');
    root.style.setProperty('--pv-bg-elevated', '#f1f3f5');
    root.style.setProperty('--pv-bg-glass', 'rgba(255, 255, 255, 0.92)');
    root.style.setProperty('--pv-border-subtle', 'rgba(0, 0, 0, 0.08)');
    root.style.setProperty('--pv-border-prominent', 'rgba(0, 0, 0, 0.16)');
    
    // Text Tokens (High contrast dark charcoal / slate on off-white)
    root.style.setProperty('--pv-text-main', '#0f172a');
    root.style.setProperty('--pv-text-muted', '#475569');
    root.style.setProperty('--pv-text-subtle', '#64748b');

    // Input & Card Tokens
    root.style.setProperty('--pv-input-bg', '#ffffff');
    root.style.setProperty('--pv-input-border', 'rgba(0, 0, 0, 0.14)');
    root.style.setProperty('--pv-input-text', '#0f172a');
    root.style.setProperty('--pv-card-bg', '#ffffff');
    root.style.setProperty('--pv-card-border', 'rgba(0, 0, 0, 0.08)');
  } else if (mode === 'balanced') {
    body.classList.remove('theme-mineral');
    root.classList.add('dark');
    root.style.setProperty('color-scheme', 'dark');

    root.style.setProperty('--pv-bg-app', '#0e1217');
    root.style.setProperty('--pv-bg-surface', '#161b22');
    root.style.setProperty('--pv-bg-elevated', '#21262d');
    root.style.setProperty('--pv-bg-glass', 'rgba(22, 27, 34, 0.85)');
    root.style.setProperty('--pv-border-subtle', 'rgba(255, 255, 255, 0.09)');
    root.style.setProperty('--pv-border-prominent', 'rgba(255, 255, 255, 0.18)');

    // Text Tokens (Crisp light silver / white on dark graphite)
    root.style.setProperty('--pv-text-main', '#f0f6fc');
    root.style.setProperty('--pv-text-muted', '#8b949e');
    root.style.setProperty('--pv-text-subtle', '#6e7681');

    // Input & Card Tokens
    root.style.setProperty('--pv-input-bg', 'rgba(0, 0, 0, 0.45)');
    root.style.setProperty('--pv-input-border', 'rgba(255, 255, 255, 0.12)');
    root.style.setProperty('--pv-input-text', '#f0f6fc');
    root.style.setProperty('--pv-card-bg', 'rgba(22, 27, 34, 0.7)');
    root.style.setProperty('--pv-card-border', 'rgba(255, 255, 255, 0.09)');
  } else {
    // dark-oled (padrão)
    body.classList.remove('theme-mineral');
    root.classList.add('dark');
    root.style.setProperty('color-scheme', 'dark');

    root.style.setProperty('--pv-bg-app', '#08090d');
    root.style.setProperty('--pv-bg-surface', '#0f1117');
    root.style.setProperty('--pv-bg-elevated', '#151822');
    root.style.setProperty('--pv-bg-glass', 'rgba(15, 17, 23, 0.82)');
    root.style.setProperty('--pv-border-subtle', 'rgba(255, 255, 255, 0.08)');
    root.style.setProperty('--pv-border-prominent', 'rgba(255, 255, 255, 0.15)');

    // Text Tokens (High contrast crisp white on deep OLED black)
    root.style.setProperty('--pv-text-main', '#ffffff');
    root.style.setProperty('--pv-text-muted', '#94a3b8');
    root.style.setProperty('--pv-text-subtle', '#64748b');

    // Input & Card Tokens
    root.style.setProperty('--pv-input-bg', 'rgba(0, 0, 0, 0.5)');
    root.style.setProperty('--pv-input-border', 'rgba(255, 255, 255, 0.12)');
    root.style.setProperty('--pv-input-text', '#ffffff');
    root.style.setProperty('--pv-card-bg', 'rgba(15, 17, 23, 0.75)');
    root.style.setProperty('--pv-card-border', 'rgba(255, 255, 255, 0.08)');
  }

  // 3. Persistência local e disparo de evento
  try {
    localStorage.setItem('parvus_theme_mode', mode);
    localStorage.setItem('parvus_seed_hue', String(hue));
    window.dispatchEvent(new CustomEvent('parvus_theme_changed', { detail: { mode, hue } }));
  } catch {
    // fallback
  }
}
