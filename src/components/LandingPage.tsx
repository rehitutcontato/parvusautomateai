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
      <section id="proposta" className="relative min-h-[92vh] w-full flex flex-col justify-center items-center pt-36 sm:pt-44 pb-20 px-4 sm:px-8 overflow-hidden z-10 text-center">
        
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
          
          {/* Badge Apple Glass Iluminada */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full expo-glass text-xs font-mono text-[var(--fg-1)] mb-7 shadow-sm border border-[var(--line-2)] backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse shadow-[0_0_8px_var(--ok)]" />
            <span className="font-semibold tracking-wider">O FUTURO DO HARDWARE</span>
            <span className="text-[var(--fg-3)] opacity-60">•</span>
            <span className="text-[var(--fg-2)]">PROTOTIPAGEM DETERMINÍSTICA</span>
          </div>

          {/* Headline Centralizada com alto impacto psicológico */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.035em] text-[var(--fg-1)] leading-[1.06] mb-6 max-w-4xl drop-shadow-[0_4px_30px_rgba(0,0,0,0.85)] select-none">
            Seu projeto pronto em <span className="bg-gradient-to-r from-[var(--fg-1)] via-white to-[var(--fg-2)] bg-clip-text text-transparent">3 minutos</span>.<br />
            <span className="text-[var(--fg-1)] font-medium">Construído em menos de <em className="font-serif italic font-normal tracking-[-0.01em] text-white underline decoration-[var(--line-3)] underline-offset-8">uma hora</em>.</span>
          </h1>

          {/* Subtítulo Iluminado, Curto e Alto Contraste */}
          <p className="text-base sm:text-xl text-[var(--fg-1)] opacity-95 leading-relaxed font-sans max-w-2xl mb-8 font-normal drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)]">
            Da ideia ao circuito validado. A Parvus audita conflitos de GPIO, gera firmware C++ compilável e entrega simulação virtual Wokwi num fluxo determinístico.
          </p>

          {/* Micro Pílulas de Prova Rápida (Badges de Alta Conversão) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full expo-glass text-xs font-mono text-[var(--fg-2)] border border-[var(--line-1)] shadow-sm">
              <span className="text-[var(--ok)]">⚡</span>
              <span>3 min briefing ao esquema</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full expo-glass text-xs font-mono text-[var(--fg-2)] border border-[var(--line-1)] shadow-sm">
              <span className="text-[var(--info)]">🛡️</span>
              <span>0 conflitos de pinagem auditados</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full expo-glass text-xs font-mono text-[var(--fg-2)] border border-[var(--line-1)] shadow-sm">
              <span className="text-[var(--warn)]">🚀</span>
              <span>100% firmware C++ PlatformIO</span>
            </div>
          </div>

          {/* CTAs com Iluminação Expo-Glass */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-12">
            <Button
              variant="primary"
              size="lg"
              onClick={onEnter}
              icon={<Zap size={16} fill="currentColor" />}
              className="expo-glass-elevated shadow-[0_0_24px_rgba(255,255,255,0.22)] hover:shadow-[0_0_36px_rgba(255,255,255,0.38)] transition-all font-semibold px-6 py-3"
            >
              Iniciar Projeto Grátis
            </Button>

            <Button
              variant="secondary"
              size="lg"
              onClick={() => scrollToSection('demonstracao')}
              className="expo-glass-btn border border-[var(--line-2)] hover:border-[var(--line-3)] transition-all px-6 py-3"
            >
              Explorar ESP32 3D &amp; Bancada
            </Button>
          </div>

          {/* Micro Prova Técnica em Linha */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-[var(--fg-3)] border-t border-[var(--line-1)]/60 pt-6 w-full max-w-2xl drop-shadow-sm">
            <span className="text-[var(--fg-2)]">ESP32 &amp; Wokwi Nativo</span>
            <span className="opacity-40">•</span>
            <span className="text-[var(--fg-2)]">Firmware C++ Assíncrono</span>
            <span className="opacity-40">•</span>
            <span className="text-[var(--fg-2)]">BOM com Cotações BR</span>
            <span className="opacity-40">•</span>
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
