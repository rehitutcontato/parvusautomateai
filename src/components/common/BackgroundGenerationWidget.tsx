import React, { useState } from 'react';
import { Loader2, ArrowUpRight, Cpu, Layers, Sparkles, ChevronDown, ChevronUp, Zap } from 'lucide-react';

interface BackgroundGenerationWidgetProps {
  isGenerating: boolean;
  progress: number;
  currentMessage: string;
  generationType?: 'software' | 'iot';
  activeModel?: string;
  onReturnToBuild: () => void;
  isMainViewActive: boolean;
}

export function BackgroundGenerationWidget({
  isGenerating,
  progress,
  currentMessage,
  generationType = 'software',
  activeModel = 'Gemini 3.8 Flash / NVIDIA NIM',
  onReturnToBuild,
  isMainViewActive
}: BackgroundGenerationWidgetProps) {
  const [collapsed, setCollapsed] = useState(false);

  // If not generating, don't show widget
  if (!isGenerating) return null;

  // If user is already on the exact generation view and hasn't explicitly opened the widget, keep it compact
  const isElsewhere = !isMainViewActive;
  const isExpanded = !collapsed && isElsewhere;

  return (
    <div className="fixed bottom-12 right-6 z-[999] animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className={`backdrop-blur-xl border rounded-md shadow-[0_15px_50px_rgba(0,0,0,0.8)] transition-all overflow-hidden ${
        generationType === 'iot'
          ? 'bg-[var(--bg-1)]/95 border-[var(--fg-1)]/40 '
          : 'bg-[var(--bg-1)]/95 border-[var(--ok)]/40 '
      } ${!isExpanded ? 'w-auto' : 'w-80 sm:w-96'}`}>
        
        {/* Header / Bar */}
        <div className="p-3.5 flex items-center justify-between gap-3 border-b border-[var(--line-1)] bg-[var(--bg-2)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative">
              <div className={`w-3 h-3 rounded-full animate-pulse absolute inset-0 ${
                generationType === 'iot' ? 'bg-[var(--fg-1)]' : 'bg-[var(--ok)]'
              } opacity-75`} />
              <div className={`w-3 h-3 rounded-full ${
                generationType === 'iot' ? 'bg-[var(--fg-1)]' : 'bg-[var(--ok)]'
              }`} />
            </div>
            
            <div className="truncate">
              <span className="text-xs  font-black tracking-normal text-[var(--fg-1)] block leading-none">
                Geração em Segundo Plano
              </span>
              <span className={`text-xs font-mono ${
                generationType === 'iot' ? 'text-[var(--fg-1)]' : 'text-[var(--ok)]'
              }`}>
                {activeModel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-1 rounded hover:bg-[var(--bg-2)] transition-colors"
              title={collapsed ? 'Expandir' : 'Recolher'}
            >
              {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        {/* Body (when expanded) */}
        {isExpanded && (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--fg-2)] font-mono truncate pr-2 text-[11px]">
                {currentMessage || 'Processando pipeline de IA...'}
              </span>
              <span className={`font-mono font-black text-xs shrink-0 ${
                generationType === 'iot' ? 'text-[var(--fg-1)]' : 'text-[var(--ok)]'
              }`}>
                {progress}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-2 w-full bg-[var(--bg-2)] rounded-full overflow-hidden p-0.5 border border-[var(--line-1)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  generationType === 'iot'
                    ? 'bg-gradient-to-r from-[var(--fg-1)] to-[#0066ff]'
                    : 'bg-gradient-to-r from-[var(--ok)] to-[var(--fg-1)]'
                }`}
                style={{ width: `${Math.max(progress, 5)}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-xs text-[var(--fg-2)]">
                <Loader2 size={11} className="animate-spin text-[var(--fg-1)]" />
                <span>Navegue à vontade enquanto compila</span>
              </div>

              <button
                onClick={onReturnToBuild}
                className={`px-3 py-1.5 rounded-lg text-black font-extrabold text-xs  tracking-wider flex items-center gap-1 hover:scale-105 transition-all shadow-md ${
                  generationType === 'iot'
                    ? 'bg-[var(--fg-1)] hover:bg-[#38bdf8]'
                    : 'bg-[var(--ok)] hover:bg-[#34d399]'
                }`}
              >
                Ver Geração <ArrowUpRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
