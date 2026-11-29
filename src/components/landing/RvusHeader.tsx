import React, { useState, useEffect } from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { Menu, X, ArrowRight, Sun, Moon } from 'lucide-react';
import { Button } from '../ui/Button';
import { applyTheme, getInitialThemeMode } from '../../lib/themeEngine';

interface RvusHeaderProps {
  onEnter: () => void;
}

export const RvusHeader: React.FC<RvusHeaderProps> = ({ onEnter }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark-oled' | 'mineral-light'>(() =>
    getInitialThemeMode() === 'mineral-light' ? 'mineral-light' : 'dark-oled'
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    const handleThemeSync = () => {
      setTheme(getInitialThemeMode() === 'mineral-light' ? 'mineral-light' : 'dark-oled');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('parvus_theme_changed', handleThemeSync);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('parvus_theme_changed', handleThemeSync);
    };
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'mineral-light' ? 'dark-oled' : 'mineral-light';
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-14 expo-glass-nav transition-colors duration-160 ${
        scrolled ? 'border-b border-[var(--line-1)] shadow-sm' : 'border-b border-transparent'
      }`}
    >
      <div className="max-w-[1080px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
        {/* Brand */}
        <a href="#" className="flex items-center gap-2.5">
          <ParvusLogo size={24} glow={false} className="text-[var(--fg-1)]" />
          <span className="font-semibold text-sm tracking-tight text-[var(--fg-1)]">
            Parvus Intelligence
          </span>
        </a>

        {/* 4 Core Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--fg-2)]">
          <a href="#demonstracao" className="hover:text-[var(--fg-1)] transition-colors">
            ESP32 3D
          </a>
          <a href="#como-funciona" className="hover:text-[var(--fg-1)] transition-colors">
            Como funciona
          </a>
          <a href="#criativos" className="hover:text-[var(--fg-1)] transition-colors">
            Vídeos
          </a>
          <a href="#planos" className="hover:text-[var(--fg-1)] transition-colors">
            Preços
          </a>
          <a href="#faq" className="hover:text-[var(--fg-1)] transition-colors">
            FAQ
          </a>
        </nav>

        {/* Actions */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            onClick={handleToggleTheme}
            className="p-2 rounded-full text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)] transition-colors cursor-pointer"
            title={theme === 'mineral-light' ? 'Mudar para tema escuro' : 'Mudar para tema claro mineral'}
            aria-label="Alternar tema"
          >
            {theme === 'mineral-light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
          <Button variant="ghost" size="sm" onClick={onEnter} className="rounded-full px-3.5 text-xs">
            Entrar
          </Button>
          <Button variant="primary" size="sm" onClick={onEnter} icon={<ArrowRight size={13} />} className="rounded-full px-4 text-xs font-semibold cursor-pointer shadow-sm">
            Começar
          </Button>
        </div>

        {/* Mobile toggle */}
        <div className="flex sm:hidden items-center gap-1.5">
          <button
            onClick={handleToggleTheme}
            className="p-2 rounded-full text-[var(--fg-2)] hover:text-[var(--fg-1)]"
            aria-label="Alternar tema"
          >
            {theme === 'mineral-light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-full text-[var(--fg-2)] hover:text-[var(--fg-1)]"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with Apple Expo Glass Effect */}
      {mobileMenuOpen && (
        <>
          <div
            className="sm:hidden fixed inset-0 top-14 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="sm:hidden fixed inset-x-0 top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto expo-glass-drawer text-[var(--fg-1)] z-50 p-6 flex flex-col justify-between shadow-2xl animate-in">
            <nav className="flex flex-col gap-4 text-base font-medium text-[var(--fg-1)] pt-2">
              <a
                href="#demonstracao"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[var(--fg-2)] pb-3 border-b border-[var(--line-1)]/50"
              >
                ESP32 3D
              </a>
              <a
                href="#como-funciona"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[var(--fg-2)] pb-3 border-b border-[var(--line-1)]/50"
              >
                Como funciona
              </a>
              <a
                href="#criativos"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[var(--fg-2)] pb-3 border-b border-[var(--line-1)]/50"
              >
                Vídeos
              </a>
              <a
                href="#planos"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[var(--fg-2)] pb-3 border-b border-[var(--line-1)]/50"
              >
                Preços
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[var(--fg-2)] pb-3 border-b border-[var(--line-1)]/50"
              >
                FAQ
              </a>
            </nav>
            <div className="flex flex-col gap-3 pt-6 border-t border-[var(--line-1)]">
              <Button
                variant="secondary"
                size="lg"
                className="w-full justify-center rounded-full cursor-pointer"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnter();
                }}
              >
                Entrar
              </Button>
              <Button
                variant="primary"
                size="lg"
                className="w-full justify-center rounded-full cursor-pointer shadow-md font-semibold"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnter();
                }}
              >
                Iniciar Projeto Grátis
              </Button>
            </div>
          </div>
        </>
      )}
    </header>
  );
};
