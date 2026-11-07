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
    type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
    title: string;
  }>({
    isOpen: false,
    type: 'plan_maker',
    title: ''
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
      {/* 1. PRIMEIRA DOBRA (HERO): COLUNA ÚNICA CENTRALIZADA                  */}
      {/* ===================================================================== */}
      <section id="proposta" className="relative min-h-[90vh] w-full flex flex-col justify-center items-center pt-32 pb-16 px-4 sm:px-8 overflow-hidden z-10 text-center">
        
        {/* Fundo 3D Metalizado Interativo: Buraco Negro & Fitilhos Líquidos WebGL */}
        <BlackHoleCanvas
          metal="chrome"
          ribbons={4}
          speed={0.28}
          iridescence={0.25}
          className="z-0 opacity-95"
        />

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-4xl mx-auto w-full flex flex-col items-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full expo-glass text-xs font-mono text-[var(--fg-2)] mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse" />
            <span>⚡ O Futuro do Hardware • A 1ª IA Geradora de Hardware &amp; IoT do Mundo</span>
          </div>

          {/* Headline Centralizada com ênfase serifada */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[var(--fg-1)] leading-[1.08] mb-6 max-w-3xl">
            O Futuro do Hardware com IA.<br />
            Do briefing ao ESP32, Wokwi e Docker em <em className="font-serif italic font-normal tracking-[-0.01em]">60 segundos</em>.
          </h1>

          {/* Subtítulo */}
          <p className="text-base sm:text-lg text-[var(--fg-3)] leading-relaxed font-sans max-w-2xl mb-10 font-normal">
            A 1ª Inteligência Artificial especializada em projetar hardware para <strong>estudantes de engenharia (TCC e pesquisas), makers e desenvolvedores</strong>. Gere firmware C++ nativo para PlatformIO, esquemático elétrico com pinagem auditada sem conflitos, simulação virtual no Wokwi e stack de telemetria num único fluxo assistido por IA.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-12">
            <Button
              variant="primary"
              size="lg"
              onClick={onEnter}
              icon={<Zap size={15} fill="currentColor" />}
              className="expo-glass-elevated"
            >
              Testar 1ª Geração Grátis
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => scrollToSection('demonstracao')}
              className="expo-glass-btn"
            >
              Ver simulação ao vivo
            </Button>
          </div>

          {/* Micro Prova Técnica em Linha */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-[var(--fg-4)] border-t border-[var(--line-1)] pt-6 w-full max-w-2xl">
            <span>Simulador Wokwi</span>
            <span>•</span>
            <span>Pinout AutoCAD / EDA</span>
            <span>•</span>
            <span>PlatformIO C++</span>
            <span>•</span>
            <span>WebSerial USB</span>
            <span>•</span>
            <span>100% de Soberania (Zero Lock-in)</span>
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
        onOpenCheckout={(type, title) => setPixModal({ isOpen: true, type, title })}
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
        <div id="investidores" className="border-t border-[var(--line-1)] py-8">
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
