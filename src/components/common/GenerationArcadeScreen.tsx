/**
 * ============================================================================
 * PARVUS INTELLIGENCE // ENTERPRISE INTERACTIVE GENERATION EXPERIENCE
 * Experiência Interativa de Espera de Padrão Enterprise
 * Paleta Oficial: Preto Obsidiana (#070A0F), Branco Puro (#FFFFFF) e Azul-Ardósia
 * 
 * Lado Esquerdo: Terminal de Telemetria de Engenharia em Tempo Real
 * Lado Direito: Simulador de Roteamento de Trilha de Alta Frequência (PCB Trace Router)
 * ============================================================================
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Terminal, Sparkles, Trophy, RotateCcw, 
  Volume2, VolumeX, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  Cpu, CheckCircle2, Zap, Layers, RefreshCw, Activity, ShieldCheck, Radio
} from 'lucide-react';

interface GenerationArcadeScreenProps {
  progress: number;
  logs: { message: string; status: 'pending' | 'done' | 'active' | 'error' }[];
  currentPhaseText?: string;
  projectType?: string;
  onCancel?: () => void;
}

// Tipos de componentes para o PCB Trace Router
type PcbComponentType = 'VCC' | 'CAPACITOR' | 'CRYSTAL' | 'GND';

interface PcbGridItem {
  x: number;
  y: number;
  type: PcbComponentType;
  label: string;
  valueText: string;
  mhzBonus: number;
}

export function GenerationArcadeScreen({
  progress,
  logs,
  currentPhaseText = 'Sintetizando arquitetura de hardware, firmware e contratos...',
  projectType = 'HARDWARE'
}: GenerationArcadeScreenProps) {
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Áudio sutil via Web Audio API
  const playClick = useCallback((freq = 520, duration = 0.04) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignora erro de áudio
    }
  }, [soundEnabled]);

  // Terminal de Telemetria: auto-scroll
  const terminalEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Logs sintéticos enriquecidos sincronizados com o progresso real
  const telemetryLogs = React.useMemo(() => {
    const defaultSteps = [
      { msg: '[REQUISITOS] Dissecando envelope operacional, ruído elétrico e condições de campo...', minP: 5 },
      { msg: '[PESQUISA] Avaliando catálogo de silício e matriz de imunidade eletromagnética...', minP: 18 },
      { msg: '[SILÍCIO] Eleita controladora com arquitetura determinística e pinout seguro...', minP: 32 },
      { msg: '[SENSORES] Especificando transdutores industriais (IP67/68, 4-20mA e loops de corrente)...', minP: 45 },
      { msg: '[POTÊNCIA] Calculando corrente de pico e dimensionando fonte chaveada (+35% headroom)...', minP: 60 },
      { msg: '[MEMÓRIA] Perfilando ocupação de SRAM estática e verificando limite de pilha/Flash...', minP: 72 },
      { msg: '[CONTRATOS] Validando contrato canônico JSON, barramentos I2C/SPI e pinagem CSV...', minP: 84 },
      { msg: '[SÍNTESE] Gerando PlatformIO, firmware C++ com failsafe e estudo industrial...', minP: 95 }
    ];

    const currentFormatted = (logs || []).map(l => l.message);
    const enriched = defaultSteps
      .filter(s => progress >= s.minP)
      .map(s => s.msg);

    // Mescla sem duplicatas
    const combined = Array.from(new Set([...currentFormatted, ...enriched]));
    return combined;
  }, [logs, progress]);

  // ==========================================================================
  // SIMULADOR DE ROTEAMENTO DE TRILHA DE ALTA FREQUÊNCIA (PCB TRACE ROUTER)
  // ==========================================================================
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Grid dimensions
  const GRID_COLS = 24;
  const GRID_ROWS = 18;
  const CELL_SIZE = 16; // 16x16 pixels por nó micrométrico

  // Game state
  const [clockMhz, setClockMhz] = useState(16);
  const [routedComponentsCount, setRoutedComponentsCount] = useState(0);
  const [efficiencyPct, setEfficiencyPct] = useState(99.4);
  const [drcError, setDrcError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const directionRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const traceSegmentsRef = useRef<Array<{ x: number; y: number }>>([
    { x: 5, y: 8 },
    { x: 4, y: 8 },
    { x: 3, y: 8 }
  ]);
  const activeComponentRef = useRef<PcbGridItem | null>(null);

  // Gera próximo componente na PCB
  const spawnComponent = useCallback((): PcbGridItem => {
    const types: Array<{ type: PcbComponentType; label: string; valueText: string; mhzBonus: number }> = [
      { type: 'CRYSTAL', label: 'XTAL', valueText: '40 MHz', mhzBonus: 32 },
      { type: 'CAPACITOR', label: 'C0402', valueText: '100 nF', mhzBonus: 12 },
      { type: 'VCC', label: 'VCC', valueText: '3.3V', mhzBonus: 16 },
      { type: 'GND', label: 'GND', valueText: '0V', mhzBonus: 8 }
    ];
    const picked = types[Math.floor(Math.random() * types.length)];
    
    // Posição aleatória longe das bordas imediatas
    const x = Math.floor(Math.random() * (GRID_COLS - 4)) + 2;
    const y = Math.floor(Math.random() * (GRID_ROWS - 4)) + 2;

    return {
      x,
      y,
      type: picked.type,
      label: picked.label,
      valueText: picked.valueText,
      mhzBonus: picked.mhzBonus
    };
  }, [GRID_COLS, GRID_ROWS]);

  const resetGame = useCallback(() => {
    directionRef.current = { x: 1, y: 0 };
    traceSegmentsRef.current = [
      { x: 6, y: 9 },
      { x: 5, y: 9 },
      { x: 4, y: 9 }
    ];
    activeComponentRef.current = spawnComponent();
    setClockMhz(16);
    setRoutedComponentsCount(0);
    setEfficiencyPct(99.4);
    setDrcError(null);
    setIsPlaying(true);
    playClick(440, 0.08);
  }, [spawnComponent, playClick]);

  // Inicializa o primeiro componente
  useEffect(() => {
    activeComponentRef.current = spawnComponent();
  }, [spawnComponent]);

  // Teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const cur = directionRef.current;
      if (['ArrowUp', 'KeyW'].includes(e.code) && cur.y === 0) {
        directionRef.current = { x: 0, y: -1 };
        e.preventDefault();
      } else if (['ArrowDown', 'KeyS'].includes(e.code) && cur.y === 0) {
        directionRef.current = { x: 0, y: 1 };
        e.preventDefault();
      } else if (['ArrowLeft', 'KeyA'].includes(e.code) && cur.x === 0) {
        directionRef.current = { x: -1, y: 0 };
        e.preventDefault();
      } else if (['ArrowRight', 'KeyD'].includes(e.code) && cur.x === 0) {
        directionRef.current = { x: 1, y: 0 };
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Loop de Animação e Renderização em Canvas
  useEffect(() => {
    let animationFrameId: number;
    let lastTickTime = performance.now();
    const TICK_INTERVAL = 110; // ms por avanço de nó

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gameLoop = (timestamp: number) => {
      // 1. Lógica do Jogo
      if (isPlaying && timestamp - lastTickTime >= TICK_INTERVAL) {
        lastTickTime = timestamp;

        const head = traceSegmentsRef.current[0];
        const dir = directionRef.current;
        const newHead = { x: head.x + dir.x, y: head.y + dir.y };

        // Colisão com bordas de isolamento
        if (newHead.x < 0 || newHead.x >= GRID_COLS || newHead.y < 0 || newHead.y >= GRID_ROWS) {
          setDrcError('VIOLAÇÃO DE DRC: Borda de isolamento da PCB atingida!');
          setIsPlaying(false);
          playClick(220, 0.15);
        } else if (traceSegmentsRef.current.some(s => s.x === newHead.x && s.y === newHead.y)) {
          // Colisão com a própria trilha
          setDrcError('CURTO-CIRCUITO: Cruzamento não-isolado de trilha condutora!');
          setIsPlaying(false);
          playClick(180, 0.18);
        } else {
          // Movimento bem-sucedido
          traceSegmentsRef.current.unshift(newHead);

          // Verifica se conectou o componente
          const target = activeComponentRef.current;
          if (target && newHead.x === target.x && newHead.y === target.y) {
            setClockMhz(prev => Math.min(prev + target.mhzBonus, 480));
            setRoutedComponentsCount(prev => prev + 1);
            setEfficiencyPct(prev => Number((Math.min(99.9, prev + 0.1)).toFixed(1)));
            activeComponentRef.current = spawnComponent();
            playClick(680 + target.mhzBonus * 6, 0.06);
          } else {
            // Remove cauda para manter tamanho proporcional
            traceSegmentsRef.current.pop();
          }
        }
      }

      // 2. Renderização Visual no Canvas (Micrometric PCB Surface)
      const w = canvas.width;
      const h = canvas.height;

      // Fundo Obsidiana profundo
      ctx.fillStyle = '#070A0F';
      ctx.fillRect(0, 0, w, h);

      // Grade micrométrica de circuito impresso (linhas finas de cobre escuro)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += CELL_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += CELL_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Marcadores Fiduciais (cantos da PCB industrial)
      const drawFiducial = (fx: number, fy: number) => {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.beginPath();
        ctx.arc(fx, fy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      };
      drawFiducial(8, 8);
      drawFiducial(w - 8, 8);
      drawFiducial(8, h - 8);
      drawFiducial(w - 8, h - 8);

      // Renderiza Componente Alvo
      const target = activeComponentRef.current;
      if (target) {
        const cx = target.x * CELL_SIZE + CELL_SIZE / 2;
        const cy = target.y * CELL_SIZE + CELL_SIZE / 2;

        // Glow pulsante do componente
        const pulse = 1 + Math.sin(timestamp / 120) * 0.15;
        const glowColor = target.type === 'CRYSTAL' ? '#38bdf8' :
                          target.type === 'VCC' ? '#34d399' :
                          target.type === 'CAPACITOR' ? '#f59e0b' : '#94a3b8';

        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 12 * pulse;

        // Pad de solda (cobre brilhante)
        ctx.fillStyle = glowColor;
        ctx.fillRect(target.x * CELL_SIZE + 2, target.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);

        // Núcleo branco puro
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Label do componente acima do pad
        ctx.shadowBlur = 0;
        ctx.fillStyle = glowColor;
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(target.label, cx, target.y * CELL_SIZE - 2);
      }

      // Renderiza Trilha Condutora (Luminous Copper Trace)
      const segments = traceSegmentsRef.current;
      if (segments.length > 0) {
        // Glow ciano-ardósia externo
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        segments.forEach((seg, i) => {
          const px = seg.x * CELL_SIZE + CELL_SIZE / 2;
          const py = seg.y * CELL_SIZE + CELL_SIZE / 2;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Núcleo condutor Branco Puro
        ctx.shadowBlur = 4;
        ctx.shadowColor = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Cabeça da trilha (ponta de roteamento ativa)
        const head = segments[0];
        const hx = head.x * CELL_SIZE + CELL_SIZE / 2;
        const hy = head.y * CELL_SIZE + CELL_SIZE / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(hx, hy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0; // Limpa shadow
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, spawnComponent, playClick, GRID_COLS, GRID_ROWS]);

  return (
    <div className="flex-1 w-full h-full flex flex-col p-3 sm:p-6 lg:p-8 overflow-y-auto relative z-20 bg-[#070A0F] text-zinc-100 font-sans selection:bg-[#38bdf8]/30">
      {/* Luz ambiente fria no fundo */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[300px] bg-[#38bdf8]/[0.03] blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[350px] bg-[#64748b]/[0.04] blur-[160px] pointer-events-none rounded-full" />

      {/* TOP BAR: Status de Síntese Enterprise & Barra com Shimmer */}
      <div className="w-full max-w-6xl mx-auto mb-5 rounded-2xl bg-[#0b1017] border border-white/10 p-4 sm:p-5 shadow-2xl relative">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-3.5 h-3.5 rounded-full bg-[#38bdf8] animate-ping absolute inset-0 opacity-75" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Auditor Chefe &amp; Síntese Industrial Autônoma
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/30">
                  {projectType}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-light mt-0.5 truncate max-w-md sm:max-w-xl">
                {currentPhaseText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                soundEnabled 
                  ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/40 shadow-sm' 
                  : 'bg-white/5 text-zinc-400 hover:text-white border border-white/10'
              }`}
              title={soundEnabled ? 'Silenciar Áudio' : 'Ativar Efeitos Sonoros'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight">
                {progress}%
              </span>
            </div>
          </div>
        </div>

        {/* Barra de Progresso Fria em Azul-Ardósia / Ciano */}
        <div className="h-2.5 w-full bg-[#070A0F] rounded-full overflow-hidden p-0.5 border border-white/10 relative">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-[#64748b] via-[#38bdf8] to-white transition-all duration-500 shadow-[0_0_12px_rgba(56,189,248,0.5)]"
            style={{ width: `${Math.max(progress, 6)}%` }}
          />
        </div>
      </div>

      {/* ÁREA INTEGRADA: DUPLO PAINEL ENTERPRISE (TELEMETRIA + SIMULADOR PCB) */}
      <div className="w-full max-w-6xl mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[500px]">
        
        {/* ÁREA 1: TERMINAL DE TELEMETRIA DE ENGENHARIA (LADO ESQUERDO, 5 colunas) */}
        <div className="lg:col-span-5 flex flex-col rounded-2xl bg-[#0b1017] border border-white/10 p-4 sm:p-5 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Terminal size={16} className="text-[#38bdf8]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                Telemetria de Engenharia
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              STREAM LIVE
            </div>
          </div>

          {/* Terminal log stream */}
          <div className="flex-1 overflow-y-auto space-y-2.5 font-mono text-[11px] leading-relaxed pr-1 custom-scrollbar">
            {telemetryLogs.map((logMsg, idx) => (
              <div key={idx} className="flex items-start gap-2 text-zinc-300 animate-in fade-in slide-in-from-left-2 duration-200">
                <span className="text-[#38bdf8] select-none">&gt;</span>
                <span className="break-words">{logMsg}</span>
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          {/* Rodapé do Terminal com Especificações Técnicas Ativas */}
          <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-[10px] font-mono text-zinc-400">
            <div className="p-1.5 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="block text-zinc-500 uppercase">Failsafe</span>
              <span className="text-emerald-400 font-bold">ATIVO</span>
            </div>
            <div className="p-1.5 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="block text-zinc-500 uppercase">WDT</span>
              <span className="text-[#38bdf8] font-bold">8.0s</span>
            </div>
            <div className="p-1.5 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="block text-zinc-500 uppercase">Contratos</span>
              <span className="text-white font-bold">SSOT 1:1</span>
            </div>
          </div>
        </div>

        {/* ÁREA 2: SIMULADOR DE ROTEAMENTO DE TRILHA DE ALTA FREQUÊNCIA (LADO DIREITO, 7 colunas) */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl bg-[#0b1017] border border-white/10 p-4 sm:p-5 shadow-2xl relative overflow-hidden">
          {/* Header do Simulador & Placar Técnico */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <Cpu size={16} className="text-[#38bdf8]" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                  PCB Trace Router
                </h3>
              </div>
              <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                Roteie as trilhas conectando componentes sem violar o isolamento
              </p>
            </div>

            {/* Placar Técnico em Tempo Real */}
            <div className="flex items-center gap-3 font-mono text-xs">
              <div className="px-2.5 py-1 rounded-lg bg-[#38bdf8]/10 border border-[#38bdf8]/30 text-[#38bdf8] flex items-center gap-1.5">
                <Zap size={13} />
                <span>Clock: <strong>{clockMhz} MHz</strong></span>
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-400" />
                <span>DRC: <strong>{efficiencyPct}%</strong></span>
              </div>
            </div>
          </div>

          {/* Canvas da PCB */}
          <div className="flex-1 flex flex-col items-center justify-center relative">
            <div className="relative rounded-xl overflow-hidden border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.8)]">
              <canvas
                ref={canvasRef}
                width={GRID_COLS * CELL_SIZE}
                height={GRID_ROWS * CELL_SIZE}
                className="block cursor-crosshair"
              />

              {/* Overlay de Violação de DRC */}
              {drcError && (
                <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center animate-in fade-in duration-200">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center mb-2">
                    <RotateCcw size={20} />
                  </div>
                  <h4 className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider mb-1">
                    {drcError}
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-mono mb-4">
                    Clock alcançado: {clockMhz} MHz | Componentes roteados: {routedComponentsCount}
                  </p>
                  <button
                    onClick={resetGame}
                    className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs tracking-wider uppercase hover:bg-zinc-200 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw size={14} /> Reiniciar Roteamento
                  </button>
                </div>
              )}
            </div>

            {/* Controles Virtuais de Direção para Touch/Mobile */}
            <div className="mt-3 flex items-center justify-between w-full max-w-sm px-2 text-[10px] font-mono text-zinc-500">
              <span className="hidden sm:inline">Use [Setas] ou [W/A/S/D]</span>
              
              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  onClick={() => { if (directionRef.current.x === 0) directionRef.current = { x: -1, y: 0 }; }}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10"
                >
                  <ArrowLeft size={14} />
                </button>
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => { if (directionRef.current.y === 0) directionRef.current = { x: 0, y: -1 }; }}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={() => { if (directionRef.current.y === 0) directionRef.current = { x: 0, y: 1 }; }}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
                <button
                  onClick={() => { if (directionRef.current.x === 0) directionRef.current = { x: 1, y: 0 }; }}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
