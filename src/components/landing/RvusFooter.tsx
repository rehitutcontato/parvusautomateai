import React from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { ShieldCheck, MessageCircle, ExternalLink, Sun, Moon, Instagram, Linkedin } from 'lucide-react';
import { applyTheme, getInitialThemeMode } from '../../lib/themeEngine';

interface RvusFooterProps {
  onOpenTerms?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenCookiePolicy?: (tab?: 'visao_geral' | 'tabela' | 'gerenciador') => void;
}

export const RvusFooter: React.FC<RvusFooterProps> = ({ 
  onOpenTerms,
  onOpenPrivacyPolicy,
  onOpenCookiePolicy
}) => {
  const [theme, setTheme] = React.useState<'dark-oled' | 'mineral-light'>(
    getInitialThemeMode() === 'mineral-light' ? 'mineral-light' : 'dark-oled'
  );

  React.useEffect(() => {
    const handleThemeSync = () => {
      setTheme(getInitialThemeMode() === 'mineral-light' ? 'mineral-light' : 'dark-oled');
    };
    window.addEventListener('parvus_theme_changed', handleThemeSync);
    return () => window.removeEventListener('parvus_theme_changed', handleThemeSync);
  }, []);

  const handleToggleTheme = (mode: 'dark-oled' | 'mineral-light') => {
    setTheme(mode);
    applyTheme(mode);
  };

  return (
    <footer className="bg-[var(--bg-0)] border-t border-[var(--line-1)]/40 text-[var(--fg-1)] py-20 px-4 sm:px-6">
      <div className="max-w-[1080px] mx-auto">
        {/* Top 4-column layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-[var(--line-1)]/40">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ParvusLogo size={22} glow={false} />
              <span className="font-semibold text-sm tracking-tight text-[var(--fg-1)]">
                Parvus Intelligence
              </span>
            </div>
            <p className="text-xs text-[var(--fg-3)] leading-relaxed">
              Prototipagem rápida e validação de bancada para ESP32: firmware C++ PlatformIO, pinout auditado e simulação Wokwi.
            </p>
            <div className="pt-2 text-xs text-[var(--fg-3)]">
              Ecossistema:{' '}
              <a
                href="https://parvuspace.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--fg-2)] hover:text-[var(--fg-1)] underline inline-flex items-center gap-1"
              >
                parvuspace.com <ExternalLink size={11} />
              </a>
            </div>
          </div>

          {/* Column 2: Produto */}
          <div className="space-y-2.5 text-xs">
            <span className="font-medium text-[var(--fg-2)] block">Produto</span>
            <ul className="space-y-2 text-[var(--fg-3)]">
              <li><a href="#demonstracao" className="hover:text-[var(--fg-1)] transition-colors">ESP32 3D</a></li>
              <li><a href="#o-que-e-entregue" className="hover:text-[var(--fg-1)] transition-colors">Arquivos do pacote .ZIP</a></li>
              <li><a href="#como-funciona" className="hover:text-[var(--fg-1)] transition-colors">Como funciona</a></li>
              <li><a href="#casos-de-uso" className="hover:text-[var(--fg-1)] transition-colors">Para quem é</a></li>
            </ul>
          </div>

          {/* Column 3: Planos & Legal */}
          <div className="space-y-2.5 text-xs">
            <span className="font-medium text-[var(--fg-2)] block">Assinaturas &amp; Legal</span>
            <ul className="space-y-2 text-[var(--fg-3)]">
              <li><a href="#planos" className="hover:text-[var(--fg-1)] transition-colors">Planos e Preços</a></li>
              <li><a href="#faq" className="hover:text-[var(--fg-1)] transition-colors">Perguntas frequentes</a></li>
              <li><a href="#fundador" className="hover:text-[var(--fg-1)] transition-colors">Sobre o fundador</a></li>
              {onOpenTerms && (
                <li>
                  <button
                    onClick={onOpenTerms}
                    className="hover:text-[var(--fg-1)] transition-colors underline cursor-pointer text-left"
                  >
                    Termos de uso
                  </button>
                </li>
              )}
              {onOpenPrivacyPolicy && (
                <li>
                  <button
                    onClick={onOpenPrivacyPolicy}
                    className="hover:text-[var(--fg-1)] transition-colors underline cursor-pointer text-left"
                  >
                    Política de privacidade
                  </button>
                </li>
              )}
              {onOpenCookiePolicy && (
                <>
                  <li>
                    <button
                      onClick={() => onOpenCookiePolicy('visao_geral')}
                      className="hover:text-[var(--fg-1)] transition-colors underline cursor-pointer text-left"
                    >
                      Política de cookies
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onOpenCookiePolicy('gerenciador')}
                      className="hover:text-[var(--fg-1)] transition-colors underline cursor-pointer text-left text-[var(--ok)]"
                    >
                      Preferências de cookies
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Column 4: Contato & Redes do Fundador */}
          <div className="space-y-2.5 text-xs">
            <span className="font-medium text-[var(--fg-2)] block">Fundador &amp; Contato</span>
            <p className="text-[var(--fg-3)] leading-relaxed">
              Pablo Nunes Pereira · Criador da Parvus
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href="https://www.instagram.com/neoveros/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--fg-1)] hover:underline inline-flex items-center gap-1.5 font-medium"
              >
                <Instagram size={13} /> @neoveros
              </a>
              <a
                href="https://www.linkedin.com/in/pablo-nunes-pereiraparvus/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--fg-1)] hover:underline inline-flex items-center gap-1.5 font-medium"
              >
                <Linkedin size={13} /> /in/pablo-nunes-pereiraparvus
              </a>
              <a
                href="https://wa.me/5519994656845"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:underline inline-flex items-center gap-1.5"
              >
                <MessageCircle size={13} /> (19) 99465-6845
              </a>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <span className="text-xs text-[var(--fg-3)]">Tema:</span>
              <button
                onClick={() => handleToggleTheme('dark-oled')}
                className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                  theme === 'dark-oled'
                    ? 'bg-[var(--bg-3)] border-[var(--line-3)] text-[var(--fg-1)]'
                    : 'border-[var(--line-1)]/40 text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                }`}
                title="Modo Escuro (OLED)"
                aria-label="Modo Escuro"
              >
                <Moon size={13} />
              </button>
              <button
                onClick={() => handleToggleTheme('mineral-light')}
                className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                  theme === 'mineral-light'
                    ? 'bg-[var(--bg-3)] border-[var(--line-3)] text-[var(--fg-1)]'
                    : 'border-[var(--line-1)]/40 text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                }`}
                title="Modo Claro (Paper)"
                aria-label="Modo Claro"
              >
                <Sun size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[var(--fg-3)]">
          <div>
            Propriedade total: todo código e arquitetura gerada pertence a você.
          </div>
          <div>
            © {new Date().getFullYear()} Parvus Intelligence. Todos os direitos reservados.
          </div>
        </div>
      </div>
    </footer>
  );
};
