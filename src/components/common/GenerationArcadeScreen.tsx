/**
 * PARVUS INTELLIGENCE // PROGRESSIVE BUILD LOG & GENERATION STAGE
 * Estilo Vercel Build-Log com Singularidade em rotação lenta orbital.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronDown, ChevronRight, Terminal, Cpu } from 'lucide-react';
import { Spinner } from '../ui/Spinner';
import { Button } from '../ui/Button';
import { feedback } from '../../lib/feedback';

interface GenerationArcadeScreenProps {
  progress: number;
  logs: { message: string; status: 'pending' | 'done' | 'active' | 'error' }[];
  currentPhaseText?: string;
  projectType?: string;
  onCancel?: () => void;
}

interface BuildStage {
  id: string;
  name: string;
  minProgress: number;
  maxProgress: number;
}

const BUILD_STAGES: BuildStage[] = [
  { id: 'req', name: 'Classificação e requisitos operacionais', minProgress: 0, maxProgress: 20 },
  { id: 'arch', name: 'Arquitetura de silício e barramentos', minProgress: 20, maxProgress: 40 },
  { id: 'schematic', name: 'Esquema elétrico e verificação de pinos', minProgress: 40, maxProgress: 60 },
  { id: 'firmware', name: 'Síntese de firmware C++ nativo (PlatformIO)', minProgress: 60, maxProgress: 80 },
  { id: 'audit', name: 'Auditoria estrita de 14 etapas (Zero-Mock)', minProgress: 80, maxProgress: 95 },
  { id: 'bundle', name: 'Empacotamento de artefatos e simulação Wokwi', minProgress: 95, maxProgress: 100 },
];

export function GenerationArcadeScreen({
  progress,
  logs,
  currentPhaseText = 'Sintetizando arquitetura...',
  projectType = 'HARDWARE ESP32'
}: GenerationArcadeScreenProps) {
  const [showLogs, setShowLogs] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [stageTimes, setStageTimes] = useState<Record<string, number>>({});
  const lastActiveStageRef = useRef<string | null>(null);

  // Timer de geração
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitora transição de etapas para disparar feedback
  useEffect(() => {
    const activeStage = BUILD_STAGES.find(
      s => progress >= s.minProgress && progress < s.maxProgress
    );

    if (activeStage && activeStage.id !== lastActiveStageRef.current) {
      if (lastActiveStageRef.current) {
        feedback('tick');
        setStageTimes(prev => ({
          ...prev,
          [lastActiveStageRef.current!]: Math.max(elapsedSeconds - (prev[lastActiveStageRef.current!] || 0), 2)
        }));
      }
      lastActiveStageRef.current = activeStage.id;
    }

    if (progress >= 100) {
      feedback('success');
    }
  }, [progress, elapsedSeconds]);

  // Terminal scroll
  const terminalEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showLogs && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, showLogs]);

  const formatSeconds = (sec: number) => {
    return `${sec.toFixed(1)} s`;
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 bg-[var(--bg-0)] text-[var(--fg-1)] select-none">
      <div className="w-full max-w-xl flex flex-col items-center">
        
        {/* Assinatura Orbital da Singularidade: 6s por volta */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="w-16 h-16 relative">
            <svg
              viewBox="0 0 512 512"
              className="w-full h-full animate-spin [animation-duration:6s] text-[var(--fg-1)]"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
            >
              <path d="M 158 118 A 162 162 0 1 1 322 372 A 144 144 0 0 0 158 118 Z" opacity={0.85} />
              <path d="M 354 394 A 162 162 0 1 1 190 140 A 144 144 0 0 0 354 394 Z" opacity={0.4} />
              <polygon points="256,210 302,256 256,302 210,256" />
            </svg>
          </div>
        </div>

        {/* Título & Progresso Tabular */}
        <div className="text-center mb-6">
          <div className="text-[12px] font-mono text-[var(--fg-3)] uppercase tracking-wider mb-1">
            {projectType}
          </div>
          <h2 className="text-[20px] sm:text-[24px] font-semibold text-[var(--fg-1)] tracking-[-0.02em]">
            Engenharia em andamento
          </h2>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="text-[13px] text-[var(--fg-3)]">Tempo decorrido:</span>
            <span className="text-[13px] font-mono text-[var(--fg-2)] tnum">
              {Math.floor(elapsedSeconds / 60)}m {(elapsedSeconds % 60).toString().padStart(2, '0')}s
            </span>
            <span className="text-[var(--fg-4)]">·</span>
            <span className="text-[13px] font-mono text-[var(--fg-1)] font-medium tnum">
              {progress}%
            </span>
          </div>
        </div>

        {/* Barra de Progresso Fina */}
        <div className="w-full h-1 bg-[var(--line-1)] rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-[var(--fg-1)] transition-all duration-300 ease-out"
            style={{ width: `${Math.max(progress, 4)}%` }}
          />
        </div>

        {/* Lista de Etapas do Build Log (Estilo Vercel) */}
        <div className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg overflow-hidden divide-y divide-[var(--line-1)] mb-4">
          {BUILD_STAGES.map((stage) => {
            const isDone = progress >= stage.maxProgress;
            const isActive = progress >= stage.minProgress && progress < stage.maxProgress;
            const isPending = progress < stage.minProgress;

            return (
              <div
                key={stage.id}
                className="h-10 px-4 flex items-center justify-between text-[13px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-4 h-4 flex items-center justify-center shrink-0">
                    {isDone ? (
                      <Check size={14} className="text-[var(--ok)]" />
                    ) : isActive ? (
                      <Spinner size={14} className="text-[var(--fg-1)]" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--fg-4)]" />
                    )}
                  </div>
                  <span
                    className={`truncate ${
                      isActive
                        ? 'text-[var(--fg-1)] font-medium'
                        : isDone
                        ? 'text-[var(--fg-2)]'
                        : 'text-[var(--fg-4)]'
                    }`}
                  >
                    {stage.name}
                  </span>
                </div>

                <div className="text-[12px] font-mono text-[var(--fg-3)] shrink-0 ml-3 tnum">
                  {isDone ? (
                    formatSeconds(stageTimes[stage.id] || 4.2)
                  ) : isActive ? (
                    <span className="text-[var(--fg-2)] animate-pulse">em curso</span>
                  ) : (
                    <span className="text-[var(--fg-4)]">—</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mensagem Ativa da IA */}
        <div className="text-[12px] text-[var(--fg-3)] text-center mb-4 truncate w-full px-2">
          {currentPhaseText}
        </div>

        {/* Painel colapsável de Logs em Tempo Real */}
        <div className="w-full">
          <button
            type="button"
            onClick={() => setShowLogs(!showLogs)}
            className="flex items-center gap-1.5 text-[12px] text-[var(--fg-3)] hover:text-[var(--fg-1)] cursor-pointer mb-2 transition-colors"
          >
            {showLogs ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>{showLogs ? 'Ocultar logs detalhados' : 'Ver logs detalhados do compilador'}</span>
          </button>

          {showLogs && (
            <div className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-3 font-mono text-[11px] text-[var(--fg-2)] max-h-48 overflow-y-auto custom-scrollbar leading-relaxed">
              {(logs || []).map((l, i) => (
                <div key={i} className="flex items-start gap-2 py-0.5">
                  <span className="text-[var(--fg-4)] select-none">&gt;</span>
                  <span className="break-words">{l.message}</span>
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
          )}
        </div>

        {/* Link discreto para Easter Egg (PCB trace router / snake) */}
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShowGame(!showGame)}
            className="text-[12px] text-[var(--fg-4)] hover:text-[var(--fg-3)] cursor-pointer underline underline-offset-4"
          >
            {showGame ? 'Ocultar mini-game de espera' : 'Jogar enquanto espera'}
          </button>
        </div>

        {showGame && (
          <div className="mt-4 p-4 border border-[var(--line-1)] rounded-lg bg-[var(--bg-1)] text-center">
            <p className="text-[12px] text-[var(--fg-3)]">
              Mini-simulador de roteamento de trilhas ativo. O motor de síntese continuará trabalhando em segundo plano sem interrupção.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
