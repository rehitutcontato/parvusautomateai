import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Trophy, Terminal } from 'lucide-react';
import { Button } from '../ui/Button';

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
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'GAMEOVER'>('IDLE');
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

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const timer = setInterval(() => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        switch (directionRef.current) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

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

        // Eat food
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

    return () => clearInterval(timer);
  }, [gameState, food, highScore, generateFood]);

  return (
    <div className="w-full max-w-[320px] mx-auto p-4 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] font-mono">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line-1)] mb-3 text-xs">
        <div className="flex items-center gap-1.5 text-[var(--fg-1)]">
          <Terminal size={13} />
          <span>Controle Determinístico</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--fg-3)]">
          <Trophy size={12} />
          <span>Recorde: {highScore}</span>
        </div>
      </div>

      {/* Grid Canvas */}
      <div className="relative aspect-square w-full bg-[var(--bg-0)] rounded border border-[var(--line-1)] overflow-hidden">
        {/* Snake & Food rendering */}
        <div
          className="grid w-full h-full p-1"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
            const x = idx % GRID_SIZE;
            const y = Math.floor(idx / GRID_SIZE);
            const isHead = snake[0]?.x === x && snake[0]?.y === y;
            const isBody = snake.slice(1).some(seg => seg.x === x && seg.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={idx}
                className={`w-full h-full rounded-[1px] ${
                  isHead
                    ? 'bg-[var(--fg-1)]'
                    : isBody
                    ? 'bg-[var(--fg-3)]'
                    : isFood
                    ? 'bg-[var(--ok)]'
                    : 'bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* Overlay */}
        {gameState !== 'PLAYING' && (
          <div className="absolute inset-0 bg-[var(--overlay)] flex flex-col items-center justify-center p-4 text-center">
            {gameState === 'GAMEOVER' ? (
              <>
                <p className="text-xs text-[var(--err)] font-semibold mb-1">
                  Ciclo interrompido
                </p>
                <p className="text-xs text-[var(--fg-2)] mb-3">
                  Pontos: <span className="text-[var(--fg-1)] font-bold">{score}</span>
                </p>
                <Button variant="secondary" size="sm" onClick={startGame} icon={<RotateCcw size={12} />}>
                  Reiniciar
                </Button>
              </>
            ) : (
              <>
                <p className="text-xs text-[var(--fg-1)] font-semibold mb-1">
                  Máquina de estados
                </p>
                <p className="text-xs text-[var(--fg-3)] mb-3 max-w-[200px]">
                  Simulação de malha fechada e temporização do loop RTOS.
                </p>
                <Button variant="primary" size="sm" onClick={startGame} icon={<Play size={12} />}>
                  Iniciar
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* D-Pad Controls for mobile / clicking */}
      <div className="mt-3 flex items-center justify-between pt-2 border-t border-[var(--line-1)] text-xs text-[var(--fg-3)]">
        <span>WASD ou Setas</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => directionRef.current !== 'RIGHT' && setDirection('LEFT')}
            className="w-6 h-6 rounded bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] flex items-center justify-center"
          >
            ←
          </button>
          <button
            onClick={() => directionRef.current !== 'DOWN' && setDirection('UP')}
            className="w-6 h-6 rounded bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] flex items-center justify-center"
          >
            ↑
          </button>
          <button
            onClick={() => directionRef.current !== 'UP' && setDirection('DOWN')}
            className="w-6 h-6 rounded bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] flex items-center justify-center"
          >
            ↓
          </button>
          <button
            onClick={() => directionRef.current !== 'LEFT' && setDirection('RIGHT')}
            className="w-6 h-6 rounded bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] flex items-center justify-center"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
};
