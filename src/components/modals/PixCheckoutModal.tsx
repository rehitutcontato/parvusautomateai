import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Check, Copy, RefreshCw, Zap, ShieldCheck, Clock, 
  Download, AlertCircle, Sparkles, MessageCircle, ArrowRight,
  CreditCard, Lock, User, LogIn, UserPlus, KeyRound, Mail, Phone
} from 'lucide-react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import {
  getOfferPrice,
  getPlanGenerationLimit,
  PRICING_CONFIG,
  resolveCanonicalPlanKey,
  resolveProfilePlanColumn,
  type BillingCycle
} from '../../lib/pricing';
import { 
  trackInitiateCheckout, 
  trackLead, 
  trackPurchase, 
  trackCompleteRegistration, 
  trackAddPaymentInfo, 
  trackContact, 
  trackMetaPixelEvent,
  setMetaPixelUserData
} from '../../lib/metaPixel';

export type PixCheckoutOfferType =
  | 'plan_starter'
  | 'plan_pro_builder'
  | 'plan_studio_lab'
  | 'single_project_unlock'
  | 'plan_maker'
  | 'plan_pro'
  | 'plan_agency'
  | 'plan_enterprise'
  | 'plan_studio'
  | 'plan_corporate';

interface PixCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: PixCheckoutOfferType;
  billingCycle?: BillingCycle;
  projectId?: string;
  projectTitle?: string;
  onSuccess?: (data: any) => void;
  onSessionUpdate?: (session: any) => void;
}

const MP_PUBLIC_KEY: string = (import.meta as any).env?.VITE_MP_PUBLIC_KEY || '';
const HCAPTCHA_SITE_KEY: string = (import.meta as any).env?.VITE_HCAPTCHA_SITE_KEY || '';

function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function normalizePhoneE164(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 11) return `+55${digits}`;
  if (digits.length >= 12 && digits.startsWith('55')) return `+${digits}`;
  return digits ? `+${digits}` : '';
}

let mpSdkPromise: Promise<any> | null = null;
function loadMercadoPagoSdk(): Promise<any> {
  if ((window as any).MercadoPago) return Promise.resolve((window as any).MercadoPago);
  if (mpSdkPromise) return mpSdkPromise;
  mpSdkPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://sdk.mercadopago.com/js/v2';
    s.async = true;
    s.onload = () => resolve((window as any).MercadoPago);
    s.onerror = () => { mpSdkPromise = null; reject(new Error('Não foi possível carregar o SDK seguro do Mercado Pago.')); };
    document.head.appendChild(s);
  });
  return mpSdkPromise;
}

/** Tokeniza o cartão direto no Mercado Pago (PCI): o servidor Parvus recebe apenas o token. */
async function tokenizeCard(card: {
  number: string; holder: string; month: string; year: string; cvv: string; cpf: string;
}) {
  if (!MP_PUBLIC_KEY) return null;
  const MercadoPago = await loadMercadoPagoSdk();
  const mp = new MercadoPago(MP_PUBLIC_KEY, { locale: 'pt-BR' });

  const bin = card.number.substring(0, 6);
  const pm = await mp.getPaymentMethods({ bin });
  const method = pm?.results?.[0];
  if (!method) throw new Error('Bandeira do cartão não reconhecida. Confira o número.');

  const tokenData = await mp.createCardToken({
    cardNumber: card.number,
    cardholderName: card.holder,
    cardExpirationMonth: card.month,
    cardExpirationYear: card.year.length === 2 ? `20${card.year}` : card.year,
    securityCode: card.cvv,
    identificationType: 'CPF',
    identificationNumber: card.cpf
  });
  if (!tokenData?.id) throw new Error('Não foi possível validar os dados do cartão.');

  return { token: tokenData.id as string, paymentMethodId: method.id as string, issuerId: method.issuer?.id as number | undefined };
}

