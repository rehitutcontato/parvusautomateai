import React, { useState } from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { MessageCircle, ArrowRight, Menu, X, Sparkles, HelpCircle } from 'lucide-react';

interface RvusHeaderProps {
  onEnter: () => void;
}

export const RvusHeader: React.FC<RvusHeaderProps> = ({ onEnter }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#070A0F]/90 backdrop-blur-2xl border-b border-white/[0.08] px-4 sm:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & Corporate Hierarchy */}
        <a href="#" className="flex items-center gap-3 group">
          <ParvusLogo size={36} glow={true} />
          <div>
            <div className="font-extrabold text-base tracking-tight font-display text-white flex items-center gap-2 leading-none">
              <span>Parvus Intelligence</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-400/10 text-sky-400 border border-sky-400/20">
                SISTEMAS EMBARCADOS & IOT
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase mt-1">
              Infraestrutura Autônoma de Firmware &amp; Prototipagem B2B
            </div>
          </div>
        </a>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-mono text-slate-300">
          <a href="#proposta" className="hover:text-white transition-colors">
            Visão Geral
          </a>
          <a href="#demonstracao" className="hover:text-sky-400 transition-colors">
            Demonstração
          </a>
          <a href="#o-que-e-entregue" className="hover:text-white transition-colors">
            Entregáveis Técnicos
          </a>
          <a href="#como-funciona" className="hover:text-white transition-colors">
            Esteira Autônoma
          </a>
          <a href="#casos-de-uso" className="hover:text-white transition-colors">
            Verticais B2B
          </a>
          <a href="#planos" className="hover:text-sky-300 transition-colors font-bold text-white flex items-center gap-1.5">
            <Sparkles size={12} className="text-sky-400" />
            Planos Corporativos
          </a>
          <a href="#faq" className="hover:text-white transition-colors flex items-center gap-1">
            <HelpCircle size={12} className="text-slate-400" />
            FAQ
          </a>
        </nav>

        {/* Action Buttons (Right) */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://wa.me/5519994656845?text=Ol%C3%A1!%20Gostaria%20de%20conversar%20sobre%20a%20infraestrutura%20da%20Parvus%20Intelligence%20para%20nossa%20opera%C3%A7%C3%A3o%20corporativa."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-all cursor-pointer"
          >
            <MessageCircle size={15} className="text-sky-400" />
            Atendimento Executivo
          </a>

          <button
            onClick={onEnter}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-black font-mono font-extrabold text-xs tracking-wider uppercase transition-all shadow-[0_0_25px_rgba(255,255,255,0.2)] hover:shadow-[0_0_35px_rgba(255,255,255,0.35)] cursor-pointer flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Acessar Plataforma</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            onClick={onEnter}
            className="px-3.5 py-1.5 rounded-lg bg-white text-black font-mono font-extrabold text-[11px] tracking-wider uppercase cursor-pointer shadow-md"
          >
            ACESSAR
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-white cursor-pointer"
            aria-label="Abrir Menu de Navegação"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden mt-3 pt-3 border-t border-white/[0.08] flex flex-col gap-2 font-mono text-xs text-slate-300 animate-in fade-in slide-in-from-top-2 duration-200">
          <a 
            href="#proposta" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg"
          >
            Visão Geral
          </a>
          <a 
            href="#demonstracao" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-sky-400"
          >
            Demonstração Interativa ESP32
          </a>
          <a 
            href="#o-que-e-entregue" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-slate-200"
          >
            Entregáveis Técnicos Auditados
          </a>
          <a 
            href="#como-funciona" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg"
          >
            Esteira Autônoma
          </a>
          <a 
            href="#casos-de-uso" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg"
          >
            Verticais Corporativas
          </a>
          <a 
            href="#planos" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-sky-400 font-bold"
          >
            Planos Corporativos & Governança
          </a>
          <a 
            href="#faq" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-slate-200"
          >
            Perguntas Frequentes (FAQ)
          </a>
          <a
            href="https://wa.me/5519994656845"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-lg text-sky-300 bg-sky-500/10 border border-sky-500/20 flex items-center gap-2 mt-1"
          >
            <MessageCircle size={14} />
            Atendimento Executivo: (19) 99465-6845
          </a>
        </div>
      )}

    </header>
  );
};
