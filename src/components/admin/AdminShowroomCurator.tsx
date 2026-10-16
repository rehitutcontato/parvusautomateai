import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { apiUrl } from '../../lib/apiConfig';
import { 
  Sparkles, Eye, EyeOff, ChevronDown, RefreshCw, Cpu, Code2, 
  Layers, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, Star
} from 'lucide-react';
import { CURATED_SHOWROOM_PROJECTS } from '../../lib/showroomData';

interface AdminShowroomCuratorProps {
  onShowroomChanged?: () => void;
}

export function AdminShowroomCurator({ onShowroomChanged }: AdminShowroomCuratorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [activeShowroom, setActiveShowroom] = useState<any[]>([]);
  const [availableProjects, setAvailableProjects] = useState<any[]>([]);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
    }
    return headers;
  };

  const loadShowroomData = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(apiUrl('/api/admin/showroom-projects'), { headers });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setActiveShowroom(data.activeShowroom || []);
          setAvailableProjects(data.availableAdminProjects || []);
          setLoading(false);
          return;
        }
      }

      // Fallback direto via Supabase se o endpoint HTTP não responder
      if (supabase) {
        const { data: allProjs, error: sbErr } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });

        if (!sbErr && Array.isArray(allProjs)) {
          const active = allProjs.filter((p: any) => Boolean(p.is_showroom));
          const available = allProjs.filter((p: any) => !p.is_showroom);

          // Se a base remota ainda não tiver showroom, integra curated projects
          if (active.length === 0) {
            setActiveShowroom(CURATED_SHOWROOM_PROJECTS);
          } else {
            setActiveShowroom(active);
          }
          setAvailableProjects(available);
          setLoading(false);
          return;
        }
      }

      // Fallback offline / local
      setActiveShowroom(CURATED_SHOWROOM_PROJECTS);
      setAvailableProjects([]);
    } catch (err: any) {
      console.warn("Falha ao consultar projetos do showroom:", err);
      setActiveShowroom(CURATED_SHOWROOM_PROJECTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isExpanded) {
      loadShowroomData();
    }
  }, [isExpanded]);

  const handleToggleShowroom = async (projectId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setTogglingId(projectId);
    setError(null);
    setActionSuccess(null);

    // Atualização otimista imediata na interface
    if (newStatus) {
      const projectToPromote = availableProjects.find(p => p.id === projectId);
      if (projectToPromote) {
        setAvailableProjects(prev => prev.filter(p => p.id !== projectId));
        setActiveShowroom(prev => [{ ...projectToPromote, is_showroom: true }, ...prev]);
      }
    } else {
      const projectToRemove = activeShowroom.find(p => p.id === projectId);
      if (projectToRemove) {
        setActiveShowroom(prev => prev.filter(p => p.id !== projectId));
        setAvailableProjects(prev => [{ ...projectToRemove, is_showroom: false }, ...prev]);
      }
    }

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(apiUrl('/api/admin/toggle-showroom'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ projectId, isShowroom: newStatus })
      });

      if (!res.ok) {
        // Fallback direto via Supabase se o backend retornar erro
        if (supabase) {
          const { error: sbErr } = await supabase
            .from('projects')
            .update({ is_showroom: newStatus, updated_at: new Date().toISOString() })
            .eq('id', projectId);
          if (sbErr) throw sbErr;
        }
      }

      setActionSuccess(
        newStatus 
          ? "Projeto promovido ao Showroom! Usuários já podem inspecionar a arquitetura e gêmeo digital." 
          : "Projeto removido do Showroom com sucesso."
      );

      // Notifica o restante da aplicação para atualização em tempo real
      window.dispatchEvent(new Event('parvus_showroom_updated'));
      if (onShowroomChanged) onShowroomChanged();

      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      console.error("Erro ao atualizar status do Showroom:", err);
      setError("Falha ao sincronizar com o banco: " + (err.message || 'Erro desconhecido'));
      // Recarrega estado real do banco em caso de erro
      loadShowroomData();
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="bg-[#0c0e17] border border-white/10 hover:border-white/20 transition-all rounded-3xl overflow-hidden shadow-2xl">
      {/* HEADER RECOLHÍVEL (ACCORDION / GAVETA RETRÁTIL) */}
      <button
        onClick={() => setIsExpanded(prev => !prev)}
        className="w-full p-5 sm:p-6 flex items-center justify-between text-left cursor-pointer group hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00ff88]/20 to-[#00d4ff]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88] shadow-[0_0_20px_rgba(0,255,136,0.15)] group-hover:scale-105 transition-all">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded border border-[#00ff88]/20">
                Curadoria Dinâmica
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                {activeShowroom.length} {activeShowroom.length === 1 ? 'Projeto Ativo' : 'Projetos Ativos'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight mt-1">
              Vitrine de Demonstração (Showroom de Projetos)
            </h2>
            <p className="text-xs text-zinc-400 font-sans mt-0.5">
              Defina quais projetos e gêmeos digitais do administrador ficam visíveis para degustação dos usuários comuns.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
            {isExpanded ? 'Recolher Módulo' : 'Expandir Curadoria'}
          </span>
          <div className={`w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 transition-transform duration-300 ${isExpanded ? 'rotate-180 bg-white/10' : ''}`}>
            <ChevronDown size={18} />
          </div>
        </div>
      </button>

      {/* CONTEÚDO EXPANDIDO (DUAS COLUNAS: ATIVOS VS DISPONÍVEIS) */}
      {isExpanded && (
        <div className="p-6 pt-2 border-t border-white/10 space-y-5 animate-in fade-in duration-200">
          
          {/* Feedback messages */}
          {actionSuccess && (
            <div className="p-3.5 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{actionSuccess}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Subheader controls */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">
              Alterações aplicadas diretamente no banco de dados com atualização instantânea para os clientes (sem necessidade de deploy).
            </span>
            <button
              onClick={loadShowroomData}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white transition-all cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Recarregar</span>
            </button>
          </div>

          {/* DUAS COLUNAS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* COLUNA 1: ATIVOS NO SHOWROOM */}
            <div className="bg-[#08090d] border border-[#00ff88]/30 rounded-2xl p-4 sm:p-5 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88] animate-pulse"></div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Ativos no Showroom
                  </h3>
                </div>
                <span className="text-xs font-bold text-[#00ff88] bg-[#00ff88]/15 px-2.5 py-0.5 rounded-full font-mono">
                  {activeShowroom.length} na vitrine
                </span>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1 custom-scrollbar">
                {activeShowroom.length === 0 ? (
                  <div className="p-8 text-center text-zinc-500 text-xs font-mono border border-dashed border-white/10 rounded-xl">
                    Nenhum projeto ativo no showroom no momento. Promova projetos da coluna ao lado.
                  </div>
                ) : (
                  activeShowroom.map((project: any) => (
                    <div 
                      key={project.id} 
                      className="p-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 hover:border-[#00ff88]/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-[#00ff88]/15 text-[#00ff88] mt-0.5 shrink-0">
                          {project.tipo === 'HARDWARE' || project.tipo === 'HIBRIDO' ? <Cpu size={16} /> : <Code2 size={16} />}
                        </div>
                        <div className="truncate flex-1">
                          <div className="text-xs font-bold text-white truncate flex items-center gap-2">
                            {project.titulo}
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00ff88]/20 text-[#00ff88] font-mono uppercase font-bold shrink-0">
                              VISÍVEL
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-mono mt-1">
                            <span className="text-zinc-300 font-semibold">{project.tipo}</span>
                            <span>•</span>
                            <span className="text-[#00d4ff]">{project.complexidade || 'INTERMEDIARIO'}</span>
                            {project.preview_metadata?.platform && (
                              <>
                                <span>•</span>
                                <span className="text-amber-300">{project.preview_metadata.platform}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleShowroom(project.id, true)}
                        disabled={togglingId === project.id}
                        className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                        title="Remover este projeto da vitrine pública"
                      >
                        <EyeOff size={13} />
                        <span>Remover</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* COLUNA 2: DEMAIS PROJETOS DO BANCO (DISPONÍVEIS) */}
            <div className="bg-[#08090d] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-500"></div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Disponíveis para Promover
                  </h3>
                </div>
                <span className="text-xs font-bold text-zinc-400 bg-white/5 px-2.5 py-0.5 rounded-full font-mono">
                  {availableProjects.length} disponíveis
                </span>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1 custom-scrollbar">
                {availableProjects.length === 0 ? (
                  <div className="p-8 text-center text-zinc-500 text-xs font-mono border border-dashed border-white/10 rounded-xl">
                    Nenhum outro projeto disponível para promoção. Crie novos projetos ou eles já estão todos no Showroom.
                  </div>
                ) : (
                  availableProjects.map((project: any) => (
                    <div 
                      key={project.id} 
                      className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/20 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-white/5 text-zinc-400 mt-0.5 shrink-0">
                          {project.tipo === 'HARDWARE' || project.tipo === 'HIBRIDO' ? <Cpu size={16} /> : <Code2 size={16} />}
                        </div>
                        <div className="truncate flex-1">
                          <div className="text-xs font-bold text-zinc-200 truncate">
                            {project.titulo}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono mt-1">
                            <span>{project.tipo}</span>
                            <span>•</span>
                            <span>{project.complexidade || 'INTERMEDIARIO'}</span>
                            <span>•</span>
                            <span>{new Date(project.created_at || Date.now()).toLocaleDateString('pt-BR')}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleShowroom(project.id, false)}
                        disabled={togglingId === project.id}
                        className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-[#00ff88]/15 hover:bg-[#00ff88]/25 border border-[#00ff88]/40 text-[#00ff88] text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                        title="Promover este projeto para exibição pública no Showroom"
                      >
                        <Star size={13} fill="currentColor" />
                        <span>Promover</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