export function PixCheckoutModal({
  isOpen,
  onClose,
  type,
  billingCycle = 'monthly',
  projectId,
  projectTitle,
  onSuccess,
  onSessionUpdate
}: PixCheckoutModalProps) {
  const [activeMethod, setActiveMethod] = useState<'pix' | 'card'>('pix');
  const [loading, setLoading] = useState(false);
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

  // Estado de Autenticação Obrigatória (P0-06)
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string; name?: string; phone?: string } | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authTermsAccepted, setAuthTermsAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const captchaRef = useRef<any>(null);

  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'approved' | 'expired'>('pending');
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(1800); // 30 min
  const [isSimulatingApproval, setIsSimulatingApproval] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  // Estados do formulário de Cartão de Crédito
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [cardExpiration, setCardExpiration] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [installments, setInstallments] = useState('1');
  const [recurringCard, setRecurringCard] = useState(true);
  const [isSubmittingCard, setIsSubmittingCard] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const pollingRef = useRef<any>(null);

  const effectiveCycle: BillingCycle = billingCycle === 'annual' ? 'annual' : 'monthly';
  const isAnnualCycle = effectiveCycle === 'annual';
  const isMonthlyCycle = !isAnnualCycle;
  const offerInfo = getOfferPrice(type, effectiveCycle);
  const canonicalPlan = resolveCanonicalPlanKey(type);
  const currentAmount = checkoutData?.amount || offerInfo.amount;

  const cleanProjectTitle = projectTitle && !/cota|avuls/i.test(projectTitle) ? projectTitle : '';
  const planDisplayName =
    canonicalPlan === 'studio'
      ? PRICING_CONFIG.studio.name
      : canonicalPlan === 'pro'
        ? PRICING_CONFIG.pro.name
        : PRICING_CONFIG.starter.name;
  const planGenPool = getPlanGenerationLimit(canonicalPlan);
  const itemTitle = cleanProjectTitle
    ? `${planDisplayName} (${isAnnualCycle ? 'Anual' : 'Mensal'}) • ${cleanProjectTitle}`
    : `${planDisplayName} ${isAnnualCycle ? 'Anual' : 'Mensal'} (${planGenPool} Gerações/mês)`;

  // Verifica sessão ativa ao abrir
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setError(null);
    setCardError(null);
    setAuthError(null);
    setCheckoutData(null);
    setPaymentStatus('pending');
    setDownloadStarted(false);
    setInstallments('1');
    trackInitiateCheckout({
      title: itemTitle,
      value: offerInfo.amount,
      type,
      projectId
    });

    const checkUserSession = async () => {
      try {
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user && isMounted) {
            const u = {
              id: session.user.id,
              email: session.user.email || '',
              name: session.user.user_metadata?.nome || session.user.email?.split('@')[0] || '',
              phone: session.user.user_metadata?.whatsapp_contato || ''
            };
            setCurrentUser(u);
            initCheckout(u.id, u.email, u.name, u.phone);
            return;
          }
        }

        const localUserRaw = localStorage.getItem('parvus_local_auth_user');
        if (localUserRaw) {
          try {
            const localUser = JSON.parse(localUserRaw);
            if (localUser && localUser.email && isMounted) {
              const u = {
                id: localUser.id || 'usr_' + Math.random().toString(36).substring(2, 9),
                email: localUser.email,
                name: localUser.name || localUser.nome || localUser.email.split('@')[0],
                phone: localUser.whatsapp || localUser.whatsapp_contato || ''
              };
              setCurrentUser(u);
              initCheckout(u.id, u.email, u.name, u.phone);
              return;
            }
          } catch {
            // ignore
          }
        }

        if (isMounted) {
          setCurrentUser(null);
          setLoading(false);
        }
      } catch {
        if (isMounted) {
          setCurrentUser(null);
          setLoading(false);
        }
      }
    };

    checkUserSession();

    return () => {
      isMounted = false;
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [isOpen, type, effectiveCycle, projectId]);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (supabase) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          headers['Authorization'] = `Bearer ${session.access_token}`;
        }
      } catch {}
    }
    return headers;
  };

  // Função para gerar checkout PIX assim que o usuário estiver identificado
  const initCheckout = async (userId: string, userEmail: string, userName?: string, userPhone?: string) => {
    try {
      setLoading(true);
      setError(null);

      const authHeaders = await getAuthHeaders();

      const res = await fetch(apiUrl('/api/checkout/mercadopago'), {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          type,
          billingCycle: effectiveCycle,
          projectId,
          userEmail,
          userName: userName || userEmail.split('@')[0],
          userPhone: userPhone ? normalizePhoneE164(userPhone) : undefined,
          userId
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Não foi possível gerar a cobrança PIX.');
      }

      setCheckoutData(data);
      trackAddPaymentInfo({
        title: itemTitle,
        value: data.amount || currentAmount,
        paymentMethod: 'pix',
        type
      });
    } catch (err: any) {
      console.error("Erro no checkout PIX:", err);
      setError(err.message || 'Erro de conexão com o gateway de pagamento.');
    } finally {
      setLoading(false);
    }
  };

  // Submissão do formulário de autenticação (Login ou Cadastro)
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthError('Preencha seu e-mail e senha.');
      return;
    }
    if (authMode === 'register') {
      if (!authName.trim()) {
        setAuthError('Informe seu nome completo para emissão do comprovante.');
        return;
      }
      const phoneDigits = authPhone.replace(/\D/g, '');
      if (phoneDigits.length < 10 || phoneDigits.length > 13) {
        setAuthError('Informe um WhatsApp brasileiro válido com DDD (ex: (11) 99999-9999).');
        return;
      }
      if (!authTermsAccepted) {
        setAuthError('Aceite os Termos de Uso e Política de Privacidade para criar sua conta.');
        return;
      }
      if (HCAPTCHA_SITE_KEY && supabase && !captchaToken) {
        setAuthError('Confirme a verificação de segurança (CAPTCHA) antes de prosseguir.');
        return;
      }
    }
    if (authPassword.length < 8 || (authMode === 'register' && (!/[a-zA-Z]/.test(authPassword) || !/[0-9]/.test(authPassword)))) {
      setAuthError('A senha deve ter no mínimo 8 caracteres, contendo pelo menos uma letra e um número.');
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const normalizedPhone = normalizePhoneE164(authPhone);

      if (!supabase) {
        let pwdHash = `hash_${btoa(encodeURIComponent(authPassword))}`;
        try {
          if (typeof window !== 'undefined' && window.crypto?.subtle) {
            const msgBuf = new TextEncoder().encode(`parvus_salt_v1_${authPassword}`);
            const digest = await window.crypto.subtle.digest('SHA-256', msgBuf);
            pwdHash = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
          }
        } catch {}

        const registeredUsersKey = 'parvus_registered_users';
        let registeredUsers: any[] = [];
        try {
          const raw = localStorage.getItem(registeredUsersKey);
          if (raw) registeredUsers = JSON.parse(raw);
        } catch {
          registeredUsers = [];
        }

        if (authMode === 'login') {
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === authEmail.toLowerCase());
          const storedHash = existing?.passwordHash || existing?.password;
          if (!existing || (storedHash && storedHash !== pwdHash && storedHash !== authPassword)) {
            throw new Error('E-mail ou senha incorretos.');
          }
          const userObj = {
            id: existing.id,
            email: authEmail,
            name: existing.name || authEmail.split('@')[0],
            phone: existing.phone || '',
            created_at: existing.created_at || new Date().toISOString()
          };
          setMetaPixelUserData({ email: userObj.email, name: userObj.name });
          localStorage.setItem('parvus_local_auth_user', JSON.stringify(userObj));
          setCurrentUser(userObj);
          if (onSessionUpdate) {
            onSessionUpdate({
              user: { id: userObj.id, email: userObj.email, user_metadata: { nome: userObj.name, whatsapp_contato: userObj.phone } }
            } as any);
          }
          window.dispatchEvent(new Event('parvus_auth_change'));
          initCheckout(userObj.id, userObj.email, userObj.name, userObj.phone);
          return;
        } else {
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === authEmail.toLowerCase());
          const userObj = {
            id: existing?.id || 'usr_' + Math.random().toString(36).substring(2, 10),
            email: authEmail,
            name: authName,
            phone: normalizedPhone,
            passwordHash: pwdHash,
            created_at: new Date().toISOString()
          };
          if (!existing) {
            registeredUsers.push(userObj);
            localStorage.setItem(registeredUsersKey, JSON.stringify(registeredUsers));
          }
          localStorage.setItem('parvus_local_auth_user', JSON.stringify(userObj));
          setCurrentUser(userObj);
          trackCompleteRegistration({ email: userObj.email, name: userObj.name, method: 'checkout_register' });
          trackLead({ email: userObj.email, name: userObj.name, category: 'Checkout Registration' });
          if (onSessionUpdate) {
            onSessionUpdate({
              user: { id: userObj.id, email: userObj.email, user_metadata: { nome: userObj.name, whatsapp_contato: normalizedPhone } }
            } as any);
          }
          window.dispatchEvent(new Event('parvus_auth_change'));
          initCheckout(userObj.id, userObj.email, userObj.name, normalizedPhone);
          return;
        }
      }

      if (authMode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword
        });
        if (error) throw error;
        if (data.session?.user) {
          const u = {
            id: data.session.user.id,
            email: data.session.user.email || authEmail,
            name: data.session.user.user_metadata?.nome || authEmail.split('@')[0],
            phone: data.session.user.user_metadata?.whatsapp_contato || ''
          };
          setMetaPixelUserData({ email: u.email, name: u.name });
          setCurrentUser(u);
          if (onSessionUpdate) onSessionUpdate(data.session);
          initCheckout(u.id, u.email, u.name, u.phone);
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword,
          options: {
            captchaToken: captchaToken || undefined,
            data: { nome: authName, whatsapp_contato: normalizedPhone }
          }
        });
        if (error) throw error;
        trackCompleteRegistration({ email: authEmail, name: authName, method: 'checkout_supabase_register' });
        trackLead({ email: authEmail, name: authName, category: 'Checkout Registration' });

        let activeSession = data.session;
        if (!activeSession && data.user) {
          const loginAttempt = await supabase.auth.signInWithPassword({
            email: authEmail,
            password: authPassword
          });
          activeSession = loginAttempt.data.session;
        }

        if (activeSession?.user) {
          const u = {
            id: activeSession.user.id,
            email: activeSession.user.email || authEmail,
            name: authName,
            phone: normalizedPhone
          };
          // Registra consentimento jurídico autenticado (não bloqueante)
          fetch(apiUrl('/api/legal/consent'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${activeSession.access_token}`
            },
            body: JSON.stringify({
              userEmail: u.email,
              userName: authName,
              termsVersion: 'v1.0-inpi-2026',
              termsAccepted: true,
              billingWhatsappConsent: true
            })
          }).catch(() => {});

          setCurrentUser(u);
          if (onSessionUpdate) onSessionUpdate(activeSession);
          initCheckout(u.id, u.email, u.name, normalizedPhone);
        } else {
          setAuthError('Conta criada! Confirme seu e-mail e clique na aba "Já Tenho Conta" para prosseguir.');
          setAuthMode('login');
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Falha na autenticação. Verifique os dados e tente novamente.');
      if (captchaRef.current?.resetCaptcha) {
        try { captchaRef.current.resetCaptcha(); } catch {}
      }
      setCaptchaToken(null);
    } finally {
      setAuthLoading(false);
    }
  };

  // Polling a cada 2.5s para verificar status do pagamento PIX
  useEffect(() => {
    if (!checkoutData?.payment_id || paymentStatus === 'approved' || activeMethod !== 'pix') return;

    pollingRef.current = setInterval(async () => {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(apiUrl(`/api/checkout/status/${checkoutData.payment_id}`), { headers });
        if (res.ok) {
          const statusData = await res.json();
          if (statusData.status === 'approved') {
            clearInterval(pollingRef.current);
            setPaymentStatus('approved');
            handleSuccessfulPayment();
          }
        }
      } catch {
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

  const handleCopyPix = async () => {
    if (!checkoutData?.qr_code) return;
    try {
      await navigator.clipboard.writeText(checkoutData.qr_code);
      setCopied(true);
      trackMetaPixelEvent('CopyPixCode', { content_name: itemTitle, value: currentAmount });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      const input = document.createElement('input');
      input.value = checkoutData.qr_code;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      trackMetaPixelEvent('CopyPixCode', { content_name: itemTitle, value: currentAmount });
      setTimeout(() => setCopied(false), 3000);
    }
  };

  // Submissão de pagamento com Cartão de Crédito
  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setCardError('É necessário criar uma conta ou fazer login antes de realizar o pagamento.');
      return;
    }

    const cleanCard = cardNumber.replace(/\D/g, '');
    if (cleanCard.length < 13) {
      setCardError('Número do cartão inválido ou incompleto.');
      return;
    }
    if (!cardholderName.trim()) {
      setCardError('Por favor, informe o nome impresso no cartão.');
      return;
    }

    const expClean = cardExpiration.replace(/\D/g, '');
    if (expClean.length < 4) {
      setCardError('Data de validade inválida. Informe no formato MM/AA.');
      return;
    }
    const expMonth = expClean.substring(0, 2);
    const expYear = expClean.substring(2, 4);
    const monthNum = parseInt(expMonth, 10);
    if (monthNum < 1 || monthNum > 12) {
      setCardError('Mês de validade inválido (01 a 12).');
      return;
    }

    const cleanCvv = securityCode.replace(/\D/g, '');
    if (cleanCvv.length < 3) {
      setCardError('Código de segurança (CVV) inválido.');
      return;
    }

    const cleanDoc = docNumber.replace(/\D/g, '');
    if (cleanDoc.length !== 11) {
      setCardError('CPF do titular deve conter 11 dígitos.');
      return;
    }

    setIsSubmittingCard(true);
    setCardError(null);
    trackAddPaymentInfo({
      title: itemTitle,
      value: currentAmount,
      paymentMethod: 'credit_card',
      type
    });

    try {
      // P1-05: Mensal é sempre 1x à vista; Anual permite até 3x sem juros
      const requestedInstallments = parseInt(installments, 10) || 1;
      const finalInstallments = isAnnualCycle
        ? Math.min(3, Math.max(1, requestedInstallments))
        : 1;

      // Tokenização segura direto no Mercado Pago (o servidor nunca vê número/CVV)
      const tokenized = await tokenizeCard({
        number: cleanCard,
        holder: cardholderName.trim(),
        month: expMonth,
        year: expYear,
        cvv: cleanCvv,
        cpf: cleanDoc
      });

      const cardHeaders = await getAuthHeaders();

      const res = await fetch(apiUrl('/api/checkout/card'), {
        method: 'POST',
        headers: cardHeaders,
        body: JSON.stringify({
          type,
          billingCycle: effectiveCycle,
          projectId,
          planId: canonicalPlan,
          userEmail: currentUser.email,
          userName: cardholderName,
          userPhone: currentUser.phone ? normalizePhoneE164(currentUser.phone) : undefined,
          userId: currentUser.id,
          token: tokenized?.token,
          paymentMethodId: tokenized?.paymentMethodId,
          issuerId: tokenized?.issuerId,
          docType: 'CPF',
          docNumber: cleanDoc,
          installments: finalInstallments,
          recurring: isMonthlyCycle && recurringCard
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao processar pagamento com cartão.');
      }

      if (data.status === 'approved' || data.status === 'authorized') {
        setPaymentStatus('approved');
        handleSuccessfulPayment();
      } else {
        setCardError(`Pagamento não aprovado pela operadora (${data.status_detail || data.status}). Verifique os dados ou utilize o PIX instantâneo.`);
      }
    } catch (err: any) {
      setCardError(err.message || 'Erro ao processar transação com cartão.');
    } finally {
      setIsSubmittingCard(false);
    }
  };

  // Download autenticado do pacote .ZIP via fetch + Bearer JWT -> Blob (evita 401 de <a href>)
  const downloadProjectZipAuthenticated = async (targetProjectId: string, title?: string) => {
    try {
      setIsDownloadingZip(true);
      const headers = await getAuthHeaders();
      delete headers['Content-Type'];
      const res = await fetch(apiUrl(`/api/projects/${encodeURIComponent(targetProjectId)}/export`), {
        method: 'GET',
        headers
      });
      if (!res.ok) {
        throw new Error(`Falha ao exportar pacote (${res.status})`);
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = `${(title || 'parvus-project').toLowerCase().replace(/[^a-z0-9_-]/g, '-')}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
    } catch (err) {
      console.error('[ZIP EXPORT AUTH]', err);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  // Simulação de aprovação PIX (exclusivo para modo desenvolvimento/teste)
  const handleSimulateApproval = async () => {
    if (!checkoutData?.payment_id) return;
    setIsSimulatingApproval(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(apiUrl('/api/checkout/simulate-approval'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          payment_id: checkoutData.payment_id,
          projectId,
          type,
          billingCycle: effectiveCycle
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

  const handleSuccessfulPayment = () => {
    const paymentIdentifier = checkoutData?.payment_id || String(projectId || 'pay_' + Date.now());
    trackPurchase({
      paymentId: paymentIdentifier,
      title: itemTitle,
      value: currentAmount,
      type,
      customerEmail: currentUser?.email
    });

    // P0-01: O cliente NUNCA invoca RPCs de confirmação financeira. A ativação é feita 100% no servidor (service_role)
    // e o frontend apenas sincroniza os entitlements oficiais retornados pelo backend/banco.
    const syncEntitlementsFromServer = async () => {
      try {
        const headers = await getAuthHeaders();
        const entRes = await fetch(apiUrl('/api/me/entitlements'), { headers });
        if (entRes.ok) {
          const ent = await entRes.json();
          if (ent?.plano && ent.plano !== 'free') {
            const dbPlan = String(ent.plano).toLowerCase();
            const remaining = Math.max(0, Number(ent.geracoes_limite || planGenPool) - Number(ent.geracoes_usadas_mes || 0));
            localStorage.setItem('parvus_user_plan', dbPlan);
            localStorage.setItem('parvus_project_cotas', String(remaining));
            window.dispatchEvent(new Event('parvus_auth_change'));
            window.dispatchEvent(new Event('parvus_plan_updated'));
            window.dispatchEvent(new Event('parvus_entitlements_updated'));
            return;
          }
        }
      } catch {
        // segue para consulta direta read-only do perfil
      }

      if (supabase && currentUser?.id) {
        try {
          const { data: prof } = await supabase
            .from('profiles')
            .select('plano, geracoes_limite, geracoes_usadas_mes, plano_expira_em')
            .eq('id', currentUser.id)
            .maybeSingle();

          if (prof && prof.plano && prof.plano !== 'free') {
            const dbPlan = String(prof.plano).toLowerCase();
            const remaining = Math.max(0, Number(prof.geracoes_limite || planGenPool) - Number(prof.geracoes_usadas_mes || 0));
            localStorage.setItem('parvus_user_plan', dbPlan);
            localStorage.setItem('parvus_project_cotas', String(remaining));
            window.dispatchEvent(new Event('parvus_auth_change'));
            window.dispatchEvent(new Event('parvus_plan_updated'));
            window.dispatchEvent(new Event('parvus_entitlements_updated'));
            return;
          }
        } catch {
          // fallback below
        }
      }

      const fallbackPlan = resolveProfilePlanColumn(type);
      const fallbackPool = getPlanGenerationLimit(fallbackPlan);
      localStorage.setItem('parvus_user_plan', fallbackPlan);
      localStorage.setItem('parvus_project_cotas', String(fallbackPool));

      const localUserRaw = localStorage.getItem('parvus_local_auth_user');
      if (localUserRaw) {
        try {
          const u = JSON.parse(localUserRaw);
          u.plano = fallbackPlan;
          u.cotas_projetos = fallbackPool;
          localStorage.setItem('parvus_local_auth_user', JSON.stringify(u));
        } catch {
          // ignore
        }
      }
      window.dispatchEvent(new Event('parvus_auth_change'));
      window.dispatchEvent(new Event('parvus_plan_updated'));
      window.dispatchEvent(new Event('parvus_entitlements_updated'));
    };

    if (projectId) {
      try {
        const saved = localStorage.getItem('parvus_unlocked_projects');
        const ids: string[] = saved ? JSON.parse(saved) : [];
        if (!ids.includes(String(projectId))) {
          ids.push(String(projectId));
          localStorage.setItem('parvus_unlocked_projects', JSON.stringify(ids));
        }
      } catch {
        // ignore
      }
    }

    syncEntitlementsFromServer().finally(() => {
      if (onSuccess) {
        onSuccess({ type, billingCycle: effectiveCycle, projectId, userId: currentUser?.id });
      }
    });

    if (projectId && !downloadStarted) {
      setDownloadStarted(true);
      setTimeout(() => {
        downloadProjectZipAuthenticated(projectId, projectTitle);
      }, 1200);
    }
  };

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const cardBrand = getCardBrand(cardNumber);

  // P1-05: Parcelamento somente no ciclo anual (até 3x sem juros); mensal é sempre 1x à vista
  const maxInstallments = isAnnualCycle ? 3 : 1;
  const installmentOptions = Array.from({ length: maxInstallments }, (_, i) => {
    const n = i + 1;
    const val = currentAmount / n;
    return {
      value: String(n),
      label: `${n}x de R$ ${val.toFixed(2).replace('.', ',')} ${n === 1 ? 'à vista' : 'sem juros'}`
    };
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--overlay)] backdrop-blur-xs sm:p-4 overflow-y-auto animate-in duration-150">
      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-t-2xl sm:rounded-lg max-w-xl w-full p-6 sm:p-8 relative max-h-[90vh] sm:max-h-[85vh] overflow-y-auto shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--fg-4)] hover:text-[var(--fg-1)] bg-[var(--bg-2)] hover:bg-[var(--bg-3)] p-1.5 rounded-full transition-all cursor-pointer"
          title="Fechar"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--ok)]/10 border border-[var(--ok)]/30 text-[var(--ok)] text-[11px] font-mono font-bold tracking-wider mb-2">
            <ShieldCheck size={13} />
            Checkout Seguro Mercado Pago • Parvus Intelligence
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--fg-1)] tracking-tight">
            {paymentStatus === 'approved' 
              ? 'Pagamento Confirmado com Sucesso!' 
              : !currentUser 
                ? 'Identifique sua Conta para Concluir' 
                : 'Escolha a Forma de Pagamento'}
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-1 max-w-md mx-auto">
            {paymentStatus === 'approved' 
              ? 'Seu plano foi ativado e registrado na sua conta. As gerações e exportação .ZIP já estão liberadas.'
              : itemTitle}
          </p>
        </div>

        {/* STEP 1: AUTHENTICATION ENFORCEMENT (Se o usuário não estiver logado) */}
        {!currentUser && paymentStatus !== 'approved' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="bg-[var(--bg-2)] border border-[var(--line-2)] rounded-md p-4 text-left">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--fg-1)] mb-1">
                <Lock size={15} />
                <span>Conta Obrigatória para Ativação do Plano</span>
              </div>
              <p className="text-[11px] text-[var(--fg-2)] leading-relaxed">
                Para vincular a assinatura, liberar o código-fonte e garantir acesso à sua licença, faça login ou cadastre-se antes do pagamento.
              </p>
            </div>

            {/* Auth Mode Toggle */}
            <div className="grid grid-cols-2 gap-2 bg-[var(--bg-2)] p-1.5 rounded-md border border-[var(--line-1)]">
              <button
                type="button"
                onClick={() => { setAuthMode('register'); setAuthError(null); }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <UserPlus size={13} />
                <span>Criar Nova Conta</span>
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(null); }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <LogIn size={13} />
                <span>Já Tenho Conta</span>
              </button>
            </div>

            {authError && (
              <div className="bg-[var(--err-bg)] border border-[var(--err-line)] rounded-xl p-3 text-[var(--err)] text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                      Nome Completo
                    </label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-3 text-[var(--fg-3)]" />
                      <input
                        type="text"
                        required
                        placeholder="Seu nome ou Razão Social"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-[var(--fg-1)] placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--ok)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                      WhatsApp (com DDD)
                    </label>
                    <div className="relative">
                      <Phone size={14} className="absolute left-3 top-3 text-[var(--fg-3)]" />
                      <input
                        type="tel"
                        required
                        placeholder="(11) 99999-9999"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(formatBrazilianPhone(e.target.value))}
                        className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl pl-9 pr-3.5 py-2.5 text-xs font-mono text-[var(--fg-1)] placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--ok)]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                  E-mail
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-3 text-[var(--fg-3)]" />
                  <input
                    type="email"
                    required
                    placeholder="seu.email@empresa.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-[var(--fg-1)] placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--ok)]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                  Senha
                </label>
                <div className="relative">
                  <KeyRound size={14} className="absolute left-3 top-3 text-[var(--fg-3)]" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Mínimo 8 caracteres (letra + número)"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-[var(--fg-1)] placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--ok)]"
                  />
                </div>
              </div>

              {authMode === 'register' && (
                <>
                  <label className="flex items-start gap-2 text-[11px] text-[var(--fg-2)] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={authTermsAccepted}
                      onChange={(e) => setAuthTermsAccepted(e.target.checked)}
                      className="mt-0.5 rounded border-[var(--line-2)] accent-[var(--ok)]"
                    />
                    <span>
                      Concordo com os Termos de Uso, Política de Privacidade (LGPD) e o recebimento de avisos transacionais da minha assinatura no WhatsApp e e-mail informados.
                    </span>
                  </label>

                  {HCAPTCHA_SITE_KEY && supabase && (
                    <div className="flex justify-center pt-1">
                      <HCaptcha
                        ref={captchaRef}
                        sitekey={HCAPTCHA_SITE_KEY}
                        onVerify={(token) => setCaptchaToken(token)}
                        onExpire={() => setCaptchaToken(null)}
                        onError={() => setCaptchaToken(null)}
                      />
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[var(--inverse-bg)] text-[var(--inverse-fg)] hover:opacity-90 font-extrabold py-3 rounded-xl text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {authLoading ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <>
                    <span>{authMode === 'register' ? 'Criar Conta e Prosseguir para Pagamento' : 'Entrar e Prosseguir para Pagamento'}</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: PAYMENT METHOD SELECTION & CHECKOUT (Quando o usuário está autenticado) */}
        {currentUser && paymentStatus === 'pending' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            
            {/* User Account Verification Badge */}
            <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--ok)]"></span>
                <span className="text-[var(--fg-2)]">
                  Conta vinculada: <strong className="text-[var(--fg-1)] font-mono">{currentUser.email}</strong>
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-[var(--ok)] bg-[var(--ok)]/10 px-2 py-0.5 rounded border border-[var(--ok)]/20">
                {isAnnualCycle ? 'Ciclo Anual' : 'Ciclo 30d'}
              </span>
            </div>

            {/* Payment Method Selector Tabs */}
            <div className="grid grid-cols-2 gap-2 bg-[var(--bg-2)] p-1.5 rounded-md border border-[var(--line-1)]">
              <button
                type="button"
                onClick={() => setActiveMethod('pix')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMethod === 'pix'
                    ? 'bg-[var(--ok)] text-[#0a0a0a]'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)]'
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
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <CreditCard size={14} />
                <span>Cartão {isAnnualCycle ? '(até 3x)' : '(À Vista)'}</span>
              </button>
            </div>

            {/* Price & Summary Tag */}
            <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-[var(--fg-2)] tracking-wider">Total a Pagar</span>
                <div className="text-2xl font-black text-[var(--ok)] font-mono">
                  R$ {currentAmount.toFixed(2).replace('.', ',')}
                </div>
              </div>
              <div className="text-right">
                {activeMethod === 'pix' ? (
                  <>
                    <span className="text-xs font-mono text-[var(--fg-2)] tracking-wider flex items-center gap-1 justify-end">
                      <Clock size={11} className="text-[var(--warn)]" /> Expira em
                    </span>
                    <span className="text-base font-mono font-bold text-[var(--fg-1)]">{timeFormatted}</span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-mono text-[var(--fg-2)] tracking-wider flex items-center gap-1 justify-end">
                      <Lock size={11} className="text-[var(--fg-1)]" /> SSL 256-Bit
                    </span>
                    <span className="text-xs font-mono font-bold text-[var(--fg-1)]">
                      {isAnnualCycle ? 'Em até 3x sem juros' : 'Cobrança Mensal 1x à Vista'}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* TAB 1: PIX VIEW */}
            {activeMethod === 'pix' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                {loading && (
                  <div className="bg-[var(--bg-2)] rounded-md p-10 flex flex-col items-center justify-center text-center space-y-3">
                    <RefreshCw size={28} className="animate-spin text-[var(--ok)]" />
                    <p className="text-xs text-[var(--fg-2)] font-mono">Gerando QR Code PIX seguro via Mercado Pago...</p>
                  </div>
                )}

                {error && !loading && (
                  <div className="bg-[var(--err-bg)] border border-[var(--err-line)] rounded-md p-4 space-y-3">
                    <div className="flex items-center gap-2 text-[var(--err)] text-xs font-bold">
                      <AlertCircle size={16} />
                      <span>{error}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => currentUser && initCheckout(currentUser.id, currentUser.email, currentUser.name, currentUser.phone)}
                        className="bg-[var(--bg-3)] hover:opacity-90 text-[var(--fg-1)] font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                      >
                        Tentar Novamente
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveMethod('card')}
                        className="bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                      >
                        Pagar com Cartão
                      </button>
                    </div>
                  </div>
                )}

                {!loading && !error && checkoutData && (
                  <>
                    {/* QR Code Container */}
                    <div className="bg-white rounded-md p-4 flex items-center justify-center mx-auto w-60 h-60 border-4 border-[var(--ok)]/30 relative overflow-hidden">
                      {checkoutData.qr_code_base64 ? (
                        <img
                          src={checkoutData.qr_code_base64}
                          alt="QR Code PIX"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="text-[#0a0a0a] text-xs font-mono text-center p-4">
                          Código QR indisponível. Utilize o código copia e cola abaixo.
                        </div>
                      )}
                    </div>

                    {/* Copia e Cola Field */}
                    <div>
                      <label className="text-[11px] font-mono font-bold text-[var(--fg-2)] block mb-1.5">
                        Código PIX Copia e Cola
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          readOnly
                          value={checkoutData.qr_code}
                          className="flex-1 bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-3 py-2 text-xs font-mono text-[var(--fg-2)] truncate focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleCopyPix}
                          className="bg-[var(--ok)] hover:bg-[var(--ok)]/90 text-[#0a0a0a] font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                          {copied ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                    </div>

                    {/* Mock Sandbox Simulation Button (oculto no bundle de produção) */}
                    {checkoutData.is_mock && !(import.meta as any).env?.PROD && (
                      <div className="bg-[var(--bg-2)] border border-[var(--line-2)] rounded-md p-3.5 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[var(--fg-1)]">
                          <Sparkles size={14} />
                          <span>Modo Demonstração (Ambiente de Testes)</span>
                        </div>
                        <p className="text-[11px] text-[var(--fg-2)] leading-relaxed">
                          Para testar a liberação imediata sem debitar sua conta bancária real, aprove o pagamento abaixo:
                        </p>
                        <button
                          type="button"
                          onClick={handleSimulateApproval}
                          disabled={isSimulatingApproval}
                          className="w-full bg-[var(--ok)] text-[#0a0a0a] font-extrabold py-2 rounded-xl text-xs tracking-wider transition-all hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <Zap size={14} />
                          {isSimulatingApproval ? 'Aprovando...' : 'Simular Aprovação Imediata PIX (Teste)'}
                        </button>
                      </div>
                    )}

                    {/* Waiting Indicator */}
                    <div className="flex items-center justify-center gap-2 text-xs text-[var(--fg-2)] font-mono pt-1">
                      <span className="w-2 h-2 rounded-full bg-[var(--ok)]"></span>
                      <span>Aguardando confirmação do Banco Central...</span>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB 2: CREDIT CARD VIEW */}
            {activeMethod === 'card' && (
              <form onSubmit={handleCardSubmit} className="space-y-3.5 animate-in fade-in duration-200">
                {cardError && (
                  <div className="bg-[var(--err-bg)] border border-[var(--err-line)] rounded-xl p-3 text-[var(--err)] text-xs flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{cardError}</span>
                  </div>
                )}

                {/* Número do Cartão */}
                <div>
                  <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                    Número do Cartão de Crédito
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--fg-1)] font-mono placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--fg-1)]"
                    />
                    {cardBrand && (
                      <span className="absolute right-3 top-2.5 text-xs font-mono font-bold text-[var(--fg-1)] bg-[var(--bg-2)] px-2 py-0.5 rounded-md border border-[var(--line-2)]">
                        {cardBrand}
                      </span>
                    )}
                  </div>
                </div>

                {/* Nome do Titular */}
                <div>
                  <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                    Nome Impresso no Cartão
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="NOME COMO ESTÁ NO CARTÃO"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value.toUpperCase())}
                    className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--fg-1)] placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--fg-1)]"
                  />
                </div>

                {/* Validade, CVV e CPF */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                      Validade
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="MM/AA"
                      value={cardExpiration}
                      onChange={handleExpirationChange}
                      className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-3 py-2.5 text-xs text-[var(--fg-1)] font-mono placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--fg-1)] text-center"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                      CVV
                    </label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      placeholder="123"
                      value={securityCode}
                      onChange={(e) => setSecurityCode(e.target.value.replace(/\D/g, '').substring(0, 4))}
                      className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-3 py-2.5 text-xs text-[var(--fg-1)] font-mono placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--fg-1)] text-center"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                      CPF do Titular
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="000.000.000-00"
                      value={docNumber}
                      onChange={handleCpfChange}
                      className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-2 py-2.5 text-xs text-[var(--fg-1)] font-mono placeholder:text-[var(--fg-3)] focus:outline-none focus:border-[var(--fg-1)] text-center"
                    />
                  </div>
                </div>

                {/* Parcelamento: 1x à vista no mensal (com opção de renovação automática); até 3x no anual */}
                {isMonthlyCycle ? (
                  <div className="space-y-2.5">
                    <div className="bg-[var(--bg-2)] border border-[var(--line-2)] rounded-xl p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-[var(--fg-2)]">
                        <RefreshCw size={14} className="text-[var(--fg-1)]" />
                        <span>Ciclo: <strong>Mensal (30 dias)</strong></span>
                      </div>
                      <span className="text-[var(--fg-1)] font-mono font-bold bg-[var(--bg-3)] px-2.5 py-1 rounded-md border border-[var(--line-1)]">
                        1x de R$ {currentAmount.toFixed(2).replace('.', ',')} (À Vista)
                      </span>
                    </div>
                    <label className="flex items-center gap-2 text-[11px] text-[var(--fg-2)] cursor-pointer px-1">
                      <input
                        type="checkbox"
                        checked={recurringCard}
                        onChange={(e) => setRecurringCard(e.target.checked)}
                        className="rounded border-[var(--line-2)] accent-[var(--ok)]"
                      />
                      <span>Ativar renovação automática mensal no cartão (Mercado Pago — cancele quando quiser)</span>
                    </label>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-mono font-bold text-[var(--fg-2)] block mb-1">
                      Número de Parcelas (Anual — até 3x sem juros)
                    </label>
                    <select
                      value={installments}
                      onChange={(e) => setInstallments(e.target.value)}
                      className="w-full bg-[var(--bg-0)] border border-[var(--line-2)] rounded-xl px-3 py-2.5 text-xs text-[var(--fg-1)] focus:outline-none focus:border-[var(--fg-1)] cursor-pointer"
                    >
                      {installmentOptions.map(opt => (
                        <option key={opt.value} value={opt.value} className="bg-[var(--bg-1)] text-[var(--fg-1)]">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Botão de Pagamento com Cartão */}
                <button
                  type="submit"
                  disabled={isSubmittingCard}
                  className="w-full bg-[var(--inverse-bg)] text-[var(--inverse-fg)] hover:opacity-90 font-extrabold py-3 rounded-xl text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSubmittingCard ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Processando com a Operadora...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      <span>
                        Pagar R$ {currentAmount.toFixed(2).replace('.', ',')} com Cartão {isMonthlyCycle ? '(À Vista)' : `(${installments}x)`}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Footer WhatsApp direct */}
            <div className="border-t border-[var(--line-1)] pt-4 flex items-center justify-between gap-3 text-[11px] text-[var(--fg-3)]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[var(--ok)]" />
                <span>Criptografia de ponta a ponta</span>
              </div>
              <a
                href={`https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Estou%20na%20tela%20de%20pagamento%20da%20Parvus%20Intelligence.%20Ref:%20${checkoutData?.payment_id || 'checkout'}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContact({ channel: 'WhatsApp', label: 'Suporte Checkout', ref: checkoutData?.payment_id })}
                className="text-[var(--ok)] hover:underline flex items-center gap-1 font-bold"
              >
                <MessageCircle size={13} /> Suporte no WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS VIEW */}
        {paymentStatus === 'approved' && (
          <div className="text-center py-8 space-y-5">
            <div className="w-20 h-20 rounded-full bg-[var(--ok)]/20 border-2 border-[var(--ok)] flex items-center justify-center mx-auto text-[var(--ok)] animate-in zoom-in duration-300">
              <Check size={40} strokeWidth={3} />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-[var(--fg-1)] mb-1">Assinatura Ativada com Sucesso!</h3>
              <p className="text-xs text-[var(--fg-2)] max-w-md mx-auto">
                Seu plano {isAnnualCycle ? 'anual' : 'mensal'} foi ativado com validade de {isAnnualCycle ? '365' : '30'} dias. Suas gerações e a exportação completa (.ZIP) já estão 100% liberadas!
              </p>
            </div>

            <div className="bg-[var(--bg-2)] border border-[var(--ok-line)] rounded-md p-4 text-left space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--fg-3)]">Plano Ativado:</span>
                <span className="font-bold text-[var(--ok)]">
                  {planDisplayName} ({planGenPool} gerações/mês)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--fg-3)]">Exportação .ZIP:</span>
                <span className="font-bold text-[var(--ok)]">Liberada ✓</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--fg-3)]">Ciclo &amp; Vencimento:</span>
                <span className="font-bold text-[var(--fg-1)]">
                  {isAnnualCycle ? '365 dias' : '30 dias'} ({new Date(Date.now() + (isAnnualCycle ? 365 : 30) * 86400000).toLocaleDateString('pt-BR')})
                </span>
              </div>
            </div>

            {projectId && (
              <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-4 flex items-center justify-between gap-3 text-left">
                <div>
                  <p className="text-xs font-bold text-[var(--fg-1)]">{projectTitle || 'Pacote ZIP Completo'}</p>
                  <p className="text-[11px] text-[var(--fg-2)]">Download autenticado com código-fonte e firmware integral</p>
                </div>
                <button
                  type="button"
                  disabled={isDownloadingZip}
                  onClick={() => downloadProjectZipAuthenticated(projectId, projectTitle)}
                  className="bg-[var(--ok)] hover:bg-[var(--ok)]/90 text-[#0a0a0a] font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Download size={14} /> {isDownloadingZip ? 'Baixando...' : 'Baixar ZIP'}
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full bg-[var(--ok)] hover:bg-[var(--ok)]/90 text-[#0a0a0a] font-extrabold py-3 rounded-xl text-xs tracking-wider transition-all cursor-pointer"
            >
              Concluir e Começar a Usar
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
