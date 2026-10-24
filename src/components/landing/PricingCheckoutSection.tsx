import React from 'react';
import { Check, Zap, Sparkles, ShieldCheck, ArrowRight, MessageCircle, Clock, CreditCard, Lock, Building2, Layers, Cpu } from 'lucide-react';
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
    <section id="planos" className="py-28 bg-[#070A0F] text-white relative border-t border-white/[0.07]">
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-sky-500/[0.04] blur-[170px] pointer-events-none -z-10 rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-white/5 text-slate-300 border border-white/10 mb-4 backdrop-blur-xl">
            <Sparkles size={14} className="text-sky-400" />
            INFRAESTRUTURA CORPORATIVA DE SÍNTESE & ENGENHARIA
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Planos Corporativos & Governança B2B
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            Acelere sua operação de hardware com esteiras de código auditado, simulação virtual e soberania irrestrita para entrega a clientes finais.
          </p>
        </div>

        {/* Security & Checkout Strip */}
        <div className="max-w-4xl mx-auto mb-12 p-4 rounded-2xl liquid-glass flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-3 text-xs font-mono">
            <CreditCard size={18} className="text-sky-400 shrink-0" />
            <span className="text-slate-300">
              <strong>Checkout Transparente Corporativo (PIX & Cartão)</strong> — Ativação Imediata & Emissão de Nota Fiscal
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-sky-400 bg-sky-400/10 px-3 py-1 rounded-full border border-sky-400/20 shrink-0">
            <Lock size={12} />
            CONFORMIDADE PCI & CRIPTOGRAFIA 256-BIT
          </div>
        </div>

        {/* 3 Corporate Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch pt-2">
          
          {/* ================================================================= */}
          {/* CARD 1: STUDIO INTEGRADOR (R$ 1.290/MÊS)                           */}
          {/* ================================================================= */}
          <div className="bg-[#0E131D]/80 border border-white/[0.08] hover:border-white/20 rounded-3xl p-7 flex flex-col justify-between backdrop-blur-2xl transition-all shadow-xl hover:-translate-y-1">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-white/5 text-slate-300 border border-white/10">
                  1 ASSENTO DE ENGENHARIA
                </span>
                <span className="text-xs font-mono text-slate-400">Até 25 Gerações/mês</span>
              </div>

              <h3 className="text-2xl font-bold font-display text-white mb-2">
                Studio Integrador
              </h3>
              <p className="text-xs text-slate-400 mb-6 font-sans leading-relaxed">
                Para integradores de automação, projetistas de firmware e estúdios de desenvolvimento IoT.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.08]">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white">R$ 1.290</span>
                  <span className="text-xs text-slate-400 font-mono">/mês</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Esteira completa de código e simulação</span>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-300 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Até 25 gerações e revisões técnicas mensais</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>1 assento de engenharia dedicado</strong> com workspace unificado</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Esteira completa de firmware C++ para PlatformIO e ESP-IDF</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Esquemáticos elétricos auditados e simulação no Wokwi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Painéis locais de calibração via WebSerial API</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Servidores Docker conteinerizados com broker MQTT e SQL</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>100% de soberania sobre o código-fonte (zero royalties)</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Studio Integrador', value: 1290, type: 'plan_pro' });
                onOpenCheckout('plan_pro', 'Studio Integrador (R$ 1.290/mês)');
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/20 transition-all cursor-pointer flex items-center justify-center gap-2 hover:border-white/40"
            >
              <span>CONTRATAR STUDIO INTEGRADOR</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* ================================================================= */}
          {/* CARD 2: CORPORATE SQUAD (R$ 2.890/MÊS) — DESTAQUE LUXO             */}
          {/* ================================================================= */}
          <div className="bg-[#0E131D] border-2 border-white/30 hover:border-white/60 rounded-3xl p-7 flex flex-col justify-between backdrop-blur-2xl transition-all shadow-[0_0_50px_rgba(255,255,255,0.08)] relative transform lg:-translate-y-3">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-mono font-extrabold bg-white text-black shadow-xl tracking-wider whitespace-nowrap">
              MAIS ESCOLHIDO • 5 ASSENTOS DE ENGENHARIA
            </div>

            <div>
              <div className="flex items-center justify-between mb-4 mt-1">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20">
                  PADRÃO FÁBRICAS DE SOFTWARE & B2B
                </span>
                <Sparkles size={16} className="text-sky-400" />
              </div>

              <h3 className="text-2xl font-bold font-display text-white mb-2">
                Corporate Squad
              </h3>
              <p className="text-xs text-slate-300 mb-6 font-sans leading-relaxed">
                Para fábricas de software, integradores B2B de alto valor e equipes de engenharia em produção acelerada.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.12]">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white">R$ 2.890</span>
                  <span className="text-xs text-slate-400 font-mono">/mês</span>
                </div>
                <span className="text-[11px] font-mono text-sky-400 font-bold">Até 80 gerações com renovação mensal</span>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-200 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Até 80 gerações e revisões técnicas mensais</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>5 assentos de engenharia</strong> para colaboração de squad</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Manuais e documentação 100% White-Label</strong> (sem marca Parvus para entrega direta ao cliente)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Suporte a protocolos industriais avançados</strong> (Modbus RTU/TCP, CAN bus, WebSerial, LoRaWAN)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Esteira automatizada de código C++ PlatformIO e Wokwi livre de conflitos elétricos</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Pontes de telemetria industrial de alta taxa e containers Docker</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Prioridade máxima na fila do cluster de síntese neural</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Canal direto VIP de engenharia com SLA prioritário</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Corporate Squad', value: 2890, type: 'plan_agency' });
                onOpenCheckout('plan_agency', 'Corporate Squad (R$ 2.890/mês)');
              }}
              className="w-full py-4 px-4 rounded-xl bg-white hover:bg-slate-200 text-black font-mono text-xs font-extrabold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-[1.01]"
            >
              <Zap size={15} fill="black" />
              <span>ASSINAR CORPORATE SQUAD (R$ 2.890)</span>
            </button>
          </div>

          {/* ================================================================= */}
          {/* CARD 3: INDUSTRIAL ENTERPRISE (R$ 6.900/MÊS)                      */}
          {/* ================================================================= */}
          <div className="bg-[#0E131D]/80 border border-white/[0.08] hover:border-white/20 rounded-3xl p-7 flex flex-col justify-between backdrop-blur-2xl transition-all shadow-xl hover:-translate-y-1">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-white/5 text-slate-300 border border-white/10">
                  ASSENTOS ILIMITADOS DE P&D
                </span>
                <span className="text-xs font-mono text-slate-400">250 Gerações/mês</span>
              </div>

              <h3 className="text-2xl font-bold font-display text-white mb-2">
                Industrial Enterprise
              </h3>
              <p className="text-xs text-slate-400 mb-6 font-sans leading-relaxed">
                Para indústrias de manufatura, centros de pesquisa e desenvolvimento (P&D) e operações críticas.
              </p>

              <div className="mb-6 pb-6 border-b border-white/[0.08]">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white">R$ 6.900</span>
                  <span className="text-xs text-slate-400 font-mono">/mês</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">SLA dedicado de 1 hora e governança total</span>
              </div>

              <ul className="space-y-3.5 text-xs text-slate-300 font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>250 gerações e sínteses industriais completas por mês</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Assentos ilimitados para equipes de P&D</strong> e centros de pesquisa</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>Padronização de componentes homologados da indústria</strong> e bibliotecas proprietárias</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span><strong>SLA contratual dedicado com tempo de resposta de 1h</strong> com engenheiro sênior</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Governança corporativa, auditoria de segurança e contratos formais com NF-e</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Desenvolvimento de drivers customizados e pontes com SCADA, MES e ERP</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={15} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>Opções de implantação em Cloud Privada Dedicada ou On-Premise</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  trackInitiateCheckout({ title: 'Plano Industrial Enterprise', value: 6900, type: 'plan_enterprise' });
                  onOpenCheckout('plan_enterprise', 'Industrial Enterprise (R$ 6.900/mês)');
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/20 transition-all cursor-pointer flex items-center justify-center gap-2 hover:border-white/40"
              >
                <span>CONTRATAR INDUSTRIAL ENTERPRISE</span>
                <ArrowRight size={14} />
              </button>
              <a
                href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20solicitar%20uma%20proposta%20do%20plano%20Industrial%20Enterprise%20(R$%206.900)%20para%20nossa%20ind%C3%BAstria."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContact({ channel: 'WhatsApp', label: 'Enterprise Concierge' })}
                className="w-full py-2.5 px-4 rounded-xl bg-black/40 hover:bg-white/5 text-slate-300 hover:text-white font-mono text-xs font-bold border border-white/10 transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle size={14} className="text-sky-400" />
                <span>Atendimento Executivo Direto</span>
              </a>
            </div>
          </div>

        </div>

        {/* ================================================================= */}
        {/* MODELO HÍBRIDO: ENTRADA GRATUITA & COTA AVULSA SOB DEMANDA         */}
        {/* ================================================================= */}
        <div className="mt-16 pt-12 border-t border-white/[0.08]">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h3 className="text-xl sm:text-2xl font-bold font-display text-white mb-2">
              Não precisa de uma assinatura corporativa agora?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Experimente a síntese gratuitamente ou adquira cotas avulsas de projeto sob demanda para criar, revisar e exportar pacotes completos sem mensalidade recorrente.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Free Trial */}
            <div className="bg-[#0A0E17] border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20">
                    AVALIAÇÃO CONCEITUAL
                  </span>
                  <span className="text-xs font-mono text-slate-400">Gratuito</span>
                </div>
                <h4 className="text-lg font-bold text-white mb-1">Plano Free Trial</h4>
                <div className="text-2xl font-black text-white font-mono mb-3">R$ 0</div>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  1 geração inicial para testar o compilador e inspecionar os diagramas na tela. O download do pacote ZIP completo e revisões extras permanecem bloqueados.
                </p>
                <ul className="text-xs text-slate-300 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-slate-400 shrink-0" />
                    <span>1 geração conceitual para testar a qualidade do motor</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-slate-400 shrink-0" />
                    <span>Visualização do código e topologia de nós na tela</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={onSelectFree}
                className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold border border-white/10 transition-all cursor-pointer text-center"
              >
                TESTAR MOTOR GRATUITAMENTE
              </button>
            </div>

            {/* Cota Avulsa R$ 49 */}
            <div className="bg-[#0A0E17] border-2 border-emerald-500/40 rounded-2xl p-6 flex flex-col justify-between relative shadow-[0_0_30px_rgba(16,185,129,0.1)]">
              <div className="absolute -top-3 right-4 px-3 py-0.5 rounded-full text-[9px] font-mono font-black bg-emerald-400 text-black uppercase tracking-wider">
                MAIS POPULAR SOB DEMANDA
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    PAGAMENTO ÚNICO • SEM MENSALIDADE
                  </span>
                  <span className="text-xs font-mono text-emerald-400">6 Gerações + ZIP</span>
                </div>
                <h4 className="text-lg font-bold text-white mb-1">Cota Avulsa de Exportação e Revisão</h4>
                <div className="text-2xl font-black text-emerald-400 font-mono mb-3">
                  R$ 49,00 <span className="text-xs text-slate-400 font-normal">/ projeto</span>
                </div>
                <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                  Download completo liberado do pacote compactado (.ZIP) com firmware ESP32 PlatformIO, containers Docker e 6 gerações (3 de Hardware + 3 de Software) para refinamento técnico com margem saudável.
                </p>
                <ul className="text-xs text-slate-200 space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400 shrink-0" />
                    <span><strong>Exportação ZIP completa desbloqueada</strong> (sem paywall)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400 shrink-0" />
                    <span><strong>6 gerações completas:</strong> 3 Hardware/IoT + 3 Software</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400 shrink-0" />
                    <span>Firmware ESP32 C++ nativo, Wokwi, Docker e scripts 1-clique</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400 shrink-0" />
                    <span>Direitos comerciais 100% seus sem royalties</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => {
                  trackInitiateCheckout({ title: 'Cota Avulsa de Exportação e Revisão', value: 49, type: 'single_project_unlock' });
                  onOpenCheckout('single_project_unlock', 'Cota Avulsa de Exportação e Revisão (R$ 49,00)');
                }}
                className="w-full py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-mono text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg"
              >
                <Zap size={14} fill="black" />
                <span>COMPRAR COTA AVULSA (R$ 49,00)</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
