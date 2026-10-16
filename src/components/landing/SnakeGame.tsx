import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Trophy, Terminal, Zap, Pause } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

const GRID_SIZE = 16;
const INITIAL_SPEED = 110;

export const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 }
  ]);
  const [food, setFood] = useState<Point>({ x: 12, y: 8 });
  const [direction, setDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('RIGHT');
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'GAMEOVER' | 'PAUSED'>('IDLE');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const directionRef = useRef(direction);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const collides = currentSnake.some(seg => seg.x === newFood.x && seg.y === newFood.y);
      if (!collides) break;
    }
    return newFood;
  }, []);

  const startGame = () => {
    const initSnake = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 }
    ];
    setSnake(initSnake);
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setFood(generateFood(initSnake));
    setScore(0);
    setGameState('PLAYING');
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'PLAYING') return;

    const key = e.key;
    if (['ArrowUp', 'KeyW'].includes(key) && directionRef.current !== 'DOWN') {
      setDirection('UP');
      e.preventDefault();
    } else if (['ArrowDown', 'KeyS'].includes(key) && directionRef.current !== 'UP') {
      setDirection('DOWN');
      e.preventDefault();
    } else if (['ArrowLeft', 'KeyA'].includes(key) && directionRef.current !== 'RIGHT') {
      setDirection('LEFT');
      e.preventDefault();
    } else if (['ArrowRight', 'KeyD'].includes(key) && directionRef.current !== 'LEFT') {
      setDirection('RIGHT');
      e.preventDefault();
    }
  }, [gameState]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Main game tick loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const interval = setInterval(() => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        const currentDir = directionRef.current;

        if (currentDir === 'UP') head.y -= 1;
        if (currentDir === 'DOWN') head.y += 1;
        if (currentDir === 'LEFT') head.x -= 1;
        if (currentDir === 'RIGHT') head.x += 1;

        // Collision with walls
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setGameState('GAMEOVER');
          return prevSnake;
        }

        // Collision with self
        if (prevSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
          setGameState('GAMEOVER');
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check if ate food
        if (head.x === food.x && head.y === food.y) {
          setScore(s => {
            const nextScore = s + 10;
            if (nextScore > highScore) setHighScore(nextScore);
            return nextScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, INITIAL_SPEED);

    return () => clearInterval(interval);
  }, [gameState, food, generateFood, highScore]);

  return (
    <div className="w-full bg-[#08090E]/90 border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col justify-between backdrop-blur-xl shadow-2xl relative overflow-hidden">
      {/* Top Console Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-3">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-emerald-400" />
          <span className="text-[11px] font-mono font-bold tracking-wider text-emerald-400 uppercase">
            ARCADE_COMPILER // BACKGROUND BUFFER
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <span>PTS:</span>
            <span className="text-white font-bold">{score}</span>
          </div>
          <div className="flex items-center gap-1.5 text-amber-400">
            <Trophy size={12} />
            <span className="font-bold">{highScore}</span>
          </div>
        </div>
      </div>

      {/* Grid Canvas Board */}
      <div className="relative aspect-square w-full max-w-[260px] mx-auto bg-black/60 rounded-xl border border-white/[0.05] p-2 flex items-center justify-center overflow-hidden">
        {/* Subtle grid background dots */}
        <div className="absolute inset-0 grid grid-cols-16 grid-rows-16 pointer-events-none opacity-20">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="border-r border-b border-white/[0.04]" />
          ))}
        </div>

        {/* Snake & Food rendering */}
        <div 
          className="relative w-full h-full grid"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`
          }}
        >
          {/* Food node */}
          <div
            className="rounded-full bg-emerald-400 shadow-[0_0_12px_#10B981] animate-ping"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
            }}
          />
          <div
            className="rounded-full bg-emerald-300"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
            }}
          />

          {/* Snake Segments */}
          {snake.map((seg, idx) => {
            const isHead = idx === 0;
            return (
              <div
                key={idx}
                className={`rounded-[3px] transition-all duration-75 ${
                  isHead
                    ? 'bg-amber-400 shadow-[0_0_10px_#F59E0B] z-10'
                    : 'bg-amber-600/80 border border-amber-400/30'
                }`}
                style={{
                  gridColumnStart: seg.x + 1,
                  gridRowStart: seg.y + 1,
                }}
              />
            );
          })}
        </div>

        {/* Overlay for Idle / Game Over */}
        {gameState !== 'PLAYING' && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-20">
            {gameState === 'GAMEOVER' ? (
              <>
                <p className="text-rose-400 font-mono text-xs font-bold tracking-wider mb-1">
                  [SISTEMA_REINICIADO] // CRASH
                </p>
                <p className="text-white text-xs mb-3 font-mono">
                  Pontos coletados: <span className="text-amber-400 font-bold">{score}</span>
                </p>
                <button
                  onClick={startGame}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-[11px] flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <RotateCcw size={12} /> JOGAR NOVAMENTE
                </button>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2">
                  <Zap size={16} />
                </div>
                <p className="text-white font-mono text-xs font-bold mb-1">
                  MINI-GAME COBRINHA
                </p>
                <p className="text-zinc-400 text-[10px] font-mono mb-3 max-w-[180px]">
                  Enquanto o Rvus compila seu código, treine seus reflexos!
                </p>
                <button
                  onClick={startGame}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/25 cursor-pointer"
                >
                  <Play size={13} fill="currentColor" /> INICIAR JOGO
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* On-Screen D-Pad for Mobile / Quick Click Controls */}
      <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/[0.04]">
        <span className="text-[10px] font-mono text-zinc-500 hidden sm:inline">
          Use [W, A, S, D] ou Setas do Teclado
        </span>
        <div className="flex items-center gap-1 mx-auto sm:mx-0">
          <button
            onClick={() => directionRef.current !== 'RIGHT' && setDirection('LEFT')}
            className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 active:bg-amber-500/20 border border-white/10 text-xs font-mono text-white flex items-center justify-center cursor-pointer"
          >
            ←
          </button>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => directionRef.current !== 'DOWN' && setDirection('UP')}
              className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 active:bg-amber-500/20 border border-white/10 text-xs font-mono text-white flex items-center justify-center cursor-pointer"
            >
              ↑
            </button>
            <button
              onClick={() => directionRef.current !== 'UP' && setDirection('DOWN')}
              className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 active:bg-amber-500/20 border border-white/10 text-xs font-mono text-white flex items-center justify-center cursor-pointer"
            >
              ↓
            </button>
          </div>
          <button
            onClick={() => directionRef.current !== 'LEFT' && setDirection('RIGHT')}
            className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 active:bg-amber-500/20 border border-white/10 text-xs font-mono text-white flex items-center justify-center cursor-pointer"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
};
