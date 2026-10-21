import React, { useState, useEffect } from 'react';
import { 
  Zap, ArrowRight, ShieldCheck, Sparkles, Terminal, CheckCircle2, 
  MessageCircle, ExternalLink, Cpu, Code2, Database, Lock, Layers,
  Play, FileCode, Check, HelpCircle
} from 'lucide-react';
import { RvusHeader } from './landing/RvusHeader';
import { BlackHoleCanvas } from './landing/BlackHoleCanvas';
import { RealOutputSection } from './landing/RealOutputSection';
import { HowItWorksSection } from './landing/HowItWorksSection';
import { UseCasesSection } from './landing/UseCasesSection';
import { FaqSection } from './landing/FaqSection';
import { FinalCtaSection } from './landing/FinalCtaSection';
import { AntiSlopPhilosophySection } from './landing/AntiSlopPhilosophySection';
import { Esp32ScrollStage } from './landing/Esp32ScrollStage';
import { DigitalTwinTelemetry } from './landing/DigitalTwinTelemetry';
import { MarketInvestorsSection } from './landing/MarketInvestorsSection';
import { PricingCheckoutSection } from './landing/PricingCheckoutSection';
import { FounderEditorialSection } from './landing/FounderEditorialSection';
import { InvestorProposalTerminal } from './landing/InvestorProposalTerminal';
import { RvusFooter } from './landing/RvusFooter';
import { PixCheckoutModal } from './modals/PixCheckoutModal';
import { TermsOfUseModal } from './modals/TermsOfUseModal';
import { supabase } from '../lib/supabase';
import { trackViewContent } from '../lib/metaPixel';

interface LandingPageProps {
  onEnter: () => void;
}

