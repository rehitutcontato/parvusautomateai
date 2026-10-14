import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Check, Copy, RefreshCw, Zap, ShieldCheck, Clock, 
  Download, AlertCircle, Sparkles, MessageCircle, ArrowRight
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

  const pollingRef = useRef<any>(null);

  // Inicia checkout ao abrir o modal
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);
    setError(null);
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

  // Polling a cada 2.5s para verificar status do pagamento
  useEffect(() => {
    if (!checkoutData?.payment_id || paymentStatus === 'approved') return;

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
  }, [checkoutData?.payment_id, paymentStatus]);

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

  const handleCopyPix = () => {
    if (!checkoutData?.qr_code) return;
    navigator.clipboard.writeText(checkoutData.qr_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleSimulateApproval = async () => {
    if (!checkoutData?.payment_id) return;
    setIsSimulatingApproval(true);
    try {
      let userId = 'anon_guest';
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) userId = session.user.id;
      }

      const res = await fetch('/api/checkout/simulate-approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payment_id: checkoutData.payment_id,
          projectId,
          userId,
          type
        })
      });

      const data = await res.json();
      if (data.success) {
        setPaymentStatus('approved');
        handleSuccessfulPayment();
      }
    } catch (err) {
      console.error("Falha ao simular aprovação:", err);
    } finally {
      setIsSimulatingApproval(false);
    }
  };

  const handleSuccessfulPayment = () => {
    if (onSuccess) {
      onSuccess(checkoutData);
    }

    // Se houver um projeto específico, dispara o download automático do ZIP desbloqueado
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

  const itemTitle = type === 'single_project_unlock'
    ? (projectTitle ? `Desbloqueio: ${projectTitle}` : 'Passe de Projeto Avulso Vitalício')
    : type === 'plan_pro'
      ? 'Assinatura Pro Maker (Mensal)'
      : type === 'plan_agency'
        ? 'Assinatura Agency & B2B (Mensal)'
        : 'Assinatura Enterprise Corporativa';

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
            <Zap size={13} />
            Checkout Transparente PIX • Parvus Automate
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight font-display">
            {paymentStatus === 'approved' ? 'Pagamento Confirmado com Sucesso!' : 'Pague com PIX e Desbloqueie Imediatamente'}
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-md mx-auto">
            {paymentStatus === 'approved' 
              ? 'Seu projeto foi liberado permanentemente. O download do pacote ZIP com código e firmware começará automaticamente.'
              : itemTitle}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center space-y-3">
            <RefreshCw size={36} className="text-[#00ff88] animate-spin mx-auto" />
            <p className="text-sm text-gray-300 font-mono">Gerando QR Code PIX de alta resolução...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 text-center space-y-3 my-4">
            <AlertCircle size={32} className="text-red-400 mx-auto" />
            <h4 className="font-bold text-white text-sm">Não foi possível iniciar o checkout PIX</h4>
            <p className="text-xs text-gray-400">{error}</p>
            <button
              onClick={() => { setError(null); setLoading(true); }}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all"
            >
              Tentar Novamente
            </button>
          </div>
        )}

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
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all"
            >
              Concluir e Voltar ao Editor
            </button>
          </div>
        )}

        {/* Pending PIX View */}
        {!loading && !error && paymentStatus === 'pending' && checkoutData && (
          <div className="space-y-5">
            {/* Price & Summary Tag */}
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-400 tracking-wider">Total a Pagar</span>
                <div className="text-2xl font-black text-[#00ff88] font-display">
                  R$ {checkoutData.amount.toFixed(2).replace('.', ',')}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase text-gray-400 tracking-wider flex items-center gap-1 justify-end">
                  <Clock size={11} className="text-amber-400" /> Expira em
                </span>
                <span className="text-base font-mono font-bold text-white">{timeFormatted}</span>
              </div>
            </div>

            {/* QR Code Container */}
            <div className="bg-white rounded-2xl p-4 flex items-center justify-center mx-auto w-64 h-64 border-4 border-[#00ff88]/30 shadow-[0_0_30px_rgba(0,255,136,0.15)] relative overflow-hidden">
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
                  className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-gray-300 truncate focus:outline-none"
                />
                <button
                  onClick={handleCopyPix}
                  className="bg-[#00ff88] hover:bg-[#00ff88]/90 text-black font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all whitespace-nowrap shadow-[0_0_15px_rgba(0,255,136,0.3)] cursor-pointer"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>

            {/* Mock / Demo Mode Sandbox Banner & 1-Click Simulation Button */}
            {checkoutData.is_mock && (
              <div className="bg-[#121824] border border-[#00d4ff]/30 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#00d4ff]">
                  <Sparkles size={15} />
                  <span>Modo Simulação Ativo (Ambiente de Testes)</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  As credenciais do Mercado Pago não foram configuradas no ambiente. Para validar a experiência de ponta a ponta, clique no botão abaixo para aprovar imediatamente:
                </p>
                <button
                  onClick={handleSimulateApproval}
                  disabled={isSimulatingApproval}
                  className="w-full bg-gradient-to-r from-[#00d4ff] to-[#00ff88] text-black font-extrabold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all hover:scale-[1.01] flex items-center justify-center gap-2 shadow-lg shadow-[#00d4ff]/20 cursor-pointer disabled:opacity-50"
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

            {/* Footer WhatsApp direct */}
            <div className="border-t border-white/10 pt-4 flex items-center justify-between gap-3 text-[11px] text-gray-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#00ff88]" />
                <span>Liberação instantânea automática</span>
              </div>
              <a
                href={`https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Acabei%20de%20gerar%20o%20PIX%20de%20R$%20${checkoutData.amount}%20no%20Parvus%20Automate.%20Ref:%20${checkoutData.payment_id}`}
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
