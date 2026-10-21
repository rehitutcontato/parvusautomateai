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

type ActiveGame = 'protoboard' | 'snake' | 'pong' | 'reflex' | 'logs';

export function GenerationArcadeScreen({
  progress,
  logs,
  currentPhaseText = 'Sintetizando arquitetura de software e hardware...',
  projectType = 'SOFTWARE'
}: GenerationArcadeScreenProps) {
  const isHardwareMode = /hardware|iot|embarcado|esp32/i.test(projectType);
  const [activeTab, setActiveTab] = useState<ActiveGame>(isHardwareMode ? 'protoboard' : 'snake');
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

  const stageLabels = isHardwareMode
    ? ['1. Pinout & BOM', '2. Firmware C++', '3. Auditor Chefe', '4. Tester Final']
    : ['1. Arquitetura', '2. Frontend SPA', '3. Backend & SQL', '4. Hardware / ZIP'];

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center justify-between p-2.5 sm:p-6 lg:p-8 overflow-y-auto relative z-20">
      {/* Background radial atmosphere */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[320px] sm:w-[600px] h-[350px] bg-emerald-500/10 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-1/4 w-[280px] sm:w-[400px] h-[300px] bg-cyan-500/10 blur-[130px] pointer-events-none rounded-full" />

      {/* TOP HEADER: Status do Compilador & Barra de Progresso Apple-Style */}
      <div className="w-full max-w-4xl liquid-glass rounded-2xl p-3.5 sm:p-5 shadow-2xl relative mb-4 sm:mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 animate-ping absolute inset-0 opacity-75" />
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] sm:text-xs font-mono font-bold text-white uppercase tracking-wider">
                  {isHardwareMode ? 'Orquestrador em Blocos & Auditor Chefe' : 'Compilação Neural em Andamento'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {projectType}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5 truncate max-w-[240px] sm:max-w-md">
                {currentPhaseText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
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

        {/* Estágios da Geração em 4 Blocos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-white/5 text-[10px] font-mono text-gray-400">
          <div className={`flex items-center gap-1.5 ${progress >= 20 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${progress >= 20 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="truncate">{stageLabels[0]}</span>
          </div>
          <div className={`flex items-center gap-1.5 ${progress >= 50 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${progress >= 50 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="truncate">{stageLabels[1]}</span>
          </div>
          <div className={`flex items-center gap-1.5 ${progress >= 75 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${progress >= 75 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="truncate">{stageLabels[2]}</span>
          </div>
          <div className={`flex items-center gap-1.5 ${progress >= 92 ? 'text-emerald-400 font-bold' : ''}`}>
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${progress >= 92 ? 'bg-emerald-400' : 'bg-gray-600'}`} />
            <span className="truncate">{stageLabels[3]}</span>
          </div>
        </div>
      </div>

      {/* CENTER: ARCADE CONTAINER & GAME SELECTOR */}
      <div className="w-full max-w-4xl flex-1 flex flex-col liquid-glass-elevated rounded-3xl p-3 sm:p-6 shadow-2xl relative min-h-[440px]">
        {/* Navegação entre Jogos & Terminal */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 mb-4">
          <div className="flex flex-wrap items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('protoboard')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'protoboard'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Cpu size={14} />
              <span>Bancada ESP32</span>
            </button>

            <button
              onClick={() => setActiveTab('snake')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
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
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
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
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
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
            onClick={() => setActiveTab(activeTab === 'logs' ? (isHardwareMode ? 'protoboard' : 'snake') : 'logs')}
            className={`px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-white/15 text-white border border-white/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-white/5'
            }`}
          >
            <Terminal size={14} />
            <span>{activeTab === 'logs' ? 'Voltar ao Passatempo' : `Logs (${logs.length})`}</span>
          </button>
        </div>

        {/* ÁREA DE RENDERIZAÇÃO DO CONTEÚDO ATIVO */}
        <div className="flex-1 flex flex-col items-center justify-center relative min-h-0">
          {activeTab === 'protoboard' && (
            <ProtoboardMiniGame playBeep={playBeep} />
          )}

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
      <div className="mt-3 sm:mt-4 text-center px-2">
        <p className="text-[11px] text-gray-500 font-sans flex items-center justify-center gap-2">
          <Sparkles size={13} className="text-emerald-400 shrink-0" />
          <span>Passatempo interativo (PC & Mobile): divirta-se na bancada enquanto o Orquestrador e o Auditor Chefe validam seu projeto!</span>
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 0. MINI GAME: BANCADA ESP32 (Protoboard Jumper & Pinout Challenge - PC & Mobile)
// ============================================================================
const PROTOBOARD_CHALLENGES = [
  { id: 'I2C_SDA', signal: 'BARRAMENTO I2C • DADOS (SDA)', component: 'Display OLED SSD1306 / ADS1115', correctPin: 'GPIO 21', hint: 'Pino I2C SDA padrão do ESP32 WROOM-32', wireColor: '#00d4ff' },
  { id: 'I2C_SCL', signal: 'BARRAMENTO I2C • CLOCK (SCL)', component: 'Display OLED SSD1306 / BME280', correctPin: 'GPIO 22', hint: 'Pino I2C SCL padrão do ESP32 WROOM-32', wireColor: '#fbbf24' },
  { id: 'ADC_BAT', signal: 'LEITURA ANALÓGICA 12-BIT (ADC1)', component: 'Sensor Analógico / Divisor Bateria', correctPin: 'GPIO 34', hint: 'Pino ADC1_CH6 (Somente Entrada de Alta Impedância)', wireColor: '#c084fc' },
  { id: 'PWM_ACT', signal: 'SAÍDA DIGITAL / PWM (MOSFET / RELÉ)', component: 'Módulo Relé 5V / MOSFET IRLZ44N', correctPin: 'GPIO 4', hint: 'GPIO seguro bidirecional para chaveamento de potência', wireColor: '#34d399' },
  { id: 'PWR_3V3', signal: 'ALIMENTAÇÃO LÓGICA REGULADA', component: 'Barramento VCC de Sensores 3.3V', correctPin: '3V3', hint: 'Saída do regulador LDO 3.3V para lógica CMOS', wireColor: '#f87171' },
  { id: 'PWR_GND', signal: 'REFERÊNCIA COMUM DE TERRA', component: 'Malha Comum GND (Fonte + Placa)', correctPin: 'GND', hint: 'Obrigatório unificar com o negativo da fonte externa', wireColor: '#94a3b8' }
];

const ESP32_PIN_BUTTONS = ['GPIO 21', 'GPIO 22', 'GPIO 34', 'GPIO 4', '3V3', 'GND'];

function ProtoboardMiniGame({ playBeep }: { playBeep: (freq?: number, type?: OscillatorType, duration?: number) => void }) {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [capacitorCharge, setCapacitorCharge] = useState(100);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [record, setRecord] = useState(() => {
    try {
      return parseInt(localStorage.getItem('parvus_protoboard_record') || '0', 10);
    } catch {
      return 0;
    }
  });

  const currentChallenge = PROTOBOARD_CHALLENGES[challengeIdx % PROTOBOARD_CHALLENGES.length];

  const handleSelectPin = useCallback((pinLabel: string) => {
    if (pinLabel === currentChallenge.correctPin) {
      const gained = 15 + streak * 5;
      const nextScore = score + gained;
      setScore(nextScore);
      setStreak(s => s + 1);
      setCapacitorCharge(100);
      if (nextScore > record) {
        setRecord(nextScore);
        try { localStorage.setItem('parvus_protoboard_record', String(nextScore)); } catch {}
      }
      setFeedback({ text: `✓ Jumper cravado em ${pinLabel}! +${gained} pts`, ok: true });
      playBeep(760 + streak * 40, 'sine', 0.09);
      setChallengeIdx(idx => (idx + 1 + Math.floor(Math.random() * (PROTOBOARD_CHALLENGES.length - 1))) % PROTOBOARD_CHALLENGES.length);
    } else {
      setStreak(0);
      setCapacitorCharge(c => Math.max(20, c - 25));
      setFeedback({ text: `✗ Curto evitado! ${currentChallenge.component} exige [${currentChallenge.correctPin}]`, ok: false });
      playBeep(210, 'sawtooth', 0.16);
    }
  }, [currentChallenge, score, streak, record, playBeep]);

  // Descarga suave do capacitor para dar dinamismo
  useEffect(() => {
    const timer = setInterval(() => {
      setCapacitorCharge(prev => {
        if (prev <= 5) {
          setStreak(0);
          return 100;
        }
        return prev - 2;
      });
    }, 350);
    return () => clearInterval(timer);
  }, []);

  // Atalhos de teclado 1..6 no PC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < ESP32_PIN_BUTTONS.length) {
        e.preventDefault();
        handleSelectPin(ESP32_PIN_BUTTONS[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSelectPin]);

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-md px-1 select-none">
      {/* Placar de Bancada */}
      <div className="flex items-center justify-between w-full text-xs font-mono bg-black/40 px-3 py-2 rounded-xl border border-white/10">
        <div className="text-emerald-400 font-bold">
          PTS: <span className="text-white text-sm">{score}</span>
        </div>
        <div className="text-cyan-400 font-bold">
          COMBO: <span className="text-white text-sm">x{streak + 1}</span>
        </div>
        <div className="text-amber-400 font-bold flex items-center gap-1">
          <Trophy size={13} /> <span className="text-white text-sm">{record}</span>
        </div>
      </div>

      {/* Card da Missão de Pinagem */}
      <div className="w-full bg-[#070a12] border border-cyan-500/30 rounded-2xl p-3.5 sm:p-4 shadow-[0_0_25px_rgba(6,182,212,0.12)] relative overflow-hidden">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold">
            MISSÃO DE JUMPER #{challengeIdx + 1}
          </span>
          <span className="text-[10px] font-mono text-gray-400">
            Carga Capacitor: {capacitorCharge}%
          </span>
        </div>

        {/* Barra de carga do capacitor */}
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-3">
          <div
            className="h-full transition-all duration-300 rounded-full"
            style={{
              width: `${capacitorCharge}%`,
              backgroundColor: currentChallenge.wireColor
            }}
          />
        </div>

        <div className="text-xs sm:text-sm font-mono font-extrabold text-white mb-1">
          {currentChallenge.signal}
        </div>
        <div className="text-[11px] text-cyan-300 font-sans mb-1.5">
          Periférico: <strong>{currentChallenge.component}</strong>
        </div>
        <div className="text-[10px] text-gray-400 font-mono">
          💡 Dica Elétrica: {currentChallenge.hint}
        </div>
      </div>

      {/* Pinos Interativos da Protoboard (Responsivo Touch Celular + Mouse/Teclado PC) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full">
        {ESP32_PIN_BUTTONS.map((pin, idx) => (
          <button
            key={pin}
            onClick={() => handleSelectPin(pin)}
            className="group relative py-3 px-3 rounded-xl bg-white/[0.04] hover:bg-emerald-500/15 active:scale-95 border border-white/10 hover:border-emerald-400/50 transition-all flex items-center justify-between cursor-pointer touch-manipulation"
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 group-hover:bg-emerald-400 shadow-[0_0_8px_#fbbf24]" />
              <span className="font-mono font-bold text-xs text-white">{pin}</span>
            </div>
            <span className="text-[9px] font-mono text-gray-500 group-hover:text-emerald-300">
              [{idx + 1}]
            </span>
          </button>
        ))}
      </div>

      {/* Feedback Instantâneo */}
      <div className={`w-full text-center py-2 px-3 rounded-xl font-mono text-[11px] border transition-all ${
        feedback
          ? feedback.ok
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
          : 'bg-white/[0.02] border-white/5 text-gray-400'
      }`}>
        {feedback ? feedback.text : 'Toque no pino correto (ou pressione teclas 1 a 6 no PC) para conectar o jumper!'}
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
