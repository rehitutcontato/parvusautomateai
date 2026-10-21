import React from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { ShieldCheck, MessageCircle, ExternalLink, HelpCircle } from 'lucide-react';

interface RvusFooterProps {
  onOpenTerms?: () => void;
}

export const RvusFooter: React.FC<RvusFooterProps> = ({ onOpenTerms }) => {
  return (
    <footer className="bg-[#020204] border-t border-white/[0.08] text-white py-14 px-4 sm:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.06] items-start">
          
          {/* Brand Info (Cols 1-5) */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <ParvusLogo size={32} glow={true} />
              <div>
                <span className="font-extrabold text-lg tracking-tight font-display text-white">
                  Parvus Intelligence
                </span>
                <span className="ml-2 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold">
                  O FUTURO DO HARDWARE
                </span>
              </div>
            </div>
            
            <p className="text-xs text-zinc-400 font-sans leading-relaxed max-w-sm">
              A 1ª Inteligência Artificial geradora de hardware do mundo. Do conceito e briefing ao circuito eletrônico, esquemático e firmware ESP32 nativo em C++ em minutos.
            </p>

            <div className="text-xs font-mono text-zinc-400">
              Ecossistema oficial: <a href="https://parvuspace.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline font-bold inline-flex items-center gap-1">parvuspace.com <ExternalLink size={11} /></a>
            </div>
          </div>

          {/* Quick Nav Links (Cols 6-8) */}
          <div className="md:col-span-3 space-y-3 font-mono text-xs">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
              NAVEGAÇÃO RÁPIDA
            </span>
            <ul className="space-y-2 text-zinc-400">
              <li><a href="#proposta" className="hover:text-amber-400 transition-colors">Visão Geral</a></li>
              <li><a href="#demonstracao" className="hover:text-amber-400 transition-colors">Demonstração Interativa</a></li>
              <li><a href="#o-que-e-entregue" className="hover:text-amber-400 transition-colors">O que é Entregue</a></li>
              <li><a href="#como-funciona" className="hover:text-amber-400 transition-colors">Como Funciona</a></li>
              <li><a href="#casos-de-uso" className="hover:text-amber-400 transition-colors">Casos de Uso</a></li>
              <li><a href="#planos" className="hover:text-amber-400 transition-colors">Planos & Preços</a></li>
              <li><a href="#faq" className="hover:text-amber-400 transition-colors">Perguntas Frequentes</a></li>
            </ul>
          </div>

          {/* Direct Contact (Cols 9-12) */}
          <div className="md:col-span-4 space-y-3 font-mono text-xs">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
              ATENDIMENTO & SUPORTE
            </span>
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] space-y-2">
              <div className="text-white font-bold">Pablo Pereira (Fundador & Arquiteto)</div>
              <div className="text-xs text-zinc-400 font-sans">
                Dúvidas técnicas sobre geração de firmware, projetos corporativos ou aquisição de cotas.
              </div>
              <a
                href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20conversar%20sobre%20a%20Parvus%20Intelligence."
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25D366] hover:underline flex items-center gap-1.5 pt-1 font-bold"
              >
                <MessageCircle size={14} />
                WhatsApp Oficial: (19) 99465-6845
              </a>
              <div className="text-[11px] text-zinc-400 pt-1 border-t border-white/[0.04]">
                São Paulo, Brasil • Atendimento em Português e Inglês
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Sovereignty & Legal Notice */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2 text-zinc-300">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>
              <strong>SOBERANIA DE CÓDIGO:</strong> 100% da propriedade intelectual e do código-fonte gerado pertence exclusivamente ao usuário para uso comercial e acadêmico irrestrito.
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            {onOpenTerms && (
              <button 
                onClick={onOpenTerms}
                className="hover:text-white transition-colors cursor-pointer underline"
              >
                Termos de Uso & Propriedade
              </button>
            )}
            <span>© {new Date().getFullYear()} Parvus Intelligence</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
