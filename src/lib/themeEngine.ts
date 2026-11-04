/**
 * PARVUS INTELLIGENCE // ALGORITHMIC TONAL THEME ENGINE
 * Sistema Event Horizon v1.0. Monocromático, sem cores semente artificiais.
 * Em conformidade estrita com padrões WCAG AAA/AA de contraste para interfaces de engenharia.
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
  { id: 'monochrome', name: 'Event Horizon', hue: 0, hex: '#ededed', description: 'Monocromático de alta fidelidade e contraste industrial' }
];

export function getInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem('parvus_theme_mode') as ThemeMode;
    if (saved === 'dark-oled' || saved === 'mineral-light') {
      return saved;
    }
  } catch {
    // fallback
  }
  return 'dark-oled';
}

export function getInitialSeedHue(): number {
  return 0;
}

export function applyTheme(mode: ThemeMode, _hue = 0) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const body = document.body;
  const effectiveMode = mode === 'mineral-light' ? 'mineral-light' : 'dark-oled';

  root.setAttribute('data-theme', effectiveMode);

  if (effectiveMode === 'mineral-light') {
    body.classList.add('theme-mineral');
    root.classList.remove('dark');
    root.style.setProperty('color-scheme', 'light');

    root.style.setProperty('--pv-bg-app', 'var(--bg-0)');
    root.style.setProperty('--pv-bg-surface', 'var(--bg-1)');
    root.style.setProperty('--pv-bg-elevated', 'var(--bg-2)');
    root.style.setProperty('--pv-bg-glass', 'var(--bg-1)');
    root.style.setProperty('--pv-border-subtle', 'var(--line-1)');
    root.style.setProperty('--pv-border-prominent', 'var(--line-2)');
    root.style.setProperty('--pv-text-main', 'var(--fg-1)');
    root.style.setProperty('--pv-text-muted', 'var(--fg-2)');
    root.style.setProperty('--pv-text-subtle', 'var(--fg-3)');
    root.style.setProperty('--pv-input-bg', 'var(--bg-1)');
    root.style.setProperty('--pv-input-border', 'var(--line-2)');
    root.style.setProperty('--pv-input-text', 'var(--fg-1)');
    root.style.setProperty('--pv-accent', 'var(--fg-1)');
    root.style.setProperty('--pv-accent-subtle', 'rgba(10, 10, 10, 0.08)');
    root.style.setProperty('--pv-accent-glow', 'transparent');
  } else {
    // dark-oled
    body.classList.remove('theme-mineral');
    root.classList.add('dark');
    root.style.setProperty('color-scheme', 'dark');

    root.style.setProperty('--pv-bg-app', 'var(--bg-0)');
    root.style.setProperty('--pv-bg-surface', 'var(--bg-1)');
    root.style.setProperty('--pv-bg-elevated', 'var(--bg-2)');
    root.style.setProperty('--pv-bg-glass', 'var(--bg-1)');
    root.style.setProperty('--pv-border-subtle', 'var(--line-1)');
    root.style.setProperty('--pv-border-prominent', 'var(--line-2)');
    root.style.setProperty('--pv-text-main', 'var(--fg-1)');
    root.style.setProperty('--pv-text-muted', 'var(--fg-2)');
    root.style.setProperty('--pv-text-subtle', 'var(--fg-3)');
    root.style.setProperty('--pv-input-bg', 'var(--bg-1)');
    root.style.setProperty('--pv-input-border', 'var(--line-2)');
    root.style.setProperty('--pv-input-text', 'var(--fg-1)');
    root.style.setProperty('--pv-accent', 'var(--fg-1)');
    root.style.setProperty('--pv-accent-subtle', 'rgba(237, 237, 237, 0.08)');
    root.style.setProperty('--pv-accent-glow', 'transparent');
  }

  try {
    const themeColorMetas = document.querySelectorAll('meta[name="theme-color"]');
    themeColorMetas.forEach(meta => {
      meta.setAttribute('content', effectiveMode === 'mineral-light' ? '#fafafa' : '#000000');
    });
    localStorage.setItem('parvus_theme_mode', effectiveMode);
    localStorage.setItem('parvus_seed_hue', '0');
    window.dispatchEvent(new CustomEvent('parvus_theme_changed', { detail: { mode: effectiveMode, hue: 0 } }));
  } catch {
    // fallback
  }
}
