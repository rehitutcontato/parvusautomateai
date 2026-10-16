import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Gamepad2, Terminal, Sparkles, Trophy, RotateCcw, 
  Volume2, VolumeX, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  Cpu, CheckCircle2, Play, Pause, Flame, Zap, Layers, RefreshCw
} from 'lucide-react';

interface GenerationArcadeScreenProps {
  progress: number;
  logs: { message: string; status: 'pending' | 'done' | 'active' | 'error' }[];
  currentPhaseText?: string;
  projectType?: string;
  onCancel?: () => void;
}

type ActiveGame = 'snake' | 'pong' | 'reflex' | 'logs';

export function GenerationArcadeScreen({
  progress,
  logs,
  currentPhaseText = 'Sintetizando arquitetura de software e hardware...',
  projectType = 'SOFTWARE'
}: GenerationArcadeScreenProps) {
  const [activeTab, setActiveTab] = useState<ActiveGame>('snake');
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Web Audio subtle sound effects
  const playBeep = useCallback((freq = 440, type: OscillatorType = 'sine', duration = 0.08) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio fallback silencioso
    }
  }, [soundEnabled]);

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center justify-between p-3 sm:p-6 lg:p-8 overflow-y-auto relative z-20">
      {/* Background radial atmosphere */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[300px] bg-cyan-500/10 blur-[130px] pointer-events-none rounded-full" />

      {/* TOP HEADER: Status do Compilador & Barra de Progresso Apple-Style */}
      <div className="w-full max-w-4xl liquid-glass rounded-2xl p-4 sm:p-5 shadow-2xl relative mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 animate-ping absolute inset-0 opacity-75" />
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Compilação Neural em Andamento
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {projectType}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5 truncate max-w-md">
                {currentPhaseText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                soundEnabled 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm' 
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
              }`}
              title={soundEnabled ? 'Silenciar Jogos' : 'Ativar Efeitos Sonoros'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <div className="text-right">
              <span className="text-xl sm:text-2xl font-black font-mono text-emerald-400 tracking-tight">
                {progress}%
              </span>
            </div>
          </div>
        </div>

        {/* Barra de Progresso Fluida com Ondas Shimmer */}
        <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden p-0.5 border border-white/10 relative">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 animate-shimmer transition-all duration-500 shadow-[0_0_15px_rgba(52,211,153,0.5)]"
            style={{ width: `${Math.max(progress, 8)}%` }}
          />
        </div>

        {/* Estágios da Geração */}
        <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-white/5 text-[10px] font-mono text-gray-400">
          <div className={`flex items-center gap-1.5 ${progress >= 20 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${progress >= 20 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="hidden sm:inline">1. Arquitetura</span>
          </div>
          <div className={`flex items-center gap-1.5 ${progress >= 50 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${progress >= 50 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="hidden sm:inline">2. Frontend SPA</span>
          </div>
          <div className={`flex items-center gap-1.5 ${progress >= 75 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${progress >= 75 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="hidden sm:inline">3. Backend & SQL</span>
          </div>
          <div className={`flex items-center gap-1.5 ${progress >= 95 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${progress >= 95 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="hidden sm:inline">4. Hardware / ZIP</span>
          </div>
        </div>
      </div>

      {/* CENTER: ARCADE CONTAINER & GAME SELECTOR */}
      <div className="w-full max-w-4xl flex-1 flex flex-col liquid-glass-elevated rounded-3xl p-4 sm:p-6 shadow-2xl relative min-h-[460px]">
        {/* Navegação entre Jogos & Terminal */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 mb-4">
          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('snake')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'snake'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Gamepad2 size={14} />
              <span>Cyber Snake</span>
            </button>

            <button
              onClick={() => setActiveTab('pong')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'pong'
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Zap size={14} />
              <span>Quantum Pong</span>
            </button>

            <button
              onClick={() => setActiveTab('reflex')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'reflex'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Flame size={14} />
              <span>Circuit Reflex</span>
            </button>
          </div>

          <button
            onClick={() => setActiveTab(activeTab === 'logs' ? 'snake' : 'logs')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-white/15 text-white border border-white/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-white/5'
            }`}
          >
            <Terminal size={14} />
            <span>{activeTab === 'logs' ? 'Voltar aos Jogos' : 'Ver Terminal de Logs'}</span>
          </button>
        </div>

        {/* ÁREA DE RENDERIZAÇÃO DO CONTEÚDO ATIVO */}
        <div className="flex-1 flex flex-col items-center justify-center relative min-h-0">
          {activeTab === 'snake' && (
            <SnakeMiniGame playBeep={playBeep} />
          )}

          {activeTab === 'pong' && (
            <PongMiniGame playBeep={playBeep} />
          )}

          {activeTab === 'reflex' && (
            <ReflexMiniGame playBeep={playBeep} />
          )}

          {activeTab === 'logs' && (
            <LogsTerminalView logs={logs} progress={progress} />
          )}
        </div>
      </div>

      {/* FOOTER ADVISORY */}
      <div className="mt-4 text-center">
        <p className="text-[11px] text-gray-500 font-sans flex items-center justify-center gap-2">
          <Sparkles size={13} className="text-emerald-400" />
          <span>Aproveite para bater seu recorde enquanto os agentes de IA estruturam seu projeto. Zero bloqueio!</span>
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 1. MINI GAME: CYBER SNAKE (Cobrinha Neo-Minimalista)
// ============================================================================
function SnakeMiniGame({ playBeep }: { playBeep: (freq?: number, type?: OscillatorType, duration?: number) => void }) {
  const CANVAS_SIZE = 300;
  const GRID_COUNT = 15;
  const CELL_SIZE = CANVAS_SIZE / GRID_COUNT;

  const [snake, setSnake] = useState<{ x: number; y: number }[]>([
    { x: 7, y: 7 },
    { x: 7, y: 8 },
    { x: 7, y: 9 }
  ]);
  const [food, setFood] = useState<{ x: number; y: number }>({ x: 3, y: 3 });
  const [direction, setDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('UP');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return parseInt(localStorage.getItem('parvus_snake_record') || '0', 10);
    } catch {
      return 0;
    }
  });
  const [isPlaying, setIsPlaying] = useState(true);

  const directionRef = useRef(direction);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: { x: number; y: number }[]) => {
    let newFood: { x: number; y: number };
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_COUNT),
        y: Math.floor(Math.random() * GRID_COUNT)
      };
      const onSnake = currentSnake.some(seg => seg.x === newFood.x && seg.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    const initialSnake = [
      { x: 7, y: 7 },
      { x: 7, y: 8 },
      { x: 7, y: 9 }
    ];
    setSnake(initialSnake);
    setDirection('UP');
    setFood(generateFood(initialSnake));
    setIsGameOver(false);
    setScore(0);
    setIsPlaying(true);
    playBeep(600, 'sine', 0.1);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW'].includes(e.code) && directionRef.current !== 'DOWN') {
        e.preventDefault();
        setDirection('UP');
      } else if (['ArrowDown', 'KeyS'].includes(e.code) && directionRef.current !== 'UP') {
        e.preventDefault();
        setDirection('DOWN');
      } else if (['ArrowLeft', 'KeyA'].includes(e.code) && directionRef.current !== 'RIGHT') {
        e.preventDefault();
        setDirection('LEFT');
      } else if (['ArrowRight', 'KeyD'].includes(e.code) && directionRef.current !== 'LEFT') {
        e.preventDefault();
        setDirection('RIGHT');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Main game loop
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const interval = setInterval(() => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        const currentDir = directionRef.current;

        if (currentDir === 'UP') head.y -= 1;
        if (currentDir === 'DOWN') head.y += 1;
        if (currentDir === 'LEFT') head.x -= 1;
        if (currentDir === 'RIGHT') head.x += 1;

        // Wrap around borders smoothly (modo zen moderno)
        if (head.x < 0) head.x = GRID_COUNT - 1;
        if (head.x >= GRID_COUNT) head.x = 0;
        if (head.y < 0) head.y = GRID_COUNT - 1;
        if (head.y >= GRID_COUNT) head.y = 0;

        // Check self-collision
        const hitSelf = prevSnake.some((seg, idx) => idx > 0 && seg.x === head.x && seg.y === head.y);
        if (hitSelf) {
          setIsGameOver(true);
          playBeep(200, 'sawtooth', 0.25);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check food collision
        if (head.x === food.x && head.y === food.y) {
          setScore(s => {
            const nextScore = s + 10;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              localStorage.setItem('parvus_snake_record', String(nextScore));
            }
            return nextScore;
          });
          playBeep(880, 'sine', 0.08);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, 130);

    return () => clearInterval(interval);
  }, [isPlaying, isGameOver, food, highScore, generateFood, playBeep]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Placar e controles rápidos */}
      <div className="flex items-center justify-between w-full max-w-[320px] px-2 text-xs font-mono">
        <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
          <span>PONTOS:</span>
          <span className="text-white text-sm">{score}</span>
        </div>
        <div className="flex items-center gap-1.5 text-amber-400 font-bold">
          <Trophy size={13} />
          <span>RECORDE:</span>
          <span className="text-white text-sm">{highScore}</span>
        </div>
        <button
          onClick={resetGame}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
          title="Reiniciar Jogo"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Grade do Jogo (Canvas SVG Interativo) */}
      <div className="relative w-[300px] h-[300px] bg-[#06080d] border border-emerald-500/30 rounded-2xl p-1 shadow-[0_0_30px_rgba(16,185,129,0.15)] overflow-hidden">
        {/* Grid lines sutis */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px]" />

        {/* Comida */}
        <div 
          className="absolute w-[18px] h-[18px] rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-pulse flex items-center justify-center transition-all duration-75"
          style={{
            left: `${food.x * CELL_SIZE + 1}px`,
            top: `${food.y * CELL_SIZE + 1}px`
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
        </div>

        {/* Corpo da Cobrinha */}
        {snake.map((seg, i) => (
          <div
            key={i}
            className={`absolute w-[18px] h-[18px] rounded-md transition-all duration-75 ${
              i === 0
                ? 'bg-emerald-400 shadow-[0_0_14px_#34d399] z-10'
                : 'bg-emerald-600/80'
            }`}
            style={{
              left: `${seg.x * CELL_SIZE + 1}px`,
              top: `${seg.y * CELL_SIZE + 1}px`
            }}
          />
        ))}

        {/* Overlay de Fim de Jogo */}
        {isGameOver && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-20 animate-in fade-in">
            <span className="text-rose-400 font-mono font-black text-sm uppercase tracking-wider">
              Circuito Interrompido!
            </span>
            <span className="text-xs text-gray-400">Pontuação Final: {score}</span>
            <button
              onClick={resetGame}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} /> Jogar Novamente
            </button>
          </div>
        )}
      </div>

      {/* Controles Táteis Virtuais para Mobile & Tablet */}
      <div className="grid grid-cols-3 gap-1.5 w-[160px] pt-1">
        <div />
        <button
          onClick={() => directionRef.current !== 'DOWN' && setDirection('UP')}
          className="p-2.5 rounded-xl bg-white/10 active:bg-emerald-500/30 text-white flex items-center justify-center cursor-pointer border border-white/10"
        >
          <ArrowUp size={16} />
        </button>
        <div />
        <button
          onClick={() => directionRef.current !== 'RIGHT' && setDirection('LEFT')}
          className="p-2.5 rounded-xl bg-white/10 active:bg-emerald-500/30 text-white flex items-center justify-center cursor-pointer border border-white/10"
        >
          <ArrowLeft size={16} />
        </button>
        <button
          onClick={() => directionRef.current !== 'UP' && setDirection('DOWN')}
          className="p-2.5 rounded-xl bg-white/10 active:bg-emerald-500/30 text-white flex items-center justify-center cursor-pointer border border-white/10"
        >
          <ArrowDown size={16} />
        </button>
        <button
          onClick={() => directionRef.current !== 'LEFT' && setDirection('RIGHT')}
          className="p-2.5 rounded-xl bg-white/10 active:bg-emerald-500/30 text-white flex items-center justify-center cursor-pointer border border-white/10"
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 2. MINI GAME: QUANTUM PONG (Arcade Paddle Minimalista vs IA)
// ============================================================================
function PongMiniGame({ playBeep }: { playBeep: (freq?: number, type?: OscillatorType, duration?: number) => void }) {
  const WIDTH = 320;
  const HEIGHT = 260;
  const PADDLE_HEIGHT = 50;
  const PADDLE_WIDTH = 8;
  const BALL_SIZE = 10;

  const [playerY, setPlayerY] = useState((HEIGHT - PADDLE_HEIGHT) / 2);
  const [aiY, setAiY] = useState((HEIGHT - PADDLE_HEIGHT) / 2);
  const [ball, setBall] = useState({ x: WIDTH / 2, y: HEIGHT / 2, vx: 3.5, vy: 2.2 });
  const [score, setScore] = useState({ player: 0, ai: 0 });

  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse / Touch paddle tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const clampedY = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, relativeY - PADDLE_HEIGHT / 2));
    setPlayerY(clampedY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const relativeY = touch.clientY - rect.top;
    const clampedY = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, relativeY - PADDLE_HEIGHT / 2));
    setPlayerY(clampedY);
  };

  // Pong Game loop
  useEffect(() => {
    const interval = setInterval(() => {
      setBall(prevBall => {
        let nextX = prevBall.x + prevBall.vx;
        let nextY = prevBall.y + prevBall.vy;
        let nextVx = prevBall.vx;
        let nextVy = prevBall.vy;

        // Bounce Top/Bottom
        if (nextY <= 0 || nextY >= HEIGHT - BALL_SIZE) {
          nextVy = -nextVy;
          playBeep(400, 'sine', 0.05);
        }

        // Bounce Player Paddle (Left side: x = 12)
        if (nextX <= 12 + PADDLE_WIDTH && nextY + BALL_SIZE >= playerY && nextY <= playerY + PADDLE_HEIGHT) {
          nextVx = Math.abs(nextVx) * 1.05; // Leve aceleração
          nextX = 12 + PADDLE_WIDTH;
          playBeep(650, 'sine', 0.06);
        }

        // Bounce AI Paddle (Right side: x = WIDTH - 20)
        if (nextX + BALL_SIZE >= WIDTH - 20 && nextY + BALL_SIZE >= aiY && nextY <= aiY + PADDLE_HEIGHT) {
          nextVx = -Math.abs(nextVx) * 1.05;
          nextX = WIDTH - 20 - BALL_SIZE;
          playBeep(520, 'sine', 0.06);
        }

        // Player Scores!
        if (nextX > WIDTH) {
          setScore(s => ({ ...s, player: s.player + 1 }));
          playBeep(900, 'triangle', 0.15);
          return { x: WIDTH / 2, y: HEIGHT / 2, vx: -3.5, vy: (Math.random() - 0.5) * 4 };
        }

        // AI Scores!
        if (nextX < 0) {
          setScore(s => ({ ...s, ai: s.ai + 1 }));
          playBeep(250, 'sawtooth', 0.15);
          return { x: WIDTH / 2, y: HEIGHT / 2, vx: 3.5, vy: (Math.random() - 0.5) * 4 };
        }

        return { x: nextX, y: nextY, vx: nextVx, vy: nextVy };
      });

      // AI Paddle Follow Logic
      setAiY(prevAi => {
        const target = ball.y - PADDLE_HEIGHT / 2;
        const diff = target - prevAi;
        return prevAi + diff * 0.12; // Suavização inteligente
      });
    }, 1000 / 60);

    return () => clearInterval(interval);
  }, [playerY, aiY, ball.y, playBeep]);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex items-center justify-between w-full max-w-[320px] px-2 text-xs font-mono">
        <div className="text-cyan-400 font-bold">VOCÊ: <span className="text-white text-sm">{score.player}</span></div>
        <div className="text-gray-400 font-mono text-[11px]">Deslize o cursor/dedo</div>
        <div className="text-rose-400 font-bold">IA: <span className="text-white text-sm">{score.ai}</span></div>
      </div>

      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative w-[320px] h-[260px] bg-[#05070d] border border-cyan-500/30 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.15)] overflow-hidden cursor-ns-resize touch-none select-none"
      >
        {/* Linha Central Pontilhada */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 border-r border-dashed border-white/10" />

        {/* Player Paddle (Left) */}
        <div
          className="absolute left-[12px] w-[8px] rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] transition-transform duration-75"
          style={{
            top: `${playerY}px`,
            height: `${PADDLE_HEIGHT}px`
          }}
        />

        {/* AI Paddle (Right) */}
        <div
          className="absolute right-[12px] w-[8px] rounded-full bg-rose-400 shadow-[0_0_12px_#fb7185] transition-transform duration-75"
          style={{
            top: `${aiY}px`,
            height: `${PADDLE_HEIGHT}px`
          }}
        />

        {/* Ball */}
        <div
          className="absolute w-[10px] h-[10px] rounded-full bg-white shadow-[0_0_14px_rgba(255,255,255,0.9)]"
          style={{
            left: `${ball.x}px`,
            top: `${ball.y}px`
          }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// 3. MINI GAME: CIRCUIT REFLEX (Sincronia de Pulso de Hardware)
// ============================================================================
function ReflexMiniGame({ playBeep }: { playBeep: (freq?: number, type?: OscillatorType, duration?: number) => void }) {
  const [pulsePosition, setPulsePosition] = useState(0); // 0 a 100%
  const [targetZone, setTargetZone] = useState({ start: 40, end: 60 });
  const [multiplier, setMultiplier] = useState(1);
  const [frequencyMhz, setFrequencyMhz] = useState(240);
  const [message, setMessage] = useState('Pressione ESPAÇO ou Toque quando o pulso estiver no centro!');
  const [isHit, setIsHit] = useState<boolean | null>(null);

  useEffect(() => {
    let forward = true;
    const interval = setInterval(() => {
      setPulsePosition(prev => {
        let next = forward ? prev + 2.5 : prev - 2.5;
        if (next >= 100) forward = false;
        if (next <= 0) forward = true;
        return next;
      });
    }, 25);
    return () => clearInterval(interval);
  }, []);

  const handleTap = useCallback(() => {
    if (pulsePosition >= targetZone.start && pulsePosition <= targetZone.end) {
      // Perfeito!
      setIsHit(true);
      setMultiplier(m => m + 1);
      setFrequencyMhz(f => f + 40);
      setMessage(`Sincronia Perfeita! +40MHz (Multiplicador: x${multiplier + 1})`);
      playBeep(880 + multiplier * 50, 'sine', 0.1);

      // Nova zona randômica
      const newStart = Math.floor(Math.random() * 60) + 10;
      setTargetZone({ start: newStart, end: newStart + 20 });
    } else {
      // Erro
      setIsHit(false);
      setMultiplier(1);
      setMessage('Fora de Fase! O pulso escapou do clock.');
      playBeep(220, 'sawtooth', 0.15);
    }

    setTimeout(() => setIsHit(null), 600);
  }, [pulsePosition, targetZone, multiplier, playBeep]);

  // Keyboard Space listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTap]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[340px]">
      <div className="flex items-center justify-between w-full px-2 text-xs font-mono">
        <div className="text-purple-400 font-bold">CLOCK: <span className="text-white text-sm">{frequencyMhz} MHz</span></div>
        <div className="text-amber-400 font-bold">COMBO: <span className="text-white text-sm">x{multiplier}</span></div>
      </div>

      {/* Circuito de Trilha Vetorial */}
      <div className="relative w-full h-[120px] bg-[#070810] border border-purple-500/30 rounded-2xl p-4 flex flex-col justify-between shadow-[0_0_30px_rgba(168,85,247,0.15)]">
        <div className="text-[10px] font-mono text-gray-400 flex items-center justify-between">
          <span>BARRAMENTO_SPI_CLOCK</span>
          <span>SINCRONIA_DMA</span>
        </div>

        {/* Trilha do Pulso */}
        <div className="relative h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
          {/* Zona Alvo (Target Zone) */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-500/30 border-x border-emerald-400"
            style={{
              left: `${targetZone.start}%`,
              width: `${targetZone.end - targetZone.start}%`
            }}
          />

          {/* Pulso em movimento */}
          <div
            className={`absolute top-0 bottom-0 w-3 rounded-full shadow-[0_0_12px_#c084fc] transition-all duration-75 ${
              isHit === true ? 'bg-emerald-400 scale-125' : isHit === false ? 'bg-rose-500' : 'bg-purple-400'
            }`}
            style={{ left: `${pulsePosition}%` }}
          />
        </div>

        <div className="text-[10px] font-mono text-center truncate text-gray-400">
          {message}
        </div>
      </div>

      {/* Botão de Toque / Disparo */}
      <button
        onClick={handleTap}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 border border-purple-400/40"
      >
        <Zap size={16} fill="white" /> SINCRONIZAR PULSO (ESPAÇO)
      </button>
    </div>
  );
}

// ============================================================================
// 4. TERMINAL VIEW (LOGS DE SÍNTESE DA IA EM TEMPO REAL)
// ============================================================================
function LogsTerminalView({ 
  logs, 
  progress 
}: { 
  logs: { message: string; status: 'pending' | 'done' | 'active' | 'error' }[]; 
  progress: number;
}) {
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div 
      ref={terminalRef}
      className="w-full h-full max-h-[320px] bg-black/60 border border-white/10 rounded-2xl p-4 font-mono text-[11px] text-gray-300 overflow-y-auto space-y-1.5"
    >
      <div className="text-gray-500 text-[10px] pb-2 border-b border-white/5 flex items-center justify-between">
        <span>PARVUS_AI_COMPILER_V4 // CLUSTER ACTIVE</span>
        <span className="text-emerald-400">STATUS: OK</span>
      </div>

      {logs.length === 0 ? (
        <div className="text-gray-500 py-8 text-center italic">
          Iniciando buffers de transmissão dos agentes neurais...
        </div>
      ) : (
        logs.map((log, idx) => (
          <div key={idx} className="flex items-start justify-between gap-2">
            <span className={log.status === 'error' ? 'text-rose-400' : 'text-gray-200'}>
              {log.message}
            </span>
            <span className={`text-[10px] font-bold shrink-0 ${
              log.status === 'done' ? 'text-emerald-400' :
              log.status === 'active' ? 'text-cyan-400 animate-pulse' :
              log.status === 'error' ? 'text-rose-400' : 'text-gray-500'
            }`}>
              [{log.status.toUpperCase()}]
            </span>
          </div>
        ))
      )}

      {progress < 100 && (
        <div className="pt-2 text-emerald-400 animate-pulse flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span>Escrevendo árvore de arquivos e dependências...</span>
        </div>
      )}
    </div>
  );
}
