import React, { useState, useEffect } from 'react';
import { 
  X, MessageCircle, Shield, ShieldCheck, CheckCircle2, Zap, Sparkles, Star, Download, 
  Cpu, Box, CreditCard, Lock, ArrowRight, Check, Layers, ChevronRight, 
  HelpCircle, FileCode, Sliders, ExternalLink, RefreshCw, Terminal, Building2,
  BadgeCheck, Users, Radio, AlertCircle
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

  // Navegação interna do modal
  const [activeTab, setActiveTab] = useState<'plans' | 'matrix' | 'faq'>('plans');
  const [billingFilter, setBillingFilter] = useState<'all' | 'subscription' | 'single'>('all');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('pro');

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

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
        <div className="bg-[#090b10] border border-white/15 rounded-3xl max-w-6xl w-full p-5 sm:p-7 shadow-[0_0_80px_rgba(0,255,136,0.14)] relative animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[95vh] flex flex-col text-slate-100">
          
          {/* Luz ambiente de destaque institucional */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-500/10 via-cyan-500/5 to-transparent rounded-tr-3xl pointer-events-none blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-cyan-500/10 via-transparent to-transparent rounded-bl-3xl pointer-events-none blur-2xl"></div>

          {/* Botão de Fechamento */}
          <button 
            onClick={onClose}
            className="absolute top-5 right-5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer z-20"
            title="Fechar"
          >
            <X size={18} />
          </button>

          {/* Cabeçalho Institucional Oficial */}
          <div className="text-center mb-5 shrink-0 relative z-10 pt-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-mono font-bold uppercase tracking-wider mb-2.5 shadow-sm">
              <Sparkles size={13} className="text-emerald-400" />
              <span>PARVUS INTELLIGENCE // LICENCIAMENTO & INFRAESTRUTURA</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Planos de Acesso & Licenciamento de Software
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto mt-1 leading-relaxed">
              Desenvolva sistemas fullstack, firmware ESP32 C++ nativo e infraestrutura IoT com compilação autônoma. Liberação automática via checkout Mercado Pago.
            </p>
          </div>

          {/* Barra de Status da Conta do Usuário & Garantia Mercado Pago */}
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl px-4 py-2.5 mb-4 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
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
              <div className="hidden sm:flex items-center gap-1 text-gray-400 font-mono text-[10px] border-l border-white/10 pl-3">
                <Lock size={11} className="text-cyan-400" />
                <span>SSL 256-Bit</span>
              </div>
            </div>
          </div>

          {/* Navegação Superior: Visão Geral / Comparativo / FAQ & Filtro */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4 shrink-0 border-b border-white/10 pb-3">
            
            {/* Abas Principais */}
            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 w-full sm:w-auto">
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
                <span>Perguntas Frequentes</span>
              </button>
            </div>

            {/* Filtro de Periodicidade / Modalidade (quando em modo 'plans') */}
            {activeTab === 'plans' && (
              <div className="flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-xs text-gray-400">
                <span className="text-[10px] font-mono uppercase px-2 text-gray-400 hidden md:inline">Modalidade:</span>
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

          {/* CONTEÚDO SCROLLÁVEL */}
          <div className="overflow-y-auto pr-1 flex-1 space-y-4">

            {/* ============================================================== */}
            {/* ABA 1: VISÃO GERAL DOS PLANOS (CARDS + PAINEL DETALHADO)       */}
            {/* ============================================================== */}
            {activeTab === 'plans' && (
              <div className="space-y-4">
                
                {/* Grid dos Cards de Planos - Com padding e sem sobreposição que corte os badges */}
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

                    // Cores temáticas elegantes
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
                        {/* Faixa / Badge do Topo (Dentro do fluxo seguro, sem cortes) */}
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
                            <span>{isSelected ? '✓ Detalhes exibidos abaixo' : 'Ver ficha técnica completa'}</span>
                            <ChevronRight size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* PAINEL DE DETALHAMENTO COMPLETO DO PLANO SELECIONADO ("Ao clicar, o usuário poderá ver tudo bem detalhadinho") */}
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

                  {/* 3 Colunas de Detalhamento Técnico */}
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
            )}

            {/* ============================================================== */}
            {/* ABA 2: MATRIZ COMPARATIVA COMPLETA                             */}
            {/* ============================================================== */}
            {activeTab === 'matrix' && (
              <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-4 sm:p-5 overflow-x-auto animate-in fade-in duration-200">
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
            )}

            {/* ============================================================== */}
            {/* ABA 3: PERGUNTAS FREQUENTES & FAQ INSTITUCIONAL                */}
            {/* ============================================================== */}
            {activeTab === 'faq' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-200">
                
                <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <h5 className="font-bold text-white text-xs flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 size={14} />
                    Como funciona o checkout do Mercado Pago?
                  </h5>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Você pode escolher pagar instantaneamente por <strong>PIX</strong> (QR Code dinâmico gerado pelo Mercado Pago) ou <strong>Cartão de Crédito</strong>. O servidor autentica e libera suas cotas e downloads em poucos segundos de forma 100% automatizada.
                  </p>
                </div>

                <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <h5 className="font-bold text-white text-xs flex items-center gap-1.5 text-cyan-400">
                    <CheckCircle2 size={14} />
                    O código-fonte gerado pertence a quem?
                  </h5>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Pertence 100% a você ou sua empresa! Uma vez adquirido o projeto avulso ou assinado o plano, você pode hospedar, modificar, comercializar para clientes finais e publicar sem royalties.
                  </p>
                </div>

                <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <h5 className="font-bold text-white text-xs flex items-center gap-1.5 text-amber-400">
                    <CheckCircle2 size={14} />
                    Posso cancelar a assinatura mensal quando quiser?
                  </h5>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Sim! Não existe cláusula de fidelidade. Você pode solicitar o encerramento do ciclo a qualquer momento diretamente no painel ou via WhatsApp com nossa equipe.
                  </p>
                </div>

                <div className="bg-[#0e111a] border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <h5 className="font-bold text-white text-xs flex items-center gap-1.5 text-purple-400">
                    <CheckCircle2 size={14} />
                    Emite Nota Fiscal para empresas (PJ)?
                  </h5>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Sim! O faturamento pode ser emitido em nome de sua Pessoa Jurídica com Nota Fiscal de Serviços eletrônica (NFS-e) para abatimento contábil.
                  </p>
                </div>

              </div>
            )}

          </div>

          {/* Rodapé Institucional com Suporte WhatsApp e Garantia */}
          <div className="mt-4 pt-3.5 border-t border-white/10 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-black/20 rounded-2xl p-3">
            <div className="flex items-center gap-2.5 text-gray-400">
              <ShieldCheck className="text-emerald-400 shrink-0" size={18} />
              <div>
                <p className="text-white font-medium text-xs">Checkout Oficial Mercado Pago • Conexão Segura</p>
                <p className="text-[11px] text-gray-400">Aprovação imediata de cotas via PIX instantâneo ou Cartão de Crédito.</p>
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

      {/* Modal de Checkout Mercado Pago Integrado (PIX e Cartão) */}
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