export function LandingPage({ onEnter }: LandingPageProps) {
  useEffect(() => {
    trackViewContent('Landing Page Parvus Intelligence', 'Plataforma IoT RVUS 4.0');
  }, []);

  const [showTermsModal, setShowTermsModal] = useState(false);
  const [pixModal, setPixModal] = useState<{
    isOpen: boolean;
    type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
    title: string;
  }>({
    isOpen: false,
    type: 'plan_pro',
    title: ''
  });

  const [userProfile, setUserProfile] = useState<{ name: string; email: string; id: string }>({
    name: '',
    email: '',
    id: ''
  });

  // Carrega sessão atual para checkout
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUserProfile({
          name: session.user.user_metadata?.nome || session.user.email?.split('@')[0] || 'Usuário',
          email: session.user.email || '',
          id: session.user.id || ''
        });
      }
    });
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#030305] text-[#F1F5F9] font-sans overflow-x-hidden selection:bg-amber-500/20 selection:text-amber-300 relative">
      
      {/* Header Fixo de Navegação */}
      <RvusHeader onEnter={onEnter} />

      {/* ===================================================================== */}
      {/* 1. PRIMEIRA DOBRA (HERO): PROPOSTA DE VALOR & CONVERSÃO IMEDIATA     */}
      {/* ===================================================================== */}
      <section id="proposta" className="relative min-h-screen w-full flex flex-col justify-between pt-28 pb-12 px-4 sm:px-8 overflow-hidden z-10">
        
        {/* Fundo Cinematográfico Interativo */}
        <BlackHoleCanvas className="z-0 opacity-90" />

        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-gradient-to-b from-amber-500/15 via-orange-600/5 to-transparent blur-[160px] pointer-events-none -z-1" />

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center my-auto py-8">
          
          {/* Badge de Nomenclatura e Relação de Marcas */}
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-black/60 border border-amber-500/30 backdrop-blur-xl text-[10px] sm:text-xs font-mono tracking-wider text-amber-400 mb-6 w-fit shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
            <span className="truncate">
              ⚡ PARVUS INTELLIGENCE // O FUTURO DO HARDWARE // A 1ª IA GERADORA DE HARDWARE
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Coluna Esquerda: Comunicação Comercial & CTAs (7 cols) */}
            <div className="lg:col-span-7">
              {/* Título Principal Marcante e Chamativo */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12] font-display mb-6">
                O Futuro do Hardware.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200 drop-shadow-[0_0_30px_rgba(245,158,11,0.4)]">
                  A 1ª IA Geradora de Hardware
                </span>
                {' '}do Mundo.
              </h1>

              {/* Subtítulo com Resultado Concreto */}
              <p className="text-sm sm:text-base lg:text-lg text-zinc-300 leading-relaxed font-sans font-normal mb-8 max-w-2xl">
                A <strong>Parvus Intelligence</strong> é o motor autônomo que revoluciona a engenharia eletrônica e mecatrônica: transforme seus requisitos em <strong>esquemáticos elétricos</strong>, circuitos simulados no Wokwi, <strong>firmware C++ nativo para ESP32</strong> e microsserviço de telemetria em menos de 2 minutos. 100% de soberania sobre o código gerado.
              </p>

              {/* 3 Benefícios Concretos em Destaque */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                <div className="p-3.5 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-md">
                  <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold mb-1">
                    <Cpu size={15} />
                    <span>Firmware ESP32</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    C++ nativo pronto para compilar no PlatformIO e Arduino IDE.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-md">
                  <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold mb-1">
                    <Layers size={15} />
                    <span>Conexões & Wokwi</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Pinagem auditada sem risco de curto com diagrama esquemático.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-md">
                  <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold mb-1">
                    <Database size={15} />
                    <span>Backend & SQL</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Servidor Node.js, broker MQTT e inicializador local 1-clique.
                  </p>
                </div>
              </div>

              {/* Botões de Ação Principal & Secundária */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-6">
                <button
                  onClick={onEnter}
                  className="px-7 py-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-[0_0_35px_rgba(245,158,11,0.45)] hover:shadow-[0_0_50px_rgba(245,158,11,0.65)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Zap size={16} fill="currentColor" />
                  <span>Gerar meu primeiro projeto</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  onClick={() => scrollToSection('como-funciona')}
                  className="px-6 py-4 rounded-xl bg-[#0C0D14]/80 hover:bg-white/10 text-white font-mono text-xs sm:text-sm font-bold border border-white/15 backdrop-blur-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Ver como funciona</span>
                  <ArrowRight size={14} className="text-zinc-400" />
                </button>
              </div>

              {/* Informação transparente de degustação */}
              <div className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                <span>Free Trial disponível com 1 geração de teste sem cartão.</span>
              </div>
            </div>

            {/* Coluna Direita: Demonstração Visual Real da Interface do RVUS (5 cols) */}
            <div className="lg:col-span-5">
              <div className="bg-[#0C0D14]/95 border border-white/[0.12] hover:border-amber-500/40 rounded-3xl p-5 sm:p-6 backdrop-blur-2xl shadow-2xl relative transition-all">
                
                {/* Header da Janela de Demonstração */}
                <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08] mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    <span className="text-[11px] font-mono text-zinc-400 font-bold ml-1.5">
                      rvus-orchestrator.cpp
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    SÍNTESE ATIVA
                  </span>
                </div>

                {/* Card de Exemplo de Briefing de Entrada */}
                <div className="mb-4 p-3 rounded-xl bg-black/50 border border-white/[0.06]">
                  <div className="text-[10px] font-mono text-amber-400 font-bold uppercase mb-1">
                    Exemplo de Requisição (Briefing):
                  </div>
                  <p className="text-xs font-sans text-zinc-300 italic">
                    "Estação meteorológica e irrigação com ESP32, sensor DHT22 no pino GPIO4, relé na GPIO23 e display OLED I2C."
                  </p>
                </div>

                {/* Trecho Real de Saída Gerada */}
                <div className="p-3.5 rounded-xl bg-black/80 font-mono text-[11px] text-zinc-300 space-y-1.5 mb-4 border border-white/[0.05] overflow-hidden">
                  <div className="text-cyan-400">#include &lt;WiFi.h&gt;</div>
                  <div className="text-cyan-400">#include &lt;PubSubClient.h&gt;</div>
                  <div className="text-zinc-400">// Pinagem auditada pelo RVUS 4.0:</div>
                  <div><span className="text-amber-400 font-bold">#define</span> PIN_DHT 4</div>
                  <div><span className="text-amber-400 font-bold">#define</span> PIN_RELAY 23</div>
                  <div className="text-emerald-400">// Conexão MQTT e Telemetria ativa</div>
                  <div>mqtt.publish(<span className="text-orange-300">"telemetria/estufa"</span>, payload);</div>
                </div>

                {/* Arquivos Gerados com 1-Clique */}
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <FileCode size={13} className="text-amber-400" />
                    <span>firmware.cpp</span>
                    <span className="text-zinc-600">•</span>
                    <span>wokwi.json</span>
                    <span className="text-zinc-600">•</span>
                    <span>server.js</span>
                  </div>
                  <button
                    onClick={onEnter}
                    className="text-amber-400 hover:text-amber-300 font-bold cursor-pointer"
                  >
                    Testar -&gt;
                  </button>
                </div>

              </div>
            </div>

          </div>

        </div>

        {/* Faixa Inferior de Soberania de Código */}
        <div className="relative z-10 max-w-7xl mx-auto w-full pt-4 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-xs font-mono text-zinc-400 bg-black/40 backdrop-blur-md px-4 py-3 rounded-2xl">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <ShieldCheck size={16} className="shrink-0" />
            <span>100% DA PROPRIEDADE INTELECTUAL PERTENCE A VOCÊ: CÓDIGO NATIVO C++ E NODE.JS SEM ROYALTIES.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span>ZERO LOCK-IN</span>
            <span>•</span>
            <span>EXPORTAÇÃO .ZIP COMPLETA</span>
            <span>•</span>
            <span>SIMULADOR WOKWI</span>
          </div>
        </div>

      </section>

      {/* ===================================================================== */}
      {/* 2. DEMONSTRAÇÃO REAL: SCROLL-STAGE INTERATIVO DO ESP32                */}
      {/* ===================================================================== */}
      <div id="demonstracao">
        <Esp32ScrollStage 
          onUnlockHardware={() => scrollToSection('planos')} 
        />
      </div>

      {/* ===================================================================== */}
      {/* 2.1 TELEMETRIA AO VIVO & GÊMEO DIGITAL INTERATIVO                    */}
      {/* ===================================================================== */}
      <DigitalTwinTelemetry 
        onUnlockPlan={() => scrollToSection('planos')} 
      />

      {/* ===================================================================== */}
      {/* 3. O QUE É ENTREGUE: ARQUIVOS REAIS E ESTRUTURA DO PROJETO .ZIP       */}
      {/* ===================================================================== */}
      <RealOutputSection onStartProject={onEnter} />

      {/* ===================================================================== */}
      {/* 4. COMO FUNCIONA: FLUXO TRANSPARENTE EM 3 ETAPAS                      */}
      {/* ===================================================================== */}
      <HowItWorksSection onStart={onEnter} />

      {/* ===================================================================== */}
      {/* 5. CASOS DE USO: ESTUDANTES, MAKERS, DEVS E ENGENHARIA                */}
      {/* ===================================================================== */}
      <UseCasesSection onSelectAudience={onEnter} />

      {/* ===================================================================== */}
      {/* 6. FILOSOFIA TÉCNICA ANTI-SLOP (REPOSICIONADA COM ELEGÂNCIA)          */}
      {/* ===================================================================== */}
      <AntiSlopPhilosophySection 
        onExploreHardware={() => scrollToSection('demonstracao')} 
      />

      {/* ===================================================================== */}
      {/* 7. PLANOS E PREÇOS: TRANSPARÊNCIA DE COTAS, AVULSO E ASSINATURAS     */}
      {/* ===================================================================== */}
      <PricingCheckoutSection 
        onSelectFree={onEnter}
        onOpenCheckout={(type, title) => setPixModal({ isOpen: true, type, title })}
      />

      {/* ===================================================================== */}
      {/* 8. PERGUNTAS FREQUENTES (FAQ COMPLETO & FACTUAL)                      */}
      {/* ===================================================================== */}
      <FaqSection onStartProject={onEnter} />

      {/* ===================================================================== */}
      {/* 9. PERFIL INSTITUCIONAL: LIDERANÇA & MESA DE INVESTIMENTO / B2B       */}
      {/* ===================================================================== */}
      <FounderEditorialSection />
      <MarketInvestorsSection />
      <InvestorProposalTerminal />

      {/* ===================================================================== */}
      {/* 10. CHAMADA FINAL (FINAL CTA)                                         */}
      {/* ===================================================================== */}
      <FinalCtaSection onStart={onEnter} />

      {/* ===================================================================== */}
      {/* 11. RODAPÉ INSTITUCIONAL (FOOTER)                                     */}
      {/* ===================================================================== */}
      <RvusFooter onOpenTerms={() => setShowTermsModal(true)} />

      {/* Modal de Checkout Integrado (PIX e Mercado Pago) */}
      <PixCheckoutModal
        isOpen={pixModal.isOpen}
        onClose={() => setPixModal(prev => ({ ...prev, isOpen: false }))}
        type={pixModal.type}
        projectTitle={pixModal.title}
        onSuccess={() => {
          setPixModal(prev => ({ ...prev, isOpen: false }));
          onEnter();
        }}
      />

      {/* Modal de Termos de Uso e Soberania Legal */}
      <TermsOfUseModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

    </div>
  );
}
