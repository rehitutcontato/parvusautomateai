import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import { 
  Users, DollarSign, Activity, Settings2, ShoppingCart, 
  TrendingUp, Percent, ShieldAlert, Radio, RefreshCw, Zap,
  MessageCircle, ExternalLink, CheckCircle2, Clock, Filter,
  Layers, Database, ArrowUpRight, BarChart3, PieChart as PieIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from 'recharts';
import { UsersTable } from './UsersTable';
import { AdminShowroomCurator } from './AdminShowroomCurator';
import { AdminCampaignManager } from './AdminCampaignManager';

export function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'campaigns' | 'abandoned' | 'webhooks' | 'security'>('users');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [isDemoPreview, setIsDemoPreview] = useState(false);

  useEffect(() => {
    loadMetrics(isDemoPreview);
  }, [isDemoPreview]);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {};
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
    }
    return headers;
  };

  const loadMetrics = async (demoMode: boolean = isDemoPreview) => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const endpoint = demoMode ? '/api/admin/metrics?demo=true' : '/api/admin/metrics';
      const res = await fetch(apiUrl(endpoint), { headers });

      if (!res.ok) {
        throw new Error('Falha ao obter telemetria executiva do servidor.');
      }

      const data = await res.json();
      setMetrics(data);
    } catch (err: any) {
      console.error("Erro no carregamento do dashboard:", err);
      setError(err.message || 'Erro ao carregar dados do painel.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualUnlockProject = async (projectId: string) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(apiUrl('/api/admin/unlock-project'), {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ projectId })
      });
      if (res.ok) {
        setActionSuccess(`Projeto ${projectId} desbloqueado com sucesso!`);
        setTimeout(() => setActionSuccess(null), 3500);
        loadMetrics(isDemoPreview);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center space-y-4">
        <RefreshCw size={36} className="text-[var(--ok)] animate-spin mx-auto" />
        <p className="text-[var(--ok)] font-mono text-sm tracking-wider ">
          Carregando Parvus Command Center V2.0...
        </p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="p-8">
        <div className="bg-[var(--err-bg)] border border-[var(--err-line)] p-6 rounded-md text-[var(--err)] max-w-2xl space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg text-[var(--fg-1)]">
            <ShieldAlert size={20} className="text-[var(--err)]" />
            Falha na Comunicação com o Servidor
          </div>
          <p className="text-sm">{error}</p>
          <button
            onClick={() => loadMetrics(isDemoPreview)}
            className="bg-[var(--bg-3)] hover:bg-[var(--line-2)] text-[var(--fg-1)] font-bold px-4 py-2 rounded-xl text-xs  font-mono"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  const { kpis, charts, tools } = metrics;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-300 font-sans">
      
      {/* Top Banner Alert */}
      {actionSuccess && (
        <div className="bg-[var(--ok)]/20 border border-[var(--ok)]/50 px-4 py-3 rounded-xl text-[var(--ok)] text-xs font-mono font-bold flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="text-[var(--fg-2)] hover:text-[var(--fg-1)] cursor-pointer">✕</button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--line-1)]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--ok)]/10 border border-[var(--ok)]/30 text-[var(--ok)] text-[11px] font-mono font-bold  tracking-wider mb-2">
            <Radio size={12} className="animate-pulse" />
            {isDemoPreview ? 'Modo Apresentação • Prévia Demo (1M+)' : 'Nuvem Funcional • Produção Real (Supabase)'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg-1)] tracking-tight font-display">
            Painel Executivo & Auditoria Comercial
          </h1>
          <p className="text-xs text-[var(--fg-2)] mt-1">
            {isDemoPreview
              ? 'Visualização simulada de alta escala para demonstração executiva. Os usuários abaixo permanecem reais.'
              : 'Dados 100% reais do banco de dados de produção: clientes reais, pagamentos aprovados e projetos gerados.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => setIsDemoPreview(prev => !prev)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono  tracking-wider border transition-all cursor-pointer ${
              isDemoPreview
                ? 'bg-[var(--warn-bg)] border-[var(--warn-line)] text-[var(--warn)] font-bold'
                : 'bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border-[var(--line-1)] text-[var(--fg-3)] hover:text-[var(--fg-2)]'
            }`}
            title="Alternar entre Nuvem Funcional (Dados Reais) e Prévia Demo (Gráficos 1M+)"
          >
            {isDemoPreview ? '● Prévia Demo Ativa' : 'Prévia Demo'}
          </button>

          <button
            onClick={() => loadMetrics(isDemoPreview)}
            className="flex items-center gap-2 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border border-[var(--line-2)] px-4 py-2.5 rounded-xl text-xs font-mono text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-all cursor-pointer"
          >
            <RefreshCw size={14} /> Atualizar Métricas
          </button>
        </div>
      </div>

      {/* 4 EXECUTIVE KPIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Faturamento Bruto Aprovado */}
        <div className="bg-[var(--bg-1)] border border-[var(--ok)]/30 rounded-md p-5 relative overflow-hidden ">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--ok)]/10 blur-2xl pointer-events-none"></div>
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono  text-[var(--fg-2)] font-bold tracking-wider">Faturamento Aprovado</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--ok)]/15 flex items-center justify-center text-[var(--ok)]">
              <DollarSign size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[var(--ok)] font-display">
            R$ {Number(kpis.faturamento_bruto || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-xs font-mono text-[var(--fg-2)] flex items-center gap-1">
            <TrendingUp size={12} className="text-[var(--ok)]" />
            {isDemoPreview ? (
              <span><strong className="text-[var(--ok)]">+24.6%</strong> escala demonstrativa (PIX + Planos)</span>
            ) : (
              <span>Soma real de pagamentos aprovados no banco</span>
            )}
          </div>
        </div>

        {/* KPI 2: Taxa de Conversão PIX */}
        <div className="bg-[var(--bg-1)] border border-[var(--fg-1)]/30 rounded-md p-5 relative overflow-hidden ">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono  text-[var(--fg-2)] font-bold tracking-wider">Conversão PIX</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--fg-1)]/15 flex items-center justify-center text-[var(--fg-1)]">
              <Percent size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[var(--fg-1)] font-display">
            {kpis.taxa_conversao_pix}%
          </div>
          <div className="mt-2 text-xs font-mono text-[var(--fg-2)]">
            PIX emitidos pagos em &lt; 3 minutos
          </div>
        </div>

        {/* KPI 3: Margem Líquida da Operação */}
        <div className="bg-[var(--bg-1)] border border-[#f1c40f]/30 rounded-md p-5 relative overflow-hidden ">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono  text-[var(--fg-2)] font-bold tracking-wider">Margem Líquida</span>
            <div className="w-8 h-8 rounded-lg bg-[#f1c40f]/15 flex items-center justify-center text-[var(--warn)]">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[var(--warn)] font-display">
            {kpis.margem_liquida}%
          </div>
          <div className="mt-2 text-xs font-mono text-[var(--fg-2)]">
            Dedução de IA Nemotron/Gemini e nuvem
          </div>
        </div>

        {/* KPI 4: Total de Projetos & Taxa de Desbloqueio */}
        <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-md p-5 relative overflow-hidden ">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono  text-[var(--fg-2)] font-bold tracking-wider">Desbloqueio de Projetos</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-3)] flex items-center justify-center text-[var(--fg-1)]">
              <Layers size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[var(--fg-1)] font-display flex items-baseline gap-2">
            {kpis.projetos_desbloqueados} <span className="text-xs font-normal text-[var(--fg-2)]">de {kpis.total_projetos}</span>
          </div>
          <div className="mt-2 text-xs font-mono text-[var(--fg-2)] font-bold">
            Taxa de liberação: {kpis.taxa_desbloqueio}%
          </div>
        </div>

      </div>

      {/* 4 MODERN CHARTS (2x2 GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfico 1: Área Dupla (30 dias Receita vs Volume PIX) */}
        <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--fg-1)] flex items-center gap-2">
                <Activity size={16} className="text-[var(--ok)]" />
                Receita Diária vs Volume de Cobranças PIX (30 dias)
              </h3>
              <p className="text-[11px] text-[var(--fg-2)]">Curva de tração de vendas e frequência de checkouts</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.doubleArea} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--ok)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--ok)" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="areaPix" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--fg-1)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--fg-1)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2333" />
                <XAxis dataKey="data" stroke="#666" tick={{ fill: '#888', fontSize: 10 }} />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0e17', borderColor: '#333', borderRadius: '10px', fontSize: '11px', fontFamily: 'monospace' }} />
                <Area type="monotone" dataKey="receita" name="Receita (R$)" stroke="var(--ok)" strokeWidth={2} fill="url(#areaReceita)" />
                <Area type="monotone" dataKey="volumePix" name="Volume PIX" stroke="var(--fg-1)" strokeWidth={2} fill="url(#areaPix)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Barras Empilhadas (Receita Bruta vs Custo de IA) */}
        <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--fg-1)] flex items-center gap-2">
                <BarChart3 size={16} className="text-[var(--fg-1)]" />
                Demonstrativo de Resultado: Receita vs Custos de IA
              </h3>
              <p className="text-[11px] text-[var(--fg-2)]">Eficiência de margem e despesas com tokens LLM</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.stackedBars} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2333" />
                <XAxis dataKey="mes" stroke="#666" tick={{ fill: '#888', fontSize: 11 }} />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0e17', borderColor: '#333', borderRadius: '10px', fontSize: '11px', fontFamily: 'monospace' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="margem" name="Lucro Líquido (R$)" stackId="a" fill="var(--ok)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="custoIa" name="Custo de IA (R$)" stackId="a" fill="#ff4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 3: Funil de Conversão (4 Etapas) */}
        <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg-1)] flex items-center gap-2">
              <TrendingUp size={16} className="text-[var(--warn)]" />
              Funil de Conversão Comercial (4 Etapas)
            </h3>
            <p className="text-[11px] text-[var(--fg-2)]">Do visitante inicial à aprovação de pagamento</p>
          </div>
          <div className="space-y-3 pt-2">
            {charts.funnel.map((etapa: any, idx: number) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[var(--fg-2)] font-bold">{etapa.etapa}</span>
                  <span className="text-[var(--ok)]">{etapa.valor.toLocaleString()} ({etapa.porcentagem})</span>
                </div>
                <div className="w-full h-3 bg-[var(--bg-2)] rounded-full overflow-hidden border border-[var(--line-1)]">
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--fg-1)] to-[var(--ok)] rounded-full transition-all duration-500"
                    style={{ width: etapa.porcentagem }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gráfico 4: Donut por Modalidade */}
        <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg-1)] flex items-center gap-2">
              <PieIcon size={16} className="text-[var(--fg-1)]" />
              Composição de Faturamento por Modalidade
            </h3>
            <p className="text-[11px] text-[var(--fg-2)]">Distribuição entre Starter, Pro Builder e Studio Lab</p>
          </div>
          <div className="w-full h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.donut}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {charts.donut.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.fill || 'var(--ok)'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0c0e17', borderColor: '#333', borderRadius: '10px', fontSize: '11px', fontFamily: 'monospace' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* CURADORIA DINÂMICA DO SHOWROOM */}
      <AdminShowroomCurator onShowroomChanged={() => loadMetrics(isDemoPreview)} />

      {/* FERRAMENTAS EXECUTIVAS (TABS) */}
      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-6 space-y-6">
        
        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-1)] pb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'users' ? 'bg-[var(--ok)] text-black shadow-md' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-2)]'
              }`}
            >
              👥 Usuários & VIP 1-Clique
            </button>
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'campaigns' ? 'bg-[var(--ok)] text-black shadow-md' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-2)]'
              }`}
            >
              🚀 Lançamento & Cupons VIP
            </button>
            <button
              onClick={() => setActiveTab('abandoned')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'abandoned' ? 'bg-[var(--warn)] text-black shadow-md' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-2)]'
              }`}
            >
              🛒 Carrinhos Abandonados PIX ({tools.abandoned_carts?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('webhooks')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'webhooks' ? 'bg-[var(--fg-1)] text-[var(--bg-1)] shadow-md' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-2)]'
              }`}
            >
              ⚡ Monitor de Webhooks
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'security' ? 'bg-[var(--err)] text-white shadow-md' : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-2)]'
              }`}
            >
              🛡️ Logs de Segurança & Paywall
            </button>
          </div>
        </div>

        {/* TAB 0: CENTRAL DE LANÇAMENTO & CUPONS VIP */}
        {activeTab === 'campaigns' && (
          <AdminCampaignManager />
        )}

        {/* TAB 1: GERENCIADOR DE USUÁRIOS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--fg-1)]">Gerenciamento de Contas e Liberação VIP</h3>
              <span className="text-xs text-[var(--fg-2)]">Use os botões de 1-clique para promover usuários instantaneamente</span>
            </div>
            <UsersTable />
          </div>
        )}

        {/* TAB 2: RECUPERAÇÃO DE CARRINHO ABANDONADO */}
        {activeTab === 'abandoned' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)]">Recuperação de Cobranças PIX Pendentes</h3>
                <p className="text-xs text-[var(--fg-2)]">Abordagem comercial 1-clique via WhatsApp com copy personalizada</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--line-1)] text-xs  font-mono text-[var(--fg-3)]">
                    <th className="p-3">Cliente / Contato</th>
                    <th className="p-3">Item / Modalidade</th>
                    <th className="p-3">Valor</th>
                    <th className="p-3">Gerado em</th>
                    <th className="p-3 text-right">Recuperação WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {tools.abandoned_carts?.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[var(--fg-3)]">
                        Nenhum carrinho pendente no momento.
                      </td>
                    </tr>
                  ) : (
                    tools.abandoned_carts?.map((cart: any) => (
                      <tr key={cart.id} className="hover:bg-[var(--bg-2)] transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-[var(--fg-1)] font-sans">{cart.user_name}</div>
                          <div className="text-[11px] text-[var(--fg-2)]">{cart.user_phone}</div>
                        </td>
                        <td className="p-3 text-[var(--fg-2)]">
                          {cart.tipo === 'single_project_unlock' ? 'Plano Starter Mensal (R$ 97)' : cart.tipo}
                        </td>
                        <td className="p-3 font-bold text-[var(--ok)]">
                          R$ {Number(cart.valor).toFixed(2).replace('.', ',')}
                        </td>
                        <td className="p-3 text-[var(--fg-2)]">
                          {new Date(cart.created_at).toLocaleString('pt-BR')}
                        </td>
                        <td className="p-3 text-right">
                          <a
                            href={cart.whatsapp_recovery_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebd58] text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-all shadow-md"
                          >
                            <MessageCircle size={14} /> Recuperar no WhatsApp
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: MONITOR DE WEBHOOKS */}
        {activeTab === 'webhooks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--fg-1)]">Telemetria de Webhooks Recebidos</h3>
              <span className="text-xs text-[var(--fg-2)]">Histórico de pings HTTP do gateway Mercado Pago</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--line-1)] text-xs  font-mono text-[var(--fg-3)]">
                    <th className="p-3">Origem</th>
                    <th className="p-3">Evento</th>
                    <th className="p-3">Payment ID</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Latência</th>
                    <th className="p-3">Recebido em</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {tools.recent_webhooks?.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-[var(--fg-3)]">
                        Nenhum evento de webhook registrado recentemente.
                      </td>
                    </tr>
                  ) : (
                    tools.recent_webhooks?.map((wh: any, i: number) => (
                      <tr key={i} className="hover:bg-[var(--bg-2)]">
                        <td className="p-3 text-[var(--fg-1)] ">{wh.source}</td>
                        <td className="p-3 text-[var(--fg-1)]">{wh.event_type}</td>
                        <td className="p-3 text-[var(--fg-2)]">{wh.payment_id || 'N/A'}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-[var(--ok)]/15 text-[var(--ok)] font-bold">
                            200 OK
                          </span>
                        </td>
                        <td className="p-3 text-[var(--fg-2)]">{wh.latency_ms}ms</td>
                        <td className="p-3 text-[var(--fg-2)]">{new Date(wh.received_at).toLocaleTimeString('pt-BR')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: LOGS DE SEGURANÇA & PAYWALL */}
        {activeTab === 'security' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--fg-1)]">Auditoria de Segurança & Tentativas de Invasão</h3>
              <span className="text-xs text-[var(--fg-2)]">Intercepções de download não autorizado e modificações de privilégio</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--line-1)] text-xs  font-mono text-[var(--fg-3)]">
                    <th className="p-3">Evento</th>
                    <th className="p-3">User ID</th>
                    <th className="p-3">IP / Origem</th>
                    <th className="p-3">Horário</th>
                    <th className="p-3">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {tools.security_audit_logs?.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-[var(--fg-3)]">
                        Nenhum log de auditoria recente.
                      </td>
                    </tr>
                  ) : (
                    tools.security_audit_logs?.map((log: any, i: number) => (
                      <tr key={i} className="hover:bg-[var(--bg-2)]">
                        <td className="p-3 font-bold text-[var(--warn)]">{log.event_type}</td>
                        <td className="p-3 text-[var(--fg-2)]">{log.user_id || 'anon_request'}</td>
                        <td className="p-3 text-[var(--fg-2)]">{log.ip_address}</td>
                        <td className="p-3 text-[var(--fg-2)]">{new Date(log.created_at).toLocaleString('pt-BR')}</td>
                        <td className="p-3 text-[var(--fg-2)] truncate max-w-xs">{JSON.stringify(log.payload)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
