import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, Sliders, Check, X, Lock } from 'lucide-react';
import { 
  hasCookieConsent, 
  acceptAllCookies, 
  acceptOnlyEssentialCookies,
  COOKIE_CONSENT_EVENT
} from '../../lib/cookieConsent';
import { feedback } from '../../lib/feedback';

interface CookieConsentBannerProps {
  onOpenPrivacyPolicy: () => void;
  onOpenCookiePolicy: (tab?: 'visao_geral' | 'tabela' | 'gerenciador') => void;
}

export function CookieConsentBanner({
  onOpenPrivacyPolicy,
  onOpenCookiePolicy
}: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (!hasCookieConsent()) {
      timer = setTimeout(() => {
        setVisible(true);
      }, 600);
    }

    const handleConsentChanged = () => {
      if (timer) clearTimeout(timer);
      setVisible(false);
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, handleConsentChanged);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(COOKIE_CONSENT_EVENT, handleConsentChanged);
    };
  }, []);

  if (!visible) return null;

  const handleAcceptAll = () => {
    acceptAllCookies();
    feedback('success');
    setVisible(false);
  };

  const handleRejectNonEssential = () => {
    acceptOnlyEssentialCookies();
    feedback('tap');
    setVisible(false);
  };

  return (
    <aside 
      aria-label="Consentimento de Cookies e Privacidade LGPD"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-xl z-50 liquid-glass-elevated border border-[var(--line-1)] rounded-xl p-5 shadow-2xl animate-in slide-in-from-bottom-5 duration-300 backdrop-blur-xl"
    >
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--ok)] shrink-0 shadow-sm mt-0.5">
          <Cookie size={20} />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-[var(--fg-1)] tracking-tight font-display">
                Privacidade &amp; Preferências de Cookies
              </h3>
              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] border border-[var(--ok)]/20">
                LGPD
              </span>
            </div>
            <button
              onClick={handleRejectNonEssential}
              className="text-[var(--fg-3)] hover:text-[var(--fg-1)] p-1 rounded transition-colors cursor-pointer"
              title="Fechar e manter apenas essenciais"
              aria-label="Fechar banner de cookies"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-xs text-[var(--fg-2)] leading-relaxed font-sans">
            A Parvus Intelligence utiliza cookies e armazenamento local para autenticação segura, lembrar suas preferências de bancada e telemetria, em conformidade com a <strong>LGPD (Lei 13.709/18)</strong>. Você decide como tratamos seus dados.
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-[var(--fg-3)]">
            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="text-[var(--fg-2)] hover:text-[var(--fg-1)] underline transition-colors cursor-pointer"
            >
              Política de Privacidade
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenCookiePolicy('visao_geral')}
              className="text-[var(--fg-2)] hover:text-[var(--fg-1)] underline transition-colors cursor-pointer"
            >
              Política de Cookies
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenCookiePolicy('gerenciador')}
              className="text-[var(--ok)] hover:underline inline-flex items-center gap-1 font-medium cursor-pointer"
            >
              <Sliders size={11} /> Personalizar
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleAcceptAll}
              className="px-4 py-2 rounded-lg bg-[var(--inverse-bg)] text-[var(--inverse-fg)] text-xs font-semibold hover:opacity-90 transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-[0.99]"
            >
              <Check size={14} /> Aceitar Todos
            </button>
            <button
              type="button"
              onClick={handleRejectNonEssential}
              className="px-3.5 py-2 rounded-lg border border-[var(--line-1)] bg-[var(--bg-2)]/80 text-xs font-medium text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)] transition-all cursor-pointer"
            >
              Apenas Essenciais
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
