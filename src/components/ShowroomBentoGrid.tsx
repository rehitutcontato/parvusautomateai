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
            className={`px-3 py-1.5 rounded-md text-xs font-sans transition-all cursor-pointer ${
              activeFilter === 'all' ? 'bg-[var(--fg-1)] text-[var(--inverse-fg)] font-medium shadow-xs' : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
            }`}
          >
            Todos ({showroomProjects.length + userProjects.length})
          </button>
          <button
            onClick={() => setActiveFilter('hardware')}
            className={`px-3 py-1.5 rounded-md text-xs font-sans transition-all cursor-pointer ${
              activeFilter === 'hardware' ? 'bg-[var(--fg-1)] text-[var(--inverse-fg)] font-medium shadow-xs' : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
            }`}
          >
            Hardware & IoT
          </button>
          <button
            onClick={() => setActiveFilter('software')}
            className={`px-3 py-1.5 rounded-md text-xs font-sans transition-all cursor-pointer ${
              activeFilter === 'software' ? 'bg-[var(--fg-1)] text-[var(--inverse-fg)] font-medium shadow-xs' : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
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
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] flex items-center gap-1">
                        <Sparkles size={11} />
                        VITRINE OFICIAL
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-1)] flex items-center gap-1">
                        <CheckCircle2 size={11} />
                        MEU PROJETO
                      </span>
                    )}

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-3)] uppercase">
                      {item.tipo || 'SOFTWARE'}
                    </span>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-2)] text-[var(--fg-4)]">
                      {item.complexidade || 'AVANÇADO'}
                    </span>
                  </div>

                  <div className="text-[10px] font-mono text-[var(--fg-4)]">
                    {isShowroom ? 'MODO LEITURA' : 'PROPRIETÁRIO'}
                  </div>
                </div>

                {/* TÍTULO E DESCRIÇÃO */}
                <h3 className="text-base font-semibold text-[var(--fg-1)] group-hover:text-[var(--fg-1)] transition-colors tracking-tight font-sans mb-1.5">
                  {item.titulo}
                </h3>
                <p className="text-xs text-[var(--fg-3)] line-clamp-2 leading-relaxed mb-5 font-sans">
                  {item.problema || 'Sistema de automação com arquitetura distribuída, simulação e telemetria.'}
                </p>

                {/* METADADOS DA ARQUITETURA (BENTO PILLS) */}
                <div className="grid grid-cols-2 gap-2 mb-5 text-[11px] font-mono">
                  <div className="p-2 rounded bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center gap-2 text-[var(--fg-2)]">
                    <Layers size={13} className="text-[var(--fg-3)]" />
                    <span>{nodeCount} Nós</span>
                  </div>

                  <div className="p-2 rounded bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center gap-2 text-[var(--fg-2)]">
                    {hasDigitalTwin ? (
                      <>
                        <Cpu size={13} className="text-[var(--fg-3)]" />
                        <span>Gêmeo Digital</span>
                      </>
                    ) : (
                      <>
                        <Code2 size={13} className="text-[var(--fg-3)]" />
                        <span>API Node.js</span>
                      </>
                    )}
                  </div>

                  <div className="p-2 rounded bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center gap-2 text-[var(--fg-2)]">
                    <Radio size={13} className="text-[var(--fg-3)]" />
                    <span>{isHardware ? 'MQTT' : 'Event Stream'}</span>
                  </div>

                  <div className="p-2 rounded bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center gap-2 text-[var(--fg-2)]">
                    <Terminal size={13} className="text-[var(--fg-4)]" />
                    <span>C++ / JS</span>
                  </div>
                </div>
              </div>

              {/* RODAPÉ DO CARD: AÇÃO DE INSPEÇÃO */}
              <div className="pt-3 border-t border-[var(--line-1)] flex items-center justify-between mt-auto">
                <span className="text-xs font-sans text-[var(--fg-3)] flex items-center gap-1.5 group-hover:text-[var(--fg-1)] transition-colors">
                  <Eye size={13} />
                  Inspecionar
                </span>
                <div className="w-7 h-7 rounded-md bg-[var(--bg-2)] group-hover:bg-[var(--fg-1)] group-hover:text-[var(--inverse-fg)] text-[var(--fg-2)] flex items-center justify-center transition-all group-hover:translate-x-0.5">
                  <ArrowRight size={13} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* BANNER DE CONVERSÃO INFERIOR */}
      <div className="rounded-lg p-6 sm:p-8 bg-[var(--bg-1)] border border-[var(--line-1)] mt-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center lg:text-left">
            <h3 className="text-lg font-semibold text-[var(--fg-1)] tracking-tight font-sans">
              Construa seus próprios sistemas ciberfísicos
            </h3>
            <p className="text-xs text-[var(--fg-3)] max-w-2xl leading-relaxed font-sans">
              Compre sua cota avulsa ou assine um plano completo para sintetizar firmwares ESP32, 
              esquemas e painéis hoje mesmo, com exportação de código completa e zero lock-in.
            </p>
          </div>

          <div className="shrink-0 w-full sm:w-auto">
            <button
              onClick={onUpgradeClick}
              className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-[var(--fg-1)] text-[var(--inverse-fg)] font-medium text-xs tracking-tight flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer font-sans"
            >
              <span>Ver Planos & Cotas</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
