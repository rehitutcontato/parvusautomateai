import React, { useState } from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { MessageCircle, ArrowRight, Menu, X, Sparkles, HelpCircle } from 'lucide-react';

interface RvusHeaderProps {
  onEnter: () => void;
}

export const RvusHeader: React.FC<RvusHeaderProps> = ({ onEnter }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#030305]/85 backdrop-blur-2xl border-b border-white/[0.08] px-4 sm:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & Commercial Hierarchy */}
        <a href="#" className="flex items-center gap-3 group">
          <ParvusLogo size={34} glow={true} />
          <div>
            <div className="font-extrabold text-base tracking-tight font-display text-white flex items-center gap-2 leading-none">
              <span>Parvus Intelligence</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                IA DE HARDWARE
              </span>
            </div>
            <div className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase mt-1">
              O Futuro do Hardware &amp; Engenharia IoT
            </div>
          </div>
        </a>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-mono text-zinc-300">
          <a href="#proposta" className="hover:text-amber-400 transition-colors">
            Visão Geral
          </a>
          <a href="#demonstracao" className="hover:text-cyan-400 transition-colors">
            Demonstração
          </a>
          <a href="#o-que-e-entregue" className="hover:text-amber-400 transition-colors">
            O que é Entregue
          </a>
          <a href="#como-funciona" className="hover:text-zinc-100 transition-colors">
            Como Funciona
          </a>
          <a href="#casos-de-uso" className="hover:text-zinc-100 transition-colors">
            Casos de Uso
          </a>
          <a href="#planos" className="hover:text-amber-400 transition-colors font-bold text-white flex items-center gap-1">
            <Sparkles size={12} className="text-amber-400" />
            Planos & Preços
          </a>
          <a href="#faq" className="hover:text-zinc-100 transition-colors flex items-center gap-1">
            <HelpCircle size={12} className="text-zinc-400" />
            FAQ
          </a>
        </nav>

        {/* Action Buttons (Right) */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://wa.me/5519994656845?text=Ol%C3%A1!%20Gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20Parvus%20Intelligence%20e%20o%20RVUS%204.0."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-all cursor-pointer"
          >
            <MessageCircle size={15} className="text-[#25D366]" />
            Dúvidas no WhatsApp
          </a>

          <button
            onClick={onEnter}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-black font-mono font-extrabold text-xs tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] cursor-pointer flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Gerar Projeto</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            onClick={onEnter}
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-black font-mono font-extrabold text-[11px] tracking-wider uppercase cursor-pointer shadow-md"
          >
            COMEÇAR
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
        <div className="xl:hidden mt-3 pt-3 border-t border-white/[0.08] flex flex-col gap-2 font-mono text-xs text-zinc-300 animate-in fade-in slide-in-from-top-2 duration-200">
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
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-cyan-400"
          >
            Demonstração Interativa ESP32
          </a>
          <a 
            href="#o-que-e-entregue" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-amber-400"
          >
            O que é Entregue (Arquivos)
          </a>
          <a 
            href="#como-funciona" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg"
          >
            Como Funciona
          </a>
          <a 
            href="#casos-de-uso" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg"
          >
            Casos de Uso
          </a>
          <a 
            href="#planos" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-amber-400 font-bold"
          >
            Planos & Preços
          </a>
          <a 
            href="#faq" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg text-zinc-200"
          >
            Perguntas Frequentes (FAQ)
          </a>
          <a 
            href="#fundador" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 px-3 hover:bg-white/5 rounded-lg"
          >
            Sobre a Marca & Fundador
          </a>
          <a
            href="https://wa.me/5519994656845"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-lg text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 mt-1"
          >
            <MessageCircle size={14} />
            Suporte via WhatsApp: (19) 99465-6845
          </a>
        </div>
      )}

    </header>
  );
};
