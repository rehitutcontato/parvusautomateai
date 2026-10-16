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

export function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'abandoned' | 'webhooks' | 'security'>('users');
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

      // No modo Nuvem Funcional (real), se o cliente admin tiver sessão Supabase ativa,
      // cruza também diretamente com o banco real caso o servidor esteja sem Service Role Key
      if (!demoMode && supabase && Number(data?.kpis?.faturamento_bruto || 0) === 0) {
        try {
          const [txnsRes, projsRes, profsRes] = await Promise.all([
            supabase.from('transactions').select('*').order('created_at', { ascending: false }),
            supabase.from('projects').select('id, is_unlocked, created_at'),
            supabase.from('profiles').select('id, plano, geracoes_usadas_mes, created_at')
          ]);

          const dbTxns = Array.isArray(txnsRes.data) ? txnsRes.data : [];
          const dbProjs = Array.isArray(projsRes.data) ? projsRes.data : [];
          const dbProfs = Array.isArray(profsRes.data) ? profsRes.data : [];

          if (dbTxns.length > 0 || dbProjs.length > 0 || dbProfs.length > 0) {
            const approved = dbTxns.filter((t: any) => t.status === 'approved');
            const pending = dbTxns.filter((t: any) => t.status === 'pending');
            const gross = approved.reduce((acc: number, t: any) => acc + Number(t.valor || 0), 0);
            const totalEmitted = dbTxns.length;
            const conv = totalEmitted > 0 ? Number(((approved.length / totalEmitted) * 100).toFixed(1)) : 0;
            const totalGen = dbProfs.reduce((acc: number, p: any) => acc + Number(p.geracoes_usadas_mes || 0), 0);
            const aiCost = Number((totalGen * 0.18).toFixed(2));
            const netProfit = Math.max(0, gross - aiCost);
            const margin = gross > 0 ? Number(((netProfit / gross) * 100).toFixed(1)) : 0;
            const totalProjs = dbProjs.length;
            const unlockedProjs = dbProjs.filter((p: any) => Boolean(p.is_unlocked)).length;
            const unlockRate = totalProjs > 0 ? Number(((unlockedProjs / totalProjs) * 100).toFixed(1)) : 0;

            data.kpis = {
              faturamento_bruto: gross,
              taxa_conversao_pix: conv,
              margem_liquida: margin,
              total_projetos: totalProjs,
              projetos_desbloqueados: unlockedProjs,
              taxa_desbloqueio: unlockRate,
              crescimento_mensal: 0
            };

            const baseFunnel = Math.max(dbProfs.length, totalProjs, totalEmitted, 1);
            data.charts.funnel = [
              { etapa: '1. Usuários Cadastrados', valor: dbProfs.length, porcentagem: `${Math.min(100, Number(((dbProfs.length / baseFunnel) * 100).toFixed(1)))}%` },
              { etapa: '2. Projetos Gerados', valor: totalProjs, porcentagem: `${Math.min(100, Number(((totalProjs / baseFunnel) * 100).toFixed(1)))}%` },
              { etapa: '3. Checkouts PIX Emitidos', valor: totalEmitted, porcentagem: `${Math.min(100, Number(((totalEmitted / baseFunnel) * 100).toFixed(1)))}%` },
              { etapa: '4. PIX Pago & Aprovado', valor: approved.length, porcentagem: `${Math.min(100, Number(((approved.length / baseFunnel) * 100).toFixed(1)))}%` }
            ];

            data.tools.abandoned_carts = pending.map((t: any) => {
              const rawPhone = (t.user_phone || '').replace(/\D/g, '');
              const greeting = `Olá ${t.user_name || ''}! Notamos que você iniciou o desbloqueio no Parvus InTelligence mas o PIX ainda não foi confirmado. Posso te ajudar?`;
              return {
                id: t.id || t.mp_payment_id,
                user_name: t.user_name || t.user_email || 'Usuário',
                user_email: t.user_email || 'Não informado',
                user_phone: t.user_phone || 'Sem telefone',
                valor: Number(t.valor || 0),
                tipo: t.tipo,
                mp_payment_id: t.mp_payment_id,
                created_at: t.created_at,
                whatsapp_recovery_url: rawPhone ? `https://wa.me/${rawPhone.startsWith('55') ? rawPhone : '55' + rawPhone}?text=${encodeURIComponent(greeting)}` : ''
              };
            });
          }
        } catch {
          // Mantém resposta do servidor
        }
      }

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
        <RefreshCw size={36} className="text-[#00ff88] animate-spin mx-auto" />
        <p className="text-[#00ff88] font-mono text-sm tracking-wider uppercase">
          Carregando Parvus Command Center V2.0...
        </p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="p-8">
        <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-2xl text-red-400 max-w-2xl space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg text-white">
            <ShieldAlert size={20} className="text-red-400" />
            Falha na Comunicação com o Servidor
          </div>
          <p className="text-sm">{error}</p>
          <button
            onClick={() => loadMetrics(isDemoPreview)}
            className="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 rounded-xl text-xs uppercase font-mono"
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
        <div className="bg-[#00ff88]/20 border border-[#00ff88]/50 px-4 py-3 rounded-xl text-[#00ff88] text-xs font-mono font-bold flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="text-gray-400 hover:text-white cursor-pointer">✕</button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[11px] font-mono font-bold uppercase tracking-wider mb-2">
            <Radio size={12} className="animate-pulse" />
            {isDemoPreview ? 'Modo Apresentação • Prévia Demo (1M+)' : 'Nuvem Funcional • Produção Real (Supabase)'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
            Painel Executivo & Auditoria Comercial
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {isDemoPreview
              ? 'Visualização simulada de alta escala para demonstração executiva. Os usuários abaixo permanecem reais.'
              : 'Dados 100% reais do banco de dados de produção: clientes reais, pagamentos aprovados e projetos gerados.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => setIsDemoPreview(prev => !prev)}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider border transition-all cursor-pointer ${
              isDemoPreview
                ? 'bg-amber-400/20 border-amber-400/50 text-amber-300 font-bold'
                : 'bg-white/[0.03] hover:bg-white/10 border-white/10 text-gray-500 hover:text-gray-300'
            }`}
            title="Alternar entre Nuvem Funcional (Dados Reais) e Prévia Demo (Gráficos 1M+)"
          >
            {isDemoPreview ? '● Prévia Demo Ativa' : 'Prévia Demo'}
          </button>

          <button
            onClick={() => loadMetrics(isDemoPreview)}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/15 px-4 py-2.5 rounded-xl text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
          >
            <RefreshCw size={14} /> Atualizar Métricas
          </button>
        </div>
      </div>

      {/* 4 EXECUTIVE KPIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Faturamento Bruto Aprovado */}
        <div className="bg-[#0c0e17] border border-[#00ff88]/30 rounded-2xl p-5 relative overflow-hidden shadow-[0_0_25px_rgba(0,255,136,0.1)]">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#00ff88]/10 blur-2xl pointer-events-none"></div>
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono uppercase text-gray-400 font-bold tracking-wider">Faturamento Aprovado</span>
            <div className="w-8 h-8 rounded-lg bg-[#00ff88]/15 flex items-center justify-center text-[#00ff88]">
              <DollarSign size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#00ff88] font-display">
            R$ {Number(kpis.faturamento_bruto || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[10px] font-mono text-gray-400 flex items-center gap-1">
            <TrendingUp size={12} className="text-[#00ff88]" />
            {isDemoPreview ? (
              <span><strong className="text-[#00ff88]">+24.6%</strong> escala demonstrativa (PIX + Planos)</span>
            ) : (
              <span>Soma real de pagamentos aprovados no banco</span>
            )}
          </div>
        </div>

        {/* KPI 2: Taxa de Conversão PIX */}
        <div className="bg-[#0c0e17] border border-[#00d4ff]/30 rounded-2xl p-5 relative overflow-hidden shadow-[0_0_25px_rgba(0,212,255,0.1)]">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono uppercase text-gray-400 font-bold tracking-wider">Conversão PIX</span>
            <div className="w-8 h-8 rounded-lg bg-[#00d4ff]/15 flex items-center justify-center text-[#00d4ff]">
              <Percent size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-display">
            {kpis.taxa_conversao_pix}%
          </div>
          <div className="mt-2 text-[10px] font-mono text-gray-400">
            PIX emitidos pagos em &lt; 3 minutos
          </div>
        </div>

        {/* KPI 3: Margem Líquida da Operação */}
        <div className="bg-[#0c0e17] border border-[#f1c40f]/30 rounded-2xl p-5 relative overflow-hidden shadow-[0_0_25px_rgba(241,196,15,0.1)]">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono uppercase text-gray-400 font-bold tracking-wider">Margem Líquida</span>
            <div className="w-8 h-8 rounded-lg bg-[#f1c40f]/15 flex items-center justify-center text-[#f1c40f]">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#f1c40f] font-display">
            {kpis.margem_liquida}%
          </div>
          <div className="mt-2 text-[10px] font-mono text-gray-400">
            Dedução de IA Nemotron/Gemini e nuvem
          </div>
        </div>

        {/* KPI 4: Total de Projetos & Taxa de Desbloqueio */}
        <div className="bg-[#0c0e17] border border-[#9b59b6]/30 rounded-2xl p-5 relative overflow-hidden shadow-[0_0_25px_rgba(155,89,182,0.1)]">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[11px] font-mono uppercase text-gray-400 font-bold tracking-wider">Desbloqueio de Projetos</span>
            <div className="w-8 h-8 rounded-lg bg-[#9b59b6]/15 flex items-center justify-center text-[#9b59b6]">
              <Layers size={16} />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-display flex items-baseline gap-2">
            {kpis.projetos_desbloqueados} <span className="text-xs font-normal text-gray-400">de {kpis.total_projetos}</span>
          </div>
          <div className="mt-2 text-[10px] font-mono text-purple-300 font-bold">
            Taxa de liberação: {kpis.taxa_desbloqueio}%
          </div>
        </div>

      </div>

      {/* 4 MODERN CHARTS (2x2 GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfico 1: Área Dupla (30 dias Receita vs Volume PIX) */}
        <div className="bg-[#0b0c14] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity size={16} className="text-[#00ff88]" />
                Receita Diária vs Volume de Cobranças PIX (30 dias)
              </h3>
              <p className="text-[11px] text-gray-400">Curva de tração de vendas e frequência de checkouts</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.doubleArea} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ff88" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00ff88" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="areaPix" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2333" />
                <XAxis dataKey="data" stroke="#666" tick={{ fill: '#888', fontSize: 10 }} />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0e17', borderColor: '#333', borderRadius: '10px', fontSize: '11px', fontFamily: 'monospace' }} />
                <Area type="monotone" dataKey="receita" name="Receita (R$)" stroke="#00ff88" strokeWidth={2} fill="url(#areaReceita)" />
                <Area type="monotone" dataKey="volumePix" name="Volume PIX" stroke="#00d4ff" strokeWidth={2} fill="url(#areaPix)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Barras Empilhadas (Receita Bruta vs Custo de IA) */}
        <div className="bg-[#0b0c14] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 size={16} className="text-[#00d4ff]" />
                Demonstrativo de Resultado: Receita vs Custos de IA
              </h3>
              <p className="text-[11px] text-gray-400">Eficiência de margem e despesas com tokens LLM</p>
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
                <Bar dataKey="margem" name="Lucro Líquido (R$)" stackId="a" fill="#00ff88" radius={[4, 4, 0, 0]} />
                <Bar dataKey="custoIa" name="Custo de IA (R$)" stackId="a" fill="#ff4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 3: Funil de Conversão (4 Etapas) */}
        <div className="bg-[#0b0c14] border border-white/10 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp size={16} className="text-[#f1c40f]" />
              Funil de Conversão Comercial (4 Etapas)
            </h3>
            <p className="text-[11px] text-gray-400">Do visitante inicial à aprovação de pagamento</p>
          </div>
          <div className="space-y-3 pt-2">
            {charts.funnel.map((etapa: any, idx: number) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-gray-300 font-bold">{etapa.etapa}</span>
                  <span className="text-[#00ff88]">{etapa.valor.toLocaleString()} ({etapa.porcentagem})</span>
                </div>
                <div className="w-full h-3 bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full bg-gradient-to-r from-[#00d4ff] to-[#00ff88] rounded-full transition-all duration-500"
                    style={{ width: etapa.porcentagem }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gráfico 4: Donut por Modalidade */}
        <div className="bg-[#0b0c14] border border-white/10 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PieIcon size={16} className="text-[#9b59b6]" />
              Composição de Faturamento por Modalidade
            </h3>
            <p className="text-[11px] text-gray-400">Distribuição entre Passe Avulso e Planos Recorrentes</p>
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
                    <Cell key={`cell-${index}`} fill={entry.fill || '#00ff88'} />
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
      <div className="bg-[#0c0e17] border border-white/10 rounded-3xl p-6 space-y-6">
        
        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'users' ? 'bg-[#00ff88] text-black shadow-md' : 'text-gray-400 hover:text-white bg-white/5'
              }`}
            >
              👥 Usuários & VIP 1-Clique
            </button>
            <button
              onClick={() => setActiveTab('abandoned')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'abandoned' ? 'bg-amber-400 text-black shadow-md' : 'text-gray-400 hover:text-white bg-white/5'
              }`}
            >
              🛒 Carrinhos Abandonados PIX ({tools.abandoned_carts?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('webhooks')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'webhooks' ? 'bg-[#00d4ff] text-black shadow-md' : 'text-gray-400 hover:text-white bg-white/5'
              }`}
            >
              ⚡ Monitor de Webhooks
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === 'security' ? 'bg-red-400 text-black shadow-md' : 'text-gray-400 hover:text-white bg-white/5'
              }`}
            >
              🛡️ Logs de Segurança & Paywall
            </button>
          </div>
        </div>

        {/* TAB 1: GERENCIADOR DE USUÁRIOS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Gerenciamento de Contas e Liberação VIP</h3>
              <span className="text-xs text-gray-400">Use os botões de 1-clique para promover usuários instantaneamente</span>
            </div>
            <UsersTable />
          </div>
        )}

        {/* TAB 2: RECUPERAÇÃO DE CARRINHO ABANDONADO */}
        {activeTab === 'abandoned' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Recuperação de Cobranças PIX Pendentes</h3>
                <p className="text-xs text-gray-400">Abordagem comercial 1-clique via WhatsApp com copy personalizada</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase font-mono text-gray-500">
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
                      <td colSpan={5} className="p-6 text-center text-gray-500">
                        Nenhum carrinho pendente no momento.
                      </td>
                    </tr>
                  ) : (
                    tools.abandoned_carts?.map((cart: any) => (
                      <tr key={cart.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-white font-sans">{cart.user_name}</div>
                          <div className="text-[11px] text-gray-400">{cart.user_phone}</div>
                        </td>
                        <td className="p-3 text-gray-300">
                          {cart.tipo === 'single_project_unlock' ? 'Passe Projeto Avulso' : cart.tipo}
                        </td>
                        <td className="p-3 font-bold text-[#00ff88]">
                          R$ {Number(cart.valor).toFixed(2).replace('.', ',')}
                        </td>
                        <td className="p-3 text-gray-400">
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
              <h3 className="text-base font-bold text-white">Telemetria de Webhooks Recebidos</h3>
              <span className="text-xs text-gray-400">Histórico de pings HTTP do gateway Mercado Pago</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase font-mono text-gray-500">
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
                      <td colSpan={6} className="p-6 text-center text-gray-500">
                        Nenhum evento de webhook registrado recentemente.
                      </td>
                    </tr>
                  ) : (
                    tools.recent_webhooks?.map((wh: any, i: number) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="p-3 text-white uppercase">{wh.source}</td>
                        <td className="p-3 text-[#00d4ff]">{wh.event_type}</td>
                        <td className="p-3 text-gray-400">{wh.payment_id || 'N/A'}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-[#00ff88]/15 text-[#00ff88] font-bold">
                            200 OK
                          </span>
                        </td>
                        <td className="p-3 text-gray-400">{wh.latency_ms}ms</td>
                        <td className="p-3 text-gray-400">{new Date(wh.received_at).toLocaleTimeString('pt-BR')}</td>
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
              <h3 className="text-base font-bold text-white">Auditoria de Segurança & Tentativas de Invasão</h3>
              <span className="text-xs text-gray-400">Intercepções de download não autorizado e modificações de privilégio</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase font-mono text-gray-500">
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
                      <td colSpan={5} className="p-6 text-center text-gray-500">
                        Nenhum log de auditoria recente.
                      </td>
                    </tr>
                  ) : (
                    tools.security_audit_logs?.map((log: any, i: number) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="p-3 font-bold text-amber-400">{log.event_type}</td>
                        <td className="p-3 text-gray-400">{log.user_id || 'anon_request'}</td>
                        <td className="p-3 text-gray-400">{log.ip_address}</td>
                        <td className="p-3 text-gray-400">{new Date(log.created_at).toLocaleString('pt-BR')}</td>
                        <td className="p-3 text-gray-400 truncate max-w-xs">{JSON.stringify(log.payload)}</td>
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
