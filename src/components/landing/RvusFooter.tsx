import React from 'react';
import { ParvusLogo } from '../common/ParvusLogo';
import { ShieldCheck, MessageCircle, ExternalLink, HelpCircle } from 'lucide-react';

interface RvusFooterProps {
  onOpenTerms?: () => void;
}

export const RvusFooter: React.FC<RvusFooterProps> = ({ onOpenTerms }) => {
  return (
    <footer className="bg-[#05070B] border-t border-white/[0.08] text-white py-16 px-4 sm:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.06] items-start">
          
          {/* Brand Info (Cols 1-5) */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <ParvusLogo size={34} glow={true} />
              <div>
                <span className="font-extrabold text-lg tracking-tight font-display text-white">
                  Parvus Intelligence
                </span>
                <span className="ml-2 text-[10px] font-mono px-2 py-0.5 rounded bg-sky-400/10 border border-sky-400/20 text-sky-300 font-bold">
                  ENGENHARIA EMBARCADA & IOT
                </span>
              </div>
            </div>
            
            <p className="text-xs text-slate-400 font-sans leading-relaxed max-w-sm">
              Infraestrutura autônoma de engenharia de firmware e aceleração de sistemas ciberfísicos para indústrias, fábricas de software, centros de P&D e integradores B2B de alto valor.
            </p>

            <div className="text-xs font-mono text-slate-400">
              Ecossistema corporativo: <a href="https://parvuspace.com" target="_blank" rel="noopener noreferrer" className="text-slate-200 hover:text-white underline font-bold inline-flex items-center gap-1">parvuspace.com <ExternalLink size={11} /></a>
            </div>
          </div>

          {/* Quick Nav Links (Cols 6-8) */}
          <div className="md:col-span-3 space-y-3 font-mono text-xs">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              NAVEGAÇÃO CORPORATIVA
            </span>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#proposta" className="hover:text-white transition-colors">Visão Geral</a></li>
              <li><a href="#demonstracao" className="hover:text-white transition-colors">Demonstração Interativa</a></li>
              <li><a href="#o-que-e-entregue" className="hover:text-white transition-colors">Entregáveis Técnicos</a></li>
              <li><a href="#como-funciona" className="hover:text-white transition-colors">Esteira Autônoma</a></li>
              <li><a href="#casos-de-uso" className="hover:text-white transition-colors">Verticais B2B</a></li>
              <li><a href="#planos" className="hover:text-white transition-colors">Planos & Governança</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">Perguntas Frequentes</a></li>
              <li><a href="#investidores" className="hover:text-white transition-colors">Mesa de Investidores</a></li>
            </ul>
          </div>

          {/* Direct Contact (Cols 9-12) */}
          <div className="md:col-span-4 space-y-3 font-mono text-xs">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              ATENDIMENTO EXECUTIVO & SUPORTE B2B
            </span>
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.06] space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pablo-pereira.jpg"
                  alt="Pablo Pereira"
                  className="w-11 h-11 rounded-full object-cover object-top border-2 border-sky-400/40 shadow-md shrink-0"
                />
                <div>
                  <div className="text-white font-bold leading-tight">Pablo Pereira</div>
                  <div className="text-[10px] text-sky-400 font-mono">Fundador &amp; Arquiteto Chefe</div>
                </div>
              </div>
              <div className="text-xs text-slate-400 font-sans">
                Atendimento consultivo sobre esteiras de firmware industrial, homologação de componentes e contratos sob medida.
              </div>
              <a
                href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20conversar%20sobre%20a%20infraestrutura%20da%20Parvus%20Intelligence%20para%20nossa%20opera%C3%A7%C3%A3o%20corporativa."
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:underline flex items-center gap-1.5 pt-1 font-bold"
              >
                <MessageCircle size={14} />
                WhatsApp Executivo: (19) 99465-6845
              </a>
              <div className="text-[11px] text-slate-400 pt-1 border-t border-white/[0.04]">
                São Paulo, Brasil • Atendimento Bilíngue (Português &amp; English)
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Sovereignty & Legal Notice */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2 text-slate-300">
            <ShieldCheck size={16} className="text-sky-400 shrink-0" />
            <span>
              <strong>SOBERANIA DE CÓDIGO:</strong> 100% da propriedade intelectual e do código-fonte gerado pertence exclusivamente ao contratante para exploração comercial, industrial e proprietária irrestrita.
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            {onOpenTerms && (
              <button 
                onClick={onOpenTerms}
                className="hover:text-white transition-colors cursor-pointer underline"
              >
                Termos de Uso & Propriedade Intelectual
              </button>
            )}
            <span>© {new Date().getFullYear()} Parvus Intelligence. Todos os direitos reservados.</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
