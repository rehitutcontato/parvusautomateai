import React, { useState, useEffect, useRef } from 'react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { supabase } from '../lib/supabase';
import { Cpu, Loader2, Shield, Lock, Scale, Mail, Key, CheckCircle2, AlertCircle, ArrowLeft, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { TermsOfUseModal } from './modals/TermsOfUseModal';
import { PrivacyPolicyModal } from './modals/PrivacyPolicyModal';
import { CookiePolicyModal } from './modals/CookiePolicyModal';
import { ParvusLogo } from './common/ParvusLogo';
import { trackLead, trackCompleteRegistration, setMetaPixelUserData } from '../lib/metaPixel';
import { apiUrl } from '../lib/apiConfig';
import { Button, Input } from './ui';

export type AuthMode = 'login' | 'signup' | 'forgot_password' | 'reset_password';

interface AuthProps {
  onSession: (session: any) => void;
  onBackToLanding?: () => void;
  initialMode?: AuthMode;
  onPasswordResetComplete?: () => void;
}

export function Auth({ onSession, onBackToLanding, initialMode = 'login', onPasswordResetComplete }: AuthProps) {
  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showCookieModal, setShowCookieModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha | null>(null);
  const hcaptchaSiteKey = import.meta.env.VITE_HCAPTCHA_SITE_KEY || '8e0a9dee-45c4-4cae-aee4-4588acf694da';

  // Reseta o CAPTCHA ao alternar entre login, cadastro ou recuperação
  useEffect(() => {
    setCaptchaToken(null);
    captchaRef.current?.resetCaptcha();
  }, [authMode]);

  // Sincroniza se initialMode mudar externamente
  useEffect(() => {
    if (initialMode) {
      setAuthMode(initialMode);
    }
  }, [initialMode]);

  // Temporizador para contagem regressiva de reenvio de e-mail (cooldown anti-abuso)
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const recordLegalConsent = async (userId: string, userEmail: string, userName: string) => {
    const timestamp = new Date().toISOString();
    const consentRecord = {
      user_id: userId,
      email: userEmail,
      name: userName,
      terms_accepted: true,
      terms_accepted_at: timestamp,
      terms_version: 'v1.0-inpi-2026',
      inpi_sha512_hash: '8511E9075837740110EF34D6B0C4F43C8C7F64777CB8EA82A3C3604E831FEA012065D42D548BBFA36306AABBD54AF612CEA4DF8E377142D2AC3AF1F81E64838C',
      user_agent: navigator.userAgent
    };

    try {
      let existingLogs: any[] = [];
      const raw = localStorage.getItem('parvus_legal_consent_vault');
      if (raw) existingLogs = JSON.parse(raw);
      existingLogs.unshift(consentRecord);
      localStorage.setItem('parvus_legal_consent_vault', JSON.stringify(existingLogs.slice(0, 100)));
    } catch {
      // ignore
    }

    try {
      await fetch('/api/legal/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          userEmail,
          userName,
          termsVersion: 'v1.0-inpi-2026',
          termsAccepted: true
        })
      });
    } catch {
      // offline/local mode fallback
    }
  };

  const hashPasswordOffline = async (pwd: string): Promise<string> => {
    try {
      if (typeof window !== 'undefined' && window.crypto?.subtle) {
        const msgBuffer = new TextEncoder().encode(`parvus_salt_v1_${pwd}`);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
        return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch {
      // ignore fallback
    }
    return `hash_${btoa(encodeURIComponent(pwd))}`;
  };

  const handleLoginOrSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    const isLogin = authMode === 'login';

    if (hcaptchaSiteKey && supabase && !captchaToken) {
      setError('Por favor, confirme que você não é um robô resolvendo a verificação do CAPTCHA.');
      setLoading(false);
      return;
    }

    if (!isLogin) {
      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        setError('A senha deve possuir no mínimo 8 caracteres, contendo pelo menos uma letra e um número.');
        setLoading(false);
        return;
      }
      if (!termsAccepted) {
        setError('É obrigatório ler e concordar com os Termos de Uso, Propriedade Intelectual (INPI) e Vedação de Engenharia Reversa para criar sua conta.');
        setLoading(false);
        return;
      }
    }

    try {
      if (!supabase) {
        // Modo fallback local quando Supabase não estiver configurado
        const registeredUsersKey = 'parvus_registered_users';
        let registeredUsers: any[] = [];
        try {
          const raw = localStorage.getItem(registeredUsersKey);
          if (raw) registeredUsers = JSON.parse(raw);
        } catch {
          registeredUsers = [];
        }

        const pwdHash = await hashPasswordOffline(password);

        if (isLogin) {
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
          const storedHash = existing?.passwordHash || existing?.password;
          if (existing && storedHash && storedHash !== pwdHash && storedHash !== password) {
            throw new Error('Credenciais inválidas. Verifique seu e-mail e senha.');
          }
          const userObj = {
            id: existing?.id || 'usr_' + Math.random().toString(36).substring(2, 10),
            email: email.trim(),
            name: existing?.name || email.split('@')[0],
            terms_accepted: existing?.terms_accepted ?? true,
            terms_accepted_at: existing?.terms_accepted_at || new Date().toISOString(),
            terms_version: existing?.terms_version || 'v1.0-inpi-2026',
            created_at: existing?.created_at || new Date().toISOString()
          };
          setMetaPixelUserData({ email: userObj.email, name: userObj.name });
          localStorage.setItem('parvus_local_auth_user', JSON.stringify(userObj));
          window.dispatchEvent(new Event('parvus_auth_change'));
          onSession({
            user: {
              id: userObj.id,
              email: userObj.email,
              user_metadata: { nome: userObj.name, terms_accepted: userObj.terms_accepted }
            }
          });
          return;
        } else {
          // Cadastro local (MÉDIO-01: armazena apenas hash SHA-256, nunca senha em texto puro)
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
          const userObj = {
            id: existing?.id || 'usr_' + Math.random().toString(36).substring(2, 10),
            email: email.trim(),
            name: name || email.split('@')[0],
            passwordHash: pwdHash,
            terms_accepted: true,
            terms_accepted_at: new Date().toISOString(),
            terms_version: 'v1.0-inpi-2026',
            created_at: new Date().toISOString()
          };
          if (!existing) {
            registeredUsers.push(userObj);
            localStorage.setItem(registeredUsersKey, JSON.stringify(registeredUsers));
          }
          localStorage.setItem('parvus_local_auth_user', JSON.stringify(userObj));
          await recordLegalConsent(userObj.id, userObj.email, userObj.name);
          trackCompleteRegistration({ email: userObj.email, name: userObj.name, method: 'local_signup' });
          trackLead({ email: userObj.email, name: userObj.name, category: 'Account Registration' });
          window.dispatchEvent(new Event('parvus_auth_change'));
          onSession({
            user: {
              id: userObj.id,
              email: userObj.email,
              user_metadata: { nome: userObj.name, terms_accepted: true }
            }
          });
          return;
        }
      }

      if (isLogin) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
          options: {
            captchaToken: captchaToken || undefined,
          }
        });
        captchaRef.current?.resetCaptcha();
        setCaptchaToken(null);
        if (signInError) {
          throw new Error('E-mail ou senha incorretos. Verifique suas credenciais ou recupere seu acesso.');
        }
        if (data.session) {
          try {
            const isMaster = (email.trim().toLowerCase() === 'rehitutcontato@gmail.com');
            const { data: profExists } = await supabase.from('profiles').select('id').eq('id', data.session.user.id).maybeSingle();
            if (!profExists) {
              await supabase.from('profiles').upsert({
                id: data.session.user.id,
                email: email.trim(),
                nome: data.session.user.user_metadata?.nome || email.trim().split('@')[0],
                plano: isMaster ? 'admin' : 'free',
                role: isMaster ? 'admin' : 'user',
                geracoes_limite: isMaster ? 999999 : 1,
                geracoes_usadas_mes: 0,
                is_admin: isMaster,
                created_at: new Date().toISOString()
              }, { onConflict: 'id' });
            }
          } catch (e) {
            console.warn('Aviso ao sincronizar perfil do usuário no login:', e);
          }
          setMetaPixelUserData({
            email: email.trim(),
            name: data.session.user.user_metadata?.nome || email.trim().split('@')[0]
          });
          onSession(data.session);
        }
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/` : undefined,
            captchaToken: captchaToken || undefined,
            data: { 
              nome: name,
              whatsapp_contato: phone.replace(/\D/g, ''),
              terms_accepted: true,
              terms_accepted_at: new Date().toISOString(),
              terms_version: 'v1.0-inpi-2026'
            }
          }
        });
        captchaRef.current?.resetCaptcha();
        setCaptchaToken(null);
        if (signUpError) throw signUpError;
        trackCompleteRegistration({ email: email.trim(), name, method: 'supabase_signup' });
        trackLead({ email: email.trim(), name, category: 'Account Registration' });
        const userId = data.session?.user?.id || data.user?.id;
        if (userId) {
          try {
            const isMaster = (email.trim().toLowerCase() === 'rehitutcontato@gmail.com');
            let freeHw = 0;
            let freeSw = 1;
            let freeExp = 0;
            let freeLimit = 1;
            let initialPlan = isMaster ? 'admin' : 'free';

            if (!isMaster) {
              try {
                const campRes = await fetch(apiUrl('/api/campaign/active')).then(r => r.json()).catch(() => null);
                if (campRes?.success && campRes.campaign?.is_active) {
                  const now = new Date();
                  const start = new Date(campRes.campaign.start_date);
                  const end = new Date(campRes.campaign.end_date);
                  if (now >= start && now <= end) {
                    freeHw = Number(campRes.campaign.free_hardware_credits ?? campRes.campaign.free_generations_hardware ?? 3);
                    freeSw = Number(campRes.campaign.free_software_credits ?? campRes.campaign.free_generations_software ?? 3);
                    freeExp = Number(campRes.campaign.free_export_credits ?? campRes.campaign.free_exports ?? 3);
                    freeLimit = freeHw + freeSw;
                    initialPlan = 'cota_avulsa';
                  }
                }
              } catch {}
            }

            const fullProfile = {
              id: userId,
              email: email.trim(),
              nome: name || email.trim().split('@')[0],
              whatsapp_contato: phone.replace(/\D/g, ''),
              plano: initialPlan,
              role: isMaster ? 'admin' : 'user',
              geracoes_limite: isMaster ? 999999 : freeLimit,
              geracoes_usadas_mes: 0,
              is_admin: isMaster,
              creditos_hardware_limite: isMaster ? 999999 : freeHw,
              creditos_hardware_usados: 0,
              creditos_software_limite: isMaster ? 999999 : freeSw,
              creditos_software_usados: 0,
              exportacoes_limite: isMaster ? 999999 : freeExp,
              exportacoes_usadas: 0,
              created_at: new Date().toISOString()
            };

            const { error: insErr } = await supabase.from('profiles').upsert(fullProfile, { onConflict: 'id' });
            if (insErr) {
              console.warn('[AUTH SIGNUP] Retrying upsert with core columns:', insErr.message);
              await supabase.from('profiles').upsert({
                id: userId,
                email: email.trim(),
                nome: name || email.trim().split('@')[0],
                plano: initialPlan,
                role: isMaster ? 'admin' : 'user',
                geracoes_limite: isMaster ? 999999 : freeLimit,
                geracoes_usadas_mes: 0,
                is_admin: isMaster,
                created_at: new Date().toISOString()
              }, { onConflict: 'id' });
            }
          } catch (e) {
            console.warn('Aviso ao sincronizar perfil do usuário no cadastro:', e);
          }
        }
        if (data.session) {
          await recordLegalConsent(data.session.user.id, email.trim(), name);
          onSession(data.session);
        } else {
          if (data.user) {
            await recordLegalConsent(data.user.id, email.trim(), name);
          }
          setSuccessMessage('Conta criada com sucesso! Verifique seu e-mail para confirmar seu cadastro ou faça login.');
          setAuthMode('login');
        }
      }
    } catch (err: any) {
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
      const rawMsg = (err.message || '').toLowerCase();
      if (rawMsg.includes('captcha')) {
        setError('Falha na validação do CAPTCHA. Por favor, resolva o desafio novamente.');
      } else if (rawMsg.includes('rate limit') || rawMsg.includes('email rate limit exceeded')) {
        setError('Limite de envio de e-mails do servidor atingido (cota do Supabase excedida). Aguarde alguns minutos antes de tentar novamente ou configure um SMTP próprio no painel.');
      } else {
        setError(err.message || 'Ocorreu um erro na autenticação.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setSuccessMessage('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      setError('Por favor, informe um endereço de e-mail válido.');
      return;
    }

    if (hcaptchaSiteKey && supabase && !captchaToken) {
      setError('Por favor, confirme que você não é um robô resolvendo a verificação do CAPTCHA antes de solicitar o link.');
      return;
    }

    // Rate limiting no frontend (cooldown de 60 segundos)
    const lastReqRaw = sessionStorage.getItem('parvus_last_recovery_req');
    if (lastReqRaw) {
      const elapsed = Math.floor((Date.now() - parseInt(lastReqRaw, 10)) / 1000);
      if (elapsed < 60) {
        const remaining = 60 - elapsed;
        setResendCooldown(remaining);
        setError(`Aguarde ${remaining} segundos antes de solicitar um novo e-mail.`);
        return;
      }
    }

    setLoading(true);

    try {
      if (supabase) {
        const redirectUrl = typeof window !== 'undefined' 
          ? `${window.location.origin}/#type=recovery` 
          : 'http://localhost:3000/#type=recovery';

        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: redirectUrl,
          captchaToken: captchaToken || undefined
        });
        captchaRef.current?.resetCaptcha();
        setCaptchaToken(null);

        if (resetErr) {
          const msg = resetErr.message.toLowerCase();
          if (msg.includes('rate limit') || resetErr.status === 429 || msg.includes('too many') || msg.includes('60 seconds')) {
            throw new Error('Limite de solicitações atingido pelo servidor. Por favor, aguarde alguns minutos antes de tentar novamente.');
          }
          // Requisito de Segurança 4: Para qualquer erro de usuário não encontrado, NÃO revelar existência de conta
          console.warn('[AUTH RECOVERY] Resposta segura contra enumeração de e-mails processada.');
        }
      } else {
        // Fallback local: armazena token de recuperação simulado para testes
        const registeredUsersKey = 'parvus_registered_users';
        let registeredUsers: any[] = [];
        try {
          const raw = localStorage.getItem(registeredUsersKey);
          if (raw) registeredUsers = JSON.parse(raw);
        } catch {
          registeredUsers = [];
        }

        const found = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
        if (found) {
          const tokensKey = 'parvus_local_recovery_tokens';
          let tokens: any[] = [];
          try {
            const rawTokens = localStorage.getItem(tokensKey);
            if (rawTokens) tokens = JSON.parse(rawTokens);
          } catch {
            tokens = [];
          }
          const tokenObj = {
            token: 'recov_' + Math.random().toString(36).substring(2, 12),
            email: found.email,
            expires_at: Date.now() + 15 * 60 * 1000,
            used: false
          };
          tokens.push(tokenObj);
          localStorage.setItem(tokensKey, JSON.stringify(tokens));
          sessionStorage.setItem('parvus_last_local_recovery_token', tokenObj.token);
        }
      }

      sessionStorage.setItem('parvus_last_recovery_req', Date.now().toString());
      setResendCooldown(60);
      setEmailSentSuccess(true);
      setSuccessMessage('Solicitação processada com sucesso.');
    } catch (err: any) {
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
      setError(err.message || 'Erro ao solicitar recuperação de senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    if (password.length < 8) {
      setError('A nova senha deve possuir no mínimo 8 caracteres.');
      setLoading(false);
      return;
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('A senha deve conter pelo menos uma letra e um número.');
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError('A confirmação não coincide com a nova senha digitada.');
      setLoading(false);
      return;
    }

    try {
      if (supabase) {
        const { error: updateErr } = await supabase.auth.updateUser({
          password: password
        });

        if (updateErr) {
          const msg = updateErr.message.toLowerCase();
          if (msg.includes('expired') || msg.includes('invalid') || updateErr.status === 401 || updateErr.status === 403) {
            throw new Error('O link de recuperação expirou, é inválido ou já foi utilizado. Por favor, solicite um novo link.');
          }
          throw updateErr;
        }

        // Requisito 8: Encerramento da sessão de recuperação para login limpo com a nova senha
        await supabase.auth.signOut();
        setResetSuccess(true);
        if (onPasswordResetComplete) {
          onPasswordResetComplete();
        }
      } else {
        // Fallback local
        const registeredUsersKey = 'parvus_registered_users';
        let registeredUsers: any[] = [];
        try {
          const raw = localStorage.getItem(registeredUsersKey);
          if (raw) registeredUsers = JSON.parse(raw);
        } catch {
          registeredUsers = [];
        }

        const userIndex = registeredUsers.findIndex((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
        if (userIndex >= 0) {
          registeredUsers[userIndex].passwordHash = await hashPasswordOffline(password);
          delete registeredUsers[userIndex].password;
          registeredUsers[userIndex].updated_at = new Date().toISOString();
          localStorage.setItem(registeredUsersKey, JSON.stringify(registeredUsers));
        }

        const tokensKey = 'parvus_local_recovery_tokens';
        try {
          const rawTokens = localStorage.getItem(tokensKey);
          if (rawTokens) {
            const tokens = JSON.parse(rawTokens).map((t: any) => {
              if (t.email?.toLowerCase() === email.trim().toLowerCase()) {
                return { ...t, used: true };
              }
              return t;
            });
            localStorage.setItem(tokensKey, JSON.stringify(tokens));
          }
        } catch {
          // ignore
        }

        localStorage.removeItem('parvus_local_auth_user');
        setResetSuccess(true);
        if (onPasswordResetComplete) {
          onPasswordResetComplete();
        }
      }
    } catch (err: any) {
      setError(err.message || 'Falha ao redefinir a nova senha.');
    } finally {
      setLoading(false);
    }
  };

  const isPasswordLengthOk = password.length >= 8;
  const isPasswordComplexOk = /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const isPasswordMatchOk = password.length > 0 && password === confirmPassword;

  return (
    <div className="min-h-screen bg-[var(--bg-0)] text-[var(--fg-1)] font-sans flex items-center justify-center p-4 relative">
      <div className="w-full max-w-md bg-[var(--bg-1)] border border-[var(--line-1)]/40 p-8 sm:p-10 shadow-xl rounded-3xl relative z-10">
        {onBackToLanding && authMode !== 'reset_password' && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)] transition-colors cursor-pointer group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Voltar à Apresentação Pública
          </button>
        )}

        <div className="flex flex-col items-center mb-6">
          <ParvusLogo size={42} glow={false} className="mb-3 text-[var(--fg-1)]" />
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg-1)]">
            {authMode === 'forgot_password' 
              ? 'Recuperar Acesso' 
              : authMode === 'reset_password' 
                ? 'Definir Nova Senha' 
                : 'Parvus Intelligence'}
          </h1>
          <p className="text-xs text-[var(--fg-3)] mt-1 text-center">
            {authMode === 'login' && 'Faça login para gerenciar seus sistemas'}
            {authMode === 'signup' && 'Crie sua conta para começar'}
            {authMode === 'forgot_password' && 'Informe seu e-mail para receber as instruções de recuperação'}
            {authMode === 'reset_password' && 'Crie uma nova senha segura para sua conta'}
          </p>
        </div>

        {error && (
          <div className="bg-[var(--err)]/10 border border-[var(--err)]/20 text-[var(--err)] text-xs p-3.5 mb-5 text-center rounded-2xl leading-relaxed flex items-center justify-center gap-2">
            <AlertCircle size={15} className="shrink-0 text-[var(--err)]" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && !emailSentSuccess && !resetSuccess && (
          <div className="bg-[var(--ok)]/10 border border-[var(--ok)]/20 text-[var(--ok)] text-xs p-3.5 mb-5 text-center rounded-2xl leading-relaxed flex items-center justify-center gap-2">
            <CheckCircle2 size={15} className="shrink-0 text-[var(--ok)]" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* MODO 1 & 2: LOGIN OU CADASTRO                                      */}
        {/* ------------------------------------------------------------------ */}
        {(authMode === 'login' || authMode === 'signup') && (
          <form onSubmit={handleLoginOrSignup} className="space-y-4">
            {authMode === 'signup' && (
              <>
                <Input 
                  label="Nome Completo"
                  type="text" 
                  required 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Seu nome ou Razão Social"
                />
                <div>
                  <label className="text-[12px] font-medium text-[var(--fg-2)] select-none block mb-1">
                    WhatsApp (com DDD)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 11);
                      let formatted = v;
                      if (v.length > 2 && v.length <= 7) {
                        formatted = `(${v.slice(0, 2)}) ${v.slice(2)}`;
                      } else if (v.length > 7) {
                        formatted = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
                      }
                      setPhone(formatted);
                    }}
                    placeholder="(19) 99999-9999"
                    className="w-full h-10 rounded-2xl bg-[var(--bg-0)] border border-[var(--line-1)]/60 hover:border-[var(--line-2)] focus:border-[var(--line-3)] px-3.5 text-[15px] sm:text-[13px] text-[var(--fg-1)] outline-none transition-all font-sans"
                  />
                  <span className="text-[10px] text-[var(--fg-3)] mt-1 block">
                    Utilizado para ativação imediata, envio de NFS-e e avisos de renovação de cotas.
                  </span>
                </div>
              </>
            )}
            
            <Input 
              label="E-mail"
              type="email" 
              required 
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="exemplo@parvus.com"
            />

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[12px] font-medium text-[var(--fg-2)] select-none">Senha</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot_password');
                      setError('');
                      setSuccessMessage('');
                      setEmailSentSuccess(false);
                    }}
                    className="text-[11px] text-[var(--fg-3)] hover:text-[var(--fg-1)] transition-colors underline cursor-pointer"
                  >
                    Esqueceu sua senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full h-10 rounded-2xl bg-[var(--bg-0)] border border-[var(--line-1)]/60 hover:border-[var(--line-2)] focus:border-[var(--line-3)] px-3.5 pr-10 text-[15px] sm:text-[13px] text-[var(--fg-1)] outline-none transition-all font-sans"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-4)] hover:text-[var(--fg-1)] transition-colors"
                  title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* CHECKBOX DE TERMOS DE USO & ANTI-ENGENHARIA REVERSA */}
            {authMode === 'signup' && (
              <div className="pt-2 pb-1 border-t border-[var(--line-1)]">
                <label className="flex items-start gap-2.5 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded bg-[var(--bg-2)] border border-[var(--line-2)] text-[var(--fg-1)] cursor-pointer accent-[var(--fg-1)] shrink-0"
                  />
                  <span className="text-[11px] text-[var(--fg-3)] leading-snug">
                    Declaro que li e concordo com os{' '}
                    <button
                      type="button"
                      onClick={() => setShowTermsModal(true)}
                      className="text-[var(--fg-1)] underline hover:text-[var(--fg-2)] transition-colors font-medium inline"
                    >
                      Termos de Uso
                    </button>
                    {', '}
                    <button
                      type="button"
                      onClick={() => setShowPrivacyModal(true)}
                      className="text-[var(--fg-1)] underline hover:text-[var(--fg-2)] transition-colors font-medium inline cursor-pointer"
                    >
                      Política de Privacidade
                    </button>
                    {' e '}
                    <button
                      type="button"
                      onClick={() => setShowCookieModal(true)}
                      className="text-[var(--fg-1)] underline hover:text-[var(--fg-2)] transition-colors font-medium inline cursor-pointer"
                    >
                      Cookies
                    </button>
                    .
                  </span>
                </label>
              </div>
            )}

            {/* HCAPTCHA WIDGET */}
            {hcaptchaSiteKey && (
              <div className="flex justify-center my-3 py-1 bg-[var(--bg-2)]/40 rounded-lg border border-[var(--line-1)]/60 min-h-[78px] items-center">
                <HCaptcha
                  ref={captchaRef}
                  sitekey={hcaptchaSiteKey}
                  onVerify={(token) => setCaptchaToken(token)}
                  onExpire={() => setCaptchaToken(null)}
                  theme="dark"
                />
              </div>
            )}

            <Button 
              type="submit" 
              variant="primary"
              disabled={loading}
              className="w-full justify-center mt-3 rounded-full py-3 text-sm font-semibold shadow-xs"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                authMode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta'
              )}
            </Button>
          </form>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* MODO 3: ESQUECEU A SENHA (RECUPERAÇÃO DE ACESSO)                     */}
        {/* ------------------------------------------------------------------ */}
        {authMode === 'forgot_password' && (
          <div className="space-y-4">
            {!emailSentSuccess ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <Input 
                  label="E-mail cadastrado"
                  type="email" 
                  required 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="exemplo@parvus.com"
                  autoFocus
                  icon={<Mail size={15} />}
                  hint="Enviaremos um link de uso único para redefinir sua senha."
                />

                {/* HCAPTCHA WIDGET */}
                {hcaptchaSiteKey && (
                  <div className="flex justify-center my-3 py-1 bg-[var(--bg-2)]/40 rounded-lg border border-[var(--line-1)]/60 min-h-[78px] items-center">
                    <HCaptcha
                      ref={captchaRef}
                      sitekey={hcaptchaSiteKey}
                      onVerify={(token) => setCaptchaToken(token)}
                      onExpire={() => setCaptchaToken(null)}
                      theme="dark"
                    />
                  </div>
                )}

                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={loading || resendCooldown > 0}
                  className="w-full justify-center"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={15} className="animate-spin" /> Enviando link...
                    </span>
                  ) : resendCooldown > 0 ? (
                    `Aguarde ${resendCooldown}s para reenviar`
                  ) : (
                    'Enviar link de recuperação'
                  )}
                </Button>

                <div className="pt-2 text-center">
                  <button 
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)] transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={13} /> Voltar ao Login
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-[var(--ok)]/10 border border-[var(--ok)]/20 p-4 rounded-md text-center">
                  <div className="w-10 h-10 rounded-full bg-[var(--ok)]/20 text-[var(--ok)] mx-auto flex items-center justify-center mb-2.5">
                    <Mail size={18} />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--fg-1)] mb-1">
                    Link de recuperação enviado
                  </h3>
                  <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                    Se o e-mail informado estiver cadastrado, enviamos as instruções para:
                  </p>
                  <p className="text-xs font-mono text-[var(--ok)] mt-1 mb-2 font-medium break-all">
                    {email}
                  </p>
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] p-2.5 rounded text-left mt-2.5">
                    <p className="text-[11px] text-[var(--fg-3)] leading-relaxed font-sans">
                      Atenção: Verifique sua caixa de entrada e também a pasta de spam.
                    </p>
                  </div>
                </div>

                <div className="text-center space-y-2 pt-1">
                  {resendCooldown > 0 ? (
                    <p className="text-xs text-[var(--fg-4)]">
                      Não recebeu? Solicite novo envio em <strong className="text-[var(--fg-2)]">{resendCooldown}s</strong>.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEmailSentSuccess(false);
                        setCaptchaToken(null);
                        captchaRef.current?.resetCaptcha();
                      }}
                      className="text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)] underline cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <RefreshCw size={12} /> Solicitar novo e-mail
                    </button>
                  )}

                  <div className="pt-2">
                    <Button 
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setAuthMode('login');
                        setError('');
                        setSuccessMessage('');
                        setEmailSentSuccess(false);
                      }}
                      className="w-full justify-center"
                    >
                      Voltar ao Login
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* MODO 4: DEFINIR NOVA SENHA (APÓS ABRIR LINK DO E-MAIL)              */}
        {/* ------------------------------------------------------------------ */}
        {authMode === 'reset_password' && (
          <div className="space-y-4">
            {!resetSuccess ? (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-[var(--fg-2)] select-none block mb-1">
                    Nova Senha
                  </label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      required 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full h-10 rounded-2xl bg-[var(--bg-0)] border border-[var(--line-1)]/60 hover:border-[var(--line-2)] focus:border-[var(--line-3)] px-3.5 pr-10 text-[15px] sm:text-[13px] text-[var(--fg-1)] outline-none transition-all font-sans"
                      placeholder="Mínimo 8 caracteres"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-4)] hover:text-[var(--fg-1)] transition-colors"
                      title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-medium text-[var(--fg-2)] select-none block mb-1">
                    Confirmar Nova Senha
                  </label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'} 
                      required 
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full h-10 rounded-2xl bg-[var(--bg-0)] border border-[var(--line-1)]/60 hover:border-[var(--line-2)] focus:border-[var(--line-3)] px-3.5 pr-10 text-[15px] sm:text-[13px] text-[var(--fg-1)] outline-none transition-all font-sans"
                      placeholder="Repita a nova senha"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-4)] hover:text-[var(--fg-1)] transition-colors"
                      title={showConfirmPassword ? 'Ocultar senha' : 'Exibir senha'}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Checklist de requisitos de senha */}
                <div className="border-l-2 border-[var(--line-2)] pl-3.5 py-1 space-y-1.5 my-3">
                  <div className="text-[11px] flex items-center gap-2">
                    <span className={isPasswordLengthOk ? 'text-[var(--ok)] font-bold' : 'text-[var(--fg-4)]'}>
                      {isPasswordLengthOk ? '✓' : '•'}
                    </span>
                    <span className={isPasswordLengthOk ? 'text-[var(--fg-1)]' : 'text-[var(--fg-4)]'}>
                      Mínimo de 8 caracteres
                    </span>
                  </div>
                  <div className="text-[11px] flex items-center gap-2">
                    <span className={isPasswordComplexOk ? 'text-[var(--ok)] font-bold' : 'text-[var(--fg-4)]'}>
                      {isPasswordComplexOk ? '✓' : '•'}
                    </span>
                    <span className={isPasswordComplexOk ? 'text-[var(--fg-1)]' : 'text-[var(--fg-4)]'}>
                      Pelo menos uma letra e um número
                    </span>
                  </div>
                  <div className="text-[11px] flex items-center gap-2">
                    <span className={isPasswordMatchOk ? 'text-[var(--ok)] font-bold' : 'text-[var(--fg-4)]'}>
                      {isPasswordMatchOk ? '✓' : '•'}
                    </span>
                    <span className={isPasswordMatchOk ? 'text-[var(--fg-1)]' : 'text-[var(--fg-4)]'}>
                      As senhas conferem
                    </span>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={loading || !isPasswordLengthOk || !isPasswordComplexOk || !isPasswordMatchOk}
                  className="w-full justify-center rounded-full py-3 text-sm font-semibold shadow-xs"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={15} className="animate-spin" /> Atualizando senha...
                    </span>
                  ) : (
                    'Salvar Nova Senha'
                  )}
                </Button>

                {error && error.includes('expirou') && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('forgot_password');
                        setError('');
                        setEmailSentSuccess(false);
                      }}
                      className="text-xs text-[var(--ok)] hover:underline font-medium cursor-pointer"
                    >
                      Solicitar um novo link de recuperação
                    </button>
                  </div>
                )}
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-[var(--ok)]/10 border border-[var(--ok)]/20 p-5 rounded-md text-center">
                  <div className="w-10 h-10 rounded-full bg-[var(--ok)]/20 text-[var(--ok)] mx-auto flex items-center justify-center mb-2.5">
                    <CheckCircle2 size={20} />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--fg-1)] mb-1">
                    Senha alterada com sucesso!
                  </h3>
                  <p className="text-xs text-[var(--fg-3)] leading-relaxed">
                    Sua nova senha foi salva e sincronizada com segurança.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    setAuthMode('login');
                    setPassword('');
                    setConfirmPassword('');
                    setError('');
                    setSuccessMessage('Senha atualizada! Faça login com a sua nova senha.');
                    setResetSuccess(false);
                  }}
                  className="w-full justify-center"
                >
                  Fazer Login com a Nova Senha
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Rodapé e alternâncias de tela */}
        {(authMode === 'login' || authMode === 'signup') && (
          <div className="mt-6 text-center space-y-3">
            <button 
              type="button"
              onClick={() => { 
                setAuthMode(authMode === 'login' ? 'signup' : 'login'); 
                setError(''); 
                setSuccessMessage('');
              }}
              className="text-xs text-[var(--fg-3)] hover:text-[var(--fg-1)] transition-colors underline cursor-pointer block mx-auto font-medium"
            >
              {authMode === 'login' ? 'Não tem conta? Cadastre-se aqui' : 'Já tem conta? Entrar aqui'}
            </button>

            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="text-[11px] text-[var(--fg-4)] hover:text-[var(--fg-2)] font-mono transition-colors flex items-center justify-center gap-1.5 mx-auto pt-2 border-t border-[var(--line-1)] cursor-pointer"
            >
              <Shield size={12} className="text-[var(--fg-4)]" />
              Termos de Uso &amp; INPI
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-1 text-[11px] text-[var(--fg-4)] font-mono">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className="hover:text-[var(--fg-2)] transition-colors underline cursor-pointer"
              >
                Política de Privacidade
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setShowCookieModal(true)}
                className="hover:text-[var(--fg-2)] transition-colors underline cursor-pointer"
              >
                Cookies
              </button>
            </div>
          </div>
        )}

        {/* Modal de Termos de Uso Completo */}
        <TermsOfUseModal
          isOpen={showTermsModal}
          onClose={() => setShowTermsModal(false)}
          onAccept={() => setTermsAccepted(true)}
          showAcceptButton={authMode === 'signup'}
        />

        {/* Modal de Política de Privacidade (LGPD) */}
        <PrivacyPolicyModal
          isOpen={showPrivacyModal}
          onClose={() => setShowPrivacyModal(false)}
        />

        {/* Modal de Política de Cookies */}
        <CookiePolicyModal
          isOpen={showCookieModal}
          onClose={() => setShowCookieModal(false)}
        />
      </div>
    </div>
  );
}
