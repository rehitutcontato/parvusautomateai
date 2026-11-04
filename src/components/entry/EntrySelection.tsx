import React, { useState, useEffect } from 'react';
import { Brain, Package, ClipboardList, Sparkles, Zap, FileText, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useGenerationLimit } from '../../lib/hooks/useGenerationLimit';
import { supabase } from '../../lib/supabase';
import { ParvusLogo } from '../common/ParvusLogo';

interface EntrySelectionProps {
  onSelect: (flow: 'ai' | 'templates' | 'briefing') => void;
}

export function EntrySelection({ onSelect }: EntrySelectionProps) {
  const { plan, usedThisMonth, remainingGenerations, loading } = useGenerationLimit();
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setHasSession(!!session);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setHasSession(!!session);
      });
      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring" as const, stiffness: 300, damping: 24 }
    }
  };

  return (
    <div className="flex-1 w-full h-full min-h-0 flex flex-col p-4 sm:p-8 bg-[var(--bg-1)] text-[var(--fg-1)] font-sans overflow-y-auto relative">
      {/* Ambient Atmospheric Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-[var(--bg-2)] blur-[140px] rounded-full pointer-events-none"></div>
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
      
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-6xl w-full relative z-10 m-auto py-8 sm:py-12"
      >
        {!loading && (plan === 'free' || !hasSession) && (
          <motion.div 
            variants={itemVariants}
            className="mb-8 max-w-2xl mx-auto liquid-glass border border-[var(--warn-line)] p-4 rounded-md flex items-start gap-4 text-left"
          >
            <span className="text-xl">⚠️</span>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-[var(--warn)]  tracking-wider font-mono">Limite de Uso Inicial</h4>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                Visitantes e contas sem plano ativo possuem <strong>1 geração de teste grátis</strong> ({usedThisMonth}/1 utilizada). Faça login e assine um plano para obter cotas ilimitadas e salvar seus projetos com persistência na nuvem!
              </p>
            </div>
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="text-center mb-14">
          <div className="flex justify-center mb-5">
            <ParvusLogo size={48} glow={true} />
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold mb-4 tracking-tight text-[var(--fg-1)]">
            O Futuro do Hardware &amp; IoT
          </h1>
          <p className="text-[var(--fg-2)] text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
            A 1ª IA Geradora de Hardware do mundo: transforme requisitos e briefings em esquemáticos eletrônicos, firmware ESP32 C++ nativo e sistemas completos em minutos.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Card 1: IA Pura */}
          <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="group relative">
            <div className="liquid-glass-elevated border border-[var(--line-1)] hover:border-[var(--line-2)] p-8 flex flex-col h-full rounded-lg transition-all duration-300 relative overflow-hidden shadow-xl">
              <div className="w-14 h-14 bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center rounded-md mb-6 shadow-sm group-hover:border-[var(--line-2)] transition-all">
                <Brain size={26} className="text-[var(--fg-1)]" />
              </div>
              
              <h2 className="text-xl font-bold tracking-tight text-[var(--fg-1)] mb-3 font-display">
                Gerar com IA
              </h2>
              <p className="text-[var(--fg-2)] text-xs sm:text-sm leading-relaxed flex-1 mb-6 font-light">
                Descreva seu problema abertamente e deixe o cluster neural arquitetar o frontend, backend e schemas automaticamente.
              </p>

              <div className="space-y-2.5 mb-8">
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--ok)]"></div> Ideias diretas em linguagem natural
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--ok)]"></div> Arquiteturas customizadas e escaláveis
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--ok)]"></div> Prototipagem ultra veloz
                </div>
              </div>
              
              <button 
                onClick={() => onSelect('ai')}
                className="w-full py-3.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold text-xs tracking-wider shadow-sm hover:opacity-90 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                Começar com IA <Zap size={14} className="text-[var(--inverse-fg)]" />
              </button>
            </div>
          </motion.div>
          
          {/* Card 2: Templates */}
          <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="group relative">
            <div className="liquid-glass-elevated border border-[var(--line-1)] hover:border-[var(--line-2)] p-8 flex flex-col h-full rounded-lg transition-all duration-300 relative overflow-hidden shadow-xl">
              <div className="w-14 h-14 bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center rounded-md mb-6 shadow-sm group-hover:border-[var(--line-2)] transition-all">
                <Package size={26} className="text-[var(--fg-1)]" />
              </div>
              
              <h2 className="text-xl font-bold tracking-tight text-[var(--fg-1)] mb-3 font-display">
                Templates Prontos
              </h2>
              <p className="text-[var(--fg-2)] text-xs sm:text-sm leading-relaxed flex-1 mb-6 font-light">
                Explore nossa biblioteca de automações estruturadas. Escolha um modelo e customize com seus dados.
              </p>

              <div className="space-y-2.5 mb-8">
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)]"></div> Implantação e deploy imediatos
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)]"></div> Padrões validados pela indústria
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)]"></div> Base pronta para customizações
                </div>
              </div>
              
              <button 
                onClick={() => onSelect('templates')}
                className="w-full py-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)] font-semibold text-xs tracking-wider  transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                Explorar Modelos <ChevronRight size={14} />
              </button>
            </div>
          </motion.div>
          
          {/* Card 3: Briefing */}
          <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="group relative">
            <div className="liquid-glass-elevated border border-[var(--line-1)] hover:border-[var(--line-2)] p-8 flex flex-col h-full rounded-lg transition-all duration-300 relative overflow-hidden shadow-xl">
              <div className="w-14 h-14 bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center rounded-md mb-6 shadow-sm group-hover:border-[var(--line-2)] transition-all">
                <ClipboardList size={26} className="text-[var(--fg-1)]" />
              </div>
              
              <h2 className="text-xl font-bold tracking-tight text-[var(--fg-1)] mb-3 font-display">
                Briefing Guiado
              </h2>
              <p className="text-[var(--fg-2)] text-xs sm:text-sm leading-relaxed flex-1 mb-6 font-light">
                Responda a um formulário guiado passo a passo para nos ajudar a extrair o melhor contexto para sua automação.
              </p>

              <div className="space-y-2.5 mb-8">
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--fg-1)]"></div> Ideal para escopos complexos
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--fg-1)]"></div> Extração de requisitos refinados
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--fg-2)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--fg-1)]"></div> Especificação sem ambiguidades
                </div>
              </div>
              
              <button 
                onClick={() => onSelect('briefing')}
                className="w-full py-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)] font-semibold text-xs tracking-wider  transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                Iniciar Briefing <ClipboardList size={14} />
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

