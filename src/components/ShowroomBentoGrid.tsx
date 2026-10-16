import React, { useState, useEffect } from 'react';
import { 
  Cpu, Code2, Layers, Sparkles, Zap, ArrowRight, Eye, 
  Shield, CheckCircle2, Radio, Lock, Activity, RefreshCw, Terminal, ExternalLink
} from 'lucide-react';
import { CURATED_SHOWROOM_PROJECTS } from '../lib/showroomData';
import { apiUrl } from '../lib/apiConfig';
import { supabase } from '../lib/supabase';

export interface ShowroomBentoGridProps {
  userProjects?: any[];
  onSelectProject: (project: any, isShowroom: boolean) => void;
  onUpgradeClick: () => void;
  isFreePlan?: boolean;
}

export function ShowroomBentoGrid({
  userProjects = [],
  onSelectProject,
  onUpgradeClick,
  isFreePlan = false
}: ShowroomBentoGridProps) {
  const [showroomProjects, setShowroomProjects] = useState<any[]>(CURATED_SHOWROOM_PROJECTS);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'hardware' | 'software' | 'mine'>('all');

  const fetchShowroom = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl('/api/showroom'));
      if (res.ok) {
        const data = await res.json();
        if (data.projects && Array.isArray(data.projects) && data.projects.length > 0) {
          setShowroomProjects(data.projects);
          return;
        }
      }

      // Supabase fallback query if API route is unreachable
      if (supabase) {
        const { data: dbData } = await supabase
          .from('projects')
          .select('*')
          .eq('is_showroom', true);
        if (dbData && dbData.length > 0) {
          setShowroomProjects(dbData);
          return;
        }
      }

      setShowroomProjects(CURATED_SHOWROOM_PROJECTS);
    } catch {
      setShowroomProjects(CURATED_SHOWROOM_PROJECTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShowroom();

    const handleUpdate = () => {
      fetchShowroom();
    };

    window.addEventListener('parvus_showroom_updated', handleUpdate);
    return () => window.removeEventListener('parvus_showroom_updated', handleUpdate);
  }, []);

  // Merge projects according to active tab
  const filteredItems = React.useMemo(() => {
    const list: Array<{ item: any; isShowroom: boolean }> = [];

    if (activeFilter === 'mine') {
      userProjects.forEach(p => list.push({ item: p, isShowroom: false }));
      return list;
    }

    // Include showroom projects
    showroomProjects.forEach(p => {
      const tipo = (p.tipo || '').toUpperCase();
      if (activeFilter === 'hardware' && tipo !== 'HARDWARE' && tipo !== 'HIBRIDO') return;
      if (activeFilter === 'software' && tipo !== 'SOFTWARE') return;
      list.push({ item: p, isShowroom: true });
    });

    // If 'all', also append user's own projects
    if (activeFilter === 'all') {
      userProjects.forEach(p => list.push({ item: p, isShowroom: false }));
    }

    return list;
  }, [showroomProjects, userProjects, activeFilter]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      
      {/* CABEÇALHO DO SHOWROOM */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--pv-border-subtle)] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-subtle border border-[var(--pv-border-subtle)] text-[11px] font-mono text-[var(--pv-text-muted)] mb-3 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
            SHOWROOM OFICIAL • ENGENHARIA CIBER-FÍSICA
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[var(--pv-text-main)] tracking-tight font-display">
            Vitrine de Projetos & Topologias em Nós
          </h2>
          <p className="text-sm text-[var(--pv-text-muted)] mt-1 max-w-2xl font-light">
            Inspecione a arquitetura em tempo real, explore o código-fonte C++/Node.js completo, 
            interaja com o gêmeo digital no simulador e analise a telemetria ao vivo.
          </p>
        </div>

        {/* FILTROS RÁPIDOS */}
        <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-[var(--pv-border-subtle)] self-start md:self-auto shrink-0">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
              activeFilter === 'all' ? 'bg-[var(--pv-text-main)] text-[var(--pv-bg-app)] font-bold shadow-sm' : 'text-[var(--pv-text-muted)] hover:text-[var(--pv-text-main)]'
            }`}
          >
            Todos ({showroomProjects.length + userProjects.length})
          </button>
          <button
            onClick={() => setActiveFilter('hardware')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
              activeFilter === 'hardware' ? 'bg-[#00ff88] text-black font-bold shadow-sm' : 'text-[var(--pv-text-muted)] hover:text-[var(--pv-text-main)]'
            }`}
          >
            Hardware & IoT
          </button>
          <button
            onClick={() => setActiveFilter('software')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
              activeFilter === 'software' ? 'bg-[#00d4ff] text-black font-bold shadow-sm' : 'text-[var(--pv-text-muted)] hover:text-[var(--pv-text-main)]'
            }`}
          >
            Software
          </button>
          {userProjects.length > 0 && (
            <button
              onClick={() => setActiveFilter('mine')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                activeFilter === 'mine' ? 'bg-[var(--pv-text-main)] text-[var(--pv-bg-app)] font-bold shadow-sm' : 'text-[var(--pv-text-muted)] hover:text-[var(--pv-text-main)]'
              }`}
            >
              Meus Projetos ({userProjects.length})
            </button>
          )}
        </div>
      </div>

      {/* BENTO GRID DE PROJETOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map(({ item, isShowroom }, idx) => {
          const isHardware = (item.tipo || '').toUpperCase() === 'HARDWARE' || (item.tipo || '').toUpperCase() === 'HIBRIDO';
          const nodeCount = item.node_gerado?.flow_ast?.nodes?.length || (isHardware ? 7 : 4);
          const hasDigitalTwin = isHardware || !!item.iotProject || !!item.simulation_and_telemetry_contract;
          
          // Efeito de destaque no primeiro card para o layout Bento assimétrico
          const isFeatured = idx === 0 && filteredItems.length > 2;

          return (
            <div
              key={item.id || `proj_${idx}`}
              onClick={() => onSelectProject(item, isShowroom)}
              className={`group relative liquid-glass-elevated border border-[var(--pv-border-subtle)] hover:border-[var(--pv-border-prominent)] rounded-3xl p-6 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,0,0,0.1)] flex flex-col justify-between cursor-pointer overflow-hidden ${
                isFeatured ? 'md:col-span-2 bg-gradient-to-br from-white/[0.04] to-transparent' : 'bg-[var(--pv-card-bg)]'
              }`}
            >
              {/* Efeito Glow no Hover */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-white/[0.04] to-transparent rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform" />

              <div>
                {/* TOPO DO CARD: BADGES E STATUS */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isShowroom ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00ff88]/15 border border-[#00ff88]/30 text-[#00ff88] flex items-center gap-1">
                        <Sparkles size={11} />
                        VITRINE OFICIAL
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/10 border border-white/20 text-white flex items-center gap-1">
                        <CheckCircle2 size={11} />
                        MEU PROJETO
                      </span>
                    )}

                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.05] border border-white/10 text-zinc-300 uppercase">
                      {item.tipo || 'SOFTWARE'}
                    </span>

                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.03] text-zinc-400">
                      {item.complexidade || 'AVANÇADO'}
                    </span>
                  </div>

                  <div className="text-[10px] font-mono text-zinc-500">
                    {isShowroom ? 'MODO LEITURA' : 'PROPRIETÁRIO'}
                  </div>
                </div>

                {/* TÍTULO E DESCRIÇÃO */}
                <h3 className="text-lg font-bold text-[var(--pv-text-main)] group-hover:text-[#00ff88] transition-colors tracking-tight font-display mb-2">
                  {item.titulo}
                </h3>
                <p className="text-xs text-[var(--pv-text-muted)] line-clamp-2 leading-relaxed mb-6 font-light">
                  {item.problema || 'Sistema de automação com arquitetura distribuída, simulação e telemetria.'}
                </p>

                {/* METADADOS DA ARQUITETURA (BENTO PILLS) */}
                <div className="grid grid-cols-2 gap-2 mb-6 text-[11px] font-mono">
                  <div className="p-2.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] bg-black/[0.03] border border-[var(--pv-border-subtle)] flex items-center gap-2 text-[var(--pv-text-muted)]">
                    <Layers size={13} className="text-[#00ff88]" />
                    <span>{nodeCount} Nós de Fluxo</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] bg-black/[0.03] border border-[var(--pv-border-subtle)] flex items-center gap-2 text-[var(--pv-text-muted)]">
                    {hasDigitalTwin ? (
                      <>
                        <Cpu size={13} className="text-[#00d4ff]" />
                        <span>Gêmeo Digital</span>
                      </>
                    ) : (
                      <>
                        <Code2 size={13} className="text-purple-400" />
                        <span>API Node.js</span>
                      </>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] bg-black/[0.03] border border-[var(--pv-border-subtle)] flex items-center gap-2 text-[var(--pv-text-muted)]">
                    <Radio size={13} className="text-amber-400" />
                    <span>{isHardware ? 'Telemetria MQTT' : 'Event Stream'}</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] bg-black/[0.03] border border-[var(--pv-border-subtle)] flex items-center gap-2 text-[var(--pv-text-muted)]">
                    <Terminal size={13} className="text-[var(--pv-text-subtle)]" />
                    <span>C++ / JS Integral</span>
                  </div>
                </div>
              </div>

              {/* RODAPÉ DO CARD: AÇÃO DE INSPEÇÃO */}
              <div className="pt-4 border-t border-[var(--pv-border-subtle)] flex items-center justify-between mt-auto">
                <span className="text-xs font-mono text-[var(--pv-text-muted)] flex items-center gap-1.5 group-hover:text-[var(--pv-text-main)] transition-colors">
                  <Eye size={13} className="text-[#00ff88]" />
                  Inspecionar Arquitetura
                </span>
                <div className="w-8 h-8 rounded-full bg-white/5 dark:bg-white/5 bg-black/5 group-hover:bg-[#00ff88] group-hover:text-black text-[var(--pv-text-main)] flex items-center justify-center transition-all group-hover:translate-x-1">
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* BANNER DE CONVERSÃO INFERIOR (HIGH-CONTRAST PERSUASIVE RECTANGLE) */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-zinc-950 via-[#0a0f1d] to-zinc-950 border border-white/20 shadow-2xl overflow-hidden mt-8">
        {/* Glow de fundo */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#00ff88]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#00d4ff]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono text-[#00ff88]">
              <Zap size={12} fill="#00ff88" />
              ACESSO IMEDIATO A RECURSOS COMPLETOS
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight font-display">
              O que está esperando para construir seus próprios sistemas?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl font-light leading-relaxed">
              Compre já sua cota avulsa ou assine um plano completo e comece a construir seus sistemas, 
              firmwares ESP32 e hardwares hoje mesmo, com exportação completa de código e zero lock-in!
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-1 text-[11px] font-mono text-zinc-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-[#00ff88]" /> Liberação Imediata via PIX
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-[#00ff88]" /> Código 100% Proprietário
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-[#00ff88]" /> Simulação Física Sem Placa
              </span>
            </div>
          </div>

          {/* BOTÃO DE AÇÃO DIRETA */}
          <div className="shrink-0 w-full sm:w-auto">
            <button
              onClick={onUpgradeClick}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#00ff88] via-[#00e5a3] to-[#00d4ff] text-black font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(0,255,136,0.35)] hover:scale-105 active:scale-95 transition-all cursor-pointer font-mono"
            >
              <Sparkles size={16} fill="black" />
              <span>Ver Planos & Cotas Avulsas</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
