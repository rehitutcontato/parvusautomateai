/**
 * PARVUS INTELLIGENCE // SERVIÇO DE GESTÃO DE CONSENTIMENTO DE COOKIES & LGPD
 * Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)
 * e o Marco Civil da Internet (Lei nº 12.965/2014).
 */

export interface CookieConsentPreferences {
  essential: true; // Estritamente necessários (imutável)
  functional: boolean; // Preferências visuais (tema, som, templates locais)
  analytics: boolean; // Métricas de conversão e rastreamento (Meta Pixel, etc.)
  updatedAt: string;
}

const STORAGE_KEY = 'parvus_cookie_consent';
export const COOKIE_CONSENT_EVENT = 'parvus_cookie_consent_changed';

/**
 * Retorna as preferências atuais salvas no localStorage, ou null caso o usuário ainda não tenha optado.
 */
export function getCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        essential: true,
        functional: parsed.functional !== false,
        analytics: Boolean(parsed.analytics),
        updatedAt: parsed.updatedAt || new Date().toISOString()
      };
    }
  } catch (err) {
    console.warn('[CookieConsent] Falha ao ler consentimento:', err);
  }
  return null;
}

/**
 * Salva as preferências de consentimento de cookies e notifica o ecossistema.
 */
export function saveCookieConsent(prefs: Partial<CookieConsentPreferences>): CookieConsentPreferences {
  const current = getCookieConsent();
  const updated: CookieConsentPreferences = {
    essential: true,
    functional: prefs.functional !== undefined ? prefs.functional : (current?.functional ?? true),
    analytics: prefs.analytics !== undefined ? prefs.analytics : (current?.analytics ?? false),
    updatedAt: new Date().toISOString()
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: updated }));
    } catch (err) {
      console.warn('[CookieConsent] Falha ao persistir consentimento:', err);
    }
  }

  return updated;
}

/**
 * Concede consentimento a todas as categorias.
 */
export function acceptAllCookies(): CookieConsentPreferences {
  return saveCookieConsent({
    essential: true,
    functional: true,
    analytics: true
  });
}

/**
 * Rejeita cookies não essenciais, aceitando apenas os estritamente necessários.
 */
export function acceptOnlyEssentialCookies(): CookieConsentPreferences {
  return saveCookieConsent({
    essential: true,
    functional: false,
    analytics: false
  });
}

/**
 * Verifica se o usuário já manifestou qualquer consentimento.
 */
export function hasCookieConsent(): boolean {
  return getCookieConsent() !== null;
}

/**
 * Verifica se há consentimento para analíticos e pixels.
 */
export function hasAnalyticsConsent(): boolean {
  const consent = getCookieConsent();
  // Se ainda não escolheu ou se consentiu explicitamente
  return consent ? consent.analytics : false;
}

/**
 * Verifica se há consentimento para persistência de preferências funcionais.
 */
export function hasFunctionalConsent(): boolean {
  const consent = getCookieConsent();
  return consent ? consent.functional : true;
}

/**
 * Dispara evento global para abrir a central de privacidade/cookies de qualquer ponto da UI.
 */
export function openLegalModal(type: 'privacy' | 'cookies' | 'terms', tab?: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('parvus_open_legal_modal', {
    detail: { type, tab }
  }));
}
