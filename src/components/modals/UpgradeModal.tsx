import React, { useState, useEffect } from 'react';
import { 
  X, MessageCircle, Shield, ShieldCheck, CheckCircle2, Zap, Sparkles, Star, Download, 
  Cpu, Box, CreditCard, Lock, ArrowRight, Check, Layers, ChevronRight, ChevronDown, ChevronUp,
  HelpCircle, Sliders, Building2, Phone, ArrowUpRight
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PLANS, PLAN_COMPARISON_MATRIX, PlanDefinition } from '../../lib/plans.config';
import { buildWhatsAppCheckoutUrl } from '../../lib/whatsappCheckout';
import { PixCheckoutModal } from './PixCheckoutModal';

interface UpgradeModalProps {
  onClose: () => void;
  onUpgradeSuccess?: () => void;
}

export function UpgradeModal({ onClose, onUpgradeSuccess }: UpgradeModalProps) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [currentUserPlan, setCurrentUserPlan] = useState<string>('free');

  // Navegação interna
  const [activeTab, setActiveTab] = useState<'plans' | 'matrix' | 'faq'>('plans');
  const [billingFilter, setBillingFilter] = useState<'all' | 'subscription' | 'single'>('all');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('pro');

  // Controle de visualização mobile
  const [mobileViewStyle, setMobileViewStyle] = useState<'focused' | 'list'>('focused');
  const [mobileDetailsExpanded, setMobileDetailsExpanded] = useState<boolean>(true);

  // Comparativo mobile (2 planos lado a lado)
  const [comparePlanA, setComparePlanA] = useState<string>('single_project');
  const [comparePlanB, setComparePlanB] = useState<string>('pro');
  const [showFullMatrixOnMobile, setShowFullMatrixOnMobile] = useState<boolean>(false);

  // FAQ acordeão aberto no mobile
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Estado do Checkout Transparente Mercado Pago integrado
  const [pixCheckoutConfig, setPixCheckoutConfig] = useState<{
    isOpen: boolean;
    type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
    title: string;
  }>({
    isOpen: false,
    type: 'plan_pro',
    title: ''
  });

  useEffect(() => {
    const getProfile = async () => {
      try {
        const localPlan = localStorage.getItem('parvus_user_plan');
        if (localPlan) setCurrentUserPlan(localPlan.toLowerCase());

        if (!supabase) return;
        const res = await supabase.auth.getSession();
        const session = res?.data?.session;
        if (session?.user) {
          setUserEmail(session.user.email || '');
          setUserId(session.user.id || '');
          const { data } = await supabase
            .from('profiles')
            .select('nome, plano')
            .eq('id', session.user.id)
            .single();

          if (data?.nome) {
            setUserName(data.nome);
          } else if (session.user.user_metadata?.nome) {
            setUserName(session.user.user_metadata.nome);
          }

          if (data?.plano) {
            setCurrentUserPlan(data.plano.toLowerCase());
          }
        }
      } catch (err) {
        console.error("Erro ao buscar dados do perfil no modal:", err);
      }
    };
    getProfile();
  }, []);

  const handleOpenCheckout = (type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => {
    setPixCheckoutConfig({
      isOpen: true,
      type,
      title
    });
  };

  const handleWhatsAppContact = (planName: string, planPrice: number) => {
    return buildWhatsAppCheckoutUrl({
      planName,
      planPrice,
      userName: userName || (userEmail ? userEmail.split('@')[0] : 'Usuário Parvus'),
      userEmail,
      userId,
      phone: '5519994656845'
    });
  };

  const selectedPlan = PLANS[selectedPlanId] || PLANS.pro;

  // Filtragem dos cartões principais
  const displayPlanKeys = ['free', 'single_project', 'pro', 'agency', 'enterprise'].filter(key => {
    const p = PLANS[key];
    if (!p) return false;
    if (billingFilter === 'all') return true;
    if (billingFilter === 'subscription') return p.type === 'subscription';
    if (billingFilter === 'single') return p.type === 'single';
    return true;
  });

  const faqItems = [
    {
      q: 'Como funciona o checkout do Mercado Pago?',
      a: 'Você escolhe pagar instantaneamente por PIX (QR Code dinâmico gerado pelo Mercado Pago) ou Cartão de Crédito em até 12x. A confirmação é imediata e o sistema libera suas cotas e downloads na hora de forma 100% automatizada.',
      color: 'emerald'
    },
    {
      q: 'O código-fonte gerado pertence a quem?',
      a: 'Pertence 100% a você ou sua empresa! Uma vez adquirido o projeto avulso ou assinado o plano, você pode hospedar, modificar, comercializar para seus clientes finais e publicar sem pagar royalties para a Parvus.',
      color: 'cyan'
    },
    {
      q: 'Qual a diferença entre o Passe Avulso (R$ 97) e o Plano Pro (R$ 297)?',
      a: 'O Passe Avulso (R$ 97) é um pagamento único para desbloquear e baixar 1 projeto completo com firmware ESP32, sem qualquer mensalidade. Já o Plano Pro (R$ 297/mês) dá direito a 25 gerações completas por mês com fila prioritária nos modelos de IA, telemetria em tempo real e simulador Wokwi.',
      color: 'emerald'
    },
    {
      q: 'Posso cancelar a assinatura mensal quando quiser?',
      a: 'Sim! Não existe cláusula de fidelidade nem multa contratual. Você pode encerrar o ciclo a qualquer momento a 1 clique no painel ou via WhatsApp com nossa equipe.',
      color: 'amber'
    },
    {
      q: 'Emite Nota Fiscal para empresas (PJ)?',
      a: 'Sim! O faturamento pode ser emitido em nome de sua Pessoa Jurídica com Nota Fiscal de Serviços eletrônica (NFS-e) para abatimento contábil da sua empresa.',
      color: 'purple'
    }
  ];

  return (
    <>
      {/* WRAPPER PRINCIPAL: Fullscreen no mobile (sem cara de popup preso), modal centralizado no desktop */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4 overflow-y-auto">
        <div className="bg-[#090b12] sm:border sm:border-white/15 sm:rounded-3xl max-w-6xl w-full p-0 sm:p-6 sm:shadow-[0_0_80px_rgba(0,255,136,0.14)] relative animate-in fade-in zoom-in-95 duration-200 h-full sm:h-auto sm:max-h-[92vh] flex flex-col text-slate-100 overflow-hidden">
          
          {/* Luz ambiente de destaque institucional (apenas desktop para economizar GPU mobile) */}
          <div className="hidden sm:block absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-500/10 via-cyan-500/5 to-transparent rounded-tr-3xl pointer-events-none blur-2xl"></div>
          <div className="hidden sm:block absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-cyan-500/10 via-transparent to-transparent rounded-bl-3xl pointer-events-none blur-2xl"></div>

          {/* ============================================================== */}
          {/* HEADER MOBILE: Limpo, fixo, sem texto cortado pelo X           */}
          {/* ============================================================== */}
          <div className="sm:hidden flex items-center justify-between px-4 py-3 bg-[#090b12] border-b border-white/10 shrink-0 z-20">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-sm">
                <Sparkles size={16} />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                    PARVUS
                  </span>
                  <span className="text-gray-500 text-[10px]">•</span>
                  <span className="text-[10px] font-mono text-gray-400 uppercase">
                    Checkout Oficial
                  </span>
                </div>
                <h2 className="text-sm font-extrabold text-white leading-tight truncate">
                  Planos & Licenciamento
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300">
                Plano: <strong className="text-emerald-400 font-bold">{currentUserPlan}</strong>
              </span>

              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 active:bg-white/20 text-gray-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Fechar"
                aria-label="Fechar"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* SUB-HEADER MOBILE: Tira de Segurança Mercado Pago */}
          <div className="sm:hidden bg-emerald-500/[0.06] border-b border-emerald-500/15 px-4 py-1.5 flex items-center justify-between text-[11px] shrink-0">
            <div className="flex items-center gap-1.5 text-emerald-400 font-mono font-semibold">
              <Zap size={12} fill="#00ff88" className="text-emerald-400 shrink-0" />
              <span>PIX Instantâneo & Cartão até 12x</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-mono text-gray-400">
              <Lock size={10} className="text-cyan-400" />
              <span>Mercado Pago</span>
            </div>
          </div>

          {/* ============================================================== */}
          {/* HEADER DESKTOP: Espaçoso e Elegante                            */}
          {/* ============================================================== */}
          <div className="hidden sm:block text-center mb-4 shrink-0 relative z-10 pt-1 px-8">
            {/* Botão de Fechamento Desktop com posição segura */}
            <button 
              onClick={onClose}
              className="absolute top-1 right-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer z-30"
              title="Fechar"
            >
              <X size={18} />
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-mono font-bold uppercase tracking-wider mb-2 shadow-sm">
              <Sparkles size={13} className="text-emerald-400" />
              <span>PARVUS INTELLIGENCE // LICENCIAMENTO & INFRAESTRUTURA</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Planos de Acesso & Licenciamento de Software
            </h2>
            <p className="text-xs text-gray-400 max-w-2xl mx-auto mt-1 leading-relaxed">
              Desenvolva sistemas fullstack, firmware ESP32 C++ nativo e infraestrutura IoT com compilação autônoma. Liberação automática via checkout Mercado Pago.
            </p>
          </div>

          {/* BARRA DE STATUS DA CONTA (DESKTOP) */}
          <div className="hidden sm:flex bg-white/[0.02] border border-white/10 rounded-2xl px-4 py-2 mb-3.5 items-center justify-between gap-3 text-xs shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-gray-400">
                  Conta: <strong className="text-white font-mono">{userEmail || 'Visitante (Sem Login)'}</strong>
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300">
                Plano Atual: <strong className="text-emerald-400 uppercase">{currentUserPlan}</strong>
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <div className="text-emerald-400 flex items-center gap-1.5 font-mono font-semibold">
                <Zap size={13} fill="#00ff88" className="text-emerald-400" />
                <span>Mercado Pago: PIX Instantâneo & Cartão até 12x</span>
              </div>
              <div className="flex items-center gap-1 text-gray-400 font-mono text-[10px] border-l border-white/10 pl-3">
                <Lock size={11} className="text-cyan-400" />
                <span>SSL 256-Bit</span>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* NAVEGAÇÃO SUPERIOR: Abas Principais & Filtro                    */}
          {/* ============================================================== */}
          <div className="px-3 sm:px-0 py-2 sm:py-0 sm:mb-4 shrink-0 border-b border-white/10 sm:pb-3 bg-[#090b12] sm:bg-transparent">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              
              {/* Abas Principais */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('plans')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'plans'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Layers size={13} />
                  <span>Visão dos Planos</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('matrix')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'matrix'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Sliders size={13} />
                  <span>Matriz Comparativa</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('faq')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'faq'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <HelpCircle size={13} />
                  <span>Dúvidas Frequentes</span>
                </button>
              </div>

              {/* Filtro Desktop de Periodicidade / Modalidade */}
              {activeTab === 'plans' && (
                <div className="hidden sm:flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-xs text-gray-400">
                  <span className="text-[10px] font-mono uppercase px-2 text-gray-400 hidden lg:inline">Modalidade:</span>
                  <button
                    type="button"
                    onClick={() => setBillingFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                      billingFilter === 'all' ? 'bg-white/10 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingFilter('subscription')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                      billingFilter === 'subscription' ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'hover:text-white'
                    }`}
                  >
                    Assinatura Mensal
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingFilter('single')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                      billingFilter === 'single' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'hover:text-white'
                    }`}
                  >
                    Passe Avulso
                  </button>
                </div>
              )}
            </div>

            {/* SELETOR RÁPIDO DE PLANOS NO MOBILE (Tabs em pílula de 1 toque) */}
            {activeTab === 'plans' && (
              <div className="sm:hidden mt-2 pt-2 border-t border-white/5">
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">
                    Selecione para ver detalhes:
                  </span>
                  
                  {/* Alternador de visualização no celular */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMobileViewStyle('focused')}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded transition-colors ${
                        mobileViewStyle === 'focused' ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-gray-500'
                      }`}
                    >
                      Plano Focado
                    </button>
                    <span className="text-gray-600 text-[10px]">|</span>
                    <button
                      type="button"
                      onClick={() => setMobileViewStyle('list')}
                      className={`text-[10px] font-mono px-2 py-0.5 rounded transition-colors ${
                        mobileViewStyle === 'list' ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-gray-500'
                      }`}
                    >
                      Todos em Lista
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {/* Pro Maker (Recomendado) */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanId('pro');
                      setMobileViewStyle('focused');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      selectedPlanId === 'pro' && mobileViewStyle === 'focused'
                        ? 'bg-emerald-400 text-black shadow-emerald-500/30 font-black ring-1 ring-emerald-300'
                        : 'bg-[#121624] text-gray-200 border border-emerald-500/30'
                    }`}
                  >
                    <Star size={11} fill={selectedPlanId === 'pro' ? 'currentColor' : 'none'} className="text-amber-400" />
                    <span>Pro Maker • R$ 297</span>
                  </button>

                  {/* Passe Avulso */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanId('single_project');
                      setMobileViewStyle('focused');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      selectedPlanId === 'single_project' && mobileViewStyle === 'focused'
                        ? 'bg-cyan-400 text-black shadow-cyan-500/30 font-black ring-1 ring-cyan-300'
                        : 'bg-[#121624] text-gray-200 border border-cyan-500/30'
                    }`}
                  >
                    <Zap size={11} fill={selectedPlanId === 'single_project' ? 'currentColor' : 'none'} />
                    <span>Passe Avulso • R$ 97</span>
                  </button>

                  {/* Agency B2B */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanId('agency');
                      setMobileViewStyle('focused');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      selectedPlanId === 'agency' && mobileViewStyle === 'focused'
                        ? 'bg-amber-400 text-black shadow-amber-500/30 font-black ring-1 ring-amber-300'
                        : 'bg-[#121624] text-gray-300 border border-white/10'
                    }`}
                  >
                    <Building2 size={11} />
                    <span>Agency • R$ 897</span>
                  </button>

                  {/* Free Trial */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanId('free');
                      setMobileViewStyle('focused');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      selectedPlanId === 'free' && mobileViewStyle === 'focused'
                        ? 'bg-white/20 text-white border border-white/40 font-bold'
                        : 'bg-[#121624] text-gray-400 border border-white/10'
                    }`}
                  >
                    <span>Free • R$ 0</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ============================================================== */}
          {/* CONTEÚDO PRINCIPAL COM SCROLL                                  */}
          {/* ============================================================== */}
          <div className="overflow-y-auto px-3 sm:px-1 flex-1 space-y-4 pb-24 sm:pb-2">

            {/* ============================================================== */}
            {/* ABA 1: VISÃO GERAL DOS PLANOS                                  */}
            {/* ============================================================== */}
            {activeTab === 'plans' && (
              <div className="space-y-4 pt-1">
                
                {/* ------------------------------------------------------------ */}
                {/* 1A. MODO MOBILE FOCADO (MELHOR UX PARA CONVERSÃO NO CELULAR)  */}
                {/* ------------------------------------------------------------ */}
                <div className="sm:hidden">
                  {mobileViewStyle === 'focused' ? (
                    <div className="space-y-3">
                      {/* CARD DO PLANO SELECIONADO COM DETALHES INLINE */}
                      <div className={`rounded-2xl border p-4.5 relative overflow-hidden transition-all shadow-xl ${
                        selectedPlanId === 'pro'
                          ? 'border-emerald-400 bg-gradient-to-b from-emerald-500/[0.12] via-[#0e121e] to-[#0a0d15] shadow-[0_0_30px_rgba(16,185,129,0.2)]'
                          : selectedPlanId === 'single_project'
                            ? 'border-cyan-400 bg-gradient-to-b from-cyan-500/[0.10] via-[#0e121e] to-[#0a0d15] shadow-[0_0_30px_rgba(6,182,212,0.2)]'
                            : selectedPlanId === 'agency'
                              ? 'border-amber-400 bg-gradient-to-b from-amber-500/[0.10] via-[#0e121e] to-[#0a0d15] shadow-[0_0_30px_rgba(245,158,11,0.2)]'
                              : 'border-white/20 bg-[#0e121e]'
                      }`}>
                        
                        {/* Topo do Card: Badge & Cotas */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className={`text-[10px] font-mono font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                            selectedPlanId === 'pro'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : selectedPlanId === 'single_project'
                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                                : selectedPlanId === 'agency'
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : 'bg-white/10 text-gray-300 border-white/20'
                          }`}>
                            {selectedPlan.badge || selectedPlan.subtitle}
                          </span>

                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white/10 text-white border border-white/10">
                            {selectedPlan.generations === Number.POSITIVE_INFINITY 
                              ? 'Ilimitado' 
                              : `${selectedPlan.generations} ${selectedPlan.generations === 1 ? 'Cota' : 'Gerações'}`}
                          </span>
                        </div>

                        {/* Nome do Plano & Ideal para */}
                        <div className="mb-3">
                          <h3 className="text-xl font-extrabold text-white tracking-tight flex items-center justify-between">
                            <span>{selectedPlan.name}</span>
                            {currentUserPlan === selectedPlanId && (
                              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                                Plano Atual
                              </span>
                            )}
                          </h3>
                          <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                            {selectedPlan.idealFor}
                          </p>
                        </div>

                        {/* Bloco de Preço */}
                        <div className="bg-black/50 border border-white/10 rounded-xl p-3.5 mb-4">
                          <div className="flex items-baseline gap-1 font-mono">
                            <span className="text-xs text-gray-400 font-sans">R$</span>
                            <span className={`text-3xl font-black tracking-tight ${
                              selectedPlanId === 'pro'
                                ? 'text-emerald-400'
                                : selectedPlanId === 'single_project'
                                  ? 'text-cyan-400'
                                  : selectedPlanId === 'agency'
                                    ? 'text-amber-400'
                                    : 'text-white'
                            }`}>
                              {selectedPlan.price === 0 ? '0' : selectedPlan.price}
                            </span>
                            <span className="text-xs text-gray-400 font-sans">
                              {selectedPlan.price === 0 ? '/grátis' : selectedPlan.type === 'single' ? '/cota avulsa' : '/mês'}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-gray-400 block mt-1">
                            {selectedPlan.type === 'single' 
                              ? '⚡ Pagamento único • Sem mensalidade nem cobranças futuras' 
                              : '🔄 Renovação mensal automática • Cancele quando quiser a 1 clique'}
                          </span>
                        </div>

                        {/* BOTÃO PRINCIPAL DE CONVERSÃO MOBILE (TOUCH GRANDE) */}
                        <div className="mb-4">
                          {selectedPlan.checkoutType ? (
                            <button
                              type="button"
                              onClick={() => handleOpenCheckout(selectedPlan.checkoutType!, selectedPlan.name)}
                              className={`w-full py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] ${
                                selectedPlanId === 'pro'
                                  ? 'bg-emerald-400 hover:bg-emerald-300 text-black shadow-emerald-500/30'
                                  : selectedPlanId === 'single_project'
                                    ? 'bg-cyan-400 hover:bg-cyan-300 text-black shadow-cyan-500/30'
                                    : 'bg-amber-400 hover:bg-amber-300 text-black shadow-amber-500/30'
                              }`}
                            >
                              <Zap size={15} fill="currentColor" />
                              <span>
                                {selectedPlan.type === 'single' 
                                  ? `Comprar Cota Avulsa (R$ ${selectedPlan.price})` 
                                  : `Assinar Plano ${selectedPlan.name} (R$ ${selectedPlan.price})`}
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={onClose}
                              className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-white/10 hover:bg-white/15 transition-all text-center cursor-pointer"
                            >
                              Continuar no Plano Gratuito
                            </button>
                          )}
                        </div>

                        {/* Lista de Recursos Principais (Checklist Visual) */}
                        <div className="space-y-2 mb-4">
                          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
                            Recursos inclusos no plano:
                          </span>
                          <ul className="space-y-2 text-xs text-gray-200">
                            {selectedPlan.features.map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <CheckCircle2 size={15} className={`shrink-0 mt-0.5 ${
                                  selectedPlanId === 'pro' 
                                    ? 'text-emerald-400' 
                                    : selectedPlanId === 'single_project' 
                                      ? 'text-cyan-400' 
                                      : selectedPlanId === 'agency' 
                                        ? 'text-amber-400' 
                                        : 'text-gray-400'
                                }`} />
                                <span className="leading-snug">{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* ACORDEÃO INLINE: DETALHES TÉCNICOS & PACOTE ZIP COMPLETO */}
                        <div className="border-t border-white/10 pt-3">
                          <button
                            type="button"
                            onClick={() => setMobileDetailsExpanded(!mobileDetailsExpanded)}
                            className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-emerald-400 flex items-center justify-between transition-all cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <Box size={14} />
                              <span>Ficha Técnica Completa & O que vem no ZIP</span>
                            </div>
                            {mobileDetailsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>

                          {mobileDetailsExpanded && (
                            <div className="mt-3 space-y-3 pt-1 animate-in fade-in duration-150">
                              
                              {/* 1. Entregáveis no Pacote ZIP */}
                              <div className="bg-black/40 border border-white/10 rounded-xl p-3 space-y-2">
                                <span className="text-[11px] font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                                  <Download size={13} />
                                  Entregáveis no Pacote ZIP
                                </span>
                                <div className="space-y-2">
                                  {selectedPlan.deliverables?.map((del, i) => (
                                    <div key={i} className="text-xs">
                                      <p className="font-semibold text-white flex items-center gap-1">
                                        <Check size={11} className="text-emerald-400 shrink-0" />
                                        <span>{del.title}</span>
                                      </p>
                                      <p className="text-[11px] text-gray-400 pl-3 leading-relaxed mt-0.5">
                                        {del.desc}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* 2. Cluster de IA & Hardware */}
                              <div className="bg-black/40 border border-white/10 rounded-xl p-3 space-y-1.5 text-xs">
                                <span className="text-[11px] font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                                  <Cpu size={13} />
                                  Cluster de IA & Infraestrutura
                                </span>
                                <div className="space-y-1.5 text-[11px]">
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Modelos Alocados:</span>
                                    <span className="text-white">{selectedPlan.specs?.aiModels}</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Hardware ESP32:</span>
                                    <span className="text-white">
                                      {selectedPlan.specs?.esp32Support ? 'PlatformIO C++ nativo + Diagrama Wokwi JSON' : 'Apenas degustação inicial'}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Docker & MQTT:</span>
                                    <span className="text-white">
                                      {selectedPlan.specs?.dockerSupport ? 'Docker Compose + Mosquitto MQTT nativo' : 'Não incluso'}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Ativação do Acesso:</span>
                                    <span className="text-emerald-400 font-bold">{selectedPlan.specs?.activationTime}</span>
                                  </div>
                                </div>
                              </div>

                              {/* 3. Licença Comercial & Garantia */}
                              <div className="bg-black/40 border border-white/10 rounded-xl p-3 space-y-1.5 text-xs">
                                <span className="text-[11px] font-mono font-bold text-amber-400 flex items-center gap-1.5">
                                  <Shield size={13} />
                                  Licença Comercial & Direitos
                                </span>
                                <div className="space-y-1.5 text-[11px]">
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Propriedade Intelectual:</span>
                                    <span className="text-white">{selectedPlan.specs?.commercialRights}</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Suporte Técnico:</span>
                                    <span className="text-white">{selectedPlan.specs?.supportLevel}</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-400 block font-mono text-[10px] uppercase">Proteção Legal:</span>
                                    <span className="text-gray-300">Software registrado sob a Lei nº 9.609/1998</span>
                                  </div>
                                </div>
                              </div>

                              {/* Botão de Compra no Rodapé dos Detalhes */}
                              {selectedPlan.checkoutType && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenCheckout(selectedPlan.checkoutType!, selectedPlan.name)}
                                  className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-105 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer mt-2"
                                >
                                  <Zap size={14} fill="currentColor" />
                                  <span>Contratar via Mercado Pago (PIX / Cartão)</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Suporte Direto no WhatsApp */}
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs mt-3">
                          <span className="text-gray-400 text-[11px]">Dúvidas antes de comprar?</span>
                          <a
                            href={handleWhatsAppContact(selectedPlan.name, selectedPlan.price)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 py-1 px-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs"
                          >
                            <MessageCircle size={13} className="text-[#25D366]" />
                            <span>Falar no WhatsApp</span>
                          </a>
                        </div>

                      </div>
                    </div>
                  ) : (
                    /* MODO LISTA MOBILE: Todos os cards empilhados de forma enxuta */
                    <div className="space-y-4">
                      {displayPlanKeys.map((key) => {
                        const plan = PLANS[key];
                        if (!plan) return null;
                        const isPro = key === 'pro';
                        const isSingle = key === 'single_project';
                        const isSelected = selectedPlanId === key;

                        return (
                          <div
                            key={key}
                            className={`rounded-2xl border p-4 bg-[#0e121e] relative space-y-3 ${
                              isSelected ? 'border-emerald-400 ring-1 ring-emerald-400/30' : 'border-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300">
                                {plan.badge || plan.subtitle}
                              </span>
                              <span className="text-xs font-mono font-bold text-emerald-400">
                                {plan.generations === Number.POSITIVE_INFINITY ? 'Ilimitado' : `${plan.generations} Cotas`}
                              </span>
                            </div>

                            <div className="flex items-baseline justify-between">
                              <div>
                                <h4 className="font-extrabold text-base text-white">{plan.name}</h4>
                                <p className="text-[11px] text-gray-400">{plan.idealFor}</p>
                              </div>
                              <div className="text-right">
                                <span className="text-xl font-mono font-black text-white">R$ {plan.price}</span>
                                <span className="text-[10px] text-gray-400 block font-mono">
                                  {plan.price === 0 ? '/grátis' : plan.type === 'single' ? '/avulso' : '/mês'}
                                </span>
                              </div>
                            </div>

                            <ul className="text-xs text-gray-300 space-y-1.5">
                              {plan.features.slice(0, 3).map((f, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{f}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="pt-2 flex items-center gap-2">
                              {plan.checkoutType ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenCheckout(plan.checkoutType!, plan.name)}
                                  className="flex-1 py-2.5 rounded-xl font-bold text-xs uppercase text-black bg-emerald-400 hover:bg-emerald-300 transition-all flex items-center justify-center gap-1.5"
                                >
                                  <Zap size={13} fill="currentColor" />
                                  <span>{isSingle ? 'Comprar Cota' : 'Assinar'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={onClose}
                                  className="flex-1 py-2.5 rounded-xl font-bold text-xs uppercase text-white bg-white/10"
                                >
                                  Continuar Free
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPlanId(key);
                                  setMobileViewStyle('focused');
                                }}
                                className="px-3 py-2.5 rounded-xl border border-white/15 text-xs text-gray-300 hover:text-white"
                              >
                                Ficha Técnica
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* ------------------------------------------------------------ */}
                {/* 1B. GRADE DESKTOP (4 COLUNAS LADO A LADO + PAINEL TÉCNICO)   */}
                {/* ------------------------------------------------------------ */}
                <div className="hidden sm:block space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                    {displayPlanKeys.map((key) => {
                      const plan = PLANS[key];
                      if (!plan) return null;

                      const isSelected = selectedPlanId === key;
                      const isCurrent = currentUserPlan === key;
                      const isPro = key === 'pro';
                      const isSingle = key === 'single_project';
                      const isAgency = key === 'agency';
                      const isFree = key === 'free';
                      const isEnterprise = key === 'enterprise';

                      const borderClass = isSelected
                        ? isPro
                          ? 'border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.22)]'
                          : isSingle
                            ? 'border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.22)]'
                            : isAgency
                              ? 'border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.22)]'
                              : isEnterprise
                                ? 'border-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.22)]'
                                : 'border-white/30'
                        : 'border-white/10 hover:border-white/20';

                      const bgGradient = isPro
                        ? 'bg-gradient-to-b from-emerald-500/[0.08] via-[#0e111a] to-[#0e111a]'
                        : isSingle
                          ? 'bg-gradient-to-b from-cyan-500/[0.06] via-[#0e111a] to-[#0e111a]'
                          : isAgency
                            ? 'bg-gradient-to-b from-amber-500/[0.06] via-[#0e111a] to-[#0e111a]'
                            : isEnterprise
                              ? 'bg-gradient-to-b from-purple-500/[0.06] via-[#0e111a] to-[#0e111a]'
                              : 'bg-[#0e111a]';

                      return (
                        <div
                          key={key}
                          onClick={() => setSelectedPlanId(key)}
                          className={`rounded-2xl border ${borderClass} ${bgGradient} p-4 sm:p-5 flex flex-col justify-between transition-all cursor-pointer relative group`}
                        >
                          {/* Faixa / Badge do Topo */}
                          <div className="flex items-center justify-between gap-2 mb-3">
                            {plan.badge ? (
                              <span className={`text-[10px] font-mono font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                isPro
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : isSingle
                                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                                    : isAgency
                                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                      : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                              }`}>
                                {plan.badge}
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-gray-400 uppercase">
                                {plan.subtitle}
                              </span>
                            )}

                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-300">
                              {plan.generations === Number.POSITIVE_INFINITY 
                                ? 'Ilimitado' 
                                : `${plan.generations} ${plan.generations === 1 ? 'Cota' : 'Gerações'}`}
                            </span>
                          </div>

                          {/* Título & Preço */}
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <h3 className="font-bold text-base text-white tracking-tight">
                                {plan.name}
                              </h3>
                              {isCurrent && (
                                <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                                  Atual
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-400 mb-3 min-h-[30px] line-clamp-2">
                              {plan.idealFor}
                            </p>

                            {/* Valor */}
                            <div className="my-2 pb-3 border-b border-white/[0.08]">
                              <div className="flex items-baseline gap-1 font-mono">
                                <span className="text-xs text-gray-400 font-sans">R$</span>
                                <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                                  isPro ? 'text-emerald-400' : isSingle ? 'text-cyan-400' : isAgency ? 'text-amber-400' : 'text-white'
                                }`}>
                                  {plan.price === 0 ? '0' : plan.price}
                                </span>
                                <span className="text-xs text-gray-400 font-sans">
                                  {plan.price === 0 ? '/grátis' : plan.type === 'single' ? '/cota avulsa' : '/mês'}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-gray-400 block mt-0.5">
                                {plan.type === 'single' ? 'Sem renovação automática' : 'Renovação mensal • Sem fidelidade'}
                              </span>
                            </div>

                            {/* Lista resumida de recursos */}
                            <ul className="text-xs text-gray-300 space-y-2 mb-4 mt-3">
                              {plan.features.slice(0, 4).map((f, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle2 size={13} className={`shrink-0 mt-0.5 ${
                                    isPro ? 'text-emerald-400' : isSingle ? 'text-cyan-400' : isAgency ? 'text-amber-400' : 'text-gray-400'
                                  }`} />
                                  <span className="line-clamp-2">{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Botões de Ação do Card */}
                          <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                            {isFree ? (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onClose(); }}
                                className="w-full text-center bg-white/10 hover:bg-white/15 text-white font-semibold py-2 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                              >
                                {isCurrent ? 'Plano Atual' : 'Continuar no Free'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (plan.checkoutType) {
                                    handleOpenCheckout(plan.checkoutType, plan.name);
                                  }
                                }}
                                className={`w-full text-center py-2.5 rounded-xl text-xs uppercase tracking-wider font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                                  isPro
                                    ? 'bg-emerald-400 hover:bg-emerald-300 text-black shadow-emerald-500/20'
                                    : isSingle
                                      ? 'bg-cyan-400 hover:bg-cyan-300 text-black shadow-cyan-500/20'
                                      : isAgency
                                        ? 'bg-amber-400 hover:bg-amber-300 text-black shadow-amber-500/20'
                                        : 'bg-purple-400 hover:bg-purple-300 text-black'
                                }`}
                              >
                                <Zap size={13} fill="currentColor" />
                                <span>{isSingle ? 'Comprar Cota' : 'Assinar Plano'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedPlanId(key)}
                              className={`w-full text-center py-1.5 rounded-lg text-[11px] font-mono transition-all flex items-center justify-center gap-1 ${
                                isSelected 
                                  ? 'text-white bg-white/10 font-bold' 
                                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                              }`}
                            >
                              <span>{isSelected ? '✓ Ficha técnica exibida abaixo' : 'Ver ficha técnica completa'}</span>
                              <ChevronRight size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* PAINEL DE DETALHAMENTO COMPLETO DO PLANO SELECIONADO (DESKTOP) */}
                  <div className="bg-[#0f121d] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden mt-4 animate-in fade-in duration-200">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                            FICHA TÉCNICA INSTITUCIONAL //
                          </span>
                          <span className="text-xs font-mono text-gray-400">
                            {selectedPlan.badge || selectedPlan.subtitle}
                          </span>
                        </div>
                        <h4 className="text-xl sm:text-2xl font-extrabold text-white">
                          {selectedPlan.name} — R$ {selectedPlan.price} {selectedPlan.price === 0 ? '' : selectedPlan.type === 'single' ? '/cota' : '/mês'}
                        </h4>
                        <p className="text-xs text-gray-300 mt-1 max-w-xl">
                          {selectedPlan.idealFor}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {selectedPlan.checkoutType && (
                          <button
                            type="button"
                            onClick={() => selectedPlan.checkoutType && handleOpenCheckout(selectedPlan.checkoutType, selectedPlan.name)}
                            className="bg-gradient-to-r from-emerald-400 to-cyan-400 hover:opacity-95 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer"
                          >
                            <CreditCard size={14} />
                            <span>Contratar via Mercado Pago (PIX / Cartão)</span>
                          </button>
                        )}

                        <a
                          href={handleWhatsAppContact(selectedPlan.name, selectedPlan.price)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer"
                        >
                          <MessageCircle size={14} className="text-[#25D366]" />
                          <span>Falar com Engenheiro</span>
                        </a>
                      </div>
                    </div>

                    {/* 3 Colunas de Detalhamento Técnico Desktop */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                      
                      {/* Coluna 1: Entregáveis do Projeto */}
                      <div className="bg-black/30 border border-white/10 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center gap-2 font-bold text-emerald-400 border-b border-white/10 pb-2">
                          <Box size={15} />
                          <span>Entregáveis no Pacote ZIP</span>
                        </div>
                        <div className="space-y-2.5">
                          {selectedPlan.deliverables && selectedPlan.deliverables.length > 0 ? (
                            selectedPlan.deliverables.map((item, i) => (
                              <div key={i} className="space-y-0.5">
                                <p className="font-semibold text-white flex items-center gap-1.5">
                                  <Check size={12} className="text-emerald-400 shrink-0" />
                                  <span>{item.title}</span>
                                </p>
                                <p className="text-[11px] text-gray-400 pl-4 leading-relaxed">
                                  {item.desc}
                                </p>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-400 text-[11px]">Consulte as especificações detalhadas.</p>
                          )}
                        </div>
                      </div>

                      {/* Coluna 2: Especificações Técnicas & Inteligência Artificial */}
                      <div className="bg-black/30 border border-white/10 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center gap-2 font-bold text-cyan-400 border-b border-white/10 pb-2">
                          <Cpu size={15} />
                          <span>Cluster de IA & Infraestrutura</span>
                        </div>
                        <div className="space-y-2 text-[11px]">
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Modelos Alocados:</span>
                            <span className="text-white font-medium">{selectedPlan.specs?.aiModels || 'Cluster Gemini / NVIDIA'}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Hardware & ESP32:</span>
                            <span className="text-white font-medium">
                              {selectedPlan.specs?.esp32Support ? 'Firmware PlatformIO C++ + Wokwi JSON' : 'Apenas degustação inicial'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Containers & Deploy:</span>
                            <span className="text-white font-medium">
                              {selectedPlan.specs?.dockerSupport ? 'Docker Compose + Mosquitto MQTT nativo' : 'Não incluso'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Ativação do Acesso:</span>
                            <span className="text-emerald-400 font-mono font-bold">{selectedPlan.specs?.activationTime}</span>
                          </div>
                        </div>
                      </div>

                      {/* Coluna 3: Segurança Jurídica, Garantia & Mercado Pago */}
                      <div className="bg-black/30 border border-white/10 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center gap-2 font-bold text-amber-400 border-b border-white/10 pb-2">
                          <Shield size={15} />
                          <span>Licença & Segurança Mercado Pago</span>
                        </div>
                        <div className="space-y-2 text-[11px]">
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Propriedade Intelectual:</span>
                            <span className="text-white font-medium">{selectedPlan.specs?.commercialRights}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Modalidade de Cobrança:</span>
                            <span className="text-white font-medium">{selectedPlan.specs?.billingType}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Suporte Técnico:</span>
                            <span className="text-white font-medium">{selectedPlan.specs?.supportLevel}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono uppercase text-[10px]">Proteção INPI & Legislação:</span>
                            <span className="text-gray-300">Software registrado sob a Lei nº 9.609/1998</span>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ============================================================== */}
            {/* ABA 2: MATRIZ COMPARATIVA                                      */}
            {/* ============================================================== */}
            {activeTab === 'matrix' && (
              <div className="space-y-4">
                
                {/* Visualização Mobile: Comparação Lado a Lado de 2 Planos */}
                <div className="sm:hidden space-y-3">
                  <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-3.5 space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Sliders size={14} className="text-cyan-400" />
                        <span>Comparar Planos Lado a Lado</span>
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Escolha 2 planos para analisar as diferenças no celular sem cortes.
                      </p>
                    </div>

                    {/* Seletores dos 2 planos a comparar */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] font-mono text-gray-400 block mb-1">Plano A:</span>
                        <select
                          value={comparePlanA}
                          onChange={(e) => setComparePlanA(e.target.value)}
                          className="w-full bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-cyan-300 font-bold focus:outline-none"
                        >
                          <option value="free">Free Trial (R$ 0)</option>
                          <option value="single_project">Passe Avulso (R$ 97)</option>
                          <option value="pro">Pro Maker (R$ 297)</option>
                          <option value="agency">Agency B2B (R$ 897)</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-gray-400 block mb-1">Plano B:</span>
                        <select
                          value={comparePlanB}
                          onChange={(e) => setComparePlanB(e.target.value)}
                          className="w-full bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-emerald-300 font-bold focus:outline-none"
                        >
                          <option value="single_project">Passe Avulso (R$ 97)</option>
                          <option value="pro">Pro Maker (R$ 297)</option>
                          <option value="agency">Agency B2B (R$ 897)</option>
                          <option value="enterprise">Enterprise</option>
                          <option value="free">Free Trial (R$ 0)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Tabela de Comparação 2 Colunas Mobile */}
                  <div className="bg-[#0e111a] border border-white/10 rounded-2xl overflow-hidden divide-y divide-white/5">
                    <div className="grid grid-cols-12 bg-black/40 px-3 py-2 text-[11px] font-mono font-bold border-b border-white/10">
                      <div className="col-span-6 text-gray-400">Recurso</div>
                      <div className="col-span-3 text-cyan-300 text-center truncate">{PLANS[comparePlanA]?.name || comparePlanA}</div>
                      <div className="col-span-3 text-emerald-300 text-center truncate">{PLANS[comparePlanB]?.name || comparePlanB}</div>
                    </div>

                    {PLAN_COMPARISON_MATRIX.map((row, idx) => {
                      const valA = (row as any)[comparePlanA];
                      const valB = (row as any)[comparePlanB];

                      const renderMiniCell = (val: string | boolean, isB: boolean) => {
                        if (typeof val === 'boolean') {
                          return val ? (
                            <CheckCircle2 size={14} className={isB ? 'text-emerald-400 mx-auto' : 'text-cyan-400 mx-auto'} />
                          ) : (
                            <span className="text-gray-600 block text-center">—</span>
                          );
                        }
                        return <span className={`text-[11px] font-medium block text-center ${isB ? 'text-emerald-300' : 'text-cyan-300'}`}>{val}</span>;
                      };

                      return (
                        <div key={idx} className="grid grid-cols-12 px-3 py-2.5 items-center hover:bg-white/[0.02]">
                          <div className="col-span-6 pr-2">
                            <span className="text-xs font-semibold text-white block leading-tight">{row.feature}</span>
                            <span className="text-[9px] font-mono text-gray-500 uppercase">{row.category}</span>
                          </div>
                          <div className="col-span-3 text-center">{renderMiniCell(valA, false)}</div>
                          <div className="col-span-3 text-center">{renderMiniCell(valB, true)}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Botão para alternar para visualização de tabela completa com scroll se o usuário quiser */}
                  <button
                    type="button"
                    onClick={() => setShowFullMatrixOnMobile(!showFullMatrixOnMobile)}
                    className="w-full text-center py-2 text-xs font-mono text-gray-400 hover:text-white transition-colors"
                  >
                    {showFullMatrixOnMobile ? '▲ Ocultar tabela desktop' : '▼ Ver tabela completa com todos os planos'}
                  </button>

                  {showFullMatrixOnMobile && (
                    <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-3 overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[550px]">
                        <thead>
                          <tr className="border-b border-white/10 text-gray-400 font-mono text-[10px]">
                            <th className="py-2 px-2">Recurso</th>
                            <th className="py-2 px-2">Free</th>
                            <th className="py-2 px-2 text-cyan-400">Avulso</th>
                            <th className="py-2 px-2 text-emerald-400">Pro</th>
                            <th className="py-2 px-2 text-amber-400">Agency</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {PLAN_COMPARISON_MATRIX.map((row, i) => (
                            <tr key={i}>
                              <td className="py-2 px-2 text-white font-medium">{row.feature}</td>
                              <td className="py-2 px-2 text-gray-400">{typeof row.free === 'boolean' ? (row.free ? '✓' : '—') : row.free}</td>
                              <td className="py-2 px-2 text-cyan-300">{typeof row.single_project === 'boolean' ? (row.single_project ? '✓' : '—') : row.single_project}</td>
                              <td className="py-2 px-2 text-emerald-300">{typeof row.pro === 'boolean' ? (row.pro ? '✓' : '—') : row.pro}</td>
                              <td className="py-2 px-2 text-amber-300">{typeof row.agency === 'boolean' ? (row.agency ? '✓' : '—') : row.agency}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Visualização Desktop: Tabela Completa */}
                <div className="hidden sm:block bg-[#0e111a] border border-white/10 rounded-2xl p-4 sm:p-5 overflow-x-auto animate-in fade-in duration-200">
                  <div className="mb-4">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Sliders size={16} className="text-cyan-400" />
                      Comparativo Técnico Completo de Recursos
                    </h4>
                    <p className="text-xs text-gray-400">
                      Compare lado a lado todas as capacidades da plataforma em cada modalidade de contratação.
                    </p>
                  </div>

                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/15 text-gray-400 font-mono text-[11px]">
                        <th className="py-2.5 px-3">Recurso / Capacidade</th>
                        <th className="py-2.5 px-3">Free</th>
                        <th className="py-2.5 px-3 text-cyan-400">Passe Avulso</th>
                        <th className="py-2.5 px-3 text-emerald-400">Pro Maker</th>
                        <th className="py-2.5 px-3 text-amber-400">Agency B2B</th>
                        <th className="py-2.5 px-3 text-purple-400">Enterprise</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {PLAN_COMPARISON_MATRIX.map((row, idx) => {
                        const renderCell = (val: string | boolean) => {
                          if (typeof val === 'boolean') {
                            return val ? (
                              <CheckCircle2 size={15} className="text-emerald-400" />
                            ) : (
                              <span className="text-gray-600">—</span>
                            );
                          }
                          return <span className="font-medium text-gray-200">{val}</span>;
                        };

                        return (
                          <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-2.5 px-3 font-semibold text-white">
                              <span>{row.feature}</span>
                              <span className="block text-[10px] font-mono text-gray-400 font-normal">{row.category}</span>
                            </td>
                            <td className="py-2.5 px-3">{renderCell(row.free)}</td>
                            <td className="py-2.5 px-3 text-cyan-300">{renderCell(row.single_project)}</td>
                            <td className="py-2.5 px-3 text-emerald-300">{renderCell(row.pro)}</td>
                            <td className="py-2.5 px-3 text-amber-300">{renderCell(row.agency)}</td>
                            <td className="py-2.5 px-3 text-purple-300">{renderCell(row.enterprise)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* ============================================================== */}
            {/* ABA 3: PERGUNTAS FREQUENTES & FAQ                              */}
            {/* ============================================================== */}
            {activeTab === 'faq' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                {faqItems.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const colorClass = item.color === 'emerald'
                    ? 'text-emerald-400'
                    : item.color === 'cyan'
                      ? 'text-cyan-400'
                      : item.color === 'amber'
                        ? 'text-amber-400'
                        : 'text-purple-400';

                  return (
                    <div
                      key={idx}
                      className="bg-[#0e111a] border border-white/10 rounded-2xl p-4 transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between text-left font-bold text-white text-xs sm:text-sm cursor-pointer"
                      >
                        <span className={`flex items-center gap-2 ${colorClass}`}>
                          <CheckCircle2 size={15} className="shrink-0" />
                          <span>{item.q}</span>
                        </span>
                        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      
                      <div className={`mt-2 text-xs text-gray-300 leading-relaxed pl-6 ${isOpen ? 'block' : 'hidden sm:block'}`}>
                        {item.a}
                      </div>
                    </div>
                  );
                })}

                {/* Box de Suporte WhatsApp no FAQ */}
                <div className="bg-emerald-500/[0.08] border border-emerald-500/20 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left mt-4">
                  <div className="flex items-center gap-2.5">
                    <MessageCircle size={20} className="text-[#25D366] shrink-0" />
                    <div>
                      <p className="font-bold text-white text-xs">Ainda tem dúvidas sobre qual plano escolher?</p>
                      <p className="text-[11px] text-gray-300">Converse em tempo real com nossa equipe de engenharia no WhatsApp.</p>
                    </div>
                  </div>
                  <a
                    href={handleWhatsAppContact('Dúvidas Gerais sobre Planos', 0)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-4 py-2 bg-[#25D366] hover:bg-[#1ebd58] text-white font-bold text-xs rounded-xl transition-all uppercase tracking-wider shrink-0 flex items-center justify-center gap-1.5"
                  >
                    <span>Conversar Agora</span>
                    <ArrowRight size={13} />
                  </a>
                </div>
              </div>
            )}

          </div>

          {/* ============================================================== */}
          {/* BARRA FIXA INFERIOR NO MOBILE (STICKY BOTTOM ACTION BAR)       */}
          {/* Garante que o cliente tem o botão de compra sempre à mão       */}
          {/* ============================================================== */}
          {activeTab === 'plans' && selectedPlan.checkoutType && (
            <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#090b12]/95 backdrop-blur-lg border-t border-white/10 p-3 flex items-center justify-between gap-3 shadow-[0_-10px_25px_rgba(0,0,0,0.5)]">
              <div>
                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-[10px] text-gray-400 font-sans">R$</span>
                  <span className={`text-xl font-black ${
                    selectedPlanId === 'pro' ? 'text-emerald-400' : selectedPlanId === 'single_project' ? 'text-cyan-400' : 'text-amber-400'
                  }`}>
                    {selectedPlan.price}
                  </span>
                  <span className="text-[10px] text-gray-400 font-sans">
                    {selectedPlan.type === 'single' ? '/avulso' : '/mês'}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-gray-400 truncate max-w-[130px] block">
                  {selectedPlan.name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={handleWhatsAppContact(selectedPlan.name, selectedPlan.price)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-white/10 active:bg-white/20 text-[#25D366] flex items-center justify-center shrink-0 border border-white/10"
                  title="WhatsApp"
                >
                  <MessageCircle size={18} />
                </a>

                <button
                  type="button"
                  onClick={() => handleOpenCheckout(selectedPlan.checkoutType!, selectedPlan.name)}
                  className={`py-2.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md text-black ${
                    selectedPlanId === 'pro'
                      ? 'bg-emerald-400 hover:bg-emerald-300 shadow-emerald-500/25'
                      : selectedPlanId === 'single_project'
                        ? 'bg-cyan-400 hover:bg-cyan-300 shadow-cyan-500/25'
                        : 'bg-amber-400 hover:bg-amber-300 shadow-amber-500/25'
                  }`}
                >
                  <Zap size={14} fill="currentColor" />
                  <span>{selectedPlan.type === 'single' ? 'Comprar Cota' : 'Assinar Agora'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* RODAPÉ DESKTOP                                                 */}
          {/* ============================================================== */}
          <div className="hidden sm:flex mt-3 pt-3 border-t border-white/10 shrink-0 items-center justify-between gap-3 text-xs bg-black/20 rounded-2xl p-3">
            <div className="flex items-center gap-2.5 text-gray-400">
              <ShieldCheck className="text-emerald-400 shrink-0" size={18} />
              <div>
                <p className="text-white font-medium text-xs">Checkout Oficial Mercado Pago • Conexão Segura</p>
                <p className="text-[11px] text-gray-400">Aprovação imediata de cotas via PIX instantâneo ou Cartão de Crédito até 12x.</p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <a
                href={handleWhatsAppContact('Dúvidas Comerciais & Planos', 0)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#1ebd58] text-white font-bold py-2 px-4 rounded-xl transition-all text-xs uppercase tracking-wider shrink-0 cursor-pointer shadow-sm"
              >
                <MessageCircle size={15} />
                <span>Atendimento WhatsApp (19 99465-6845)</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* MODAL DE CHECKOUT MERCADO PAGO INTEGRADO (PIX E CARTÃO) */}
      <PixCheckoutModal
        isOpen={pixCheckoutConfig.isOpen}
        onClose={() => setPixCheckoutConfig(prev => ({ ...prev, isOpen: false }))}
        type={pixCheckoutConfig.type}
        projectTitle={pixCheckoutConfig.title}
        onSessionUpdate={(session) => {
          if (session?.user?.email) {
            setUserEmail(session.user.email);
            setUserId(session.user.id);
            setUserName(session.user.user_metadata?.nome || session.user.email.split('@')[0]);
          }
        }}
        onSuccess={() => {
          if (onUpgradeSuccess) onUpgradeSuccess();
          onClose();
        }}
      />
    </>
  );
}
