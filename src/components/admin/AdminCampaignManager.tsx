import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import { 
  Rocket, Gift, Calendar, CheckCircle2, AlertTriangle, 
  Plus, Trash2, Copy, RefreshCw, Zap, Shield, Sparkles, Clock
} from 'lucide-react';

interface CampaignData {
  id: string;
  nome: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
  free_generations_hardware: number;
  free_generations_software: number;
  free_exports: number;
}

interface CouponData {
  id: string;
  code: string;
  tipo: 'generation_package' | 'trial_plan' | 'discount_percent';
  beneficio_detalhes: any;
  max_uses: number;
  current_uses: number;
  expires_at: string;
  is_active: boolean;
  created_at: string;
}

export function AdminCampaignManager() {
  const [campaign, setCampaign] = useState<CampaignData>({
    id: 'campaign_default',
    nome: 'Campanha Oficial de Lançamento LinkedIn',
    is_active: true,
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    free_generations_hardware: 3,
    free_generations_software: 3,
    free_exports: 3
  });

  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [creatingCoupon, setCreatingCoupon] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Formulário de novo cupom
  const [newCode, setNewCode] = useState('');
  const [couponType, setCouponType] = useState<'generation_package' | 'trial_plan'>('generation_package');
  const [pkgHw, setPkgHw] = useState(3);
  const [pkgSw, setPkgSw] = useState(3);
  const [pkgExport, setPkgExport] = useState(3);
  const [trialPlan, setTrialPlan] = useState<'studio' | 'corporate'>('studio');
  const [trialDays, setTrialDays] = useState(30);
  const [maxUses, setMaxUses] = useState(50);
  const [expiryDays, setExpiryDays] = useState(30);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;
      if (session?.user?.id) headers['x-user-id'] = session.user.id;
      if (session?.user?.email) headers['x-user-email'] = session.user.email;
    }
    return headers;
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const [campRes, coupRes] = await Promise.all([
        fetch(apiUrl('/api/admin/campaign'), { headers }).then(r => r.json()).catch(() => null),
        fetch(apiUrl('/api/admin/coupons'), { headers }).then(r => r.json()).catch(() => null)
      ]);

      if (campRes?.success && campRes.campaign) {
        setCampaign({
          ...campRes.campaign,
          start_date: campRes.campaign.start_date?.split('T')[0] || '',
          end_date: campRes.campaign.end_date?.split('T')[0] || ''
        });
      }

      if (coupRes?.success && Array.isArray(coupRes.coupons)) {
        setCoupons(coupRes.coupons);
      }
    } catch (err: any) {
      console.warn("Erro ao buscar dados de campanha/cupons:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCampaign(true);
    try {
      const headers = await getAuthHeaders();
      const payload = {
        ...campaign,
        start_date: campaign.start_date ? new Date(campaign.start_date + 'T00:00:00').toISOString() : new Date().toISOString(),
        end_date: campaign.end_date ? new Date(campaign.end_date + 'T23:59:59').toISOString() : new Date(Date.now() + 14 * 86400000).toISOString(),
        free_hardware_credits: Number(campaign.free_generations_hardware || 3),
        free_software_credits: Number(campaign.free_generations_software || 3),
        free_export_credits: Number(campaign.free_exports || 3),
      };

      const res = await fetch(apiUrl('/api/admin/campaign'), {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification('success', 'Campanha de lançamento atualizada com sucesso!');
        await fetchData();
      } else {
        showNotification('error', data.error || 'Erro ao salvar campanha.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Falha de conexão.');
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) {
      showNotification('error', 'Digite um código para o cupom.');
      return;
    }

    setCreatingCoupon(true);
    try {
      const headers = await getAuthHeaders();
      let beneficio_detalhes: any = {};

      if (couponType === 'generation_package') {
        beneficio_detalhes = {
          hardware_credits: Number(pkgHw),
          software_credits: Number(pkgSw),
          export_credits: Number(pkgExport),
          description: `Pacote VIP: ${pkgHw} gerações Hardware, ${pkgSw} Software e ${pkgExport} exportações grátis`
        };
      } else {
        beneficio_detalhes = {
          plan: trialPlan,
          trial_days: Number(trialDays),
          hardware_credits: trialPlan === 'corporate' ? 80 : 25,
          software_credits: trialPlan === 'corporate' ? 80 : 25,
          export_credits: trialPlan === 'corporate' ? 80 : 25,
          is_whitelabel: trialPlan === 'corporate',
          empresa_assentos: trialPlan === 'corporate' ? 5 : 1,
          description: `Degustação Executiva: ${trialDays} dias de acesso ao Plano ${trialPlan === 'corporate' ? 'Corporate Squad' : 'Studio Integrador'}`
        };
      }

      const expires_at = new Date(Date.now() + Number(expiryDays) * 86400000).toISOString();

      const res = await fetch(apiUrl('/api/admin/coupons'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          tipo: couponType,
          beneficio_detalhes,
          max_uses: Number(maxUses),
          expires_at
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showNotification('success', `Cupom ${newCode.trim().toUpperCase()} criado com sucesso!`);
        setNewCode('');
        fetchData();
      } else {
        showNotification('error', data.error || 'Erro ao criar cupom.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Falha ao criar cupom.');
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleDeleteCoupon = async (id: string, code: string) => {
    if (!confirm(`Deseja desativar o cupom ${code}?`)) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(apiUrl(`/api/admin/coupons/${id}`), {
        method: 'DELETE',
        headers
      });
      if (res.ok) {
        showNotification('success', `Cupom ${code} desativado.`);
        fetchData();
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Erro ao desativar.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showNotification('success', `Código ${text} copiado para a área de transferência!`);
  };

  const isCampaignLive = () => {
    if (!campaign.is_active) return false;
    const now = new Date();
    const start = new Date(campaign.start_date + 'T00:00:00');
    const end = new Date(campaign.end_date + 'T23:59:59');
    return now >= start && now <= end;
  };

  return (
    <div className="space-y-8 font-sans">
      {notification && (
        <div className={`p-4 rounded-xl flex items-center justify-between text-xs font-mono font-bold shadow-lg animate-in fade-in duration-200 ${
          notification.type === 'success' 
            ? 'bg-[var(--ok)]/20 border border-[var(--ok)]/50 text-[var(--ok)]' 
            : 'bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)]'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-[var(--fg-2)] hover:text-[var(--fg-1)]">✕</button>
        </div>
      )}

      {/* FERRAMENTA 1: CAMPANHA DE LANÇAMENTO POR DATA */}
      <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--line-1)]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)] text-[11px] font-mono font-bold  tracking-wider mb-2">
              <Rocket size={12} className="text-[var(--ok)]" />
              <span>Automação de Aquisição B2B • LinkedIn Launch</span>
            </div>
            <h2 className="text-xl font-bold text-[var(--fg-1)] flex items-center gap-2">
              Campanha de Lançamento por Data
            </h2>
            <p className="text-xs text-[var(--fg-2)] mt-1">
              Novos usuários cadastrados dentro da janela de datas recebem automaticamente cotas completas para testar e exportar projetos reais.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 border ${
              isCampaignLive()
                ? 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)] animate-pulse'
                : 'bg-[var(--bg-3)] border-[var(--line-1)] text-[var(--fg-2)]'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isCampaignLive() ? 'bg-[var(--ok)]' : 'bg-[var(--fg-4)]'}`} />
              {isCampaignLive() ? 'CAMPANHA ATIVA NO AR' : 'CAMPANHA PAUSADA'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveCampaign} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1.5">
                Nome da Campanha
              </label>
              <input
                type="text"
                value={campaign.nome}
                onChange={e => setCampaign({ ...campaign, nome: e.target.value })}
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)]"
                placeholder="Ex: Lançamento Oficial LinkedIn Q1"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1.5">
                Data de Início
              </label>
              <input
                type="date"
                value={campaign.start_date}
                onChange={e => setCampaign({ ...campaign, start_date: e.target.value })}
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--fg-2)]  tracking-normal mb-1.5">
                Data de Término
              </label>
              <input
                type="date"
                value={campaign.end_date}
                onChange={e => setCampaign({ ...campaign, end_date: e.target.value })}
                className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)]"
              />
            </div>
          </div>

          <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-4">
            <h4 className="text-xs font-mono font-bold  tracking-wider text-[var(--ok)] mb-3 flex items-center gap-1.5">
              <Sparkles size={14} /> Benefícios Automáticos ao Cadastrar:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">Gerações Hardware/IoT Grátis</label>
                <input
                  type="number"
                  min="0"
                  value={campaign.free_generations_hardware}
                  onChange={e => setCampaign({ ...campaign, free_generations_hardware: Number(e.target.value) })}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">Gerações Software Fullstack Grátis</label>
                <input
                  type="number"
                  min="0"
                  value={campaign.free_generations_software}
                  onChange={e => setCampaign({ ...campaign, free_generations_software: Number(e.target.value) })}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--fg-2)] mb-1">Exportações ZIP Desbloqueadas</label>
                <input
                  type="number"
                  min="0"
                  value={campaign.free_exports}
                  onChange={e => setCampaign({ ...campaign, free_exports: Number(e.target.value) })}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--ok)] font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={campaign.is_active}
                onChange={e => setCampaign({ ...campaign, is_active: e.target.checked })}
                className="w-4 h-4 accent-[var(--ok)] rounded cursor-pointer"
              />
              <span className="text-sm font-semibold text-[var(--fg-1)]">
                Ativar concessão automática de cotas na criação de conta
              </span>
            </label>

            <button
              type="submit"
              disabled={savingCampaign}
              className="w-full sm:w-auto px-6 py-2.5 bg-[var(--ok)] text-black font-bold text-xs  tracking-wider rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-md flex items-center justify-center gap-2 hover:opacity-90"
            >
              {savingCampaign ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              <span>{savingCampaign ? 'Salvando...' : 'Salvar Campanha de Lançamento'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* FERRAMENTA 2: CENTRAL DE CUPONS PROMOCIONAIS E VOUCHERS VIP */}
      <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--line-1)]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-2)] border border-[var(--line-2)] text-[var(--fg-1)] text-[11px] font-mono font-bold  tracking-wider mb-2">
              <Gift size={12} className="text-[var(--fg-1)]" />
              <span>Vouchers VIP & Códigos Personalizados</span>
            </div>
            <h2 className="text-xl font-bold text-[var(--fg-1)]">
              Gerador de Cupons Promocionais & Reuniões Comerciais
            </h2>
            <p className="text-xs text-[var(--fg-2)] mt-1">
              Crie códigos exclusivos para posts do LinkedIn, eventos ou feche parcerias em reuniões com degustação imediata.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="flex items-center gap-1.5 text-xs text-[var(--fg-2)] hover:text-[var(--fg-1)] px-3 py-2 bg-[var(--bg-2)] rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw size={13} /> Atualizar Lista
          </button>
        </div>

        {/* Form para gerar novo cupom */}
        <form onSubmit={handleCreateCoupon} className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-5 mb-8 space-y-4">
          <h3 className="text-xs font-mono font-bold  tracking-wider text-[var(--fg-1)] flex items-center gap-1.5">
            <Plus size={14} /> Novo Cupom Promocional / Voucher VIP
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-[var(--fg-2)] mb-1">Código Promocional</label>
              <input
                type="text"
                value={newCode}
                onChange={e => setNewCode(e.target.value.toUpperCase())}
                placeholder="Ex: LINKEDIN-VIP-3"
                className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--line-3)] font-mono font-bold "
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--fg-2)] mb-1">Tipo de Benefício</label>
              <select
                value={couponType}
                onChange={e => setCouponType(e.target.value as any)}
                className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--line-3)]"
              >
                <option value="generation_package">Pacote de Gerações & Exportação</option>
                <option value="trial_plan">Degustação Temporária de Plano (30d)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[var(--fg-2)] mb-1">Limite Máximo de Usos</label>
              <input
                type="number"
                min="1"
                value={maxUses}
                onChange={e => setMaxUses(Number(e.target.value))}
                className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--line-3)] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs text-[var(--fg-2)] mb-1">Validade (em dias)</label>
              <input
                type="number"
                min="1"
                value={expiryDays}
                onChange={e => setExpiryDays(Number(e.target.value))}
                className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg px-3 py-2 text-sm text-[var(--fg-1)] focus:outline-none focus:border-[var(--line-3)] font-mono"
              />
            </div>
          </div>

          {/* Opções condicionais por tipo */}
          {couponType === 'generation_package' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-3 bg-[var(--bg-2)] rounded-lg border border-[var(--line-1)]">
              <div>
                <label className="block text-[11px] text-[var(--fg-2)] mb-1">Gerações Hardware</label>
                <input
                  type="number"
                  min="0"
                  value={pkgHw}
                  onChange={e => setPkgHw(Number(e.target.value))}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2.5 py-1.5 text-xs text-[var(--fg-1)] font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--fg-2)] mb-1">Gerações Software</label>
                <input
                  type="number"
                  min="0"
                  value={pkgSw}
                  onChange={e => setPkgSw(Number(e.target.value))}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2.5 py-1.5 text-xs text-[var(--fg-1)] font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--fg-2)] mb-1">Exportações ZIP</label>
                <input
                  type="number"
                  min="0"
                  value={pkgExport}
                  onChange={e => setPkgExport(Number(e.target.value))}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2.5 py-1.5 text-xs text-[var(--fg-1)] font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-[var(--bg-2)] rounded-lg border border-[var(--line-1)]">
              <div>
                <label className="block text-[11px] text-[var(--fg-2)] mb-1">Plano Concedido</label>
                <select
                  value={trialPlan}
                  onChange={e => setTrialPlan(e.target.value as any)}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2.5 py-1.5 text-xs text-[var(--fg-1)]"
                >
                  <option value="studio">Studio Integrador (25 gens + export)</option>
                  <option value="corporate">Corporate Squad (80 gens + White-Label + 5 assentos)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--fg-2)] mb-1">Duração da Degustação (dias)</label>
                <input
                  type="number"
                  min="1"
                  value={trialDays}
                  onChange={e => setTrialDays(Number(e.target.value))}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2.5 py-1.5 text-xs text-[var(--fg-1)] font-mono"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={creatingCoupon}
              className="px-5 py-2 bg-[var(--bg-3)] hover:bg-[var(--bg-3)] text-black font-bold text-xs  tracking-wider rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-md flex items-center gap-1.5"
            >
              {creatingCoupon ? <RefreshCw size={13} className="animate-spin" /> : <Plus size={13} />}
              <span>{creatingCoupon ? 'Criando...' : 'Criar Cupom VIP'}</span>
            </button>
          </div>
        </form>

        {/* Tabela de cupons ativos */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--line-1)] text-xs  font-mono text-[var(--fg-3)]">
                <th className="p-3">Código</th>
                <th className="p-3">Tipo / Benefício</th>
                <th className="p-3">Usos / Limite</th>
                <th className="p-3">Validade</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {loading ? (
                <tr><td colSpan={6} className="p-4 text-center text-[var(--fg-3)]">Carregando cupons...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={6} className="p-4 text-center text-[var(--fg-3)]">Nenhum cupom cadastrado ainda.</td></tr>
              ) : (
                coupons.map(coupon => {
                  const isExpired = new Date(coupon.expires_at) < new Date();
                  const isFull = coupon.current_uses >= coupon.max_uses;
                  const isActive = coupon.is_active && !isExpired && !isFull;

                  return (
                    <tr key={coupon.id} className="hover:bg-[var(--bg-2)] transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[var(--fg-1)] text-sm bg-[var(--bg-2)] px-2 py-0.5 rounded border border-[var(--line-1)]">
                            {coupon.code}
                          </span>
                          <button
                            onClick={() => copyToClipboard(coupon.code)}
                            title="Copiar código"
                            className="text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-colors cursor-pointer"
                          >
                            <Copy size={13} />
                          </button>
                        </div>
                      </td>

                      <td className="p-3 text-[var(--fg-2)] font-sans text-xs">
                        {coupon.beneficio_detalhes?.description || (
                          coupon.tipo === 'generation_package'
                            ? `${coupon.beneficio_detalhes?.hardware_credits || 0} HW + ${coupon.beneficio_detalhes?.software_credits || 0} SW + ${coupon.beneficio_detalhes?.export_credits || 0} Exp`
                            : `Trial ${coupon.beneficio_detalhes?.plan} (${coupon.beneficio_detalhes?.trial_days}d)`
                        )}
                      </td>

                      <td className="p-3 text-[var(--fg-2)]">
                        <span className="font-bold text-[var(--fg-1)]">{coupon.current_uses}</span> / {coupon.max_uses}
                      </td>

                      <td className="p-3 text-[var(--fg-2)]">
                        {new Date(coupon.expires_at).toLocaleDateString('pt-BR')}
                      </td>

                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold  ${
                          isActive
                            ? 'bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)]'
                            : 'bg-[var(--err-bg)] text-[var(--err)] border border-[var(--err-line)]'
                        }`}>
                          {isActive ? 'Ativo' : isExpired ? 'Expirado' : isFull ? 'Esgotado' : 'Inativo'}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        {coupon.is_active && (
                          <button
                            onClick={() => handleDeleteCoupon(coupon.id, coupon.code)}
                            className="text-[var(--fg-3)] hover:text-[var(--err)] p-1.5 transition-colors cursor-pointer"
                            title="Desativar cupom"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
