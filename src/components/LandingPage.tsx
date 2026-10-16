import React, { useEffect, useState } from 'react';
import { 
  Bot, Code2, Network, ChevronRight, Zap, Shield, Sparkles, Terminal, 
  CheckCircle2, ArrowRight, Star, Cpu, Layers, DollarSign, HelpCircle, 
  ChevronDown, MessageCircle, ExternalLink, Activity, Play, Download, Server, Box,
  Scale, ShieldCheck, Lock, Check, Flame, ArrowUpRight, Laptop
} from 'lucide-react';
import { PLANS } from '../lib/plans.config';
import { supabase } from '../lib/supabase';
import { buildWhatsAppCheckoutUrl } from '../lib/whatsappCheckout';
import { PixCheckoutModal } from './modals/PixCheckoutModal';
import { TermsOfUseModal } from './modals/TermsOfUseModal';

interface LandingPageProps {
  onEnter: () => void;
}

export function LandingPage({ onEnter }: LandingPageProps) {
  const [matrixText, setMatrixText] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [activeTabPreview, setActiveTabPreview] = useState<'preview' | 'code' | 'iot'>('preview');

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

  useEffect(() => {
    const text = "PARVUS INTELLIGENCE 4.0 // POWERED BY PARVUS SPACE // LIQUID GLASS NEURAL CORE // READY";
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setMatrixText(prev => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 20);
    return () => clearInterval(interval);
  }, []);

  const getWhatsAppPlanUrl = (planName: string, planPrice: number) => {
    return buildWhatsAppCheckoutUrl({
      planName,
      planPrice,
      userName: userProfile.name || 'Cliente Parvus',
      userEmail: userProfile.email,
      userId: userProfile.id,
      phone: '5519994656845'
    });
  };

  const faqs = [
    {
      q: 'Como funciona a contratação e ativação dos planos?',
      a: 'A contratação é realizada diretamente via PIX com nosso time oficial pelo WhatsApp (19 99465-6845) ou direto pelo sistema. Basta clicar no plano desejado, enviar a mensagem e anexar o comprovante. Nossa equipe ativa suas cotas e funcionalidades em instantes!'
    },
    {
      q: 'O código-fonte gerado pertence a mim? Posso comercializar?',
      a: 'Sim, 100%! Todo o código (Single Page Applications, microsserviços Node.js, firmware C++ para ESP32 e schemas SQL) é de sua propriedade irrestrita. Você pode hospedar, customizar, integrar ou revender aos seus clientes B2B sem royalties.'
    },
    {
      q: 'Preciso ter conhecimentos avançados de programação para usar?',
      a: 'Não. O motor de inteligência artificial da Parvus Space foi projetado para atuar como um Arquiteto e Engenheiro Sênior. Você descreve a necessidade em português claro ou preenche um briefing estruturado, e o sistema projeta a solução completa pronta para rodar.'
    },
    {
      q: 'Quais modelos de inteligência artificial alimentam a plataforma?',
      a: 'Utilizamos clusters de alta performance NVIDIA NIM com os modelos Z-AI GLM 5.1/5.2/5.3 Thinking, DeepSeek R1 e Google Gemini 3.8 Flash, combinados com compiladores de engenharia que garantem saídas sintaticamente perfeitas.'
    },
    {
      q: 'O que é o Ecossistema Parvus Space?',
      a: 'A Parvus Space (parvuspace.com.br) é uma empresa de ponta dedicada ao desenvolvimento de softwares de hiperautomação, plataformas corporativas e soluções avançadas de Internet das Coisas (IoT). A Parvus InTelligence é sua principal plataforma de engenharia de software autônoma e síntese de hardware.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f1f5f9] font-sans overflow-x-hidden selection:bg-emerald-500/20 selection:text-white relative">
      
      {/* Dynamic Background Atmosphere Orbs */}
      <div className="fixed top-0 left-1/3 w-[700px] h-[550px] bg-gradient-to-b from-emerald-500/10 via-cyan-500/5 to-transparent blur-[160px] pointer-events-none -z-10" />
      <div className="fixed top-1/2 right-0 w-[600px] h-[650px] bg-gradient-to-b from-indigo-500/10 via-cyan-500/5 to-transparent blur-[180px] pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-10 w-[550px] h-[450px] bg-gradient-to-t from-emerald-500/5 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* Grid Pattern overlay suave */}
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-20 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />

      {/* Apple / Linear Style Frosted Glass Sticky Navbar */}
      <header className="sticky top-0 z-50 liquid-glass border-b border-white/[0.08] px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-400 to-cyan-400 p-0.5 shadow-[0_0_20px_rgba(52,211,153,0.3)] flex items-center justify-center">
              <div className="w-full h-full bg-[#08090d] rounded-[14px] flex items-center justify-center font-black text-white text-base">
                P
              </div>
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight font-display text-white flex items-center gap-1.5 leading-none">
                PARVUS<span className="text-emerald-400">INTELLIGENCE</span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  4.0
                </span>
              </div>
              <div className="text-[10px] text-gray-400 font-mono tracking-wider uppercase mt-0.5">
                by Parvus Space • <a href="https://parvuspace.com.br" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors">parvuspace.com.br</a>
              </div>
            </div>
          </div>

          {/* Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-medium text-gray-300">
            <a href="#recursos" className="hover:text-white transition-colors">Recursos</a>
            <a href="#arquitetura" className="hover:text-white transition-colors">Arquitetura</a>
            <a href="#comparativo" className="hover:text-white transition-colors">Comparativo</a>
            <a href="#planos" className="hover:text-emerald-400 transition-colors text-white font-semibold flex items-center gap-1">
              <Sparkles size={13} className="text-emerald-400" />
              Planos & Preços
            </a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <a 
              href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20tirar%20d%C3%BAvidas%20sobre%20a%20Parvus%20InTelligence."
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 glass-btn-secondary px-3.5 py-2 rounded-xl text-xs font-semibold"
            >
              <MessageCircle size={15} className="text-[#25D366]" />
              Falar com Pablo
            </a>
            <button 
              onClick={onEnter}
              className="glass-btn-primary px-5 py-2 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              Acessar Plataforma <ArrowRight size={14} />
            </button>
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-16 sm:pt-24 pb-20">
        
        {/* Terminal Live Ticker Badge */}
        <div className="inline-flex items-center gap-2 liquid-pill px-4 py-1.5 mb-8 text-xs text-emerald-400 font-mono tracking-wide max-w-full overflow-hidden text-ellipsis whitespace-nowrap shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <span className="truncate">{matrixText}</span>
        </div>

        {/* Main Hero Headline */}
        <div className="max-w-4xl">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.08] font-display mb-6">
            A Nova Era da <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-white">
              Engenharia Autônoma
            </span>
          </h1>
          <p className="text-base sm:text-xl text-gray-300 leading-relaxed font-sans max-w-2xl mb-10 font-normal">
            Converta requisitos em linguagem natural em <strong>Single Page Applications reativas</strong>, microsserviços Node.js de produção e firmware C++ mecatrônico para ESP32 em menos de 2 minutos. Projetado pela <strong>Parvus Space</strong> para eliminar a barreira entre o conceito e a execução real.
          </p>
        </div>

        {/* Hero CTAs */}
        <div className="flex flex-wrap items-center gap-4 mb-16">
          <button 
            onClick={onEnter}
            className="glass-btn-primary px-8 py-4 rounded-2xl flex items-center gap-3 text-sm uppercase tracking-wider font-extrabold cursor-pointer"
          >
            <Zap size={18} fill="currentColor" />
            Iniciar no Gerador Grátis
          </button>
          
          <a 
            href="#planos"
            className="glass-btn-secondary text-white font-semibold text-sm px-7 py-4 rounded-2xl flex items-center gap-2"
          >
            <Sparkles size={16} className="text-cyan-400" />
            Ver Planos & Upgrade
          </a>

          <a 
            href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Tenho%20interesse%20em%20uma%20apresenta%C3%A7%C3%A3o%20da%20Parvus%20InTelligence."
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 ml-2 py-2 transition-colors"
          >
            <MessageCircle size={15} className="text-[#25D366]" />
            Suporte WhatsApp: <strong>(19) 99465-6845</strong>
          </a>
        </div>

        {/* Live Interactive Workspace Card (Liquid Glass Showcase) */}
        <div className="liquid-glass-elevated rounded-3xl overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)]">
          {/* Showcase Header */}
          <div className="px-5 py-3.5 border-b border-white/[0.08] bg-black/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="h-4 w-px bg-white/10 mx-1" />
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTabPreview('preview')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTabPreview === 'preview' ? 'bg-white/15 text-white shadow-sm' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  App Preview
                </button>
                <button
                  onClick={() => setActiveTabPreview('code')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTabPreview === 'code' ? 'bg-white/15 text-white shadow-sm' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Node.js / Express
                </button>
                <button
                  onClick={() => setActiveTabPreview('iot')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTabPreview === 'iot' ? 'bg-white/15 text-white shadow-sm' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  ESP32 C++ Firmware
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono text-gray-400">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Activity size={13} className="animate-pulse" /> CLUSTER ONLINE
              </span>
              <span className="hidden sm:inline px-2 py-0.5 rounded bg-white/5 text-gray-300">
                GLM-5.1 Thinking + Gemini
              </span>
            </div>
          </div>

          {/* Showcase Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
            {/* Terminal Left */}
            <div className="lg:col-span-5 p-6 font-mono text-xs text-gray-300 bg-black/50 space-y-3.5">
              <div className="text-gray-500 text-[11px] pb-2 border-b border-white/5 flex items-center justify-between">
                <span>// COMPILAÇÃO AUTÔNOMA EM TEMPO REAL</span>
                <span className="text-emerald-400 font-bold">100% OK</span>
              </div>
              <p className="text-emerald-400">&gt; Prompt: "Painel de Telemetria Hospitalar com ESP32 e API REST"</p>
              <p className="text-gray-400">&gt; Auditoria: Classificado como HÍBRIDO (Hardware + Software)</p>
              <p className="text-cyan-400">&gt; SPA Reativa: Tailwind CSS + Recharts + Micro-interações táteis</p>
              <p className="text-indigo-400">&gt; Servidor Node.js: 8 rotas Express + Middlewares de Segurança</p>
              <p className="text-purple-400">&gt; Firmware ESP32: C++ não-bloqueante com FreeRTOS e MQTT</p>
              <div className="pt-3 flex items-center gap-2 text-white font-bold border-t border-white/5">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span>Artefatos validados e prontos para exportação em 42.4s</span>
              </div>
            </div>

            {/* Visual Preview Right */}
            <div className="lg:col-span-7 p-6 bg-gradient-to-br from-[#0e111a] to-[#080a10] flex flex-col justify-between">
              {activeTabPreview === 'preview' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold font-mono">
                        SPA GERADA
                      </span>
                      <span className="text-xs text-gray-300 font-semibold">Hemostat Pro • Monitor Clínico</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">100% Interativo</span>
                  </div>
                  
                  {/* Cards inside preview */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="liquid-glass p-3 rounded-2xl">
                      <div className="text-[10px] text-gray-400 font-sans">Pressão Sistólica</div>
                      <div className="text-xl font-bold text-white font-mono mt-0.5">119.4 <span className="text-xs text-gray-400">mmHg</span></div>
                      <div className="text-[10px] text-emerald-400 font-mono mt-1">Estável</div>
                    </div>
                    <div className="liquid-glass p-3 rounded-2xl">
                      <div className="text-[10px] text-gray-400 font-sans">Pressão Diastólica</div>
                      <div className="text-xl font-bold text-white font-mono mt-0.5">78.1 <span className="text-xs text-gray-400">mmHg</span></div>
                      <div className="text-[10px] text-cyan-400 font-mono mt-1">Nominal</div>
                    </div>
                    <div className="liquid-glass p-3 rounded-2xl">
                      <div className="text-[10px] text-gray-400 font-sans">Oximetria (SpO2)</div>
                      <div className="text-xl font-bold text-white font-mono mt-0.5">98.2 <span className="text-xs text-gray-400">%</span></div>
                      <div className="text-[10px] text-emerald-400 font-mono mt-1">Ótimo</div>
                    </div>
                  </div>

                  <div className="liquid-glass p-3 rounded-2xl text-xs text-gray-300 font-mono flex items-center justify-between">
                    <span>Exportação instantânea:</span>
                    <div className="flex gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-white/5 text-[11px] text-gray-300">ZIP Completo</span>
                      <span className="px-2 py-0.5 rounded-lg bg-white/5 text-[11px] text-gray-300">Dockerfile</span>
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-[11px] text-emerald-400 border border-emerald-500/20">Schema SQL</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTabPreview === 'code' && (
                <div className="font-mono text-xs text-gray-300 bg-black/40 p-4 rounded-2xl border border-white/5 space-y-1 overflow-x-auto">
                  <div className="text-cyan-400 font-bold">// server.js - Express 4.x Microservice</div>
                  <div>const express = require('express');</div>
                  <div>const cors = require('cors');</div>
                  <div>const app = express();</div>
                  <div className="text-gray-500">// Rotas e telemetria geradas com helmet, rate-limit e JWT</div>
                  <div>app.get('/api/telemetry/v1', (req, res) =&gt; &#123;</div>
                  <div className="pl-4 text-emerald-400">res.json(&#123; status: 'online', nodes: 4 &#125;);</div>
                  <div>&#125;);</div>
                </div>
              )}

              {activeTabPreview === 'iot' && (
                <div className="font-mono text-xs text-gray-300 bg-black/40 p-4 rounded-2xl border border-white/5 space-y-1 overflow-x-auto">
                  <div className="text-purple-400 font-bold">// main.cpp - ESP32 PlatformIO Non-Blocking</div>
                  <div>#include &lt;WiFi.h&gt;</div>
                  <div>#include &lt;PubSubClient.h&gt;</div>
                  <div className="text-gray-500">// Loop temporizado com millis() - Zero delay()</div>
                  <div>void loop() &#123;</div>
                  <div className="pl-4">if (millis() - lastTick &gt; 1000) &#123;</div>
                  <div className="pl-8 text-cyan-400">readVirtualSensors();</div>
                  <div className="pl-8 text-emerald-400">dispatchMqttPacket();</div>
                  <div className="pl-4">&#125;</div>
                  <div>&#125;</div>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <span className="text-xs text-gray-400">Pronto para gerar sua solução agora?</span>
                <button 
                  onClick={onEnter} 
                  className="glass-btn-primary px-4 py-2 rounded-xl text-xs uppercase tracking-wider cursor-pointer"
                >
                  Abrir no Terminal
                </button>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* Metrics Banner (Apple Minimalist) */}
      <section className="relative z-10 border-y border-white/[0.08] bg-[#0b0e14]/70 backdrop-blur-xl py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white font-display mb-1">
              +15.000
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wider font-mono">
              Soluções Compiladas
            </div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-display mb-1">
              90%
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wider font-mono">
              Economia de Custo & Tempo
            </div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-cyan-400 font-display mb-1">
              &lt; 2 min
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wider font-mono">
              Tempo Médio de Geração
            </div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-white font-display mb-1">
              99.8%
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wider font-mono">
              Precisão de Código & Schema
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Feature Section (Modern Apple / Linear Standard) */}
      <section id="recursos" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-28">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4">
            Pilares Tecnológicos 4.0
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display mb-4">
            Capacidades Industriais de Ponta a Ponta
          </h2>
          <p className="text-sm sm:text-base text-gray-400">
            Muito além de snippets de código. A Parvus InTelligence entrega a arquitetura completa para lançar novos produtos digitais ou conectar instalações físicas.
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Bento Card 1 */}
          <div className="liquid-glass p-8 rounded-3xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 mb-6 border border-emerald-500/30">
              <Code2 size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 tracking-tight font-display">
              Software Autônomo & SPA
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-6">
              Interfaces modernas com Tailwind CSS, reatividade com store de dados local, filtros de busca instantâneos, modais de cadastro e gráficos recalculados dinamicamente.
            </p>
            <ul className="text-xs text-gray-300 space-y-2 border-t border-white/5 pt-4 font-mono">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400" /> SPA Single-File auto-suficiente
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400" /> Simulador de Terminal ao vivo
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400" /> Zero dependências quebradas
              </li>
            </ul>
          </div>

          {/* Bento Card 2 */}
          <div className="liquid-glass p-8 rounded-3xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 flex items-center justify-center text-cyan-400 mb-6 border border-cyan-500/30">
              <Network size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 tracking-tight font-display">
              Engenharia IoT & Mecatrônica
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-6">
              Geração de firmware C++ não-bloqueante para microcontroladores ESP32/ESP8266 com MQTT, tarefas FreeRTOS, mapeamento de pinagem físico e lista de peças com preços no Brasil.
            </p>
            <ul className="text-xs text-gray-300 space-y-2 border-t border-white/5 pt-4 font-mono">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-cyan-400" /> Código compilável na Arduino IDE
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-cyan-400" /> Manual de montagem passo a passo
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-cyan-400" /> PDFs técnicos automáticos
              </li>
            </ul>
          </div>

          {/* Bento Card 3 */}
          <div className="liquid-glass p-8 rounded-3xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 flex items-center justify-center text-purple-400 mb-6 border border-purple-500/30">
              <Shield size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 tracking-tight font-display">
              Modo Agência & White-Label
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-6">
              Estruture sua própria fábrica de software como serviço. Gere projetos 100% white-label para revender a empresas terceiras, lucrando alto sobre a infraestrutura da Parvus Space.
            </p>
            <ul className="text-xs text-gray-300 space-y-2 border-t border-white/5 pt-4 font-mono">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-purple-400" /> Remoção total de marcas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-purple-400" /> Licença comercial irrestrita
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-purple-400" /> Marketplace de automações
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* Comparison Section (Clean Linear-style) */}
      <section id="comparativo" className="relative z-10 border-t border-white/[0.08] bg-[#0a0d14]/70 backdrop-blur-xl py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display mb-4">
              Desenvolvimento Tradicional vs Parvus InTelligence
            </h2>
            <p className="text-sm text-gray-400">
              Veja por que empresas e consultores estão substituindo meses de espera pela compilação autônoma.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Old Way */}
            <div className="liquid-glass border-rose-500/20 p-6 sm:p-8 rounded-3xl space-y-4">
              <div className="text-xs font-mono font-bold text-rose-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Método Convencional
              </div>
              <ul className="space-y-4 text-xs sm:text-sm text-gray-300">
                <li className="flex items-start gap-3">
                  <span className="text-rose-400 font-bold shrink-0">✕</span>
                  <span><strong>30 a 90 dias</strong> para prototipar um MVP funcional.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-rose-400 font-bold shrink-0">✕</span>
                  <span>Custo médio de <strong>R$ 15.000 a R$ 40.000</strong> com equipe dev sênior.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-rose-400 font-bold shrink-0">✕</span>
                  <span>Gargalos em integrar placas IoT, firmware e endpoints web.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-rose-400 font-bold shrink-0">✕</span>
                  <span>Dependência contínua de programadores para qualquer pequena alteração.</span>
                </li>
              </ul>
            </div>

            {/* Parvus InTelligence Way */}
            <div className="liquid-glass-elevated border-emerald-500/40 p-6 sm:p-8 rounded-3xl space-y-4 shadow-[0_0_35px_rgba(52,211,153,0.15)] relative">
              <div className="absolute -top-3 right-6 bg-emerald-400 text-black font-extrabold text-[10px] uppercase tracking-wider px-3.5 py-1 rounded-full shadow-md">
                Alta Eficiência
              </div>
              <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Parvus InTelligence 4.0
              </div>
              <ul className="space-y-4 text-xs sm:text-sm text-gray-200">
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Menos de 2 minutos</strong> para arquitetura completa ponta a ponta.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Planos acessíveis a partir de <strong>R$ 197/mês</strong> com PIX direto.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Geração nativa de esquemáticos mecatrônicos e firmware ESP32.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Exportação instantânea de ZIP, Dockerfiles e scripts SQL de banco.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING & PLANS SECTION (Liquid Glass Pricing) */}
      <section id="planos" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-28">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-4">
            Investimento & Upgrade V4.0
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display mb-4">
            Planos Sob Medida para o Seu Nível
          </h2>
          <p className="text-sm sm:text-base text-gray-400">
            Libere gerações ilimitadas com os melhores clusters de inteligência artificial do mercado.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          
          {/* Card 1: Starter */}
          <div className="liquid-glass rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white font-display">Dev Individual</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-gray-400">Mensal</span>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white font-mono">R$ 197</span>
                <span className="text-xs text-gray-400"> /mês</span>
              </div>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                Ideal para desenvolvedores solo e freelancers que precisam validar protótipos rapidamente.
              </p>
              <ul className="text-xs text-gray-300 space-y-3 border-t border-white/5 pt-6 font-mono">
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> 10 Gerações completas/mês
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Single Page Applications
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Microsserviços Node.js & SQL
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Exportação ZIP completa
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <a
                href={getWhatsAppPlanUrl('Dev Individual', 197)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full glass-btn-secondary py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                Assinar via PIX
              </a>
            </div>
          </div>

          {/* Card 2: Pro Maker (Destaque) */}
          <div className="liquid-glass-elevated border-emerald-400/50 rounded-3xl p-8 flex flex-col justify-between relative shadow-[0_0_40px_rgba(52,211,153,0.18)]">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-extrabold text-[10px] uppercase tracking-wider px-4 py-1 rounded-full shadow-md">
              Mais Recomendado
            </div>
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white font-display">Pro Maker</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">Completo</span>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white font-mono">R$ 397</span>
                <span className="text-xs text-gray-400"> /mês</span>
              </div>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                Acesso completo a software, hardware ESP32, esquemas elétricos e simuladores físicos.
              </p>
              <ul className="text-xs text-gray-200 space-y-3 border-t border-white/5 pt-6 font-mono">
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> 35 Gerações completas/mês
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Ecossistema IoT & Hardware Real
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Firmware C++ PlatformIO & Wokwi
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Gêmeo Digital & Telemetria Ao Vivo
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-emerald-400 shrink-0" /> Suporte Prioritário via WhatsApp
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <a
                href={getWhatsAppPlanUrl('Pro Maker', 397)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full glass-btn-primary py-3.5 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                Assinar Pro Maker via PIX
              </a>
            </div>
          </div>

          {/* Card 3: Agência White-Label */}
          <div className="liquid-glass rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white font-display">Agência</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-400">White-Label</span>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white font-mono">R$ 897</span>
                <span className="text-xs text-gray-400"> /mês</span>
              </div>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                Para softwares houses e agências que revendem automações B2B com marca própria.
              </p>
              <ul className="text-xs text-gray-300 space-y-3 border-t border-white/5 pt-6 font-mono">
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-purple-400 shrink-0" /> 100 Gerações completas/mês
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-purple-400 shrink-0" /> Modo Agência 100% White-label
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-purple-400 shrink-0" /> Exportação de marcas customizadas
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={14} className="text-purple-400 shrink-0" /> Contrato formalizado com NF-e
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <a
                href={getWhatsAppPlanUrl('Agência White-Label', 897)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full glass-btn-secondary py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                Contratar Agência via PIX
              </a>
            </div>
          </div>

        </div>

        {/* WhatsApp Checkout Direct Callout */}
        <div className="liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-lg font-bold text-white flex items-center gap-2 justify-center md:justify-start">
              <MessageCircle className="text-[#25D366]" size={20} />
              Deseja uma condição customizada ou tirar dúvidas?
            </h4>
            <p className="text-xs text-gray-400">
              Fale diretamente com Pablo Nunes Pereira, fundador e mantenedor da plataforma via WhatsApp.
            </p>
          </div>
          <a
            href={buildWhatsAppCheckoutUrl({
              planName: 'Atendimento Personalizado',
              userName: userProfile.name || 'Cliente Parvus',
              userEmail: userProfile.email,
              userId: userProfile.id,
              phone: '5519994656845'
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#1ebd58] text-white font-extrabold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 shadow-[0_0_20px_rgba(37,211,102,0.3)]"
          >
            <MessageCircle size={17} />
            Conversar no WhatsApp (19 99465-6845)
          </a>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="relative z-10 border-t border-white/[0.08] bg-[#07090f]/70 backdrop-blur-xl py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 text-xs font-bold uppercase tracking-wider mb-4">
              Perguntas Frequentes
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display mb-4">
              Tudo o que Você Precisa Saber
            </h2>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx} 
                  className="liquid-glass rounded-2xl overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left font-semibold text-sm sm:text-base text-white flex items-center justify-between gap-4 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown size={18} className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-emerald-400' : 'text-gray-500'}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-gray-300 leading-relaxed border-t border-white/5 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer Parvus Space com Selo de Proteção Jurídica & INPI */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#05060a] py-14 px-4 sm:px-8 text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Banner de Blindagem Jurídica e Anti-Vibecoder */}
          <div className="p-4 sm:p-5 rounded-2xl liquid-glass border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <span className="font-bold text-white text-xs uppercase tracking-wider font-display">
                    SISTEMA PROTEGIDO POR REGISTRO NO INPI
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                    LEI Nº 9.609/98
                  </span>
                </div>
                <p className="text-gray-400 text-[11px] mt-0.5 leading-snug font-sans">
                  Código-fonte autenticado por Hash SHA-512. Vedada qualquer engenharia reversa ou cópia não autorizada sob pena de multa de R$ 100.000,00 e sanções penais (Art. 184 e 195 do Código Penal).
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowTermsModal(true)}
              className="glass-btn-secondary px-4 py-2 rounded-xl text-xs uppercase tracking-wider text-emerald-300 font-bold shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <Scale size={14} />
              Ver Termos & Certidão INPI
            </button>
          </div>

          {/* Links e Créditos */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left border-t border-white/5 pt-8">
            <div>
              <div className="font-bold text-white text-sm font-display tracking-wider mb-1">
                PARVUS INTELLIGENCE
              </div>
              <p className="text-gray-400 text-[11px] font-sans">
                Desenvolvido pelo ecossistema <a href="https://parvuspace.com.br" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline font-bold">Parvus Space (parvuspace.com.br)</a>.
              </p>
              <p className="text-gray-500 text-[10px] mt-1 font-sans">
                Todos os direitos reservados. Suporte oficial e atendimento executivo: <strong>(19) 99465-6845</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-gray-400 text-xs font-mono">
              <button 
                onClick={() => setShowTermsModal(true)}
                className="hover:text-emerald-400 transition-colors underline decoration-white/20 underline-offset-4 cursor-pointer"
              >
                Termos de Uso
              </button>
              <a href="https://parvuspace.com.br" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
                parvuspace.com.br <ExternalLink size={12} />
              </a>
              <a href="https://wa.me/5519994656845" target="_blank" rel="noopener noreferrer" className="hover:text-[#25D366] transition-colors">
                Suporte WhatsApp
              </a>
              <button onClick={onEnter} className="hover:text-white transition-colors cursor-pointer">
                Terminal
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* Modal de Termos de Uso & Propriedade Intelectual */}
      <TermsOfUseModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />

      {/* Modal de Checkout PIX Transparente */}
      <PixCheckoutModal
        isOpen={pixModal.isOpen}
        onClose={() => setPixModal(prev => ({ ...prev, isOpen: false }))}
        type={pixModal.type}
        projectTitle={pixModal.title}
        onSuccess={() => {
          onEnter();
        }}
      />

    </div>
  );
}
