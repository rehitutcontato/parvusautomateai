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
  Check,
  Calendar,
  Clock,
  RefreshCw,
  Cookie,
  ShieldCheck,
  FileText,
  ExternalLink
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
import { PrivacyPolicyModal } from './modals/PrivacyPolicyModal';
import { CookiePolicyModal } from './modals/CookiePolicyModal';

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

  const { plan, usedThisMonth, limit, expiresAt, daysUntilNextInvoice, canExport, loading: limitLoading, refreshLimit } = useGenerationLimit() as any;

  const [checkoutModal, setCheckoutModal] = useState<{
    isOpen: boolean;
    type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
    title: string;
  }>({
    isOpen: false,
    type: 'single_project_unlock',
    title: ''
  });

  const handleCheckout = (type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => {
    setCheckoutModal({
      isOpen: true,
      type,
      title
    });
  };

  const [billingFeedback, setBillingFeedback] = useState<string>('');
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  // LGPD & Cookies Modal States
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [cookieModal, setCookieModal] = useState<{
    isOpen: boolean;
    tab: 'visao_geral' | 'tabela' | 'gerenciador';
  }>({
    isOpen: false,
    tab: 'visao_geral'
  });
  const [exportingData, setExportingData] = useState(false);

  const handleExportUserData = () => {
    try {
      setExportingData(true);
      const dataPayload = {
        plataforma: "Parvus Intelligence",
        exportado_em: new Date().toISOString(),
        legislacao: "LGPD - Art. 18, V (Portabilidade de Dados)",
        titular: {
          email: userEmail,
          perfil: profile || {},
          plano: plan,
          cotas_utilizadas_mes: usedThisMonth,
          limite_mensal: limit
        },
        consentimentos_e_preferencias: {
          tema: themeMode,
          seed_hue: seedHue,
          audio_habilitado: soundEnabled,
          haptics_habilitado: hapticEnabled,
          consentimento_cookies: localStorage.getItem('parvus_cookie_consent') 
            ? JSON.parse(localStorage.getItem('parvus_cookie_consent') || '{}') 
            : null,
          historico_consentimento_inpi: localStorage.getItem('parvus_legal_consent_vault')
            ? JSON.parse(localStorage.getItem('parvus_legal_consent_vault') || '[]')
            : []
        }
      };

      const blob = new Blob([JSON.stringify(dataPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `parvus_meus_dados_lgpd_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      feedback('success');
    } catch (e) {
      console.error('Falha ao exportar dados:', e);
    } finally {
      setExportingData(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    applyTheme(themeMode, seedHue);

    const handleSync = () => {
      fetchProfile();
      if (refreshLimit) refreshLimit();
    };
    window.addEventListener('parvus_plan_updated', handleSync);
    window.addEventListener('parvus_entitlements_updated', handleSync);
    window.addEventListener('parvus_auth_change', handleSync);
    return () => {
      window.removeEventListener('parvus_plan_updated', handleSync);
      window.removeEventListener('parvus_entitlements_updated', handleSync);
      window.removeEventListener('parvus_auth_change', handleSync);
    };
  }, []);

  const handleThemeModeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    applyTheme(mode, seedHue);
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
          gemini_key_propria: data.gemini_key_propria || sessionStorage.getItem('parvus_session_api_key') || ''
        });
      }

      try {
        const { data: txns } = await supabase
          .from('transactions')
          .select('id, mp_payment_id, tipo, status, valor, payment_method, approved_at, created_at')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(5);
        if (txns) {
          setRecentTransactions(txns);
        }
      } catch {}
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

      // MÉDIO-01: Armazenar chave pessoal apenas no sessionStorage (nunca persistir em localStorage)
      localStorage.removeItem('nvidia_api_key');
      localStorage.removeItem('NVIDIA_API_KEY');
      localStorage.removeItem('parvus_key');
      if (profile.gemini_key_propria) {
        sessionStorage.setItem('parvus_session_api_key', profile.gemini_key_propria);
      } else {
        sessionStorage.removeItem('parvus_session_api_key');
      }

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

    if (!newPassword || newPassword.length < 8) {
      setSecurityError('A nova senha deve possuir pelo menos 8 caracteres.');
      return;
    }

    if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setSecurityError('A senha deve conter pelo menos uma letra e um número.');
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

  // Cálculo do contador do banco de dados de dias até a próxima fatura
  const dbExpirationRaw = profile?.plano_expira_em || profile?.current_period_end || expiresAt || null;
  const dbExpDate = dbExpirationRaw ? new Date(dbExpirationRaw) : null;
  const computedDaysUntilInvoice = (dbExpDate && !isNaN(dbExpDate.getTime()) && dbExpDate > new Date())
    ? Math.max(0, Math.ceil((dbExpDate.getTime() - Date.now()) / 86400000))
    : (typeof daysUntilNextInvoice === 'number' && daysUntilNextInvoice > 0 ? daysUntilNextInvoice : 0);

  const isSubscriptionExpired = Boolean(
    profile?.subscription_status === 'expired' ||
    profile?.subscription_status === 'lapsed' ||
    (dbExpDate && !isNaN(dbExpDate.getTime()) && new Date() > dbExpDate && plan !== 'admin')
  );

  const formattedNextInvoiceDate = (dbExpDate && !isNaN(dbExpDate.getTime()))
    ? dbExpDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : null;

  const getPlanBadgeStyles = (planName: string) => {
    const p = (planName || 'free').toLowerCase();
    if (p === 'admin') return { bg: 'bg-[var(--err-bg)] border-[var(--err-line)] text-[var(--err)]', label: '🛡️ Administrador', displayName: 'Admin Master', priceLabel: 'Irrestrito' };
    if (p === 'studio' || p === 'pro' || p === 'corporate' || p === 'agency' || p === 'enterprise') {
      return { bg: 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)]', label: '⚡ Studio Lab (40/mês)', displayName: 'Studio Lab', priceLabel: 'R$ 549/mês' };
    }
    if (p === 'maker') {
      return { bg: 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)]', label: '🚀 Pro Builder (20/mês)', displayName: 'Pro Builder', priceLabel: 'R$ 297/mês' };
    }
    if (p === 'single_project' || p === 'starter' || p === 'cota_avulsa') {
      return { bg: 'bg-[var(--bg-2)] border-[var(--line-2)] text-[var(--fg-1)]', label: '🎫 Starter (4/mês)', displayName: 'Starter Mensal', priceLabel: 'R$ 97/mês' };
    }
    return { bg: 'bg-[var(--bg-2)] border-[var(--line-1)] text-[var(--fg-2)]', label: 'Plano Free (1 Teste)', displayName: 'Free Trial (Sem Export)', priceLabel: 'Grátis' };
  };

  const normalizedPlan = (plan || profile?.plano || 'free').toLowerCase();
  const isStarterActive = !isSubscriptionExpired && ['starter', 'single_project', 'cota_avulsa'].includes(normalizedPlan);
  const isProActive = !isSubscriptionExpired && normalizedPlan === 'maker';
  const isStudioActive = !isSubscriptionExpired && ['studio', 'pro', 'corporate', 'agency', 'enterprise'].includes(normalizedPlan);
  const remainingCredits = Math.max(0, numLimit - numUsed);

  const planBadge = getPlanBadgeStyles(normalizedPlan);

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
              <h1 className="text-xl font-extrabold text-[var(--pv-text-main)] tracking-tight font-display">
                Configurações, Assinatura & Faturamento
              </h1>
              <p className="text-xs text-[var(--pv-text-muted)] font-sans mt-0.5">
                Acompanhe suas gerações mensais, contador de dias até a próxima fatura e preferências da bancada.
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

          <div>
            <label className="text-xs font-mono font-medium text-[var(--fg-3)] tracking-wider block mb-3">
              Modo de Superfície (Contraste Base)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  Preto absoluto (#000000) e cinzas calibrados para precisão de bancada.
                </p>
              </button>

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

          <div className="pt-4 border-t border-[var(--line-1)]">
            <label className="text-xs font-mono font-medium text-[var(--fg-3)] tracking-wider block mb-3">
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
          
          {/* Left column: Plan statistics / limits & Contador do Banco de Dados */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Plan stats card */}
            <div className="liquid-glass rounded-lg p-6 shadow-xl relative overflow-hidden group space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[var(--pv-text-main)] font-bold text-sm tracking-wider font-mono">
                  <Crown size={16} className="text-[var(--ok)]" />
                  <span>Status da Assinatura</span>
                </div>
                <span className="text-[11px] font-mono text-[var(--fg-3)]">
                  {planBadge.priceLabel}
                </span>
              </div>

              {/* Barra de Gerações no Mês */}
              <div>
                <div className="flex justify-between text-xs text-[var(--pv-text-muted)] mb-2 font-mono">
                  <span>Gerações no Ciclo</span>
                  <span className="font-bold text-[var(--ok)]">{numUsed} / {isUnlimited ? '∞' : numLimit}</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--pv-input-bg)] rounded-full overflow-hidden border border-[var(--pv-border-subtle)] p-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--ok)] to-[var(--fg-1)] rounded-full transition-all duration-500"
                    style={{ width: `${isUnlimited ? 0 : usagePercentage}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--pv-text-muted)] mt-2 font-sans">
                  {isUnlimited
                    ? 'Uso irrestrito habilitado para Administradores.'
                    : `Restam ${Math.max(0, numLimit - numUsed)} geração(ões) disponíveis neste ciclo.`}
                </p>
              </div>

              {/* CONTADOR DO BANCO DE DADOS: DIAS ATÉ A PRÓXIMA FATURA / RENOVAÇÃO */}
              <div className={`rounded-lg p-4 border font-mono space-y-2.5 ${
                isSubscriptionExpired
                  ? 'bg-[var(--err-bg)] border-[var(--err-line)]'
                  : computedDaysUntilInvoice > 0 && computedDaysUntilInvoice <= 5
                    ? 'bg-[var(--warn-bg)] border-[var(--warn-line)]'
                    : 'bg-[var(--bg-2)] border-[var(--line-1)]'
              }`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-[var(--fg-2)] font-bold">
                    <Clock size={14} className={isSubscriptionExpired ? 'text-[var(--err)]' : 'text-[var(--ok)]'} />
                    <span>Próxima Fatura (DB):</span>
                  </span>
                  {isUnlimited ? (
                    <span className="text-[var(--ok)] font-bold">Vitalício</span>
                  ) : computedDaysUntilInvoice > 0 ? (
                    <span className="text-sm font-extrabold text-[var(--ok)] tabular-nums">
                      {computedDaysUntilInvoice} {computedDaysUntilInvoice === 1 ? 'dia' : 'dias'}
                    </span>
                  ) : isSubscriptionExpired ? (
                    <span className="text-xs font-extrabold text-[var(--err)]">Expirado</span>
                  ) : (
                    <span className="text-xs text-[var(--fg-3)]">Sem assinatura ativa</span>
                  )}
                </div>

                {!isUnlimited && computedDaysUntilInvoice > 0 && (
                  <>
                    <div className="w-full h-1.5 bg-[var(--bg-0)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--ok)] rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.round((computedDaysUntilInvoice / 30) * 100))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--fg-3)]">
                      <span>Vencimento do ciclo:</span>
                      <span className="text-[var(--fg-1)] font-bold">{formattedNextInvoiceDate}</span>
                    </div>
                  </>
                )}

                {isSubscriptionExpired && (
                  <p className="text-[11px] text-[var(--err)] font-sans leading-snug">
                    Seu plano mensal expirou por falta de pagamento. Renove abaixo para destravar exportações (.ZIP) e novas gerações.
                  </p>
                )}

                {!isUnlimited && computedDaysUntilInvoice === 0 && !isSubscriptionExpired && plan === 'free' && (
                  <p className="text-[11px] text-[var(--fg-3)] font-sans leading-snug">
                    No plano Free você tem 1 geração de demonstração, mas a exportação (.ZIP) só é liberada nos planos pagos.
                  </p>
                )}
              </div>

              {/* Resumo de Permissões e Upgrade Direto */}
              <div className="bg-[var(--pv-input-bg)] border border-[var(--pv-border-subtle)] rounded-md p-4 space-y-2.5 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--pv-text-muted)]">Plano Atual:</span>
                  <span className="font-bold text-[var(--pv-text-main)]">{planBadge.displayName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--pv-text-muted)]">Exportação .ZIP:</span>
                  <span className={`font-bold ${canExport || isUnlimited ? 'text-[var(--ok)]' : 'text-[var(--err)]'}`}>
                    {canExport || isUnlimited ? 'Liberada ✓' : 'Bloqueada (Requer Plano)'}
                  </span>
                </div>

                {/* Botões de Contratação / Renovação dos 3 Planos */}
                <div className="pt-3 border-t border-[var(--pv-border-subtle)] space-y-2">
                  <span className="text-[11px] text-[var(--fg-3)] block">
                    {computedDaysUntilInvoice > 0 ? 'Planos mensais (upgrade ou renovação):' : 'Ativar plano mensal (libera .ZIP):'}
                  </span>

                  {billingFeedback && (
                    <div className="p-2.5 rounded-lg bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)] text-[11px] font-sans flex items-center gap-2 animate-in fade-in duration-200">
                      <CheckCircle2 size={14} className="shrink-0" />
                      <span>{billingFeedback}</span>
                    </div>
                  )}

                  {/* Botão Starter R$ 97 */}
                  <button
                    type="button"
                    disabled={(isStarterActive && remainingCredits > 0) || isProActive || isStudioActive}
                    onClick={() => handleCheckout('single_project_unlock', 'Plano Starter Mensal (4 Gerações + Export .ZIP)')}
                    className={`w-full py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-between transition-all ${
                      isStarterActive && remainingCredits > 0
                        ? 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)] cursor-default'
                        : (isProActive || isStudioActive)
                          ? 'bg-[var(--bg-2)] border-[var(--line-1)] text-[var(--fg-3)] opacity-60 cursor-not-allowed'
                          : 'bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border-[var(--line-2)] text-[var(--fg-1)] cursor-pointer'
                    }`}
                  >
                    <span>
                      {isStarterActive && remainingCredits > 0
                        ? '✓ Starter Ativo neste Ciclo'
                        : isStarterActive && remainingCredits === 0
                          ? 'Renovar Ciclo Starter (+4 gerações)'
                          : 'Starter (4 gerações/mês)'}
                    </span>
                    <span className={isStarterActive ? 'text-[var(--ok)]' : 'text-[var(--ok)]'}>
                      {isStarterActive && remainingCredits > 0 ? `${remainingCredits}/4 cotas` : 'R$ 97/mês'}
                    </span>
                  </button>

                  {/* Botão Pro Builder R$ 297 */}
                  <button
                    type="button"
                    disabled={(isProActive && remainingCredits > 0) || isStudioActive}
                    onClick={() => handleCheckout('plan_maker', 'Plano Pro Builder (20 Gerações/mês)')}
                    className={`w-full py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-between transition-all ${
                      isProActive && remainingCredits > 0
                        ? 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)] cursor-default'
                        : isStudioActive
                          ? 'bg-[var(--bg-2)] border-[var(--line-1)] text-[var(--fg-3)] opacity-60 cursor-not-allowed'
                          : 'bg-[var(--ok-bg)] hover:opacity-90 border-[var(--ok-line)] text-[var(--ok)] cursor-pointer'
                    }`}
                  >
                    <span>
                      {isProActive && remainingCredits > 0
                        ? '✓ Pro Builder Ativo neste Ciclo'
                        : isProActive && remainingCredits === 0
                          ? 'Renovar Pro Builder (+20 gerações)'
                          : isStarterActive
                            ? 'Upgrade: Pro Builder (20/mês)'
                            : 'Pro Builder (20 gerações/mês)'}
                    </span>
                    <span>
                      {isProActive && remainingCredits > 0 ? `${remainingCredits}/20 cotas` : 'R$ 297/mês'}
                    </span>
                  </button>

                  {/* Botão Studio Lab R$ 549 */}
                  <button
                    type="button"
                    disabled={isStudioActive && remainingCredits > 0}
                    onClick={() => handleCheckout('plan_pro', 'Plano Studio Lab (40 Gerações/mês + White-Label)')}
                    className={`w-full py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-between transition-all ${
                      isStudioActive && remainingCredits > 0
                        ? 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)] cursor-default'
                        : 'bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border-[var(--line-2)] text-[var(--fg-1)] cursor-pointer'
                    }`}
                  >
                    <span>
                      {isStudioActive && remainingCredits > 0
                        ? '✓ Studio Lab Ativo neste Ciclo'
                        : isStudioActive && remainingCredits === 0
                          ? 'Renovar Studio Lab (+40 gerações)'
                          : (isStarterActive || isProActive)
                            ? 'Upgrade: Studio Lab (40/mês)'
                            : 'Studio Lab (40 gerações/mês)'}
                    </span>
                    <span className="text-[var(--fg-1)]">
                      {isStudioActive && remainingCredits > 0 ? `${remainingCredits}/40 cotas` : 'R$ 549/mês'}
                    </span>
                  </button>
                </div>

                {/* Histórico recente de pagamentos verificados no banco */}
                {recentTransactions.length > 0 && (
                  <div className="pt-3 border-t border-[var(--pv-border-subtle)] space-y-1.5">
                    <span className="text-[11px] text-[var(--fg-3)] block">
                      Últimos pagamentos registrados (DB):
                    </span>
                    {recentTransactions.slice(0, 3).map((tx) => (
                      <div key={tx.id || tx.mp_payment_id} className="flex items-center justify-between text-[11px] py-1 px-2 rounded bg-[var(--bg-2)] border border-[var(--line-1)]">
                        <span className="truncate max-w-[140px] text-[var(--fg-2)]">
                          {tx.tipo === 'plan_maker' ? 'Pro Builder' : tx.tipo === 'plan_pro' || tx.tipo === 'plan_studio' ? 'Studio Lab' : 'Starter Mensal'} • R$ {Number(tx.valor || 97).toFixed(0)}
                        </span>
                        <span className={`font-bold px-1.5 py-0.2 rounded ${
                          tx.status === 'approved' ? 'text-[var(--ok)] bg-[var(--ok-bg)]' : 'text-[var(--warn)]'
                        }`}>
                          {tx.status === 'approved' ? 'Aprovado ✓' : 'Pendente'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Info card */}
            <div className="liquid-glass rounded-lg p-6 shadow-xl space-y-3 font-mono">
              <div className="flex items-center gap-2 text-[var(--pv-text-main)] font-bold text-xs tracking-wider">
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
                <h2 className="text-base font-bold text-[var(--pv-text-main)] tracking-wider font-display">Informações de Perfil</h2>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Full name */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)] tracking-wider flex items-center gap-1.5">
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
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)] tracking-wider flex items-center gap-1.5">
                      <Building2 size={13} className="text-[var(--ok)]" /> Instituição / Empresa / Faculdade
                    </label>
                    <input 
                      type="text" 
                      value={profile?.empresa || ''} 
                      onChange={e => setProfile({...profile, empresa: e.target.value})}
                      placeholder="Sua faculdade, laboratório ou empresa"
                      className="w-full bg-[var(--pv-input-bg)] border border-[var(--pv-input-border)] rounded-xl px-4 py-3 text-[var(--pv-input-text)] text-sm focus:outline-none focus:border-[var(--ok)] transition-all font-sans"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)] tracking-wider flex items-center gap-1.5">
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
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)] tracking-wider flex items-center gap-1.5">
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
                    <label className="text-xs font-mono font-bold text-[var(--ok)] tracking-wider flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><KeyRound size={13} /> NVIDIA API Key Própria (NIM)</span>
                      <span className="text-xs bg-[var(--ok-bg)] text-[var(--ok)] px-2.5 py-0.5 rounded-full border border-[var(--ok-line)] font-bold">Opcional</span>
                    </label>
                    <p className="text-[11px] text-[var(--pv-text-muted)] leading-normal mb-2 font-sans">
                      Você também pode inserir sua chave própria da NVIDIA (nvapi-) para rodar requisições sem consumir cotas do seu plano.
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
                    className="glass-btn-primary px-8 py-3.5 rounded-xl text-xs tracking-wider font-extrabold cursor-pointer"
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
                <h2 className="text-base font-bold text-[var(--pv-text-main)] tracking-wider font-display">Segurança da Conta</h2>
              </div>

              <form onSubmit={handleUpdateSecurity} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2 relative">
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)] tracking-wider flex items-center justify-between">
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
                    <label className="text-xs font-mono font-bold text-[var(--pv-text-muted)] tracking-wider block text-left">Confirmar Senha</label>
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
                    className="glass-btn-secondary px-6 py-3 rounded-xl text-xs font-bold tracking-wider cursor-pointer"
                  >
                    {updatingSecurity ? 'Atualizando...' : 'Atualizar Senha'}
                  </button>
                </div>
              </form>
            </div>

            {/* Card: Privacidade, Dados & Cookies (LGPD) */}
            <div className="p-6 sm:p-8 liquid-glass-elevated border-[var(--line-1)] rounded-lg space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--ok)] shadow-sm shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[var(--pv-text-main)] tracking-wider font-display">
                    Privacidade, Dados &amp; Cookies (LGPD)
                  </h2>
                  <p className="text-xs text-[var(--pv-text-muted)] font-sans">
                    Transparência total e soberania sobre seus dados conforme a Lei nº 13.709/2018 (LGPD).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* Botão Política de Privacidade */}
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(true)}
                  className="p-4 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border border-[var(--line-1)] hover:border-[var(--ok)]/40 rounded-lg text-left transition-all flex items-start gap-3 cursor-pointer group"
                >
                  <FileText size={18} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-[var(--fg-1)] block group-hover:text-[var(--ok)] transition-colors">
                      Política de Privacidade
                    </strong>
                    <span className="text-[11px] text-[var(--fg-3)] leading-relaxed block mt-0.5">
                      Leia nossa política de tratamento, bases legais e termos de proteção de dados.
                    </span>
                  </div>
                </button>

                {/* Botão Gerenciar Cookies */}
                <button
                  type="button"
                  onClick={() => setCookieModal({ isOpen: true, tab: 'gerenciador' })}
                  className="p-4 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border border-[var(--line-1)] hover:border-[var(--ok)]/40 rounded-lg text-left transition-all flex items-start gap-3 cursor-pointer group"
                >
                  <Cookie size={18} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-[var(--fg-1)] block group-hover:text-[var(--ok)] transition-colors">
                      Gerenciador de Cookies
                    </strong>
                    <span className="text-[11px] text-[var(--fg-3)] leading-relaxed block mt-0.5">
                      Personalize suas preferências de cookies analíticos e funcionais a qualquer momento.
                    </span>
                  </div>
                </button>

                {/* Botão Portabilidade / Exportar Meus Dados */}
                <button
                  type="button"
                  onClick={handleExportUserData}
                  disabled={exportingData}
                  className="p-4 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border border-[var(--line-1)] rounded-lg text-left transition-all flex items-start gap-3 cursor-pointer group"
                >
                  <Download size={18} className="text-[var(--fg-2)] shrink-0 mt-0.5 group-hover:text-[var(--fg-1)]" />
                  <div>
                    <strong className="text-xs font-bold text-[var(--fg-1)] block">
                      {exportingData ? 'Exportando Dados...' : 'Exportar Meus Dados (LGPD Art. 18)'}
                    </strong>
                    <span className="text-[11px] text-[var(--fg-3)] leading-relaxed block mt-0.5">
                      Baixe um arquivo JSON com todas as informações do seu perfil, plano e histórico de consentimento.
                    </span>
                  </div>
                </button>

                {/* Canal DPO / Exclusão */}
                <a
                  href="mailto:privacidade@parvusintelligence.com?subject=LGPD%20-%20Exclusao%20ou%20Consulta%20de%20Conta"
                  className="p-4 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border border-[var(--line-1)] rounded-lg text-left transition-all flex items-start gap-3 cursor-pointer group"
                >
                  <Mail size={18} className="text-[var(--fg-2)] shrink-0 mt-0.5 group-hover:text-[var(--fg-1)]" />
                  <div>
                    <strong className="text-xs font-bold text-[var(--fg-1)] block flex items-center gap-1.5">
                      Canal DPO &amp; Exclusão de Conta <ExternalLink size={12} className="text-[var(--fg-3)]" />
                    </strong>
                    <span className="text-[11px] text-[var(--fg-3)] leading-relaxed block mt-0.5">
                      Fale diretamente com o Encarregado de Dados para solicitar a exclusão definitiva ou esclarecer dúvidas.
                    </span>
                  </div>
                </a>
              </div>
            </div>

            {/* Card: System Out */}
            <div className="flex items-center justify-between p-6 liquid-glass border-[var(--err-line)] rounded-lg">
              <div>
                <h3 className="text-sm font-bold text-[var(--pv-text-main)] tracking-wider mb-1 font-display">Encerrar Sessão</h3>
                <p className="text-xs text-[var(--pv-text-muted)] font-sans">Desconectar sua conta com segurança deste dispositivo.</p>
              </div>
              <button 
                onClick={onLogout}
                className="px-5 py-2.5 rounded-xl text-xs font-mono font-bold tracking-wider bg-[var(--err-bg)] hover:bg-[var(--err)]/20 text-[var(--err)] border border-[var(--err-line)] transition-all cursor-pointer"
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
              setBillingFeedback('Pagamento confirmado e assinatura sincronizada no banco de dados com sucesso!');
              setTimeout(() => setBillingFeedback(''), 10000);
            }}
          />
        )}

        {/* Modal de Política de Privacidade (LGPD) */}
        <PrivacyPolicyModal
          isOpen={showPrivacyModal}
          onClose={() => setShowPrivacyModal(false)}
        />

        {/* Modal de Política de Cookies */}
        <CookiePolicyModal
          isOpen={cookieModal.isOpen}
          initialTab={cookieModal.tab}
          onClose={() => setCookieModal(prev => ({ ...prev, isOpen: false }))}
        />

      </div>
    </div>
  );
}
