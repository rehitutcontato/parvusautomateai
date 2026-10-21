import React from 'react';
import { Check, Zap, Sparkles, ShieldCheck, ArrowRight, MessageCircle, Clock, CreditCard, Lock } from 'lucide-react';
import { trackInitiateCheckout, trackLead, trackContact, trackCustomEvent } from '../../lib/metaPixel';

interface PricingCheckoutSectionProps {
  onSelectFree: () => void;
  onOpenCheckout: (type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => void;
}

export const PricingCheckoutSection: React.FC<PricingCheckoutSectionProps> = ({
  onSelectFree,
  onOpenCheckout,
}) => {
  return (
    <section id="planos" className="py-24 bg-[#030305] text-white relative border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
            <Sparkles size={14} />
            INFRAESTRUTURA DE PREÇOS & COMPILAÇÃO DEDICADA
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Planos, Preços & Checkout Instantâneo
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            Escolha o nível de soberania tecnológica ideal para seu laboratório, operação de engenharia ou escritório de desenvolvimento.
          </p>
        </div>

        {/* Top Banner: Checkout Transparente Mercado Pago */}
        <div className="max-w-4xl mx-auto mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-amber-500/10 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left backdrop-blur-xl">
          <div className="flex items-center gap-2.5 text-xs font-mono">
            <CreditCard size={16} className="text-emerald-400 shrink-0" />
            <span className="text-zinc-200">
              <strong>Checkout Transparente Mercado Pago (PIX & Cartão)</strong> — Aprovação e Liberação em Segundos
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 shrink-0">
            <Lock size={12} />
            SSL 256-BIT ENCRYPTED
          </div>
        </div>

        {/* Notice of Monthly Quota Lifecycle */}
        <div className="max-w-4xl mx-auto mb-14 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center gap-2 text-xs font-mono text-amber-300 text-center">
          <Clock size={14} className="shrink-0" />
          <span>
            <strong>AVISO DE CICLO:</strong> Os tokens e cotas de geração possuem ciclo mensal e expiram ao final do período vigente, assegurando alocação dedicada de GPU nos clusters Gemini & NVIDIA.
          </span>
        </div>

        {/* 4 Cards Grid Side-by-Side on Desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch pt-4">
          
          {/* ================================================================= */}
          {/* CARD 1: FREE TRIAL                                                */}
          {/* ================================================================= */}
          <div className="bg-[#0C0D14]/85 border border-white/[0.08] hover:border-white/20 rounded-3xl p-6 flex flex-col justify-between backdrop-blur-xl transition-all shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/10 text-zinc-300 border border-white/10">
                  1 Geração
                </span>
                <span className="text-xs font-mono text-zinc-500">Degustação</span>
              </div>

              <h3 className="text-xl font-bold font-display text-white mb-1">
                Free Trial
              </h3>
              <p className="text-xs text-zinc-400 mb-6 font-sans">
                Degustação inicial para conhecer o motor neural.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.06]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold font-mono text-white">R$ 0</span>
                  <span className="text-xs text-zinc-400 font-mono">/grátis</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-500">Sem necessidade de cartão</span>
              </div>

              <ul className="space-y-3 text-xs text-zinc-300 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>1 geração de teste de software ou IoT</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Acesso ao catálogo de templates básicos</span>
                </li>
                <li className="flex items-start gap-2.5 text-zinc-400">
                  <Lock size={14} className="text-amber-500/80 shrink-0 mt-0.5" />
                  <span>Preview de código limitado a 15 linhas (Paywall)</span>
                </li>
                <li className="flex items-start gap-2.5 text-zinc-400">
                  <Lock size={14} className="text-amber-500/80 shrink-0 mt-0.5" />
                  <span>Exportação ZIP e Gêmeo Digital bloqueados até ativação</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                trackLead({ category: 'Pricing Free Trial' });
                trackCustomEvent('ClickFreeTrialCTA', { content_name: 'Free Trial CTA' });
                onSelectFree();
              }}
              className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/15 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              CRIAR CONTA GRÁTIS
              <ArrowRight size={14} />
            </button>
          </div>

          {/* ================================================================= */}
          {/* CARD 2: PASSE PROJETO AVULSO (R$ 97)                              */}
          {/* ================================================================= */}
          <div className="bg-[#0C0D14]/85 border border-cyan-500/30 hover:border-cyan-400/60 rounded-3xl p-6 flex flex-col justify-between backdrop-blur-xl transition-all shadow-xl relative">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  PAGAMENTO ÚNICO • SEM MENSALIDADE
                </span>
                <span className="text-xs font-mono text-cyan-400 font-bold">Avulso</span>
              </div>

              <h3 className="text-xl font-bold font-display text-white mb-1">
                Passe Projeto Avulso
              </h3>
              <p className="text-xs text-zinc-400 mb-6 font-sans">
                Para entregar um sistema ou hardware pontual sem assinatura recorrente.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.06]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold font-mono text-cyan-400">R$ 97</span>
                  <span className="text-xs text-zinc-400 font-mono">/único</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400">Código e ZIP desbloqueados para sempre</span>
              </div>

              <ul className="space-y-3 text-xs text-zinc-300 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>Download do código-fonte 100% completo</strong> (sem paywall)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>Firmware ESP32 C++ nativo</strong> + Diagrama Wokwi JSON</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span>Backend Node.js, Broker MQTT, Docker e Banco SQL DDL</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span>Lançador executável 1-clique para Windows (.bat) e Linux</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span>1 cota para nova geração válida dentro do mês de aquisição</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>100% seus direitos comerciais:</strong> venda ou licencie sem royalties</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                trackInitiateCheckout({ title: 'Passe Projeto Avulso', value: 97, type: 'single_project_unlock' });
                onOpenCheckout('single_project_unlock', 'Passe Projeto Avulso');
              }}
              className="w-full py-3 px-4 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-black font-mono text-xs font-bold border border-cyan-500/40 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/10"
            >
              ADQUIRIR COTA (R$ 97)
              <ArrowRight size={14} />
            </button>
          </div>

          {/* ================================================================= */}
          {/* CARD 3: PLANO PRO MAKER (R$ 297/MÊS) — DESTAQUE ESMERALDA         */}
          {/* ================================================================= */}
          <div className="bg-gradient-to-b from-emerald-500/15 via-[#0C0D14] to-[#0C0D14] border-2 border-emerald-400 rounded-3xl p-6 flex flex-col justify-between backdrop-blur-xl transition-all shadow-[0_0_40px_rgba(16,185,129,0.25)] relative transform lg:-translate-y-2">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-emerald-400 text-black shadow-md tracking-wider whitespace-nowrap">
              MAIS POPULAR • RECOMENDADO // 25 Gerações/mês
            </div>

            <div>
              <div className="flex items-center justify-between mb-3 mt-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Makers & Devs
                </span>
                <Sparkles size={14} className="text-emerald-400" />
              </div>

              <h3 className="text-xl font-bold font-display text-white mb-1">
                Plano Pro Maker
              </h3>
              <p className="text-xs text-zinc-300 mb-6 font-sans">
                A máquina definitiva para desenvolvedores e makers profissionais.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.08]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold font-mono text-emerald-400">R$ 297</span>
                  <span className="text-xs text-zinc-400 font-mono">/mês</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-500">25 gerações com renovação mensal</span>
              </div>

              <ul className="space-y-3 text-xs text-zinc-200 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>25 gerações completas por mês</strong> (tokens expiram mensalmente)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Desbloqueio e download ilimitado de todos os projetos</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Gêmeo Digital, Monitor IoT & Emulador Serial</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Wokwi Simulator integrado + PlatformIO C++</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Exportação ZIP 1-clique com banco nativo, .bat, Docker & Mosquitto</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Suporte técnico via e-mail prioritário</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Pro Maker', value: 297, type: 'plan_pro' });
                onOpenCheckout('plan_pro', 'Plano Pro Maker');
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-extrabold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(16,185,129,0.4)]"
            >
              <Zap size={15} fill="currentColor" />
              ASSINAR PRO MAKER (R$ 297)
            </button>
          </div>

          {/* ================================================================= */}
          {/* CARD 4: PLANO BUSINESS / AGENCY & B2B (R$ 897/MÊS) — OURO/ÂMBAR    */}
          {/* ================================================================= */}
          <div className="bg-gradient-to-b from-amber-500/15 via-[#0C0D14] to-[#0C0D14] border-2 border-amber-400/70 hover:border-amber-400 rounded-3xl p-6 flex flex-col justify-between backdrop-blur-xl transition-all shadow-[0_0_35px_rgba(245,158,11,0.2)] relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-amber-400 text-black shadow-md tracking-wider whitespace-nowrap">
              WHITE-LABEL & B2B // 150 Gerações/mês
            </div>

            <div>
              <div className="flex items-center justify-between mb-3 mt-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Agências & Indústria
                </span>
                <ShieldCheck size={14} className="text-amber-400" />
              </div>

              <h3 className="text-xl font-bold font-display text-white mb-1">
                Plano Business / Agency & B2B
              </h3>
              <p className="text-xs text-zinc-300 mb-6 font-sans">
                Para integradores, escritórios e fábricas de software e hardware.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.08]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold font-mono text-amber-400">R$ 897</span>
                  <span className="text-xs text-zinc-400 font-mono">/mês</span>
                </div>
                <span className="text-[10px] font-mono text-amber-500">150 gerações com renovação mensal</span>
              </div>

              <ul className="space-y-3 text-xs text-zinc-200 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>150 gerações completas por mês</strong> (tokens com renovação mensal)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>Modo Agência White-label</strong> (sem marca Rvus/Parvus)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>Exportação com branding personalizado para seus clientes</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>Prioridade máxima no cluster de IA (Nemotron & Gemini)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>Suporte VIP direto via WhatsApp com Pablo</strong> (19 99465-6845)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>Consultoria de arquitetura para hardware e software</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  trackInitiateCheckout({ title: 'Plano Business / Agency & B2B', value: 897, type: 'plan_agency' });
                  onOpenCheckout('plan_agency', 'Plano Business / Agency & B2B');
                }}
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-extrabold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.3)]"
              >
                ASSINAR BUSINESS (PIX / CARTÃO • R$ 897)
              </button>
              <a
                href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20assinar%20o%20Plano%20Business%20da%20Rvus%20(R$%20897)%20e%20falar%20diretamente%20com%20voc%C3%AA."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContact({ channel: 'WhatsApp', label: 'Plano Business VIP' })}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-mono text-xs font-bold border border-white/10 transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle size={14} className="text-[#25D366]" />
                WhatsApp com Pablo (19 99465-6845)
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
