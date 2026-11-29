import React, { useState, useEffect } from 'react';
import { 
  Zap, ArrowRight, ShieldCheck, Sparkles, Terminal, CheckCircle2, 
  MessageCircle, ExternalLink, Cpu, Code2, Database, Lock, Layers,
  Play, FileCode, Check, HelpCircle, Network, HardDrive
} from 'lucide-react';
import { RvusHeader } from './landing/RvusHeader';
import { BlackHoleCanvas } from './landing/BlackHoleCanvas';
import { RealOutputSection } from './landing/RealOutputSection';
import { HowItWorksSection } from './landing/HowItWorksSection';
import { CreativeReelsSection } from './landing/CreativeReelsSection';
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
import { PrivacyPolicyModal } from './modals/PrivacyPolicyModal';
import { CookiePolicyModal } from './modals/CookiePolicyModal';
import { CookieConsentBanner } from './common/CookieConsentBanner';
import { supabase } from '../lib/supabase';
import { trackViewContent } from '../lib/metaPixel';
import { Button } from './ui/Button';

interface LandingPageProps {
  onEnter: () => void;
}

export function LandingPage({ onEnter }: LandingPageProps) {
  useEffect(() => {
    trackViewContent('Landing Page Parvus Intelligence', 'Plataforma de Prototipagem Rápida ESP32 & IoT');
  }, []);

  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [cookieModal, setCookieModal] = useState<{
    isOpen: boolean;
    tab: 'visao_geral' | 'tabela' | 'gerenciador';
  }>({
    isOpen: false,
    tab: 'visao_geral'
  });
  const [pixModal, setPixModal] = useState<{
    isOpen: boolean;
    type: 'plan_starter' | 'plan_pro_builder' | 'plan_studio_lab' | 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
    title: string;
    billingCycle: 'monthly' | 'annual';
  }>({
    isOpen: false,
    type: 'plan_pro_builder',
    title: '',
    billingCycle: 'monthly'
  });

  const [userProfile, setUserProfile] = useState<{ name: string; email: string; id: string }>({
    name: '',
    email: '',
    id: ''
  });

  const [showInvestors, setShowInvestors] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#investidores'
  );

  useEffect(() => {
    const handleHash = () => {
      setShowInvestors(window.location.hash === '#investidores');
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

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
    <div className="min-h-screen bg-[var(--bg-0)] text-[var(--fg-1)] font-sans overflow-x-hidden relative">
      
      {/* Header de Navegação */}
      <RvusHeader onEnter={onEnter} />

      {/* ===================================================================== */}
      {/* ===================================================================== */}
      {/* 1. PRIMEIRA DOBRA (HERO): COLUNA ÚNICA CENTRALIZADA                  */}
      {/* ===================================================================== */}
      <section id="proposta" className="relative min-h-[90vh] w-full flex flex-col justify-center items-center pt-32 sm:pt-40 pb-20 px-4 sm:px-8 overflow-hidden z-10 text-center">
        
        {/* Fundo 3D Metalizado Otimizado: Buraco Negro & Fitilhos Líquidos WebGL */}
        <BlackHoleCanvas
          metal="chrome"
          ribbons={3}
          speed={0.24}
          iridescence={0.20}
          className="z-0 opacity-95"
        />

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-4xl mx-auto w-full flex flex-col items-center">
          
          {/* Eyebrow Apple-style Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--bg-1)]/80 border border-[var(--line-1)]/40 text-xs text-[var(--fg-2)] mb-8 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)]" />
            <span className="font-medium tracking-wide">Prototipagem Rápida ESP32</span>
          </div>

          {/* Headline Centralizada - Apple Typography Standard */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-[var(--fg-1)] leading-[1.08] mb-6 max-w-3xl select-none">
            Seu projeto pronto em 3 minutos.<br />
            <span className="text-[var(--fg-2)] font-normal">Construído em menos de uma hora.</span>
          </h1>

          {/* Subtítulo Curto e Espaçoso */}
          <p className="text-base sm:text-xl text-[var(--fg-2)] leading-relaxed font-sans max-w-2xl mb-10 font-normal">
            Da ideia ao circuito validado. A Parvus audita pinagem contra travamentos, gera firmware C++ compilável e entrega a simulação virtual no Wokwi em um fluxo direto e sem atrito.
          </p>

          {/* CTAs com Curvatura Suave e Alto Contraste */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-14">
            <Button
              variant="primary"
              size="lg"
              onClick={onEnter}
              icon={<Zap size={15} fill="currentColor" />}
              className="rounded-full px-8 py-3.5 text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm cursor-pointer"
            >
              Iniciar Projeto Grátis
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => scrollToSection('demonstracao')}
              className="rounded-full border border-[var(--line-1)]/40 hover:border-[var(--line-2)]/60 transition-all px-7 py-3.5 cursor-pointer text-sm font-medium bg-[var(--bg-1)]/60 backdrop-blur-md"
            >
              Explorar ESP32 3D
            </Button>
          </div>

          {/* Micro Prova Técnica em Linha - Leve e Sem Caixas */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-[var(--fg-3)]">
            <span className="text-[var(--fg-2)]">ESP32 &amp; Wokwi</span>
            <span className="opacity-30">•</span>
            <span className="text-[var(--fg-2)]">Firmware C++ PlatformIO</span>
            <span className="opacity-30">•</span>
            <span className="text-[var(--fg-2)]">Lista de Materiais (BOM)</span>
            <span className="opacity-30">•</span>
            <span className="text-[var(--fg-2)]">Stack Docker IoT</span>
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
      {/* 4. COMO FUNCIONA: ESTEIRA AUTÔNOMA DE ENGENHARIA                      */}
      {/* ===================================================================== */}
      <HowItWorksSection onStart={onEnter} />

      {/* ===================================================================== */}
      {/* 4.1 CRIATIVOS EM MOVIMENTO: FILMES CURTOS DE ALTA PRECISÃO           */}
      {/* ===================================================================== */}
      <CreativeReelsSection onStartProject={onEnter} />

      {/* ===================================================================== */}
      {/* 5. PÚBLICOS: ESTUDANTES, MAKERS, INTEGRADORES E LABS                  */}
      {/* ===================================================================== */}
      <UseCasesSection onSelectAudience={onEnter} />

      {/* ===================================================================== */}
      {/* 6. FILOSOFIA TÉCNICA ANTI-SLOP (ENGENHARIA DETERMINÍSTICA)            */}
      {/* ===================================================================== */}
      <AntiSlopPhilosophySection 
        onExploreHardware={() => scrollToSection('demonstracao')} 
      />

      {/* ===================================================================== */}
      {/* 7. PLANOS DE ASSINATURA: STARTER, PRO BUILDER & STUDIO LAB            */}
      {/* ===================================================================== */}
      <PricingCheckoutSection 
        onSelectFree={onEnter}
        onOpenCheckout={(type, title, billingCycle = 'monthly') => setPixModal({ isOpen: true, type, title, billingCycle })}
      />

      {/* ===================================================================== */}
      {/* 8. PERGUNTAS FREQUENTES (FAQ)                                         */}
      {/* ===================================================================== */}
      <FaqSection onStartProject={onEnter} />

      {/* ===================================================================== */}
      {/* 9. PERFIL DO FUNDADOR & REDES (@neoveros & LinkedIn)                  */}
      {/* ===================================================================== */}
      <div id="fundador">
        <FounderEditorialSection />
      </div>
      {showInvestors && (
        <div id="investidores" className="border-t border-[var(--line-1)]/40 py-8">
          <MarketInvestorsSection />
          <InvestorProposalTerminal />
        </div>
      )}

      {/* ===================================================================== */}
      {/* 10. CHAMADA FINAL (FINAL CTA)                                         */}
      {/* ===================================================================== */}
      <FinalCtaSection onStart={onEnter} />

      {/* ===================================================================== */}
      {/* 11. RODAPÉ INSTITUCIONAL (FOOTER)                                     */}
      {/* ===================================================================== */}
      <RvusFooter 
        onOpenTerms={() => setShowTermsModal(true)} 
        onOpenPrivacyPolicy={() => setShowPrivacyModal(true)}
        onOpenCookiePolicy={(tab) => setCookieModal({ isOpen: true, tab: tab || 'visao_geral' })}
      />

      {/* Banner Flutuante de Consentimento de Cookies & LGPD */}
      <CookieConsentBanner
        onOpenPrivacyPolicy={() => setShowPrivacyModal(true)}
        onOpenCookiePolicy={(tab) => setCookieModal({ isOpen: true, tab: tab || 'visao_geral' })}
      />

      {/* Modal de Checkout Integrado (PIX e Mercado Pago) */}
      <PixCheckoutModal
        isOpen={pixModal.isOpen}
        onClose={() => setPixModal(prev => ({ ...prev, isOpen: false }))}
        type={pixModal.type}
        billingCycle={pixModal.billingCycle}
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

      {/* Modal de Política de Privacidade (LGPD) */}
      <PrivacyPolicyModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />

      {/* Modal de Política de Cookies e Gerenciador */}
      <CookiePolicyModal
        isOpen={cookieModal.isOpen}
        initialTab={cookieModal.tab}
        onClose={() => setCookieModal(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
}
