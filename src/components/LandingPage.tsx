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
import { supabase } from '../lib/supabase';
import { trackViewContent } from '../lib/metaPixel';

interface LandingPageProps {
  onEnter: () => void;
}

export function LandingPage({ onEnter }: LandingPageProps) {
  useEffect(() => {
    trackViewContent('Landing Page Parvus Intelligence', 'Plataforma Corporativa de Engenharia IoT');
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
    <div className="min-h-screen bg-[#070A0F] text-[#F1F5F9] font-sans overflow-x-hidden selection:bg-sky-500/20 selection:text-white relative">
      
      {/* Header Corporativo de Navegação */}
      <RvusHeader onEnter={onEnter} />

      {/* ===================================================================== */}
      {/* 1. PRIMEIRA DOBRA (HERO): PROPOSTA DE VALOR & CONVERSÃO EXECUTIVA    */}
      {/* ===================================================================== */}
      <section id="proposta" className="relative min-h-screen w-full flex flex-col justify-between pt-28 pb-12 px-4 sm:px-8 overflow-hidden z-10">
        
        {/* Fundo Cinematográfico Monocromático Interativo */}
        <BlackHoleCanvas className="z-0 opacity-95" />

        {/* Ambient Top Glow (Subtle cold slate sheen) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-gradient-to-b from-sky-500/10 via-slate-800/5 to-transparent blur-[160px] pointer-events-none -z-1" />

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center my-auto py-10">
          
          {/* Badge de Nomenclatura Corporativa */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass text-[10px] sm:text-xs font-mono tracking-wider text-slate-300 mb-6 w-fit shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping shrink-0" />
            <span className="truncate">
              PARVUS INTELLIGENCE // ENGENHARIA DE FIRMWARE &amp; SISTEMAS CIBERFÍSICOS B2B
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Coluna Esquerda: Comunicação Executiva & CTAs (7 cols) */}
            <div className="lg:col-span-7">
              {/* Título Principal Executivo */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12] font-display mb-6">
                Infraestrutura Autônoma de Engenharia de Firmware e IoT.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-sky-300 drop-shadow-[0_0_35px_rgba(255,255,255,0.3)]">
                  De 6 Semanas para Minutos.
                </span>
              </h1>

              {/* Subtítulo com Posicionamento B2B */}
              <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed font-sans font-normal mb-8 max-w-2xl">
                A <strong>Parvus Intelligence</strong> é a esteira autônoma de aceleração mecatrônica projetada para indústrias, fábricas de software, centros de P&amp;D e integradores corporativos. Entregamos <strong>pacotes completos auditados</strong>: código C++ nativo para PlatformIO e ESP-IDF, esquemáticos elétricos livres de conflito, simulação Wokwi, painéis locais via WebSerial API, pontes de telemetria MQTT e servidores Docker prontos para implantação.
              </p>

              {/* 3 Pilares Técnicos Corporativos */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                <div className="p-4 rounded-2xl liquid-glass">
                  <div className="flex items-center gap-2 text-white font-mono text-xs font-bold mb-1.5">
                    <Cpu size={16} className="text-sky-400" />
                    <span>Firmware PlatformIO</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    C++ nativo auditado, livre de travamentos e otimizado para ESP32 e RTOS.
                  </p>
                </div>

                <div className="p-4 rounded-2xl liquid-glass">
                  <div className="flex items-center gap-2 text-white font-mono text-xs font-bold mb-1.5">
                    <Layers size={16} className="text-sky-400" />
                    <span>Esquemático & Wokwi</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    Pinagem com verificação determinística de curto e simulação virtual.
                  </p>
                </div>

                <div className="p-4 rounded-2xl liquid-glass">
                  <div className="flex items-center gap-2 text-white font-mono text-xs font-bold mb-1.5">
                    <Database size={16} className="text-sky-400" />
                    <span>Docker & WebSerial</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    Painel local via browser, broker MQTT, banco SQL e deploy em container.
                  </p>
                </div>
              </div>

              {/* Botões de Ação Principal & Secundária */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
                <button
                  onClick={onEnter}
                  className="px-8 py-4 rounded-xl bg-white hover:bg-slate-200 text-black font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:shadow-[0_0_45px_rgba(255,255,255,0.4)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Zap size={16} fill="black" />
                  <span>Acessar Ambiente de Engenharia</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  onClick={() => scrollToSection('planos')}
                  className="px-6 py-4 rounded-xl liquid-glass hover:bg-white/10 text-white font-mono text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Conhecer Planos Corporativos</span>
                  <ArrowRight size={14} className="text-slate-400" />
                </button>
              </div>

              {/* Informação Corporativa de Soberania */}
              <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
                <ShieldCheck size={15} className="text-sky-400 shrink-0" />
                <span>100% de soberania sobre o código-fonte gerado • Zero vendor lock-in</span>
              </div>
            </div>

            {/* Coluna Direita: Janela Técnica de Demonstração (5 cols) */}
            <div className="lg:col-span-5">
              <div className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 shadow-2xl relative transition-all">
                
                {/* Header da Janela Técnica */}
                <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08] mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                    <span className="text-[11px] font-mono text-slate-300 font-bold ml-1.5">
                      industrial_core.cpp (PlatformIO)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-sky-400 bg-sky-400/10 px-2.5 py-0.5 rounded border border-sky-400/20 font-bold">
                    AUDITORIA OK
                  </span>
                </div>

                {/* Card de Requisito de Entrada */}
                <div className="mb-4 p-3.5 rounded-xl bg-black/40 border border-white/[0.06]">
                  <div className="text-[10px] font-mono text-sky-400 font-bold uppercase mb-1">
                    Especificação de Engenharia (Briefing):
                  </div>
                  <p className="text-xs font-sans text-slate-300">
                    "Controlador industrial ESP32 com barramento Modbus RS485 para telemetria de inversores, leitura de sensores 4-20mA, acionamento trifásico e interface WebSerial local."
                  </p>
                </div>

                {/* Código de Saída Sintetizado */}
                <div className="p-4 rounded-xl bg-black/70 font-mono text-[11px] text-slate-300 space-y-1.5 mb-4 border border-white/[0.06] overflow-hidden">
                  <div className="text-slate-500">// Pacote Industrial Sintetizado via Parvus Engine:</div>
                  <div className="text-sky-300">#include &lt;Arduino.h&gt;</div>
                  <div className="text-sky-300">#include &lt;ModbusMaster.h&gt;</div>
                  <div className="text-slate-400">// Pinagem auditada sem colisão de periféricos I2C/SPI:</div>
                  <div><span className="text-white font-bold">#define</span> PIN_RS485_TX 17</div>
                  <div><span className="text-white font-bold">#define</span> PIN_RS485_RX 16</div>
                  <div><span className="text-white font-bold">#define</span> PIN_RELAY_TRIP 23</div>
                  <div className="text-slate-400">// Telemetria MQTT industrial com QoS 1 & WebSerial:</div>
                  <div className="text-sky-200">mqtt.publish(<span className="text-slate-300">"industrial/substation/telemetry"</span>, payload, true);</div>
                </div>

                {/* Arquivos do Pacote de Entrega */}
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <FileCode size={14} className="text-sky-400" />
                    <span>firmware.cpp</span>
                    <span className="text-slate-600">•</span>
                    <span>wokwi.json</span>
                    <span className="text-slate-600">•</span>
                    <span>docker-compose.yml</span>
                  </div>
                  <button
                    onClick={onEnter}
                    className="text-white hover:text-sky-300 font-bold cursor-pointer"
                  >
                    Examinar -&gt;
                  </button>
                </div>

              </div>
            </div>

          </div>

        </div>

        {/* Faixa Inferior de Soberania Industrial */}
        <div className="relative z-10 max-w-7xl mx-auto w-full pt-4 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-xs font-mono text-slate-400 liquid-glass px-5 py-3.5 rounded-2xl">
          <div className="flex items-center gap-2 text-white font-bold">
            <ShieldCheck size={16} className="text-sky-400 shrink-0" />
            <span>SOBERANIA DE CÓDIGO INDUSTRIAL: 100% DA PROPRIEDADE INTELECTUAL PERTENCE AO CONTRATANTE.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>ZERO LOCK-IN</span>
            <span>•</span>
            <span>EXPORTAÇÃO .ZIP COMPLETA</span>
            <span>•</span>
            <span>SIMULAÇÃO WOKWI</span>
            <span>•</span>
            <span>DOCKER READY</span>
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
      {/* 5. VERTICAIS B2B: INDÚSTRIAS, SOFTWARE HOUSES, P&D E INTEGRADORES    */}
      {/* ===================================================================== */}
      <UseCasesSection onSelectAudience={onEnter} />

      {/* ===================================================================== */}
      {/* 6. FILOSOFIA TÉCNICA ANTI-SLOP (ENGENHARIA DETERMINÍSTICA)            */}
      {/* ===================================================================== */}
      <AntiSlopPhilosophySection 
        onExploreHardware={() => scrollToSection('demonstracao')} 
      />

      {/* ===================================================================== */}
      {/* 7. PLANOS CORPORATIVOS: STUDIO INTEGRADOR, SQUAD & ENTERPRISE        */}
      {/* ===================================================================== */}
      <PricingCheckoutSection 
        onSelectFree={onEnter}
        onOpenCheckout={(type, title) => setPixModal({ isOpen: true, type, title })}
      />

      {/* ===================================================================== */}
      {/* 8. PERGUNTAS FREQUENTES (FAQ CORPORATIVO)                             */}
      {/* ===================================================================== */}
      <FaqSection onStartProject={onEnter} />

      {/* ===================================================================== */}
      {/* 9. PERFIL INSTITUCIONAL: LIDERANÇA & MESA DE INVESTIMENTO / B2B       */}
      {/* ===================================================================== */}
      <FounderEditorialSection />
      <MarketInvestorsSection />
      <InvestorProposalTerminal />

      {/* ===================================================================== */}
      {/* 10. CHAMADA FINAL (FINAL CTA CORPORATIVO)                             */}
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
