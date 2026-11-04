import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useGenerationLimit } from '../lib/hooks/useGenerationLimit';
import { 
  Settings, 
  Save, 
  CheckCircle2, 
  User, 
  Building2, 
  Phone, 
  Mail, 
  Lock, 
  KeyRound, 
  Crown, 
  Sparkles, 
  Eye, 
  EyeOff,
  AlertCircle,
  MessageCircle,
  Shield,
  Download,
  Zap,
  Star,
  Palette,
  Sun,
  Moon,
  Laptop,
  Check
} from 'lucide-react';
import { PixCheckoutModal } from './modals/PixCheckoutModal';
import { 
  applyTheme, 
  getInitialThemeMode, 
  getInitialSeedHue, 
  ThemeMode 
} from '../lib/themeEngine';
import { prefs, feedback } from '../lib/feedback';
import { Switch } from './ui/Switch';

interface SettingsPageProps {
  onLogout: () => void;
}

export function SettingsPage({ onLogout }: SettingsPageProps) {
  const [profile, setProfile] = useState<any>(null);
  const [userEmail, setUserEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingSecurity, setUpdatingSecurity] = useState(false);
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState('');
  const [securityError, setSecurityError] = useState('');

  // 4.0 Theme Engine State
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialThemeMode);
  const [seedHue, setSeedHue] = useState<number>(getInitialSeedHue);

  // Sensory Feedback Preferences
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => prefs.sound);
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(() => prefs.haptic);

  const handleToggleSound = (v: boolean) => {
    setSoundEnabled(v);
    prefs.sound = v;
    if (v) {
      feedback('toggle');
    }
  };

  const handleToggleHaptic = (v: boolean) => {
    setHapticEnabled(v);
    prefs.haptic = v;
  };

  const { plan, usedThisMonth, limit, loading: limitLoading, refreshLimit } = useGenerationLimit() as any;

  const [checkoutModal, setCheckoutModal] = useState<{
    isOpen: boolean;
    type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
    title: string;
  }>({
    isOpen: false,
    type: 'plan_pro',
    title: ''
  });

  const handleCheckout = (type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => {
    setCheckoutModal({
      isOpen: true,
      type,
      title
    });
  };

  const handleWhatsAppSupport = (planName: string) => {
    const nomeUsuario = profile?.nome || 'Usuário Parvus';
    const emailUsuario = userEmail || 'Sem email cadastrado';
    const message = `Olá! Meu nome é ${nomeUsuario} (${emailUsuario}) e gostaria de tirar dúvidas sobre o plano ${planName} do Parvus InTelligence.`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/5519994656845?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  useEffect(() => {
    fetchProfile();
    applyTheme(themeMode, seedHue);
  }, []);

  const handleThemeModeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    applyTheme(mode, seedHue);
  };

  const handleSeedHueChange = (hue: number) => {
    setSeedHue(hue);
    applyTheme(themeMode, hue);
  };

  const fetchProfile = async () => {
    if (!supabase) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      setUserEmail(session.user.email || '');
      setNewEmail(session.user.email || '');

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (data) {
        setProfile({
          ...data,
          gemini_key_propria: data.gemini_key_propria || localStorage.getItem('nvidia_api_key') || localStorage.getItem('NVIDIA_API_KEY') || localStorage.getItem('parvus_key') || ''
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !profile) return;
    
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      // 1. Update Profile in public.profiles
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          nome: profile.nome,
          empresa: profile.empresa,
          whatsapp_contato: profile.whatsapp_contato,
          gemini_key_propria: profile.gemini_key_propria || null
        })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      // 2. Persist custom API key to local storage
      if (profile.gemini_key_propria) {
        localStorage.setItem('nvidia_api_key', profile.gemini_key_propria);
        localStorage.setItem('NVIDIA_API_KEY', profile.gemini_key_propria);
        localStorage.setItem('parvus_key', profile.gemini_key_propria);
      } else {
        localStorage.removeItem('nvidia_api_key');
        localStorage.removeItem('NVIDIA_API_KEY');
        localStorage.removeItem('parvus_key');
      }

      // 3. Update Email if changed
      if (newEmail !== userEmail) {
        const { error: emailError } = await supabase.auth.updateUser({ email: newEmail });
        if (emailError) throw emailError;
        setSuccess('Dados salvos com sucesso! Um email de confirmação foi enviado para alterar seu endereço de login.');
      } else {
        setSuccess('Preferências salvas com sucesso no banco de dados!');
      }

      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar alterações.');
      setTimeout(() => setError(''), 5000);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    if (!newPassword || newPassword.length < 6) {
      setSecurityError('A nova senha deve possuir pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError('As senhas informadas não coincidem.');
      return;
    }

    setUpdatingSecurity(true);
    setSecuritySuccess('');
    setSecurityError('');

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setSecuritySuccess('Senha alterada com sucesso!');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSecuritySuccess(''), 5000);
    } catch (err: any) {
      setSecurityError(err.message || 'Erro ao atualizar a senha.');
      setTimeout(() => setSecurityError(''), 5000);
    } finally {
      setUpdatingSecurity(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 w-full h-full flex flex-col items-center justify-center p-8 text-[var(--fg-2)] gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--ok)]" />
        <p className="text-xs font-mono">Carregando painel de controle...</p>
      </div>
    );
  }

  const isUnlimited = plan === 'admin' || !Number.isFinite(limit) || (limit || 0) >= 99999;
  const numLimit = isUnlimited ? 1 : (limit || 1);
  const numUsed = usedThisMonth || 0;
  const usagePercentage = isUnlimited ? 0 : Math.min(100, Math.round((numUsed / Math.max(1, numLimit)) * 100));

  const getPlanBadgeStyles = (planName: string) => {
    const p = (planName || 'free').toLowerCase();
    if (p === 'admin') return { bg: 'bg-[var(--err-bg)] border-[var(--err-line)] text-[var(--err)]', label: '🛡️ Administrador' };
    if (p === 'enterprise') return { bg: 'bg-[var(--bg-2)] border-[var(--line-2)] text-[var(--fg-1)]', label: '⚡ Enterprise' };
    if (p === 'agency') return { bg: 'bg-[var(--warn-bg)] border-[var(--warn-line)] text-[var(--warn)]', label: '⭐ Agência' };
    if (p === 'pro') return { bg: 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)]', label: '🚀 Pro Maker' };
    if (p === 'single_project') return { bg: 'bg-[var(--bg-2)] border-[var(--line-2)] text-[var(--fg-1)]', label: '🎫 Cota Avulsa' };
    return { bg: 'bg-[var(--bg-2)] border-[var(--line-1)] text-[var(--fg-2)]', label: 'Plano Gratuito' };
  };

  const planBadge = getPlanBadgeStyles(plan);

  return (
    <div className="flex-1 w-full h-full min-h-0 overflow-y-auto no-scrollbar">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8 pb-24 animate-in fade-in duration-300 space-y-8">
      
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--pv-border-subtle)]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-md liquid-glass flex items-center justify-center text-[var(--ok)]">
              <Settings size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[var(--pv-text-main)]  tracking-tight font-display">
                Configurações & Design System
              </h1>
              <p className="text-xs text-[var(--pv-text-muted)] font-sans mt-0.5">
                Personalização de interface, preferências de usuário e limites de geração.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 text-xs font-mono font-bold uppercase rounded-full border ${planBadge.bg}`}>
              {planBadge.label}
            </span>
          </div>
        </div>

        {/* =========================================================================
            INTERFACE, TEMA & RESPOSTA SENSORIAL
           ========================================================================= */}
        <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--line-1)] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-1)]">
                <Palette size={18} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[var(--fg-1)] tracking-tight font-sans">
                  Interface & Acessibilidade
                </h2>
                <p className="text-xs text-[var(--fg-3)] font-sans mt-0.5">
                  Personalização de superfície neutra e respostas hápticas e sonoras de bancada.
                </p>
              </div>
            </div>
          </div>

          {/* Seleção dos Modos de Superfície */}
          <div>
            <label className="text-xs font-mono font-medium text-[var(--fg-3)]  tracking-wider block mb-3">
              Modo de Superfície (Contraste Base)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Modo 1: Dark OLED */}
              <button
                type="button"
                onClick={() => handleThemeModeChange('dark-oled')}
                className={`p-4 rounded-lg text-left transition-all cursor-pointer flex flex-col justify-between h-24 border ${
                  themeMode === 'dark-oled'
                    ? 'bg-[var(--bg-2)] border-[var(--fg-1)] text-[var(--fg-1)]'
                    : 'bg-[var(--bg-0)] border-[var(--line-1)] hover:border-[var(--line-2)] text-[var(--fg-2)]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-semibold flex items-center gap-2 font-sans">
                    <Moon size={14} /> Modo Escuro Profundo
                  </span>
                  {themeMode === 'dark-oled' && <Check size={14} className="text-[var(--fg-1)]" />}
                </div>
                <p className="text-[11px] text-[var(--fg-3)] font-sans leading-snug">
                  Preto absoluto (#000000) e cinzas calibrados para precisão de engenharia.
                </p>
              </button>

              {/* Modo 2: Mineral Light */}
              <button
                type="button"
                onClick={() => handleThemeModeChange('mineral-light')}
                className={`p-4 rounded-lg text-left transition-all cursor-pointer flex flex-col justify-between h-24 border ${
                  themeMode === 'mineral-light'
                    ? 'bg-[var(--bg-2)] border-[var(--fg-1)] text-[var(--fg-1)]'
                    : 'bg-[var(--bg-0)] border-[var(--line-1)] hover:border-[var(--line-2)] text-[var(--fg-2)]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-semibold flex items-center gap-2 font-sans">
                    <Sun size={14} /> Modo Claro Mineral
                  </span>
                  {themeMode === 'mineral-light' && <Check size={14} className="text-[var(--fg-1)]" />}
                </div>
                <p className="text-[11px] text-[var(--fg-3)] font-sans leading-snug">
                  Papel mineral off-white acetinado para ambientes de alta iluminação.
                </p>
              </button>

            </div>
          </div>

          {/* Resposta Sensorial (Som & Háptica) */}
          <div className="pt-4 border-t border-[var(--line-1)]">
            <label className="text-xs font-mono font-medium text-[var(--fg-3)]  tracking-wider block mb-3">
              Resposta Sensorial (Feedback Físico)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--fg-1)] font-sans">Efeitos Sonoros (WebAudio)</div>
                  <div className="text-[11px] text-[var(--fg-3)] font-sans mt-0.5">
                    Sons sintetizados secos ao interagir com controles (padrão desligado)
                  </div>
                </div>
                <Switch
                  checked={soundEnabled}
                  onChange={handleToggleSound}
                  id="settings-sound-switch"
                />
              </div>

              <div className="p-4 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--fg-1)] font-sans">Vibração Háptica</div>
                  <div className="text-[11px] text-[var(--fg-3)] font-sans mt-0.5">
                    Feedback táctil nativo em smartphones e touchpads (padrão ligado)
                  </div>
                </div>
                <Switch
                  checked={hapticEnabled}
                  onChange={handleToggleHaptic}
                  id="settings-haptic-switch"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2 Colunas: Status e Dados de Perfil */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left column: Plan statistics / limits & fast shortcuts */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Plan stats card */}
            <div className="liquid-glass rounded-lg p-6 shadow-xl relative overflow-hidden group">
              <div className="flex items-center gap-2 text-[var(--pv-text-main)] font-bold text-sm  mb-4 tracking-wider font-mono">
                <Crown size={16} className="text-[var(--ok)]" />
                Status de Uso do Plano
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-xs text-[var(--pv-text-muted)] mb-2 font-mono">
                  <span>Gerações no Mês</span>
                  <span className="font-bold text-[var(--ok)]">{numUsed} / {isUnlimited ? '∞' : numLimit}</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--pv-input-bg)] rounded-full overflow-hidden border border-[var(--pv-border-subtle)] p-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--ok)] to-[var(--bg-1)] rounded-full transition-all duration-500"
                    style={{ width: `${isUnlimited ? 0 : usagePercentage}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--pv-text-muted)] mt-2 font-sans">
                  {isUnlimited ? 'Uso irrestrito habilitado para Administradores.' : `Consumido ${usagePercentage}% das gerações do seu plano.`}
                </p>
              </div>

              <div className="bg-[var(--pv-input-bg)] border border-[var(--pv-border-subtle)] rounded-md p-4 space-y-3 font-mono">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[var(--pv-text-muted)]">Tipo de Conta:</span>
                  <span className="font-bold text-[var(--pv-text-main)] capitalize">{plan === 'single_project' ? 'Cota de Projeto Avulso' : plan}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[var(--pv-text-muted)]">Suporte Dedicado:</span>
                  <span className="text-[var(--ok)] font-bold">
                    {['enterprise', 'admin', 'agency'].includes(plan?.toLowerCase()) ? 'Habilitado (WhatsApp)' : 'Comunidade'}
                  </span>
                </div>
                {plan === 'single_project' && (
                  <div className="pt-2 border-t border-[var(--pv-border-subtle)]">
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="text-[var(--pv-text-muted)]">Cotas Restantes:</span>
                      <span className="font-bold text-[var(--fg-1)]">{Math.max(0, numLimit - numUsed)} cota(s)</span>
                    </div>
                    <button
                      onClick={() => handleCheckout('single_project_unlock', '1 Cota de Projeto IoT / Software Avulso')}
                      className="w-full glass-btn-secondary py-2 text-[var(--fg-1)] rounded-xl text-[11px] font-bold  tracking-wider"
                    >
                      + Comprar Mais Cotas (R$ 97)
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Info card */}
            <div className="liquid-glass rounded-lg p-6 shadow-xl space-y-3 font-mono">
              <div className="flex items-center gap-2 text-[var(--pv-text-main)] font-bold text-xs  tracking-wider">
                <Sparkles size={14} className="text-[var(--fg-1)]" />
                Parvus Engine v4.0
              </div>
              <p className="text-xs text-[var(--pv-text-muted)] font-sans leading-relaxed">
                Suas chaves de acesso pessoais e dados coletados são processados localmente e criptografados nos servidores do Google Cloud & Supabase com rigor absoluto de privacidade.
              </p>
              <div className="text-xs text-[var(--pv-text-subtle)] pt-2 border-t border-[var(--pv-border-subtle)]">
                Design System: Liquid Glass 4.0<br/>
                Framework: React 19 + Vite + Tailwind CSS 4
              </div>
            </div>
          </div>

          {/* Right Columns: Main settings options */}
          <div className="space-y-6 lg:col-span-2">
            
            {/* Card: Edit Profile */}
            <div className="liquid-glass rounded-lg p-6 sm:p-7 shadow-xl">
              <div className="flex items-center gap-2 mb-6">
                <User size={18} className="text-[var(--ok)]" />
                <h2 className="text-base font-bold text-[var(--pv-text-main)]  tracking-wider font-display">Informações de Perfil</h2>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Full name */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)]  tracking-wider flex items-center gap-1.5">
                      <User size={13} className="text-[var(--ok)]" /> Nome Completo
                    </label>
                    <input 
                      type="text" 
                      required
                      value={profile?.nome || ''} 
                      onChange={e => setProfile({...profile, nome: e.target.value})}
                      placeholder="Seu nome"
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--ok)] transition-all font-sans"
                    />
                  </div>

                  {/* Company */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)]  tracking-wider flex items-center gap-1.5">
                      <Building2 size={13} className="text-[var(--ok)]" /> Empresa
                    </label>
                    <input 
                      type="text" 
                      value={profile?.empresa || ''} 
                      onChange={e => setProfile({...profile, empresa: e.target.value})}
                      placeholder="Sua empresa"
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--ok)] transition-all font-sans"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)]  tracking-wider flex items-center gap-1.5">
                      <Phone size={13} className="text-[var(--ok)]" /> WhatsApp
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder="(DD) 99999-9999"
                      value={profile?.whatsapp_contato || ''} 
                      onChange={e => setProfile({...profile, whatsapp_contato: e.target.value})}
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--ok)] transition-all font-sans"
                    />
                  </div>

                  {/* Email Address */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)]  tracking-wider flex items-center gap-1.5">
                      <Mail size={13} className="text-[var(--ok)]" /> Endereço de E-mail
                    </label>
                    <input 
                      type="email" 
                      required
                      value={newEmail} 
                      onChange={e => setNewEmail(e.target.value)}
                      placeholder="novo@email.com"
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--ok)] transition-all font-sans"
                    />
                  </div>

                  {/* Custom API Key */}
                  <div className="space-y-2 sm:col-span-2 pt-4 border-t border-[var(--pv-border-subtle)]">
                    <label className="text-xs font-mono font-bold text-[var(--ok)]  tracking-wider flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><KeyRound size={13} /> NVIDIA API Key Própria (NIM)</span>
                      <span className="text-xs bg-[var(--ok-bg)] text-[var(--ok)] px-2.5 py-0.5 rounded-full border border-[var(--ok-line)] font-bold ">Opcional</span>
                    </label>
                    <p className="text-[11px] text-[var(--pv-text-muted)] leading-normal mb-2 font-sans">
                      Oferecemos limites generosos por padrão. No entanto, você pode inserir sua chave própria da NVIDIA (nvapi-) para rodar requisições ilimitadas sem consumir cotas da sua conta.
                    </p>
                    <input 
                      type="password" 
                      placeholder="nvapi-... (Sua chave pessoal NVIDIA NIM)"
                      value={profile?.gemini_key_propria || ''} 
                      onChange={e => setProfile({...profile, gemini_key_propria: e.target.value})}
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] font-mono text-sm focus:outline-none focus:border-[var(--ok)] transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] p-3.5 rounded-md text-xs">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)] p-3.5 rounded-md text-xs font-medium">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>{success}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit"
                    disabled={saving}
                    className="glass-btn-primary px-8 py-3.5 rounded-xl text-xs  tracking-wider font-extrabold cursor-pointer"
                  >
                    {saving ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </form>
            </div>

            {/* Card: Security / Password Change */}
            <div className="liquid-glass rounded-lg p-6 sm:p-7 shadow-xl">
              <div className="flex items-center gap-2 mb-6">
                <Lock size={18} className="text-[var(--fg-1)]" />
                <h2 className="text-base font-bold text-[var(--pv-text-main)]  tracking-wider font-display">Segurança da Conta</h2>
              </div>

              <form onSubmit={handleUpdateSecurity} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2 relative">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)]  tracking-wider flex items-center justify-between">
                      <span>Nova Senha</span>
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-xs text-[var(--pv-text-muted)] hover:text-[var(--pv-text-main)] transition-colors flex items-center gap-1 normal-case cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={11} /> : <Eye size={11} />} {showPassword ? 'Ocultar' : 'Visualizar'}
                      </button>
                    </label>
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--line-3)] transition-all font-sans"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)]  tracking-wider block text-left">Confirmar Senha</label>
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Repita a nova senha"
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--line-3)] transition-all font-sans"
                    />
                  </div>
                </div>

                {securityError && (
                  <div className="flex items-start gap-2 bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] p-3.5 rounded-md text-xs">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{securityError}</span>
                  </div>
                )}

                {securitySuccess && (
                  <div className="flex items-center gap-2 bg-[var(--bg-2)] border border-[var(--line-2)] text-[var(--fg-1)] p-3.5 rounded-md text-xs font-medium">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>{securitySuccess}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit"
                    disabled={updatingSecurity}
                    className="glass-btn-secondary px-6 py-3 rounded-xl text-xs font-bold  tracking-wider cursor-pointer"
                  >
                    {updatingSecurity ? 'Atualizando...' : 'Atualizar Senha'}
                  </button>
                </div>
              </form>
            </div>

            {/* Card: System Out */}
            <div className="flex items-center justify-between p-6 liquid-glass border-[var(--err-line)] rounded-lg">
              <div>
                <h3 className="text-sm font-bold text-[var(--pv-text-main)]  tracking-wider mb-1 font-display">Encerrar Sessão</h3>
                <p className="text-xs text-[var(--pv-text-muted)] font-sans">Desconectar sua conta com segurança deste dispositivo.</p>
              </div>
              <button 
                onClick={onLogout}
                className="px-5 py-2.5 rounded-xl text-xs font-mono font-bold  tracking-wider bg-[var(--err-bg)] hover:bg-[var(--err)]/20 text-[var(--err)] border border-[var(--err-line)] transition-all cursor-pointer"
              >
                Sair da Conta
              </button>
            </div>

          </div>
        </div>

        {/* Modal de Checkout PIX */}
        {checkoutModal.isOpen && (
          <PixCheckoutModal
            isOpen={checkoutModal.isOpen}
            onClose={() => setCheckoutModal(prev => ({ ...prev, isOpen: false }))}
            type={checkoutModal.type}
            projectTitle={checkoutModal.title}
            onSuccess={() => {
              fetchProfile();
              if (refreshLimit) refreshLimit();
            }}
          />
        )}

      </div>
    </div>
  );
}
