import React, { useState, useEffect } from 'react';
import { 
  X, MessageCircle, Shield, ShieldCheck, CheckCircle2, Zap, Sparkles, Star, Download, 
  Cpu, Box, CreditCard, Lock, ArrowRight, Check, Layers, ChevronRight, ChevronDown, ChevronUp,
  HelpCircle, Sliders, Building2, Phone, ArrowUpRight, ArrowLeft, Gift, AlertTriangle
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import { PLANS, PLAN_COMPARISON_MATRIX, PlanDefinition } from '../../lib/plans.config';
import { buildWhatsAppCheckoutUrl } from '../../lib/whatsappCheckout';
import { PixCheckoutModal } from './PixCheckoutModal';
import { trackInitiateCheckout, trackContact, trackViewContent } from '../../lib/metaPixel';

interface UpgradeModalProps {
  onClose: () => void;
  onUpgradeSuccess?: () => void;
  onContinueFree?: () => void;
}

export function UpgradeModal({ onClose, onUpgradeSuccess, onContinueFree }: UpgradeModalProps) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [currentUserPlan, setCurrentUserPlan] = useState<string>('free');

  // Resgate de Cupom / Voucher VIP
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleRedeemCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponFeedback(null);
    try {
      let authHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          authHeaders['Authorization'] = `Bearer ${session.access_token}`;
        }
      }
      const res = await fetch(apiUrl('/api/coupons/redeem'), {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ code: couponInput.trim().toUpperCase() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCouponFeedback({ type: 'success', message: data.message || 'Cupom VIP ativado com sucesso!' });
        setCouponInput('');
        const newPlan = (data.profile?.plano || 'cota_avulsa').toLowerCase();
        setCurrentUserPlan(newPlan);
        try {
          localStorage.setItem('parvus_user_plan', newPlan);
          if (data.profile?.geracoes_limite) {
            localStorage.setItem('parvus_project_cotas', String(data.profile.geracoes_limite));
          }
        } catch {}
        window.dispatchEvent(new Event('parvus_entitlements_updated'));
        window.dispatchEvent(new Event('parvus_plan_updated'));
        if (onUpgradeSuccess) onUpgradeSuccess();
      } else {
        setCouponFeedback({ type: 'error', message: data.error || 'Não foi possível validar este cupom.' });
      }
    } catch (err: any) {
      setCouponFeedback({ type: 'error', message: err.message || 'Erro ao conectar ao servidor.' });
    } finally {
      setCouponLoading(false);
    }
  };

  // Navegação de visualização: 'plans' | 'matrix' | 'faq'
  const [activeTab, setActiveTab] = useState<'plans' | 'matrix' | 'faq'>('plans');
  const [billingFilter, setBillingFilter] = useState<'all' | 'subscription' | 'single'>('all');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('studio');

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
    type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise' | 'plan_studio' | 'plan_corporate';
    title: string;
  }>({
    isOpen: false,
    type: 'plan_studio',
    title: ''
  });

  // Fechar com tecla ESC para experiência fluida no desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    trackViewContent('Modal de Planos e Upgrade', 'Pricing');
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

  const handleOpenCheckout = (type: any, title: string) => {
    trackInitiateCheckout({ title, type });
    setPixCheckoutConfig({
      isOpen: true,
      type,
      title
    });
  };

  const handleWhatsAppContact = (planName: string, planPrice: number) => {
    trackContact({ channel: 'WhatsApp', label: planName });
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
  const displayPlanKeys = ['free', 'single_project', 'studio', 'corporate'].filter(key => {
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
      a: 'Você escolhe pagar instantaneamente por PIX (QR Code dinâmico com confirmação imediata) ou Cartão de Crédito em até 12x. A confirmação é processada em segundos via webhook e o sistema credita suas cotas e libera os downloads na hora de forma 100% automatizada.',
      color: 'emerald'
    },
    {
      q: 'O código-fonte gerado pertence a quem?',
      a: 'Pertence 100% a você ou sua empresa! Uma vez adquirido o projeto avulso ou assinado o plano, você pode hospedar, modificar, comercializar para seus clientes finais e publicar sem pagar nenhum royalty para a Parvus.',
      color: 'cyan'
    },
    {
      q: 'Qual a diferença entre o Studio Integrador (R$ 1.290) e o Corporate Squad (R$ 2.890)?',
      a: 'O Studio Integrador (R$ 1.290/mês) inclui 1 assento de engenharia, até 25 gerações e esteira completa de firmware PlatformIO e Wokwi. Já o Corporate Squad (R$ 2.890/mês) é dimensionado para squads (5 assentos), 80 gerações mensais, suporte a protocolos industriais avançados (Modbus, CAN bus) e documentação e manuais 100% White-Label sem marca Parvus para entrega direta a clientes finais.',
      color: 'cyan'
    },
    {
      q: 'Posso cancelar a assinatura mensal quando quiser?',
      a: 'Sim! Não existe fidelidade nem multa de cancelamento. Você pode interromper o ciclo a qualquer momento a 1 clique no painel ou via WhatsApp com nossa equipe.',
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
      {/* =================================================================== */}
      {/* CONTAINER FULLSCREEN TOTAL (SEM CARA DE POPUP NO PC E NO CELULAR)   */}
      {/* Substitui a caixa flutuante espremida por uma página imersiva real  */}
      {/* =================================================================== */}
      <div className="fixed inset-0 z-50 bg-[var(--bg-0)] overflow-y-auto text-[var(--fg-1)] flex flex-col animate-in duration-150">

        {/* ================================================================= */}
        {/* HEADER SUPERIOR FIXO / STICKY: Limpo, Profissional & Navegável    */}
        {/* ================================================================= */}
        <header className="sticky top-0 z-40 bg-[var(--bg-1)]/95 backdrop-blur-xl border-b border-[var(--line-1)] px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Lado Esquerdo: Identidade & Título */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400/20 to-[var(--bg-1)] border border-[var(--ok-line)] flex items-center justify-center text-[var(--ok)] shrink-0 ">
              <Sparkles size={18} />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-[11px] font-mono font-bold text-[var(--ok)]  tracking-normal">
                  PARVUS INTELLIGENCE
                </span>
                <span className="hidden sm:inline text-[var(--fg-3)] text-xs">•</span>
                <span className="hidden sm:inline text-xs font-mono text-[var(--fg-2)] ">
                  Licenciamento & Infraestrutura
                </span>
              </div>
              <h1 className="text-sm sm:text-lg font-black text-[var(--fg-1)] leading-tight tracking-tight truncate">
                Planos de Acesso & Licenciamento
              </h1>
            </div>
          </div>

          {/* Centro: Abas de Navegação (Desktop) */}
          <div className="hidden md:flex items-center gap-1 bg-[var(--bg-2)] p-1 rounded-xl border border-[var(--line-1)] text-xs shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('plans')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeTab === 'plans'
                  ? 'bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)] shadow-sm'
                  : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
              }`}
            >
              <Layers size={14} />
              <span>Visão dos Planos</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeTab === 'matrix'
                  ? 'bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)] shadow-sm'
                  : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
              }`}
            >
              <Sliders size={14} />
              <span>Matriz Comparativa</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('faq')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeTab === 'faq'
                  ? 'bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn-line)] shadow-sm'
                  : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
              }`}
            >
              <HelpCircle size={14} />
              <span>Dúvidas Frequentes</span>
            </button>
          </div>

          {/* Lado Direito: Status da Conta & Botão de Fechar com atalho Esc */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Status da Conta */}
            <div className="flex items-center gap-2 text-xs bg-[var(--bg-2)] border border-[var(--line-1)] px-3 py-1.5 rounded-xl font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="hidden lg:inline text-[var(--fg-2)] truncate max-w-[160px]">
                {userEmail || 'Visitante'}
              </span>
              <span className="hidden lg:inline text-[var(--fg-3)]">•</span>
              <span className="text-xs text-[var(--fg-2)]">Plano: </span>
              <strong className="text-[var(--ok)]  font-bold text-xs sm:text-xs">
                {currentUserPlan}
              </strong>
            </div>

            {/* Botão de Fechar / Voltar ao App */}
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 bg-[var(--bg-3)] hover:bg-white/15 active:bg-white/20 text-[var(--fg-1)] hover:text-[var(--fg-1)] px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border border-[var(--line-1)]"
              title="Voltar ao Sistema (Esc)"
              aria-label="Voltar"
            >
              <span className="hidden sm:inline">Voltar ao App</span>
              <span className="hidden sm:inline text-xs font-mono px-1.5 py-0.5 rounded bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)]">Esc</span>
              <X size={16} />
            </button>
          </div>
        </header>

        {/* NAVEGAÇÃO MOBILE (ABAS VISÍVEIS APENAS NO CELULAR) */}
        <div className="md:hidden px-3 pt-2 pb-1 shrink-0 bg-[var(--bg-2)] border-b border-[var(--line-1)]">
          <div className="flex items-center gap-1 bg-[var(--bg-2)] p-1 rounded-xl border border-[var(--line-1)] text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('plans')}
              className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'plans'
                  ? 'bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)] shadow-sm'
                  : 'text-[var(--fg-2)]'
              }`}
            >
              <Layers size={13} />
              <span>Planos</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'matrix'
                  ? 'bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)] shadow-sm'
                  : 'text-[var(--fg-2)]'
              }`}
            >
              <Sliders size={13} />
              <span>Comparativo</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('faq')}
              className={`flex-1 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'faq'
                  ? 'bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn-line)] shadow-sm'
                  : 'text-[var(--fg-2)]'
              }`}
            >
              <HelpCircle size={13} />
              <span>Dúvidas</span>
            </button>
          </div>

          {/* Seletor rápido de planos no mobile */}
          {activeTab === 'plans' && (
            <div className="mt-2 pt-2 border-t border-[var(--line-1)] flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedPlanId('single_project');
                  setMobileViewStyle('focused');
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  selectedPlanId === 'single_project' && mobileViewStyle === 'focused'
                    ? 'bg-emerald-400 text-black font-black ring-1 ring-emerald-300'
                    : 'bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--ok-line)]'
                }`}
              >
                <Zap size={11} fill={selectedPlanId === 'single_project' ? 'currentColor' : 'none'} className="text-[var(--ok)]" />
                <span>Passe Avulso • R$ 97</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlanId('corporate');
                  setMobileViewStyle('focused');
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  (selectedPlanId === 'corporate' || selectedPlanId === 'agency') && mobileViewStyle === 'focused'
                    ? 'bg-white text-black font-black ring-1 ring-white/60'
                    : 'bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)]'
                }`}
              >
                <Star size={11} fill={(selectedPlanId === 'corporate' || selectedPlanId === 'agency') ? 'currentColor' : 'none'} className="text-[var(--fg-1)]" />
                <span>Corporate Squad • R$ 2.890</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlanId('studio');
                  setMobileViewStyle('focused');
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  (selectedPlanId === 'studio' || selectedPlanId === 'pro') && mobileViewStyle === 'focused'
                    ? 'bg-[var(--bg-3)] text-black font-black ring-1 ring-[var(--line-2)]'
                    : 'bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)]'
                }`}
              >
                <Zap size={11} fill={(selectedPlanId === 'studio' || selectedPlanId === 'pro') ? 'currentColor' : 'none'} />
                <span>Studio Integrador • R$ 1.290</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlanId('enterprise');
                  setMobileViewStyle('focused');
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  selectedPlanId === 'enterprise' && mobileViewStyle === 'focused'
                    ? 'bg-slate-200 text-black font-black ring-1 ring-slate-100'
                    : 'bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)]'
                }`}
              >
                <Building2 size={11} />
                <span>Industrial Enterprise • R$ 6.900</span>
              </button>
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* CORPO PRINCIPAL COM SCROLL FLUIDO DA PÁGINA (SEM TRUNCAMENTO)     */}
        {/* ================================================================= */}
        <main className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 flex-1 space-y-8 sm:space-y-12">

          {/* =============================================================== */}
          {/* HERO PRINCIPAL: Título, Subtítulo & Filtro de Periodicidade     */}
          {/* =============================================================== */}
          <div className="text-center max-w-3xl mx-auto space-y-3.5 pt-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)] text-xs font-mono font-bold  tracking-wider shadow-sm">
              <Sparkles size={13} className="text-[var(--ok)]" />
              <span>CLUSTER DE COMPILAÇÃO DEDICADA & FIRMWARE NATIVO</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[var(--fg-1)] tracking-tight">
              Escolha o Nível de Licenciamento Ideal
            </h2>

            <p className="text-xs sm:text-base text-[var(--fg-2)] leading-relaxed max-w-2xl mx-auto">
              Desenvolva sistemas fullstack, firmware ESP32 C++ nativo e infraestrutura IoT com compilação autônoma. Liberação automática via checkout seguro Mercado Pago.
            </p>

            {/* Selos de Confiança */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-1 text-xs font-mono text-[var(--fg-2)]">
              <div className="flex items-center gap-1.5 text-[var(--ok)]">
                <Zap size={13} fill="var(--ok)" />
                <span>PIX Instantâneo & Cartão até 12x</span>
              </div>
              <div className="flex items-center gap-1.5 text-[var(--fg-1)]">
                <Lock size={12} />
                <span>Mercado Pago Oficial (SSL 256-Bit)</span>
              </div>
              <div className="flex items-center gap-1.5 text-[var(--warn)]">
                <Shield size={13} />
                <span>Código 100% Livre de Royalties</span>
              </div>
            </div>

            {/* Box de Resgate de Cupom VIP */}
            <div className="max-w-xl mx-auto pt-2">
              <form onSubmit={handleRedeemCoupon} className="p-2.5 sm:p-3 rounded-md bg-gradient-to-r from-emerald-500/10 via-[var(--bg-2)] to-transparent border border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2.5 text-left w-full sm:w-auto">
                  <div className="w-8 h-8 rounded-lg bg-[var(--ok-bg)] text-[var(--ok)] flex items-center justify-center shrink-0">
                    <Gift size={16} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--fg-1)] flex items-center gap-1.5">
                      <span>Possui um Voucher VIP ou Cupom?</span>
                      <span className="text-xs text-[var(--ok)] font-mono px-1.5 py-0.2 bg-[var(--ok-bg)] rounded border border-emerald-500/25">LinkedIn / Reunião</span>
                    </div>
                    <div className="text-xs text-[var(--fg-2)]">Resgate cotas gratuitas ou 30 dias de teste de plano</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="EX: LINKEDIN-VIP-3"
                    className="bg-[var(--overlay)] border border-[var(--line-2)] rounded-xl px-3 py-1.5 text-xs text-[var(--fg-1)]  font-mono font-bold focus:outline-none focus:border-emerald-400 w-full sm:w-36"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading || !couponInput.trim()}
                    className="px-3.5 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-black font-bold text-xs rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow whitespace-nowrap"
                  >
                    {couponLoading ? '...' : 'Resgatar'}
                  </button>
                </div>
              </form>

              {couponFeedback && (
                <div className={`mt-2 p-2.5 rounded-xl text-xs font-mono font-bold flex items-center justify-between gap-2 ${
                  couponFeedback.type === 'success' 
                    ? 'bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)]' 
                    : 'bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)]'
                }`}>
                  <div className="flex items-center gap-2">
                    {couponFeedback.type === 'success' ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                    <span>{couponFeedback.message}</span>
                  </div>
                  {couponFeedback.type === 'success' && onContinueFree && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onContinueFree();
                      }}
                      className="px-2.5 py-1 bg-emerald-400 text-black rounded-lg text-xs font-sans font-black  tracking-wider hover:bg-emerald-300 transition-colors cursor-pointer"
                    >
                      Iniciar Geração
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Filtro de Modalidade (Desktop & Tablet) */}
            {activeTab === 'plans' && (
              <div className="hidden sm:inline-flex items-center p-1 rounded-md bg-[var(--overlay)] border border-[var(--line-1)] text-xs mt-3 shadow-inner">
                <button
                  type="button"
                  onClick={() => setBillingFilter('all')}
                  className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
                    billingFilter === 'all' ? 'bg-white/15 text-[var(--fg-1)] shadow-sm' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  Todos os Planos
                </button>
                <button
                  type="button"
                  onClick={() => setBillingFilter('subscription')}
                  className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
                    billingFilter === 'subscription' ? 'bg-[var(--ok-bg)] text-[var(--ok)] shadow-sm border border-[var(--ok-line)]' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  Assinatura Mensal (Sem Fidelidade)
                </button>
                <button
                  type="button"
                  onClick={() => setBillingFilter('single')}
                  className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
                    billingFilter === 'single' ? 'bg-[var(--bg-2)] text-[var(--fg-1)] shadow-sm border border-[var(--line-2)]' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  Passe Avulso (Pagamento Único)
                </button>
              </div>
            )}
          </div>

          {/* =============================================================== */}
          {/* ABA 1: VISÃO GERAL DOS PLANOS (CARDS ESPAÇOSOS + FICHA TÉCNICA)  */}
          {/* =============================================================== */}
          {activeTab === 'plans' && (
            <div className="space-y-10">

              {/* ------------------------------------------------------------ */}
              {/* GRADE DE CARDS NO DESKTOP: ALTURA COMPLETA, SEM CORTES      */}
              {/* ------------------------------------------------------------ */}
              <div className="hidden sm:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch pt-2">
                {displayPlanKeys.map((key) => {
                  const plan = PLANS[key];
                  if (!plan) return null;

                  const isSelected = selectedPlanId === key;
                  const isCurrent = currentUserPlan === key;
                  const isPro = key === 'pro' || key === 'studio';
                  const isSingle = key === 'single_project';
                  const isAgency = key === 'agency' || key === 'corporate';
                  const isFree = key === 'free';

                  // Estilos visuais de destaque (Pro Maker em destaque esmeralda elevado)
                  const borderClass = isPro
                    ? 'border-2 border-emerald-400  ring-1 ring-emerald-400/40'
                    : isSingle
                      ? 'border border-[var(--line-2)] hover:border-[var(--line-2)] '
                      : isAgency
                        ? 'border border-[var(--warn-line)] hover:border-amber-400 '
                        : 'border border-[var(--line-1)] hover:border-[var(--line-2)]';

                  const bgGradient = isPro
                    ? 'bg-gradient-to-b from-emerald-500/[0.14] via-[#0d101a] to-[#0a0c14]'
                    : isSingle
                      ? 'bg-gradient-to-b from-[var(--bg-1)]/[0.08] via-[#0d101a] to-[#0a0c14]'
                      : isAgency
                        ? 'bg-gradient-to-b from-amber-500/[0.08] via-[#0d101a] to-[#0a0c14]'
                        : 'bg-[var(--bg-1)]';

                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedPlanId(key)}
                      className={`rounded-lg ${borderClass} ${bgGradient} p-6 flex flex-col justify-between transition-all cursor-pointer relative group ${
                        isPro ? 'transform lg:-translate-y-2' : ''
                      }`}
                    >
                      {/* Topo do Card: Badge de Destaque */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className={`text-xs font-mono font-extrabold  tracking-wider px-2.5 py-0.5 rounded-full border ${
                            isPro
                              ? 'bg-[var(--ok-bg)] text-[var(--ok)] border-[var(--ok-line)] shadow-sm'
                              : isSingle
                                ? 'bg-[var(--bg-2)] text-[var(--fg-1)] border-[var(--line-2)]'
                                : isAgency
                                  ? 'bg-[var(--warn-bg)] text-[var(--warn)] border-[var(--warn-line)]'
                                  : 'bg-[var(--bg-3)] text-[var(--fg-2)] border-[var(--line-2)]'
                          }`}>
                            {plan.badge || plan.subtitle}
                          </span>

                          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-1)]">
                            {plan.generations === Number.POSITIVE_INFINITY 
                              ? 'Ilimitado' 
                              : `${plan.generations} ${plan.generations === 1 ? 'Cota' : 'Gerações'}`}
                          </span>
                        </div>

                        {/* Título & Descrição do Público-Alvo */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-extrabold text-xl text-[var(--fg-1)] tracking-tight">
                              {plan.name}
                            </h3>
                            {isCurrent && (
                              <span className="text-xs font-mono font-bold text-[var(--ok)] bg-[var(--ok-bg)] border border-[var(--ok-line)] px-2 py-0.5 rounded">
                                Atual
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--fg-2)] mt-1 min-h-[36px] leading-relaxed">
                            {plan.idealFor}
                          </p>
                        </div>

                        {/* Bloco de Preço de Alto Impacto */}
                        <div className="my-3 pb-4 border-b border-[var(--line-1)]">
                          <div className="flex items-baseline gap-1 font-mono">
                            <span className="text-sm text-[var(--fg-2)] font-sans">R$</span>
                            <span className={`text-4xl font-black tracking-tight ${
                              isPro ? 'text-[var(--ok)]' : isSingle ? 'text-[var(--fg-1)]' : isAgency ? 'text-[var(--warn)]' : 'text-[var(--fg-1)]'
                            }`}>
                              {plan.price === 0 ? '0' : plan.price}
                            </span>
                            <span className="text-xs text-[var(--fg-2)] font-sans font-medium">
                              {plan.price === 0 ? '/grátis' : plan.type === 'single' ? '/cota avulsa' : '/mês'}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-[var(--fg-2)] block mt-1">
                            {plan.type === 'single' ? '⚡ Pagamento único • Sem fidelidade' : '🔄 Renovação mensal • Cancele quando quiser'}
                          </span>
                        </div>

                        {/* BOTÃO PRINCIPAL DE AÇÃO (IMEDIATO NO TOPO DO CARD) */}
                        <div className="my-4">
                          {isFree ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onClose();
                                if (onContinueFree) onContinueFree();
                              }}
                              className="w-full text-center bg-[var(--bg-3)] hover:bg-white/15 text-[var(--fg-1)] font-bold py-3 rounded-xl text-xs  tracking-wider transition-all cursor-pointer border border-[var(--line-2)]"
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
                              className={`w-full text-center py-3.5 rounded-xl text-xs  tracking-wider font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] ${
                                isPro
                                  ? 'bg-emerald-400 hover:bg-emerald-300 text-black shadow-emerald-500/30'
                                  : isSingle
                                    ? 'bg-[var(--bg-3)] hover:bg-[var(--bg-3)] text-black border border-[var(--line-1)]'
                                    : 'bg-amber-400 hover:bg-amber-300 text-black shadow-amber-500/30'
                              }`}
                            >
                              <Zap size={14} fill="currentColor" />
                              <span>{isSingle ? 'Comprar Passe Avulso (R$ 97)' : isAgency ? 'Assinar Corporate Squad' : 'Assinar Studio Integrador'}</span>
                            </button>
                          )}
                        </div>

                        {/* Lista de Recursos Visíveis (Sem truncamento) */}
                        <div className="space-y-2.5 pt-2">
                          <span className="text-xs font-mono font-bold text-[var(--fg-2)]  tracking-wider block">
                            O que está incluso:
                          </span>
                          <ul className="text-xs text-[var(--fg-2)] space-y-2.5">
                            {plan.features.map((f, i) => (
                              <li key={i} className="flex items-start gap-2.5 leading-snug">
                                <CheckCircle2 size={15} className={`shrink-0 mt-0.5 ${
                                  isPro ? 'text-[var(--ok)]' : isSingle ? 'text-[var(--fg-1)]' : isAgency ? 'text-[var(--warn)]' : 'text-[var(--fg-2)]'
                                }`} />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Botão para ver Ficha Técnica Completa abaixo */}
                      <div className="pt-5 border-t border-[var(--line-1)] mt-6">
                        <button
                          type="button"
                          onClick={() => setSelectedPlanId(key)}
                          className={`w-full py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 ${
                            isSelected 
                              ? 'text-[var(--fg-1)] bg-white/15 border border-[var(--line-2)] shadow-sm' 
                              : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)] border border-transparent'
                          }`}
                        >
                          <span>{isSelected ? '✓ Ficha Técnica exibida abaixo' : 'Ver entregáveis & especificações'}</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* ------------------------------------------------------------ */}
              {/* VISUALIZAÇÃO MOBILE (CARD FOCADO OU LISTA COMPACTA)           */}
              {/* ------------------------------------------------------------ */}
              <div className="sm:hidden space-y-4">
                {mobileViewStyle === 'focused' ? (
                  <div className={`rounded-md border p-5 relative overflow-hidden transition-all shadow-xl ${
                    selectedPlanId === 'pro'
                      ? 'border-emerald-400 bg-gradient-to-b from-emerald-500/[0.12] via-[#0e121e] to-[#0a0d15] '
                      : selectedPlanId === 'single_project'
                        ? 'border-[var(--line-2)] bg-gradient-to-b from-[var(--bg-1)]/[0.10] via-[#0e121e] to-[#0a0d15] '
                        : selectedPlanId === 'agency'
                          ? 'border-amber-400 bg-gradient-to-b from-amber-500/[0.10] via-[#0e121e] to-[#0a0d15] '
                          : 'border-[var(--line-2)] bg-[var(--bg-1)]'
                  }`}>
                    
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-xs font-mono font-extrabold  tracking-wider px-2.5 py-0.5 rounded-full border ${
                        selectedPlanId === 'pro'
                          ? 'bg-[var(--ok-bg)] text-[var(--ok)] border-[var(--ok-line)]'
                          : selectedPlanId === 'single_project'
                            ? 'bg-[var(--bg-2)] text-[var(--fg-1)] border-[var(--line-2)]'
                            : 'bg-[var(--warn-bg)] text-[var(--warn)] border-[var(--warn-line)]'
                      }`}>
                        {selectedPlan.badge || selectedPlan.subtitle}
                      </span>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-1)]">
                        {selectedPlan.generations === Number.POSITIVE_INFINITY 
                          ? 'Ilimitado' 
                          : `${selectedPlan.generations} Cotas`}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-[var(--fg-1)]">
                      {selectedPlan.name}
                    </h3>
                    <p className="text-xs text-[var(--fg-2)] mt-1 leading-relaxed">
                      {selectedPlan.idealFor}
                    </p>

                    <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-3.5 my-3">
                      <div className="flex items-baseline gap-1 font-mono">
                        <span className="text-xs text-[var(--fg-2)]">R$</span>
                        <span className="text-3xl font-black text-[var(--ok)]">
                          {selectedPlan.price}
                        </span>
                        <span className="text-xs text-[var(--fg-2)]">
                          {selectedPlan.price === 0 ? '/grátis' : selectedPlan.type === 'single' ? '/avulso' : '/mês'}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-[var(--fg-2)] block mt-1">
                        {selectedPlan.type === 'single' ? 'Pagamento único sem mensalidade' : 'Sem fidelidade • Cancele quando quiser'}
                      </span>
                    </div>

                    {selectedPlan.checkoutType && (
                      <button
                        type="button"
                        onClick={() => handleOpenCheckout(selectedPlan.checkoutType!, selectedPlan.name)}
                        className="w-full py-3.5 px-4 rounded-xl font-black text-xs  tracking-wider text-black bg-gradient-to-r from-emerald-400 to-[var(--bg-1)] transition-all flex items-center justify-center gap-2 shadow-lg mb-4"
                      >
                        <Zap size={15} fill="currentColor" />
                        <span>{selectedPlan.type === 'single' ? 'Comprar Cota Avulsa (R$ 97)' : `Assinar Plano (${selectedPlan.price}/mês)`}</span>
                      </button>
                    )}

                    <ul className="space-y-2 text-xs text-[var(--fg-1)] mb-4">
                      {selectedPlan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Acordeão de Ficha Técnica Mobile */}
                    <div className="border-t border-[var(--line-1)] pt-3">
                      <button
                        type="button"
                        onClick={() => setMobileDetailsExpanded(!mobileDetailsExpanded)}
                        className="w-full py-2.5 px-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)] text-xs font-bold text-[var(--ok)] flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Box size={14} />
                          <span>O que vem no ZIP & Especificações</span>
                        </div>
                        {mobileDetailsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {mobileDetailsExpanded && (
                        <div className="mt-3 space-y-3 pt-1">
                          <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-3 space-y-2">
                            <span className="text-[11px] font-mono font-bold text-[var(--ok)] flex items-center gap-1.5">
                              <Download size={13} />
                              Entregáveis no Pacote ZIP
                            </span>
                            <div className="space-y-1.5 text-xs text-[var(--fg-2)]">
                              {selectedPlan.deliverables?.map((del, i) => (
                                <div key={i}>
                                  <p className="font-semibold text-[var(--fg-1)] flex items-center gap-1">
                                    <Check size={11} className="text-[var(--ok)] shrink-0" />
                                    <span>{del.title}</span>
                                  </p>
                                  <p className="text-[11px] text-[var(--fg-2)] pl-3">{del.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Modo Lista */
                  <div className="space-y-4">
                    {displayPlanKeys.map((key) => {
                      const plan = PLANS[key];
                      if (!plan) return null;
                      return (
                        <div key={key} className="rounded-md border border-[var(--line-1)] p-4 bg-[var(--bg-1)] space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-[var(--fg-1)]">{plan.name}</h4>
                            <span className="text-[var(--ok)] font-mono font-bold">R$ {plan.price}</span>
                          </div>
                          <p className="text-xs text-[var(--fg-2)]">{plan.idealFor}</p>
                          {plan.checkoutType && (
                            <button
                              type="button"
                              onClick={() => handleOpenCheckout(plan.checkoutType!, plan.name)}
                              className="w-full py-2.5 rounded-xl font-bold text-xs  text-black bg-emerald-400"
                            >
                              Contratar Plano
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ------------------------------------------------------------ */}
              {/* PAINEL DE FICHA TÉCNICA E ENTREGÁVEIS (ESPELHO INSTITUCIONAL) */}
              {/* ------------------------------------------------------------ */}
              <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-lg p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--line-1)] pb-5 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[var(--ok)]  tracking-wider">
                        FICHA TÉCNICA INSTITUCIONAL //
                      </span>
                      <span className="text-xs font-mono text-[var(--fg-2)]">
                        {selectedPlan.badge || selectedPlan.subtitle}
                      </span>
                    </div>
                    <h4 className="text-2xl font-black text-[var(--fg-1)]">
                      {selectedPlan.name} — R$ {selectedPlan.price} {selectedPlan.price === 0 ? '' : selectedPlan.type === 'single' ? '/cota' : '/mês'}
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-1 max-w-xl">
                      {selectedPlan.idealFor}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {selectedPlan.checkoutType && (
                      <button
                        type="button"
                        onClick={() => selectedPlan.checkoutType && handleOpenCheckout(selectedPlan.checkoutType, selectedPlan.name)}
                        className="bg-gradient-to-r from-emerald-400 to-[var(--bg-1)] hover:opacity-95 text-black font-black px-6 py-3 rounded-xl text-xs  tracking-wider transition-all flex items-center gap-2  cursor-pointer active:scale-95"
                      >
                        <CreditCard size={15} />
                        <span>Contratar via Mercado Pago (PIX / Cartão)</span>
                      </button>
                    )}

                    <a
                      href={handleWhatsAppContact(selectedPlan.name, selectedPlan.price)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)] border border-[var(--line-1)] font-bold px-4 py-3 rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <MessageCircle size={15} className="text-[#25D366]" />
                      <span>Falar com Engenheiro</span>
                    </a>
                  </div>
                </div>

                {/* 3 Colunas de Detalhamento Técnico no Desktop */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                  
                  {/* Coluna 1: Entregáveis do Projeto */}
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-5 space-y-3.5">
                    <div className="flex items-center gap-2 font-bold text-[var(--ok)] border-b border-[var(--line-1)] pb-2.5">
                      <Box size={16} />
                      <span className="text-sm">Entregáveis no Pacote ZIP</span>
                    </div>
                    <div className="space-y-3">
                      {selectedPlan.deliverables && selectedPlan.deliverables.length > 0 ? (
                        selectedPlan.deliverables.map((item, i) => (
                          <div key={i} className="space-y-1">
                            <p className="font-bold text-[var(--fg-1)] flex items-center gap-1.5">
                              <Check size={13} className="text-[var(--ok)] shrink-0" />
                              <span>{item.title}</span>
                            </p>
                            <p className="text-[11px] text-[var(--fg-2)] pl-4 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-[var(--fg-2)] text-xs">Consulte as especificações detalhadas.</p>
                      )}
                    </div>
                  </div>

                  {/* Coluna 2: Especificações Técnicas & Inteligência Artificial */}
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-5 space-y-3.5">
                    <div className="flex items-center gap-2 font-bold text-[var(--fg-1)] border-b border-[var(--line-1)] pb-2.5">
                      <Cpu size={16} />
                      <span className="text-sm">Cluster de IA & Infraestrutura</span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Modelos Alocados:</span>
                        <span className="text-[var(--fg-1)] font-medium">{selectedPlan.specs?.aiModels || 'Cluster Gemini / NVIDIA'}</span>
                      </div>
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Hardware & ESP32:</span>
                        <span className="text-[var(--fg-1)] font-medium">
                          {selectedPlan.specs?.esp32Support ? 'Firmware PlatformIO C++ + Diagrama Wokwi JSON' : 'Apenas degustação inicial'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Containers & Deploy:</span>
                        <span className="text-[var(--fg-1)] font-medium">
                          {selectedPlan.specs?.dockerSupport ? 'Docker Compose + Mosquitto MQTT nativo' : 'Não incluso'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Ativação do Acesso:</span>
                        <span className="text-[var(--ok)] font-mono font-bold">{selectedPlan.specs?.activationTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coluna 3: Segurança Jurídica, Garantia & Mercado Pago */}
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-5 space-y-3.5">
                    <div className="flex items-center gap-2 font-bold text-[var(--warn)] border-b border-[var(--line-1)] pb-2.5">
                      <Shield size={16} />
                      <span className="text-sm">Licença & Segurança Mercado Pago</span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Propriedade Intelectual:</span>
                        <span className="text-[var(--fg-1)] font-medium">{selectedPlan.specs?.commercialRights}</span>
                      </div>
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Modalidade de Cobrança:</span>
                        <span className="text-[var(--fg-1)] font-medium">{selectedPlan.specs?.billingType}</span>
                      </div>
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Suporte Técnico:</span>
                        <span className="text-[var(--fg-1)] font-medium">{selectedPlan.specs?.supportLevel}</span>
                      </div>
                      <div>
                        <span className="text-[var(--fg-2)] block font-mono  text-xs">Proteção INPI & Legislação:</span>
                        <span className="text-[var(--fg-2)]">Software registrado sob a Lei nº 9.609/1998</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* =============================================================== */}
          {/* ABA 2: MATRIZ COMPARATIVA COMPLETA DE RECURSOS                  */}
          {/* =============================================================== */}
          {activeTab === 'matrix' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-lg p-6 sm:p-8">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-[var(--fg-1)] flex items-center gap-2">
                    <Sliders size={18} className="text-[var(--fg-1)]" />
                    Comparativo Técnico Completo de Recursos
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-1">
                    Compare lado a lado todas as capacidades da plataforma em cada modalidade de contratação.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-[var(--line-2)] text-[var(--fg-2)] font-mono text-[11px]">
                        <th className="py-3 px-4">Recurso / Capacidade</th>
                        <th className="py-3 px-4">Free Trial</th>
                        <th className="py-3 px-4 text-[var(--fg-1)]">Passe Avulso (R$ 97)</th>
                        <th className="py-3 px-4 text-[var(--ok)]">Studio Integrador (R$ 1.290)</th>
                        <th className="py-3 px-4 text-[var(--warn)]">Corporate Squad (R$ 2.890)</th>
                        <th className="py-3 px-4 text-[var(--fg-2)]">Industrial Enterprise (R$ 6.900)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {PLAN_COMPARISON_MATRIX.map((row, idx) => {
                        const renderCell = (val: string | boolean) => {
                          if (typeof val === 'boolean') {
                            return val ? (
                              <CheckCircle2 size={16} className="text-[var(--ok)]" />
                            ) : (
                              <span className="text-[var(--fg-3)] font-mono">—</span>
                            );
                          }
                          return <span className="font-medium text-[var(--fg-1)]">{val}</span>;
                        };

                        return (
                          <tr key={idx} className="hover:bg-[var(--bg-2)] transition-colors">
                            <td className="py-3 px-4 font-semibold text-[var(--fg-1)]">
                              <span>{row.feature}</span>
                              <span className="block text-xs font-mono text-[var(--fg-2)] font-normal">{row.category}</span>
                            </td>
                            <td className="py-3 px-4">{renderCell(row.free)}</td>
                            <td className="py-3 px-4 text-[var(--fg-1)] font-semibold">{renderCell(row.single_project)}</td>
                            <td className="py-3 px-4 text-[var(--ok)] font-semibold">{renderCell((row as any).studio ?? (row as any).pro)}</td>
                            <td className="py-3 px-4 text-[var(--warn)] font-semibold">{renderCell((row as any).corporate ?? (row as any).agency)}</td>
                            <td className="py-3 px-4 text-[var(--fg-2)]">{renderCell(row.enterprise)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* ABA 3: PERGUNTAS FREQUENTES & FAQ INSTITUCIONAL                 */}
          {/* =============================================================== */}
          {activeTab === 'faq' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {faqItems.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const colorClass = item.color === 'emerald'
                    ? 'text-[var(--ok)]'
                    : item.color === 'cyan'
                      ? 'text-[var(--fg-1)]'
                      : item.color === 'amber'
                        ? 'text-[var(--warn)]'
                        : 'text-[var(--fg-2)]';

                  return (
                    <div
                      key={idx}
                      className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 transition-all hover:border-[var(--line-2)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between text-left font-bold text-[var(--fg-1)] text-sm cursor-pointer"
                      >
                        <span className={`flex items-center gap-2 ${colorClass}`}>
                          <CheckCircle2 size={16} className="shrink-0" />
                          <span>{item.q}</span>
                        </span>
                        <ChevronDown size={15} className={`text-[var(--fg-2)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      
                      <div className={`mt-3 text-xs text-[var(--fg-2)] leading-relaxed pl-6 ${isOpen ? 'block' : 'hidden md:block'}`}>
                        {item.a}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Box de Atendimento WhatsApp */}
              <div className="bg-emerald-500/[0.08] border border-emerald-500/25 rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-md bg-[#25D366]/20 border border-[#25D366]/30 flex items-center justify-center text-[#25D366] shrink-0">
                    <MessageCircle size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-[var(--fg-1)] text-base">Ainda tem dúvidas sobre qual modalidade escolher?</h4>
                    <p className="text-xs text-[var(--fg-2)] mt-0.5">Converse em tempo real com nossa equipe de engenharia pelo WhatsApp oficial.</p>
                  </div>
                </div>

                <a
                  href={handleWhatsAppContact('Dúvidas Gerais sobre Planos', 0)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-[#25D366] hover:bg-[#1ebd58] text-white font-bold text-xs  tracking-wider rounded-xl transition-all shadow-lg flex items-center gap-2 shrink-0"
                >
                  <span>Atendimento WhatsApp</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* RODAPÉ INSTITUCIONAL & GARANTIA MERCADO PAGO                     */}
          {/* =============================================================== */}
          <footer className="pt-8 border-t border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--fg-2)]">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-[var(--ok)] shrink-0" />
              <div>
                <p className="text-[var(--fg-1)] font-semibold">Checkout Oficial Mercado Pago • Infraestrutura Confiável</p>
                <p className="text-[11px] text-[var(--fg-2)]">Aprovação imediata de cotas via PIX instantâneo ou Cartão de Crédito em até 12x.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[var(--fg-2)] font-mono text-[11px]">
              <span>SSL 256-Bit</span>
              <span>•</span>
              <span>Lei nº 9.609/1998</span>
              <span>•</span>
              <a
                href={handleWhatsAppContact('Suporte Comercial', 0)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--ok)] hover:underline flex items-center gap-1 font-sans font-bold"
              >
                <span>WhatsApp (19 99465-6845)</span>
                <ArrowUpRight size={12} />
              </a>
            </div>
          </footer>

        </main>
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
