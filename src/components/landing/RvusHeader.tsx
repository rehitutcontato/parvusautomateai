import React, { useState } from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { MessageCircle, ArrowRight, Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface RvusHeaderProps {
  onEnter: () => void;
}

export const RvusHeader: React.FC<RvusHeaderProps> = ({ onEnter }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-0)]/90 backdrop-blur-md border-b border-[var(--line-1)] px-4 sm:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <a href="#" className="flex items-center gap-2.5 group">
          <ParvusLogo size={30} glow={false} className="text-[var(--fg-1)]" />
          <div>
            <div className="font-semibold text-sm tracking-tight text-[var(--fg-1)] flex items-center gap-2 leading-none">
              <span>Parvus Intelligence</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-[var(--fg-3)] bg-[var(--bg-2)] border border-[var(--line-1)]">
                v1.0
              </span>
            </div>
            <div className="text-[10px] text-[var(--fg-4)] font-mono tracking-wider uppercase mt-1">
              IDE Autônoma de Engenharia &amp; IoT
            </div>
          </div>
        </a>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-sans text-[var(--fg-3)]">
          <a href="#proposta" className="hover:text-[var(--fg-1)] transition-colors">
            Visão Geral
          </a>
          <a href="#demonstracao" className="hover:text-[var(--fg-1)] transition-colors">
            Demonstração
          </a>
          <a href="#o-que-e-entregue" className="hover:text-[var(--fg-1)] transition-colors">
            Entregáveis
          </a>
          <a href="#como-funciona" className="hover:text-[var(--fg-1)] transition-colors">
            Como Funciona
          </a>
          <a href="#casos-de-uso" className="hover:text-[var(--fg-1)] transition-colors">
            Verticais
          </a>
          <a href="#planos" className="hover:text-[var(--fg-1)] transition-colors font-medium text-[var(--fg-2)]">
            Planos
          </a>
          <a href="#faq" className="hover:text-[var(--fg-1)] transition-colors">
            FAQ
          </a>
        </nav>

        {/* Action Buttons (Right) */}
        <div className="hidden sm:flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.open('https://wa.me/5519994656845', '_blank')}
            icon={<MessageCircle size={13} />}
          >
            Atendimento
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onEnter}
            icon={<ArrowRight size={13} />}
          >
            Acessar Plataforma
          </Button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex xl:hidden items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={onEnter}
          >
            Entrar
          </Button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] cursor-pointer"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden mt-3 pt-3 border-t border-[var(--line-1)] flex flex-col gap-1 text-xs text-[var(--fg-2)]">
          <a 
            href="#proposta" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-[var(--bg-2)] rounded"
          >
            Visão Geral
          </a>
          <a 
            href="#demonstracao" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-[var(--bg-2)] rounded"
          >
            Demonstração Interativa
          </a>
          <a 
            href="#o-que-e-entregue" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-[var(--bg-2)] rounded"
          >
            Entregáveis Técnicos
          </a>
          <a 
            href="#como-funciona" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-[var(--bg-2)] rounded"
          >
            Como Funciona
          </a>
          <a 
            href="#planos" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-[var(--bg-2)] rounded"
          >
            Planos
          </a>
          <a 
            href="#faq" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-[var(--bg-2)] rounded"
          >
            FAQ
          </a>
        </div>
      )}

    </header>
  );
};
