import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Check, Copy, RefreshCw, Zap, ShieldCheck, Clock, 
  Download, AlertCircle, Sparkles, MessageCircle, ArrowRight,
  CreditCard, Lock
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface PixCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
  projectId?: string;
  projectTitle?: string;
  onSuccess?: (data: any) => void;
}

export function PixCheckoutModal({
  isOpen,
  onClose,
  type,
  projectId,
  projectTitle,
  onSuccess
}: PixCheckoutModalProps) {
  const [activeMethod, setActiveMethod] = useState<'pix' | 'card'>('pix');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutData, setCheckoutData] = useState<{
    payment_id: string;
    amount: number;
    qr_code: string;
    qr_code_base64: string;
    is_mock: boolean;
    description: string;
    expires_at: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'approved' | 'expired'>('pending');
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(1800); // 30 min
  const [isSimulatingApproval, setIsSimulatingApproval] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);

  // Estados do formulário de Cartão de Crédito
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [cardExpiration, setCardExpiration] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [installments, setInstallments] = useState('1');
  const [isSubmittingCard, setIsSubmittingCard] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const pollingRef = useRef<any>(null);

  // Inicia checkout ao abrir o modal
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);
    setError(null);
    setCardError(null);
    setPaymentStatus('pending');
    setDownloadStarted(false);

    const initCheckout = async () => {
      try {
        let userEmail = 'cliente@parvuspace.com.br';
        let userName = 'Cliente Parvus';
        let userId = 'anon_guest';

        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            userEmail = session.user.email || userEmail;
            userId = session.user.id;
            userName = session.user.user_metadata?.nome || session.user.email?.split('@')[0] || userName;
          }
        }

        const res = await fetch('/api/checkout/mercadopago', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            projectId,
            userEmail,
            userName,
            userId
          })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Não foi possível gerar a cobrança PIX.');
        }

        if (isMounted) {
          setCheckoutData(data);
          setLoading(false);
        }
      } catch (err: any) {
        if (isMounted) {
          console.error("Erro no checkout PIX:", err);
          setError(err.message || 'Erro de conexão com o gateway de pagamento.');
          setLoading(false);
        }
      }
    };

    initCheckout();

    return () => {
      isMounted = false;
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [isOpen, type, projectId]);

  // Polling a cada 2.5s para verificar status do pagamento PIX
  useEffect(() => {
    if (!checkoutData?.payment_id || paymentStatus === 'approved' || activeMethod !== 'pix') return;

    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/checkout/status/${checkoutData.payment_id}`);
        if (res.ok) {
          const statusData = await res.json();
          if (statusData.status === 'approved') {
            clearInterval(pollingRef.current);
            setPaymentStatus('approved');
            handleSuccessfulPayment();
          }
        }
      } catch (e) {
        // Ignora erros transitórios de polling
      }
    }, 2500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [checkoutData?.payment_id, paymentStatus, activeMethod]);

  // Timer regressivo de 30 minutos
  useEffect(() => {
    if (!isOpen || paymentStatus === 'approved') return;
    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setPaymentStatus('expired');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, paymentStatus]);

  // Detecção de bandeira do cartão
  const getCardBrand = (num: string): string => {
    const clean = num.replace(/\D/g, '');
    if (/^4/.test(clean)) return 'Visa';
    if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(clean)) return 'Mastercard';
    if (/^(4011|4389|5041|6362|6363|650|651|655)/.test(clean)) return 'Elo';
    if (/^3[47]/.test(clean)) return 'Amex';
    if (/^(606282|3841)/.test(clean)) return 'Hipercard';
    return '';
  };

  // Formatação de inputs de cartão
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, '').substring(0, 16);
    const parts = v.match(/.{1,4}/g);
    setCardNumber(parts ? parts.join(' ') : v);
  };

  const handleExpirationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (v.length >= 3) {
      v = v.substring(0, 2) + '/' + v.substring(2);
    }
    setCardExpiration(v);
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 11);
    if (v.length > 9) v = v.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    else if (v.length > 6) v = v.replace(/^(\d{3})(\d{3})(\d+)/, '$1.$2.$3');
    else if (v.length > 3) v = v.replace(/^(\d{3})(\d+)/, '$1.$2');
    setDocNumber(v);
  };

  // Copia o código PIX
  const handleCopyPix = async () => {
    if (!checkoutData?.qr_code) return;
    try {
      await navigator.clipboard.writeText(checkoutData.qr_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      const input = document.createElement('input');
      input.value = checkoutData.qr_code;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  // Submissão de pagamento com Cartão de Crédito
  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardholderName || !cardExpiration || !securityCode || !docNumber) {
      setCardError('Por favor, preencha todos os campos do cartão e CPF.');
      return;
    }

    const expParts = cardExpiration.split('/');
    if (expParts.length !== 2 || !expParts[0] || !expParts[1]) {
      setCardError('Data de validade inválida. Use o formato MM/AA.');
      return;
    }

    setIsSubmittingCard(true);
    setCardError(null);

    try {
      let userEmail = 'cliente@parvuspace.com.br';
      let userId = 'anon_card_client';
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.email) {
          userEmail = session.user.email;
          userId = session.user.id;
        }
      }

      const res = await fetch('/api/checkout/card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          projectId,
          planId: type.replace('plan_', ''),
          userEmail,
          userName: cardholderName,
          userId,
          cardNumber: cardNumber.replace(/\s+/g, ''),
          cardholderName,
          cardExpirationMonth: expParts[0],
          cardExpirationYear: expParts[1],
          securityCode,
          docType: 'CPF',
          docNumber: docNumber.replace(/\D/g, ''),
          installments: parseInt(installments, 10) || 1
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao processar pagamento com cartão.');
      }

      if (data.status === 'approved') {
        setPaymentStatus('approved');
        handleSuccessfulPayment();
      } else {
        setCardError(`Pagamento não aprovado pela operadora (${data.status_detail || data.status}). Tente outro cartão ou utilize PIX.`);
      }
    } catch (err: any) {
      setCardError(err.message || 'Erro ao processar transação com cartão.');
    } finally {
      setIsSubmittingCard(false);
    }
  };

  // Simulação de aprovação PIX
  const handleSimulateApproval = async () => {
    if (!checkoutData?.payment_id) return;
    setIsSimulatingApproval(true);
    try {
      const res = await fetch('/api/checkout/simulate-approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payment_id: checkoutData.payment_id,
          projectId,
          type
        })
      });

      const data = await res.json();
      if (data.success) {
        setPaymentStatus('approved');
        handleSuccessfulPayment();
      }
    } catch (err) {
      console.error("Erro na simulação:", err);
    } finally {
      setIsSimulatingApproval(false);
    }
  };

  // Dispara ações de sucesso (download ZIP automático + callbacks)
  const handleSuccessfulPayment = () => {
    if (onSuccess) {
      onSuccess({ type, projectId });
    }

    if (projectId && !downloadStarted) {
      setDownloadStarted(true);
      setTimeout(() => {
        const exportUrl = `/api/projects/${projectId}/export`;
        const a = document.createElement('a');
        a.href = exportUrl;
        a.download = `${(projectTitle || 'parvus-project').toLowerCase().replace(/[^a-z0-9_-]/g, '-')}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, 1200);
    }
  };

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const currentAmount = checkoutData?.amount || (
    type === 'plan_pro' ? 297 :
    type === 'plan_agency' ? 897 :
    type === 'plan_enterprise' ? 2497 : 97
  );

  const itemTitle = type === 'single_project_unlock'
    ? (projectTitle ? `Desbloqueio: ${projectTitle}` : 'Passe de Projeto Avulso Vitalício')
    : type === 'plan_pro'
      ? 'Assinatura Pro Maker (Mensal)'
      : type === 'plan_agency'
        ? 'Assinatura Agency & B2B (Mensal)'
        : 'Assinatura Enterprise Corporativa';

  const cardBrand = getCardBrand(cardNumber);

  // Geração de opções de parcelamento
  const installmentOptions = Array.from({ length: 12 }, (_, i) => {
    const n = i + 1;
    const val = currentAmount / n;
    return {
      value: String(n),
      label: `${n}x de R$ ${val.toFixed(2).replace('.', ',')} ${n === 1 ? 'à vista' : 'sem juros'}`
    };
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0b0c12] border border-white/15 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-[0_0_80px_rgba(0,255,136,0.15)] relative my-auto">
        
        {/* Glow ambient */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#00ff88]/10 blur-3xl pointer-events-none rounded-full"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer"
          title="Fechar"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[11px] font-mono font-bold uppercase tracking-wider mb-2">
            <ShieldCheck size={13} />
            Checkout Seguro Mercado Pago • Parvus Automate
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight font-display">
            {paymentStatus === 'approved' ? 'Pagamento Confirmado com Sucesso!' : 'Escolha a Forma de Pagamento'}
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            {paymentStatus === 'approved' 
              ? 'Seu projeto foi liberado permanentemente. O download do pacote ZIP com código e firmware começará automaticamente.'
              : itemTitle}
          </p>
        </div>

        {/* Success View */}
        {!loading && !error && paymentStatus === 'approved' && (
          <div className="text-center py-8 space-y-5">
            <div className="w-20 h-20 rounded-full bg-[#00ff88]/20 border-2 border-[#00ff88] flex items-center justify-center mx-auto text-[#00ff88] shadow-[0_0_40px_rgba(0,255,136,0.4)] animate-in zoom-in duration-300">
              <Check size={40} strokeWidth={3} />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-white mb-1">Acesso Desbloqueado!</h3>
              <p className="text-xs text-gray-300">
                Código-fonte completo, firmware ESP32 PlatformIO, diagramas e Docker já estão disponíveis.
              </p>
            </div>

            {projectId && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3 text-left">
                <div>
                  <p className="text-xs font-bold text-white">{projectTitle || 'Pacote ZIP Completo'}</p>
                  <p className="text-[11px] text-gray-400">Download direto sem limitações de linhas</p>
                </div>
                <a
                  href={`/api/projects/${projectId}/export`}
                  download
                  className="bg-[#00ff88] hover:bg-[#00ff88]/90 text-black font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-[0_0_20px_rgba(0,255,136,0.3)]"
                >
                  <Download size={14} /> Baixar ZIP
                </a>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              Concluir e Voltar ao Editor
            </button>
          </div>
        )}

        {/* Active Payment View (PIX or Credit Card) */}
        {!loading && !error && paymentStatus === 'pending' && (
          <div className="space-y-5">
            
            {/* Payment Method Selector Tabs */}
            <div className="grid grid-cols-2 gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10">
              <button
                type="button"
                onClick={() => setActiveMethod('pix')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMethod === 'pix'
                    ? 'bg-[#00ff88] text-black shadow-[0_0_15px_rgba(0,255,136,0.3)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Zap size={14} />
                <span>PIX Instantâneo</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMethod('card')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMethod === 'card'
                    ? 'bg-[#00d4ff] text-black shadow-[0_0_15px_rgba(0,212,255,0.3)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <CreditCard size={14} />
                <span>Cartão de Crédito (12x)</span>
              </button>
            </div>

            {/* Price & Summary Tag */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-400 tracking-wider">Total a Pagar</span>
                <div className="text-2xl font-black text-[#00ff88] font-display">
                  R$ {currentAmount.toFixed(2).replace('.', ',')}
                </div>
              </div>
              <div className="text-right">
                {activeMethod === 'pix' ? (
                  <>
                    <span className="text-[10px] font-mono uppercase text-gray-400 tracking-wider flex items-center gap-1 justify-end">
                      <Clock size={11} className="text-amber-400" /> Expira em
                    </span>
                    <span className="text-base font-mono font-bold text-white">{timeFormatted}</span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-mono uppercase text-gray-400 tracking-wider flex items-center gap-1 justify-end">
                      <Lock size={11} className="text-[#00d4ff]" /> SSL 256-Bit
                    </span>
                    <span className="text-xs font-mono font-bold text-[#00d4ff]">Em até 12x</span>
                  </>
                )}
              </div>
            </div>

            {/* TAB 1: PIX VIEW */}
            {activeMethod === 'pix' && checkoutData && (
              <div className="space-y-4 animate-in fade-in duration-200">
                {/* QR Code Container */}
                <div className="bg-white rounded-2xl p-4 flex items-center justify-center mx-auto w-60 h-60 border-4 border-[#00ff88]/30 shadow-[0_0_30px_rgba(0,255,136,0.15)] relative overflow-hidden">
                  {checkoutData.qr_code_base64 ? (
                    <img
                      src={checkoutData.qr_code_base64}
                      alt="QR Code PIX"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-black text-xs font-mono text-center p-4">
                      Código QR indisponível. Utilize o código copia e cola abaixo.
                    </div>
                  )}
                </div>

                {/* Copia e Cola Field */}
                <div>
                  <label className="text-[11px] font-mono font-bold uppercase text-gray-300 block mb-1.5">
                    Código PIX Copia e Cola
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={checkoutData.qr_code}
                      className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-gray-300 truncate focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="bg-[#00ff88] hover:bg-[#00ff88]/90 text-black font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all whitespace-nowrap shadow-[0_0_15px_rgba(0,255,136,0.3)] cursor-pointer"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? 'Copiado!' : 'Copiar'}
                    </button>
                  </div>
                </div>

                {/* Mock / Demo Mode Sandbox Banner & 1-Click Simulation Button */}
                {checkoutData.is_mock && (
                  <div className="bg-[#121824] border border-[#00d4ff]/30 rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#00d4ff]">
                      <Sparkles size={14} />
                      <span>Modo Demonstração (Ambiente de Testes)</span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      Para validar o fluxo de ponta a ponta sem debitar sua conta bancária, clique abaixo para aprovar imediatamente:
                    </p>
                    <button
                      type="button"
                      onClick={handleSimulateApproval}
                      disabled={isSimulatingApproval}
                      className="w-full bg-gradient-to-r from-[#00d4ff] to-[#00ff88] text-black font-extrabold py-2 rounded-xl text-xs uppercase tracking-wider transition-all hover:scale-[1.01] flex items-center justify-center gap-2 shadow-lg shadow-[#00d4ff]/20 cursor-pointer disabled:opacity-50"
                    >
                      <Zap size={14} fill="black" className={isSimulatingApproval ? 'animate-bounce' : ''} />
                      {isSimulatingApproval ? 'Aprovando...' : '⚡ Simular Aprovação Imediata PIX (Teste)'}
                    </button>
                  </div>
                )}

                {/* Realtime waiting indicator */}
                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 font-mono pt-1">
                  <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-ping"></span>
                  <span>Aguardando confirmação do Banco Central...</span>
                </div>
              </div>
            )}

            {/* TAB 2: CREDIT CARD VIEW */}
            {activeMethod === 'card' && (
              <form onSubmit={handleCardSubmit} className="space-y-3.5 animate-in fade-in duration-200">
                {cardError && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-xs flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{cardError}</span>
                  </div>
                )}

                {/* Número do Cartão */}
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase text-gray-400 block mb-1">
                    Número do Cartão
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:outline-none focus:border-[#00d4ff]"
                    />
                    {cardBrand && (
                      <span className="absolute right-3 top-2.5 text-[10px] font-mono font-bold text-[#00d4ff] bg-[#00d4ff]/10 px-2 py-0.5 rounded-md border border-[#00d4ff]/30">
                        {cardBrand}
                      </span>
                    )}
                  </div>
                </div>

                {/* Nome do Titular */}
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase text-gray-400 block mb-1">
                    Nome Impresso no Cartão
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="NOME COMO ESTÁ NO CARTÃO"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value.toUpperCase())}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-[#00d4ff]"
                  />
                </div>

                {/* Validade, CVV e CPF */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase text-gray-400 block mb-1">
                      Validade
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="MM/AA"
                      value={cardExpiration}
                      onChange={handleExpirationChange}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:outline-none focus:border-[#00d4ff] text-center"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase text-gray-400 block mb-1">
                      CVV
                    </label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      placeholder="123"
                      value={securityCode}
                      onChange={(e) => setSecurityCode(e.target.value.replace(/\D/g, '').substring(0, 4))}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:outline-none focus:border-[#00d4ff] text-center"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase text-gray-400 block mb-1">
                      CPF do Titular
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="000.000.000-00"
                      value={docNumber}
                      onChange={handleCpfChange}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-2 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:outline-none focus:border-[#00d4ff] text-center"
                    />
                  </div>
                </div>

                {/* Seletor de Parcelas */}
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase text-gray-400 block mb-1">
                    Número de Parcelas
                  </label>
                  <select
                    value={installments}
                    onChange={(e) => setInstallments(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00d4ff] cursor-pointer"
                  >
                    {installmentOptions.map(opt => (
                      <option key={opt.value} value={opt.value} className="bg-[#0b0c12] text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Botão de Pagamento com Cartão */}
                <button
                  type="submit"
                  disabled={isSubmittingCard}
                  className="w-full bg-gradient-to-r from-[#00d4ff] to-[#00ff88] hover:opacity-90 text-black font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,212,255,0.3)] cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSubmittingCard ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Processando com a Operadora...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      <span>Pagar R$ {currentAmount.toFixed(2).replace('.', ',')} com Cartão</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Footer WhatsApp direct */}
            <div className="border-t border-white/10 pt-4 flex items-center justify-between gap-3 text-[11px] text-gray-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#00ff88]" />
                <span>Criptografia de ponta a ponta</span>
              </div>
              <a
                href={`https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Estou%20na%20tela%20de%20pagamento%20do%20Parvus%20Automate.%20Ref:%20${checkoutData?.payment_id || 'checkout'}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25D366] hover:underline flex items-center gap-1 font-bold"
              >
                <MessageCircle size={13} /> Suporte no WhatsApp
              </a>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
