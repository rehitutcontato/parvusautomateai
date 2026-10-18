import React, { useState, useEffect } from 'react';
import { 
  Zap, ArrowRight, ShieldCheck, Sparkles, Terminal, CheckCircle2, 
  MessageCircle, ExternalLink, Cpu, Code2, Database, Lock
} from 'lucide-react';
import { RvusHeader } from './landing/RvusHeader';
import { BlackHoleCanvas } from './landing/BlackHoleCanvas';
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
    trackViewContent('Landing Page RVUS 4.0', 'Hardware & Software IoT');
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

  // Fetch current session if available to enrich checkout messages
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
      
      {/* Frosted Glass Navigation Bar */}
      <RvusHeader onEnter={onEnter} />

      {/* ===================================================================== */}
      {/* PRIMEIRA SEÇÃO: HERO & O BURACO NEGRO INTERATIVO (100vh)              */}
      {/* ===================================================================== */}
      <section className="relative min-h-screen w-full flex flex-col justify-between pt-28 pb-10 px-4 sm:px-8 overflow-hidden z-10">
        
        {/* Interactive High-Performance HTML5 Black Hole Canvas in Background */}
        <BlackHoleCanvas className="z-0 opacity-95" />

        {/* Ambient Top Glow Overlay */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-amber-500/10 via-orange-600/5 to-transparent blur-[160px] pointer-events-none z-1" />

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
          
          {/* Top Monospace Badge with Pulsing Green Dot */}
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-black/60 border border-amber-500/30 backdrop-blur-xl text-[10px] sm:text-xs font-mono tracking-wider text-amber-400 mb-5 w-fit shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
            <span className="truncate">
              ⚡ RVUS 4.0 // ENGENHARIA DE SOFTWARE &amp; IOT INDUSTRIAL // ESP32 READY
            </span>
          </div>

          {/* Monumental Headline with Balanced Scale & Extreme Impact */}
          <div className="max-w-4xl mb-5">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.18] font-display">
              Da sua ideia ao{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
                projeto IoT
              </span>
              {' '}e firmware ESP32.
              <span className="block text-zinc-200 font-semibold text-lg sm:text-2xl lg:text-3xl mt-2 sm:mt-3 leading-snug">
                Gere firmware C++ nativo, diagrama de ligação e arquivos do projeto em um único fluxo assistido por IA.
              </span>
            </h1>
          </div>

          {/* Explanatory Subheadline */}
          <div className="max-w-2xl mb-8">
            <p className="text-xs sm:text-base text-zinc-300/90 leading-relaxed font-sans font-normal">
              Projetado para engenheiros, makers e desenvolvedores: transforme requisitos técnicos em <strong>firmware C++ nativo para ESP32</strong>, esquema elétrico auditado no simulador Wokwi, microsserviço Node.js com banco SQL e painel de telemetria em menos de 2 minutos. 100% editável e sem lock-in.
            </p>
          </div>

          {/* Hero Imposing Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-10">
            <button
              onClick={onEnter}
              className="px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-[0_0_35px_rgba(245,158,11,0.4)] hover:shadow-[0_0_50px_rgba(245,158,11,0.6)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Zap size={16} fill="currentColor" />
              EXPERIMENTAR GRATUITAMENTE
              <ArrowRight size={15} />
            </button>

            <button
              onClick={() => scrollToSection('simulador-esp32')}
              className="px-5 sm:px-7 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-[#0C0D14]/80 hover:bg-white/10 text-white font-mono text-xs sm:text-sm font-bold border border-white/15 backdrop-blur-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Cpu size={15} className="text-cyan-400" />
              VER DEMONSTRAÇÃO DO ESP32
            </button>

            <a
              href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20conversar%20sobre%20a%20Rvus%20e%20meu%20projeto%20IoT."
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition-colors ml-2"
            >
              <MessageCircle size={15} className="text-[#25D366]" />
              Suporte com Fundador: <strong>(19) 99465-6845</strong>
            </a>
          </div>

        </div>

        {/* Hero Footer Technical Strip: 100% Intellectual Property Sovereignty */}
        <div className="relative z-10 max-w-7xl mx-auto w-full pt-4 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-xs font-mono text-zinc-400 bg-black/30 backdrop-blur-md px-4 py-2.5 rounded-2xl">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <ShieldCheck size={16} className="shrink-0" />
            <span>100% DA PROPRIEDADE INTELECTUAL E DO CÓDIGO GERADO PERTENCE EXCLUSIVAMENTE AO USUÁRIO PARA USO COMERCIAL IRRESTRITO.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span>ZERO VENDOR LOCK-IN</span>
            <span>•</span>
            <span>NATIVE C++ &amp; NODE.JS</span>
            <span>•</span>
            <span>FULL ZIP EXPORT</span>
          </div>
        </div>

      </section>

      {/* ===================================================================== */}
      {/* SEGUNDA SEÇÃO: A FILOSOFIA ANTI-SLOP & COMO O RVUS FUNCIONA           */}
      {/* ===================================================================== */}
      <AntiSlopPhilosophySection 
        onExploreHardware={() => scrollToSection('simulador-esp32')} 
      />

      {/* ===================================================================== */}
      {/* TERCEIRA SEÇÃO: O SCROLL-LOCK INTERATIVO DO ESP32                     */}
      {/* ===================================================================== */}
      <Esp32ScrollStage 
        onUnlockHardware={() => scrollToSection('planos')} 
      />

      {/* ===================================================================== */}
      {/* QUARTA SEÇÃO: O GÊMEO DIGITAL & MONITOR DE TELEMETRIA AO VIVO         */}
      {/* ===================================================================== */}
      <DigitalTwinTelemetry 
        onUnlockPlan={() => scrollToSection('planos')} 
      />

      {/* ===================================================================== */}
      {/* QUINTA SEÇÃO: PLANOS, PREÇOS E INFRAESTRUTURA DE CHECKOUT              */}
      {/* ===================================================================== */}
      <PricingCheckoutSection 
        onSelectFree={onEnter}
        onOpenCheckout={(type, title) => setPixModal({ isOpen: true, type, title })}
      />

      {/* ===================================================================== */}
      {/* SEXTA SEÇÃO: O FUNDADOR ("O PARVO") E A VISÃO INTERNACIONAL           */}
      {/* ===================================================================== */}
      <FounderEditorialSection />

      {/* ===================================================================== */}
      {/* SÉTIMA SEÇÃO: TESE DE MERCADO, CHURN ZERO E IMPACTO CORPORATIVO       */}
      {/* ===================================================================== */}
      <MarketInvestorsSection />

      {/* ===================================================================== */}
      {/* OITAVA SEÇÃO: MESA DE CAPTAÇÃO & INVESTIMENTO                         */}
      {/* ===================================================================== */}
      <InvestorProposalTerminal />

      {/* ===================================================================== */}
      {/* RODAPÉ (FOOTER)                                                       */}
      {/* ===================================================================== */}
      <RvusFooter onOpenTerms={() => setShowTermsModal(true)} />

      {/* Integrated Checkout Modal (Mercado Pago PIX & Credit Card) */}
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

      {/* Terms of Use & Legal Sovereignty Modal */}
      <TermsOfUseModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

    </div>
  );
}
