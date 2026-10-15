import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Shield, CheckCircle2, Zap, Sparkles, Star, Download, Cpu, Box } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PLANS, PlanDefinition } from '../../lib/plans.config';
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

  // Estado do Checkout PIX Transparente integrado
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
      if (!supabase) return;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setUserEmail(session.user.email || '');
          setUserId(session.user.id || '');
          const { data } = await supabase.from('profiles').select('nome').eq('id', session.user.id).single();
          if (data?.nome) {
            setUserName(data.nome);
          } else if (session.user.user_metadata?.nome) {
            setUserName(session.user.user_metadata.nome);
          }
        }
      } catch (err) {
        console.error("Erro ao buscar dados do perfil no modal:", err);
      }
    };
    getProfile();
  }, []);

  const handleOpenPixCheckout = (type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => {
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

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
        <div className="bg-[#0b0c10] border border-white/15 rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-[0_0_80px_rgba(0,255,136,0.12)] relative animate-in fade-in zoom-in duration-200 my-auto max-h-[94vh] flex flex-col">
          {/* Glow corner */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-[#00ff88]/10 via-[#00d4ff]/5 to-transparent rounded-tr-3xl pointer-events-none"></div>

          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-5 right-5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer"
            title="Fechar"
          >
            <X size={20} />
          </button>

          {/* Header */}
          <div className="text-center mb-6 shrink-0 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[11px] font-bold uppercase tracking-wider mb-3">
              <Sparkles size={13} />
              Parvus InTelligence V2.0 • Reestruturação Comercial Oficial
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 tracking-tight font-display">
              Desbloqueie o Poder Máximo da Engenharia de Automação
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Gerações completas de software fullstack, firmware ESP32 C++ para Wokwi e PlatformIO, Docker/Mosquitto e checkout PIX transparente com liberação imediata.
            </p>
          </div>

          {/* User identification bar */}
          <div className="bg-white/[0.02] border border-white/10 rounded-xl px-4 py-2.5 mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse"></span>
              <span>Conta: <strong className="text-white font-mono">{userEmail || 'Visitante (Sem Login)'}</strong></span>
            </div>
            <div className="text-[11px] text-[#00ff88] flex items-center gap-1.5 font-bold">
              <Zap size={13} fill="#00ff88" /> Checkout PIX Transparente Ativo com Aprovação em Segundos
            </div>
          </div>

          {/* 4 Commercial Tiers Grid */}
          <div className="overflow-y-auto pr-1 mb-5 space-y-4 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Opção 1: Free Trial */}
              <div className="bg-[#101218] border border-white/10 p-5 rounded-2xl flex flex-col justify-between transition-all">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-base text-white tracking-tight">{PLANS.free.name}</h3>
                      <p className="text-[11px] text-gray-400">Degustação inicial</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/5 text-gray-400">
                      1 Geração
                    </span>
                  </div>
                  <div className="my-3">
                    <div className="text-2xl font-black text-white font-display">
                      R$ 0
                      <span className="text-xs font-normal text-gray-400 font-sans">/grátis</span>
                    </div>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-2 mb-5">
                    {PLANS.free.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-gray-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={onClose}
                  className="w-full text-center bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all"
                >
                  Plano Atual
                </button>
              </div>

              {/* Opção 2: Passe Projeto Avulso (R$ 97) */}
              <div className="bg-[#10141e] border border-[#00d4ff]/40 hover:border-[#00d4ff] p-5 rounded-2xl flex flex-col justify-between transition-all relative group shadow-[0_0_20px_rgba(0,212,255,0.1)]">
                <div className="absolute -top-2.5 right-4 bg-[#00d4ff] text-black font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  Sem Mensalidade
                </div>
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-base text-white tracking-tight">{PLANS.single_project.name}</h3>
                      <p className="text-[11px] text-[#00d4ff]">Desbloqueio vitalício</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00d4ff]/15 text-[#00d4ff]">
                      1 Projeto
                    </span>
                  </div>
                  <div className="my-3">
                    <div className="text-2xl font-black text-white font-display">
                      R$ {PLANS.single_project.price}
                      <span className="text-xs font-normal text-gray-400 font-sans">/único</span>
                    </div>
                  </div>
                  <ul className="text-xs text-gray-200 space-y-2 mb-5">
                    {PLANS.single_project.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[#00d4ff] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => handleOpenPixCheckout('single_project_unlock', 'Passe de Projeto Avulso Vitalício')}
                  className="w-full text-center bg-[#00d4ff] hover:bg-[#00d4ff]/90 text-black font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(0,212,255,0.3)] hover:scale-[1.02] cursor-pointer"
                >
                  <Download size={14} />
                  Desbloquear Projeto (R$ 97)
                </button>
              </div>

              {/* Opção 3: Plano Pro Maker (R$ 297/mês) - MAIS ESCOLHIDO */}
              <div className="bg-[#121620] border-2 border-[#00ff88] p-5 rounded-2xl flex flex-col justify-between transition-all relative group shadow-[0_0_35px_rgba(0,255,136,0.2)]">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black font-black text-[10px] uppercase tracking-wider px-3 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                  <Star size={11} fill="black" />
                  Mais Popular • Recomendado
                </div>
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-base text-white tracking-tight">{PLANS.pro.name}</h3>
                      <p className="text-[11px] text-[#00ff88]">Makers & Devs Profissionais</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#00ff88]/20 text-[#00ff88] font-bold">
                      {PLANS.pro.generations} Gerações/mês
                    </span>
                  </div>
                  <div className="my-3">
                    <div className="text-2xl font-black text-white font-display">
                      R$ {PLANS.pro.price}
                      <span className="text-xs font-normal text-gray-400 font-sans">/mês</span>
                    </div>
                  </div>
                  <ul className="text-xs text-gray-200 space-y-2 mb-5">
                    {PLANS.pro.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[#00ff88] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => handleOpenPixCheckout('plan_pro', 'Plano Pro Maker Mensal')}
                  className="w-full text-center bg-[#00ff88] hover:bg-[#00ff88]/90 text-black font-black py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(0,255,136,0.4)] hover:scale-[1.02] cursor-pointer"
                >
                  <Zap size={14} fill="black" />
                  Assinar Pro Maker (R$ 297)
                </button>
              </div>

              {/* Opção 4: Plano Agency & B2B (R$ 897/mês) */}
              <div className="bg-[#101218] border border-[#f1c40f]/40 hover:border-[#f1c40f] p-5 rounded-2xl flex flex-col justify-between transition-all relative group shadow-[0_0_20px_rgba(241,196,15,0.1)]">
                <div className="absolute -top-2.5 right-4 bg-[#f1c40f] text-black font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  White-label & B2B
                </div>
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-base text-white tracking-tight">{PLANS.agency.name}</h3>
                      <p className="text-[11px] text-[#f1c40f]">Escritórios e Integradores</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#f1c40f]/15 text-[#f1c40f]">
                      {PLANS.agency.generations} Gerações/mês
                    </span>
                  </div>
                  <div className="my-3">
                    <div className="text-2xl font-black text-white font-display">
                      R$ {PLANS.agency.price}
                      <span className="text-xs font-normal text-gray-400 font-sans">/mês</span>
                    </div>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-2 mb-5">
                    {PLANS.agency.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[#f1c40f] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <button
                    onClick={() => handleOpenPixCheckout('plan_agency', 'Plano Agency & B2B Mensal')}
                    className="w-full text-center bg-[#f1c40f] hover:bg-[#f1c40f]/90 text-black font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Zap size={14} fill="black" />
                    Assinar Agency (PIX / Cartão • R$ 897)
                  </button>
                  <a
                    href={handleWhatsAppContact(PLANS.agency.name, PLANS.agency.price)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-center bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-2 rounded-xl text-[11px] transition-all flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle size={13} className="text-[#25D366]" />
                    WhatsApp (19 99465-6845)
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Footer info & WhatsApp direct */}
          <div className="shrink-0 bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 text-gray-400">
              <Shield className="text-[#00ff88] shrink-0" size={20} />
              <div>
                <p className="text-white font-medium">Checkout Transparente Mercado Pago (PIX & Cartão)</p>
                <p className="text-[11px] text-gray-500">Pagamento à vista no cartão de crédito ou PIX instantâneo com liberação imediata.</p>
              </div>
            </div>
            <a
              href={handleWhatsAppContact('Dúvidas Comerciais e Upgrade', 0)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebd58] text-white font-bold py-2.5 px-5 rounded-xl transition-all whitespace-nowrap uppercase text-xs tracking-wider shrink-0"
            >
              <MessageCircle size={16} />
              Falar com Pablo (19 99465-6845)
            </a>
          </div>
        </div>
      </div>

      {/* Modal PIX Integrado */}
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
