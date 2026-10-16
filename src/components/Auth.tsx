import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Cpu, Loader2, Shield, Lock, Scale } from 'lucide-react';
import { TermsOfUseModal } from './modals/TermsOfUseModal';
import { ParvusLogo } from './common/ParvusLogo';

interface AuthProps {
  onSession: (session: any) => void;
  onBackToLanding?: () => void;
}

export function Auth({ onSession, onBackToLanding }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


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

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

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
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());
          if (existing && existing.password && existing.password !== password) {
            throw new Error('Senha incorreta para este usuário.');
          }
          const userObj = {
            id: existing?.id || 'usr_' + Math.random().toString(36).substring(2, 10),
            email,
            name: existing?.name || email.split('@')[0],
            terms_accepted: existing?.terms_accepted ?? true,
            terms_accepted_at: existing?.terms_accepted_at || new Date().toISOString(),
            terms_version: existing?.terms_version || 'v1.0-inpi-2026',
            created_at: existing?.created_at || new Date().toISOString()
          };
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
          const existing = registeredUsers.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());
          const userObj = {
            id: existing?.id || 'usr_' + Math.random().toString(36).substring(2, 10),
            email,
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
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) onSession(data.session);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { 
              nome: name,
              terms_accepted: true,
              terms_accepted_at: new Date().toISOString(),
              terms_version: 'v1.0-inpi-2026'
            }
          }
        });
        if (error) throw error;
        if (data.session) {
          await recordLegalConsent(data.session.user.id, email, name);
          onSession(data.session);
        } else {
          if (data.user) {
            await recordLegalConsent(data.user.id, email, name);
          }
          setError('Conta criada com sucesso! Verifique seu email para confirmar ou tente fazer login.');
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-zinc-100 font-sans flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Atmospheric Lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-white/[0.03] blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
      
      <div className="w-full max-w-md liquid-glass-elevated border border-white/10 p-8 shadow-2xl relative z-10 rounded-3xl">
        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Voltar à Apresentação Pública
          </button>
        )}
        <div className="flex flex-col items-center mb-8">
          <ParvusLogo size={46} glow={true} className="mb-4" />
          <h1 className="text-xl font-bold tracking-tight text-white font-display">
            PARVUS INTELLIGENCE
          </h1>
          <p className="text-xs text-zinc-400 mt-1.5 font-light">
            {isLogin ? 'Faça login para gerenciar seus sistemas' : 'Crie sua conta para começar'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3.5 mb-6 text-center rounded-xl leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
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
            <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1 font-medium">Senha</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 p-3 text-xs text-white rounded-xl outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all font-sans"
              placeholder="••••••••"
            />
          </div>

          {/* CHECKBOX DE TERMOS DE USO & ANTI-ENGENHARIA REVERSA */}
          {!isLogin && (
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
            className="w-full py-3.5 bg-white text-black font-semibold text-xs tracking-wider uppercase shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:bg-zinc-200 transition-all flex items-center justify-center disabled:opacity-50 mt-4 rounded-xl cursor-pointer active:scale-[0.99]"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : (isLogin ? 'Entrar na Plataforma' : 'Criar Conta')}
          </button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-xs text-zinc-400 hover:text-white transition-colors underline decoration-white/20 underline-offset-4 cursor-pointer block mx-auto"
          >
            {isLogin ? 'Não tem conta? Cadastre-se aqui' : 'Já tem conta? Entrar aqui'}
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

        {/* Modal de Termos de Uso Completo */}
        <TermsOfUseModal
          isOpen={showTermsModal}
          onClose={() => setShowTermsModal(false)}
          onAccept={() => setTermsAccepted(true)}
          showAcceptButton={!isLogin}
        />
      </div>
    </div>
  );
}

