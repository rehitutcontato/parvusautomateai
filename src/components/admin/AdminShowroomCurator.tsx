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

      // Fallback offline / curated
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
        throw new Error("Falha ao atualizar showroom no servidor.");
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
    <div className="bg-[var(--bg-1)] border border-[var(--line-1)] hover:border-[var(--line-2)] transition-all rounded-lg overflow-hidden shadow-2xl">
      {/* HEADER RECOLHÍVEL (ACCORDION / GAVETA RETRÁTIL) */}
      <button
        onClick={() => setIsExpanded(prev => !prev)}
        className="w-full p-5 sm:p-6 flex items-center justify-between text-left cursor-pointer group hover:bg-[var(--bg-2)] transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-md bg-gradient-to-br from-[var(--ok)]/20 to-[var(--fg-1)]/10 border border-[var(--ok)]/30 flex items-center justify-center text-[var(--ok)]  group-hover:scale-105 transition-all">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold  tracking-normal text-[var(--ok)] bg-[var(--ok)]/10 px-2 py-0.5 rounded border border-[var(--ok)]/20">
                Curadoria Dinâmica
              </span>
              <span className="text-xs text-[var(--fg-2)] font-mono">
                {activeShowroom.length} {activeShowroom.length === 1 ? 'Projeto Ativo' : 'Projetos Ativos'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-[var(--fg-1)] tracking-tight mt-1">
              Vitrine de Demonstração (Showroom de Projetos)
            </h2>
            <p className="text-xs text-[var(--fg-2)] font-sans mt-0.5">
              Defina quais projetos e gêmeos digitais do administrador ficam visíveis para degustação dos usuários comuns.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[var(--fg-2)] hidden sm:inline">
            {isExpanded ? 'Recolher Módulo' : 'Expandir Curadoria'}
          </span>
          <div className={`w-8 h-8 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-2)] transition-transform duration-300 ${isExpanded ? 'rotate-180 bg-[var(--bg-3)]' : ''}`}>
            <ChevronDown size={18} />
          </div>
        </div>
      </button>

      {/* CONTEÚDO EXPANDIDO (DUAS COLUNAS: ATIVOS VS DISPONÍVEIS) */}
      {isExpanded && (
        <div className="p-6 pt-2 border-t border-[var(--line-1)] space-y-5 animate-in fade-in duration-200">
          
          {/* Feedback messages */}
          {actionSuccess && (
            <div className="p-3.5 rounded-xl bg-[var(--ok)]/10 border border-[var(--ok)]/30 text-[var(--ok)] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{actionSuccess}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] text-xs font-mono flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Subheader controls */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--fg-2)]">
              Alterações aplicadas diretamente no banco de dados com atualização instantânea para os clientes (sem necessidade de deploy).
            </span>
            <button
              onClick={loadShowroomData}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-2)] hover:bg-[var(--bg-3)] border border-[var(--line-1)] text-xs font-mono text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-all cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Recarregar</span>
            </button>
          </div>

          {/* DUAS COLUNAS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* COLUNA 1: ATIVOS NO SHOWROOM */}
            <div className="bg-[var(--bg-1)] border border-[var(--ok)]/30 rounded-md p-4 sm:p-5 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--line-1)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[var(--ok)]  animate-pulse"></div>
                  <h3 className="text-sm font-bold text-[var(--fg-1)]  tracking-wider font-mono">
                    Ativos no Showroom
                  </h3>
                </div>
                <span className="text-xs font-bold text-[var(--ok)] bg-[var(--ok)]/15 px-2.5 py-0.5 rounded-full font-mono">
                  {activeShowroom.length} na vitrine
                </span>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1 custom-scrollbar">
                {activeShowroom.length === 0 ? (
                  <div className="p-8 text-center text-[var(--fg-3)] text-xs font-mono border border-dashed border-[var(--line-1)] rounded-xl">
                    Nenhum projeto ativo no showroom no momento. Promova projetos da coluna ao lado.
                  </div>
                ) : (
                  activeShowroom.map((project: any) => (
                    <div 
                      key={project.id} 
                      className="p-4 rounded-xl bg-[var(--bg-2)] hover:bg-[var(--bg-2)] border border-[var(--line-1)] hover:border-[var(--ok)]/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-[var(--ok)]/15 text-[var(--ok)] mt-0.5 shrink-0">
                          {project.tipo === 'HARDWARE' || project.tipo === 'HIBRIDO' ? <Cpu size={16} /> : <Code2 size={16} />}
                        </div>
                        <div className="truncate flex-1">
                          <div className="text-xs font-bold text-[var(--fg-1)] truncate flex items-center gap-2">
                            {project.titulo}
                            <span className="text-xs px-1.5 py-0.2 rounded bg-[var(--ok)]/20 text-[var(--ok)] font-mono  font-bold shrink-0">
                              VISÍVEL
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[var(--fg-2)] font-mono mt-1">
                            <span className="text-[var(--fg-2)] font-semibold">{project.tipo}</span>
                            <span>•</span>
                            <span className="text-[var(--fg-1)]">{project.complexidade || 'INTERMEDIARIO'}</span>
                            {project.preview_metadata?.platform && (
                              <>
                                <span>•</span>
                                <span className="text-[var(--warn)]">{project.preview_metadata.platform}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleShowroom(project.id, true)}
                        disabled={togglingId === project.id}
                        className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-[var(--err-bg)] hover:bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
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
            <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-4 sm:p-5 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--line-1)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-zinc-500"></div>
                  <h3 className="text-sm font-bold text-[var(--fg-1)]  tracking-wider font-mono">
                    Disponíveis para Promover
                  </h3>
                </div>
                <span className="text-xs font-bold text-[var(--fg-2)] bg-[var(--bg-2)] px-2.5 py-0.5 rounded-full font-mono">
                  {availableProjects.length} disponíveis
                </span>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1 custom-scrollbar">
                {availableProjects.length === 0 ? (
                  <div className="p-8 text-center text-[var(--fg-3)] text-xs font-mono border border-dashed border-[var(--line-1)] rounded-xl">
                    Nenhum outro projeto disponível para promoção. Crie novos projetos ou eles já estão todos no Showroom.
                  </div>
                ) : (
                  availableProjects.map((project: any) => (
                    <div 
                      key={project.id} 
                      className="p-4 rounded-xl bg-[var(--bg-2)] hover:bg-white/[0.04] border border-[var(--line-1)] hover:border-[var(--line-2)] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-[var(--bg-2)] text-[var(--fg-2)] mt-0.5 shrink-0">
                          {project.tipo === 'HARDWARE' || project.tipo === 'HIBRIDO' ? <Cpu size={16} /> : <Code2 size={16} />}
                        </div>
                        <div className="truncate flex-1">
                          <div className="text-xs font-bold text-[var(--fg-1)] truncate">
                            {project.titulo}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[var(--fg-3)] font-mono mt-1">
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
                        className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-[var(--ok)]/15 hover:bg-[var(--ok)]/25 border border-[var(--ok)]/40 text-[var(--ok)] text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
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
