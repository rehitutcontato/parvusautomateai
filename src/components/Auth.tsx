import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Cpu, Loader2, Shield, Lock, Scale, Mail, Key, CheckCircle2, AlertCircle, ArrowLeft, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { TermsOfUseModal } from './modals/TermsOfUseModal';
import { ParvusLogo } from './common/ParvusLogo';
import { trackLead, trackCompleteRegistration, setMetaPixelUserData } from '../lib/metaPixel';
import { apiUrl } from '../lib/apiConfig';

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
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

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

  const handleLoginOrSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    const isLogin = authMode === 'login';

    if (!isLogin && !termsAccepted) {
      setError('É obrigatório ler e concordar com os Termos de Uso, Propriedade Intelectual (INPI) e Vedação de Engenharia Reversa para criar sua conta.');
      setLoading(false);
      return;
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

        if (isLogin) {
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
          if (existing && existing.password && existing.password !== password) {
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
          // Cadastro local
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
          const userObj = {
            id: existing?.id || 'usr_' + Math.random().toString(36).substring(2, 10),
            email: email.trim(),
            name: name || email.split('@')[0],
            password,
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
        });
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
            data: { 
              nome: name,
              terms_accepted: true,
              terms_accepted_at: new Date().toISOString(),
              terms_version: 'v1.0-inpi-2026'
            }
          }
        });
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
      const rawMsg = (err.message || '').toLowerCase();
      if (rawMsg.includes('rate limit') || rawMsg.includes('email rate limit exceeded')) {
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
          redirectTo: redirectUrl
        });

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
          registeredUsers[userIndex].password = password;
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
    <div className="min-h-screen bg-[#08090d] text-zinc-100 font-sans flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Atmospheric Lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-white/[0.03] blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
      
      <div className="w-full max-w-md liquid-glass-elevated border border-white/10 p-6 sm:p-8 shadow-2xl relative z-10 rounded-3xl backdrop-blur-xl">
        {onBackToLanding && authMode !== 'reset_password' && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Voltar à Apresentação Pública
          </button>
        )}

        <div className="flex flex-col items-center mb-6">
          <ParvusLogo size={46} glow={true} className="mb-3" />
          <h1 className="text-xl font-bold tracking-tight text-white font-display">
            {authMode === 'forgot_password' 
              ? 'RECUPERAR ACESSO' 
              : authMode === 'reset_password' 
                ? 'DEFINIR NOVA SENHA' 
                : 'PARVUS INTELLIGENCE'}
          </h1>
          <p className="text-xs text-zinc-400 mt-1.5 font-light text-center">
            {authMode === 'login' && 'Faça login para gerenciar seus sistemas'}
            {authMode === 'signup' && 'Crie sua conta para começar'}
            {authMode === 'forgot_password' && 'Informe seu e-mail para receber as instruções de recuperação'}
            {authMode === 'reset_password' && 'Crie uma nova senha segura para sua conta'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3.5 mb-6 text-center rounded-xl leading-relaxed flex items-center justify-center gap-2">
            <AlertCircle size={15} className="shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && !emailSentSuccess && !resetSuccess && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3.5 mb-6 text-center rounded-xl leading-relaxed flex items-center justify-center gap-2">
            <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* MODO 1 & 2: LOGIN OU CADASTRO                                      */}
        {/* ------------------------------------------------------------------ */}
        {(authMode === 'login' || authMode === 'signup') && (
          <form onSubmit={handleLoginOrSignup} className="space-y-4">
            {authMode === 'signup' && (
              <div>
                <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1 font-medium">Nome Completo</label>
                <input 
                  type="text" 
                  required 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 p-3 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
                  placeholder="Seu nome"
                />
              </div>
            )}
            
            <div>
              <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1 font-medium">E-mail</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-black/40 border border-white/10 p-3 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
                placeholder="exemplo@parvus.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] text-zinc-400 uppercase tracking-wider font-medium">Senha</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot_password');
                      setError('');
                      setSuccessMessage('');
                      setEmailSentSuccess(false);
                    }}
                    className="text-[11px] text-zinc-400 hover:text-white transition-colors underline decoration-white/20 underline-offset-4 cursor-pointer font-medium"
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
                  className="w-full bg-black/40 border border-white/10 p-3 pr-10 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                  title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* CHECKBOX DE TERMOS DE USO & ANTI-ENGENHARIA REVERSA */}
            {authMode === 'signup' && (
              <div className="pt-2 pb-1 border-t border-white/10">
                <label className="flex items-start gap-2.5 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded bg-black/40 border border-white/20 text-white focus:ring-0 focus:ring-offset-0 cursor-pointer accent-white shrink-0"
                  />
                  <span className="text-[11px] text-zinc-400 leading-snug">
                    Declaro que li e concordo integralmente com os{' '}
                    <button
                      type="button"
                      onClick={() => setShowTermsModal(true)}
                      className="text-white underline hover:text-zinc-300 transition-colors font-medium inline"
                    >
                      Termos de Uso e Registro INPI
                    </button>
                    .
                  </span>
                </label>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3.5 bg-white text-black font-semibold text-xs tracking-wider uppercase shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:bg-zinc-200 transition-all flex items-center justify-center disabled:opacity-50 mt-4 rounded-xl cursor-pointer active:scale-[0.99] min-h-[44px]"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                authMode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta'
              )}
            </button>
          </form>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* MODO 3: ESQUECEU A SENHA (RECUPERAÇÃO DE ACESSO)                     */}
        {/* ------------------------------------------------------------------ */}
        {authMode === 'forgot_password' && (
          <div className="space-y-4">
            {!emailSentSuccess ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1 font-medium">
                    E-mail cadastrado
                  </label>
                  <div className="relative">
                    <input 
                      type="email" 
                      required 
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 p-3 pr-10 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
                      placeholder="exemplo@parvus.com"
                      autoFocus
                    />
                    <Mail size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                    Enviaremos um link de uso único e tempo limitado para você redefinir sua senha com segurança.
                  </p>
                </div>

                <button 
                  type="submit" 
                  disabled={loading || resendCooldown > 0}
                  className="w-full py-3.5 bg-white text-black font-semibold text-xs tracking-wider uppercase shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:bg-zinc-200 transition-all flex items-center justify-center disabled:opacity-50 mt-4 rounded-xl cursor-pointer active:scale-[0.99] min-h-[44px]"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" /> Enviando link seguro...
                    </span>
                  ) : resendCooldown > 0 ? (
                    `Aguarde ${resendCooldown}s para reenviar`
                  ) : (
                    'Enviar link de recuperação'
                  )}
                </button>

                <div className="pt-2 text-center">
                  <button 
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setError('');
                      setSuccessMessage('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={13} /> Voltar ao Login
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-3">
                    <Mail size={22} />
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1.5">
                    Link de recuperação enviado
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Se o e-mail informado estiver cadastrado em nossa plataforma, enviamos as instruções para:
                  </p>
                  <p className="text-xs font-mono text-emerald-300 mt-1 mb-2 font-medium break-all">
                    {email}
                  </p>
                  <div className="bg-black/30 border border-white/5 p-3 rounded-xl text-left mt-3">
                    <p className="text-[11px] text-zinc-300 leading-relaxed font-sans">
                      ⚠️ <strong>Atenção:</strong> Verifique sua <strong>caixa de entrada</strong> e também a pasta de <strong>spam ou lixo eletrônico</strong>. O link de segurança é de uso único.
                    </p>
                  </div>
                </div>

                <div className="text-center space-y-2 pt-1">
                  {resendCooldown > 0 ? (
                    <p className="text-xs text-zinc-500">
                      Não recebeu? Você poderá solicitar um novo e-mail em <strong className="text-zinc-300">{resendCooldown}s</strong>.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleForgotPassword()}
                      className="text-xs text-zinc-300 hover:text-white underline decoration-white/20 underline-offset-4 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <RefreshCw size={12} /> Solicitar um novo e-mail de recuperação
                    </button>
                  )}

                  <div className="pt-2">
                    <button 
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setError('');
                        setSuccessMessage('');
                        setEmailSentSuccess(false);
                      }}
                      className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-medium text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer min-h-[44px]"
                    >
                      Voltar ao Login
                    </button>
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
                  <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1 font-medium">
                    Nova Senha
                  </label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      required 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 p-3 pr-10 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
                      placeholder="Mínimo 8 caracteres"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                      title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1 font-medium">
                    Confirmar Nova Senha
                  </label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'} 
                      required 
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 p-3 pr-10 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
                      placeholder="Repita a nova senha"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                      title={showConfirmPassword ? 'Ocultar senha' : 'Exibir senha'}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Checklist de requisitos de senha */}
                <div className="bg-black/30 border border-white/5 p-3 rounded-xl space-y-1.5">
                  <div className="text-[11px] flex items-center gap-2">
                    <span className={isPasswordLengthOk ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                      {isPasswordLengthOk ? '✓' : '•'}
                    </span>
                    <span className={isPasswordLengthOk ? 'text-zinc-200' : 'text-zinc-500'}>
                      Mínimo de 8 caracteres
                    </span>
                  </div>
                  <div className="text-[11px] flex items-center gap-2">
                    <span className={isPasswordComplexOk ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                      {isPasswordComplexOk ? '✓' : '•'}
                    </span>
                    <span className={isPasswordComplexOk ? 'text-zinc-200' : 'text-zinc-500'}>
                      Pelo menos uma letra e um número
                    </span>
                  </div>
                  <div className="text-[11px] flex items-center gap-2">
                    <span className={isPasswordMatchOk ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                      {isPasswordMatchOk ? '✓' : '•'}
                    </span>
                    <span className={isPasswordMatchOk ? 'text-zinc-200' : 'text-zinc-500'}>
                      As senhas conferem
                    </span>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading || !isPasswordLengthOk || !isPasswordComplexOk || !isPasswordMatchOk}
                  className="w-full py-3.5 bg-white text-black font-semibold text-xs tracking-wider uppercase shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:bg-zinc-200 transition-all flex items-center justify-center disabled:opacity-50 mt-4 rounded-xl cursor-pointer active:scale-[0.99] min-h-[44px]"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" /> Atualizando senha...
                    </span>
                  ) : (
                    'Salvar Nova Senha'
                  )}
                </button>

                {error && error.includes('expirou') && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('forgot_password');
                        setError('');
                        setEmailSentSuccess(false);
                      }}
                      className="text-xs text-emerald-400 hover:text-emerald-300 underline font-medium cursor-pointer"
                    >
                      Solicitar um novo link de recuperação
                    </button>
                  </div>
                )}
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-3">
                    <CheckCircle2 size={24} />
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1.5">
                    Senha alterada com sucesso!
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Sua nova senha foi salva e sincronizada com segurança. Todas as sessões temporárias anteriores foram finalizadas.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setPassword('');
                    setConfirmPassword('');
                    setError('');
                    setSuccessMessage('Senha atualizada! Faça login com a sua nova senha.');
                    setResetSuccess(false);
                  }}
                  className="w-full py-3.5 bg-white text-black font-semibold text-xs tracking-wider uppercase shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:bg-zinc-200 transition-all flex items-center justify-center rounded-xl cursor-pointer min-h-[44px]"
                >
                  Fazer Login com a Nova Senha
                </button>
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
              className="text-xs text-zinc-400 hover:text-white transition-colors underline decoration-white/20 underline-offset-4 cursor-pointer block mx-auto font-medium"
            >
              {authMode === 'login' ? 'Não tem conta? Cadastre-se aqui' : 'Já tem conta? Entrar aqui'}
            </button>

            <button
              type="button"
              onClick={() => setShowTermsModal(true)}
              className="text-[10px] text-zinc-500 hover:text-zinc-300 font-mono transition-colors flex items-center justify-center gap-1.5 mx-auto pt-2 border-t border-white/5 cursor-pointer"
            >
              <Shield size={12} className="text-zinc-400" />
              Sistema Protegido no INPI • Blindagem Anti-Plágio
            </button>
          </div>
        )}

        {/* Modal de Termos de Uso Completo */}
        <TermsOfUseModal
          isOpen={showTermsModal}
          onClose={() => setShowTermsModal(false)}
          onAccept={() => setTermsAccepted(true)}
          showAcceptButton={authMode === 'signup'}
        />
      </div>
    </div>
  );
}
