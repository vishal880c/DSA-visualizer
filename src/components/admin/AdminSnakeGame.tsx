import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type SpeedMode = 'relaxed' | 'classic' | 'turbo';
type WallMode = 'solid' | 'wrap';

interface Point {
  x: number;
  y: number;
}

interface BonusFood extends Point {
  ticksLeft: number;
  maxTicks: number;
}

const GRID_SIZE = 20;
const CANVAS_PX = 480;
const CELL_PX = CANVAS_PX / GRID_SIZE;
const BONUS_DURATION_TICKS = 34;

const SPEED_CONFIG: Record<SpeedMode, { label: string; baseMs: number; minMs: number }> = {
  relaxed: { label: 'Relaxed', baseMs: 155, minMs: 95 },
  classic: { label: 'Classic', baseMs: 112, minMs: 65 },
  turbo: { label: 'Turbo', baseMs: 78, minMs: 48 },
};

const OPPOSITE_DIR: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

function loadBestScore(storageKey: string): number {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(storageKey: string, score: number): void {
  try {
    localStorage.setItem(storageKey, String(score));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function spawnFreeCell(occupied: Point[]): Point {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupiedSet.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export const AdminSnakeGame: React.FC<{ userId: string }> = ({ userId }) => {
  const storageKey = `admin_snake_best_${userId}`;

  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [speedMode, setSpeedMode] = useState<SpeedMode>('classic');
  const [wallMode, setWallMode] = useState<WallMode>('solid');
  const [muted, setMuted] = useState(false);

  const [score, setScore] = useState(0);
  const [apples, setApples] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore(storageKey));
  const [snakeLength, setSnakeLength] = useState(INITIAL_SNAKE.length);
  const [deathReason, setDeathReason] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Mutable simulation refs for crisp, stutter-free ticks
  const snakeRef = useRef<Point[]>(INITIAL_SNAKE.map((p) => ({ ...p })));
  const directionRef = useRef<Direction>('RIGHT');
  const dirQueueRef = useRef<Direction[]>([]);
  const foodRef = useRef<Point>(spawnFreeCell(INITIAL_SNAKE));
  const bonusRef = useRef<BonusFood | null>(null);
  const scoreRef = useRef(0);
  const applesRef = useRef(0);
  const bestScoreRef = useRef(bestScore);
  const statusRef = useRef<GameStatus>(status);
  const wallModeRef = useRef<WallMode>(wallMode);
  const mutedRef = useRef<boolean>(muted);

  statusRef.current = status;
  wallModeRef.current = wallMode;
  mutedRef.current = muted;

  useEffect(() => {
    const loaded = loadBestScore(storageKey);
    bestScoreRef.current = loaded;
    setBestScore(loaded);
  }, [storageKey]);

  const playTone = useCallback((freq: number, durationSec: number, type: OscillatorType, gainVal = 0.06) => {
    if (mutedRef.current || typeof window === 'undefined') return;
    try {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch {
      // Ignore Web Audio restrictions
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep slate arena surface
    ctx.fillStyle = '#070b1a';
    ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i += 1) {
      const pos = i * CELL_PX + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, CANVAS_PX);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(CANVAS_PX, pos);
      ctx.stroke();
    }

    // Wall indicator frame (solid vs wrap portal hint)
    ctx.strokeStyle = wallModeRef.current === 'solid' ? 'rgba(6, 182, 212, 0.38)' : 'rgba(168, 85, 247, 0.42)';
    ctx.lineWidth = 2;
    if (wallModeRef.current === 'wrap') {
      ctx.setLineDash([8, 6]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.strokeRect(1, 1, CANVAS_PX - 2, CANVAS_PX - 2);
    ctx.setLineDash([]);

    // Draw standard food
    const food = foodRef.current;
    const fx = food.x * CELL_PX + CELL_PX / 2;
    const fy = food.y * CELL_PX + CELL_PX / 2;
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    ctx.beginPath();
    ctx.arc(fx, fy, CELL_PX * 0.44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(fx, fy, CELL_PX * 0.31, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#34d399';
    ctx.fillRect(fx - 1.5, fy - CELL_PX * 0.4, 3, 5);

    // Draw bonus golden apple if active
    const bonus = bonusRef.current;
    if (bonus) {
      const bx = bonus.x * CELL_PX + CELL_PX / 2;
      const by = bonus.y * CELL_PX + CELL_PX / 2;
      const ratio = Math.max(0, bonus.ticksLeft / bonus.maxTicks);

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, CELL_PX * 0.44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(bx, by, CELL_PX * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw snake body from tail to head
    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i -= 1) {
      const seg = snake[i];
      const isHead = i === 0;
      const pad = isHead ? 1.5 : 2.5;
      const x = seg.x * CELL_PX + pad;
      const y = seg.y * CELL_PX + pad;
      const size = CELL_PX - pad * 2;
      const radius = isHead ? 6 : 5;

      const t = snake.length > 1 ? i / (snake.length - 1) : 0;
      if (isHead) {
        ctx.fillStyle = '#22d3ee';
      } else {
        // Smooth cyan -> emerald gradient along tail
        const r = Math.round(16 + (6 - 16) * (1 - t));
        const g = Math.round(185 + (182 - 185) * (1 - t));
        const b = Math.round(129 + (212 - 129) * (1 - t));
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      }

      ctx.beginPath();
      ctx.roundRect(x, y, size, size, radius);
      ctx.fill();

      // Eyes on head
      if (isHead) {
        const dir = directionRef.current;
        const cx = seg.x * CELL_PX + CELL_PX / 2;
        const cy = seg.y * CELL_PX + CELL_PX / 2;
        const eyeOffsetForward = 4;
        const eyeOffsetSide = 4.5;

        let e1x = cx;
        let e1y = cy;
        let e2x = cx;
        let e2y = cy;

        if (dir === 'RIGHT') {
          e1x = cx + eyeOffsetForward;
          e2x = cx + eyeOffsetForward;
          e1y = cy - eyeOffsetSide;
          e2y = cy + eyeOffsetSide;
        } else if (dir === 'LEFT') {
          e1x = cx - eyeOffsetForward;
          e2x = cx - eyeOffsetForward;
          e1y = cy - eyeOffsetSide;
          e2y = cy + eyeOffsetSide;
        } else if (dir === 'UP') {
          e1y = cy - eyeOffsetForward;
          e2y = cy - eyeOffsetForward;
          e1x = cx - eyeOffsetSide;
          e2x = cx + eyeOffsetSide;
        } else {
          e1y = cy + eyeOffsetForward;
          e2y = cy + eyeOffsetForward;
          e1x = cx - eyeOffsetSide;
          e2x = cx + eyeOffsetSide;
        }

        ctx.fillStyle = '#070b1a';
        ctx.beginPath();
        ctx.arc(e1x, e1y, 2.2, 0, Math.PI * 2);
        ctx.arc(e2x, e2y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  useEffect(() => {
    drawBoard();
  }, [drawBoard, wallMode]);

  const startNewGame = useCallback(() => {
    const startSnake = INITIAL_SNAKE.map((p) => ({ ...p }));
    snakeRef.current = startSnake;
    directionRef.current = 'RIGHT';
    dirQueueRef.current = [];
    foodRef.current = spawnFreeCell(startSnake);
    bonusRef.current = null;
    scoreRef.current = 0;
    applesRef.current = 0;

    setScore(0);
    setApples(0);
    setSnakeLength(startSnake.length);
    setDeathReason(null);
    setStatus('PLAYING');
    drawBoard();
  }, [drawBoard]);

  const queueDirection = useCallback((nextDir: Direction) => {
    if (statusRef.current === 'IDLE') {
      startNewGame();
    }
    if (statusRef.current !== 'PLAYING') return;

    const queue = dirQueueRef.current;
    const latestPlanned = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;
    if (nextDir === latestPlanned || OPPOSITE_DIR[latestPlanned] === nextDir) {
      return;
    }
    if (queue.length < 2) {
      queue.push(nextDir);
    }
  }, [startNewGame]);

  const togglePause = useCallback(() => {
    if (statusRef.current === 'PLAYING') {
      setStatus('PAUSED');
    } else if (statusRef.current === 'PAUSED') {
      setStatus('PLAYING');
    } else {
      startNewGame();
    }
  }, [startNewGame]);

  // Keyboard controls (Arrow keys, WASD, Space, R)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        e.preventDefault();
        queueDirection('UP');
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        e.preventDefault();
        queueDirection('DOWN');
      } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        e.preventDefault();
        queueDirection('LEFT');
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        e.preventDefault();
        queueDirection('RIGHT');
      } else if (key === ' ') {
        e.preventDefault();
        togglePause();
      } else if (key === 'r' || key === 'R') {
        e.preventDefault();
        startNewGame();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [queueDirection, startNewGame, togglePause]);

  // Core fixed-step simulation loop
  useEffect(() => {
    if (status !== 'PLAYING') return;

    const cfg = SPEED_CONFIG[speedMode];
    const dynamicDelay = Math.max(cfg.minMs, cfg.baseMs - Math.floor(apples / 3) * 3);

    const timer = window.setInterval(() => {
      const snake = snakeRef.current;
      if (dirQueueRef.current.length > 0) {
        directionRef.current = dirQueueRef.current.shift()!;
      }

      const dir = directionRef.current;
      const head = snake[0];
      let nextX = head.x + (dir === 'RIGHT' ? 1 : dir === 'LEFT' ? -1 : 0);
      let nextY = head.y + (dir === 'DOWN' ? 1 : dir === 'UP' ? -1 : 0);

      if (wallModeRef.current === 'wrap') {
        nextX = (nextX + GRID_SIZE) % GRID_SIZE;
        nextY = (nextY + GRID_SIZE) % GRID_SIZE;
      } else if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
        setDeathReason('Hit the arena wall');
        setStatus('GAME_OVER');
        playTone(150, 0.22, 'sawtooth', 0.08);
        drawBoard();
        return;
      }

      const eatingNormal = nextX === foodRef.current.x && nextY === foodRef.current.y;
      const eatingBonus =
        bonusRef.current !== null &&
        nextX === bonusRef.current.x &&
        nextY === bonusRef.current.y;

      // Tail moves away unless eating this tick
      const bodyToCheck = eatingNormal || eatingBonus ? snake : snake.slice(0, -1);
      if (bodyToCheck.some((seg) => seg.x === nextX && seg.y === nextY)) {
        setDeathReason('Collided with tail');
        setStatus('GAME_OVER');
        playTone(130, 0.24, 'sawtooth', 0.08);
        drawBoard();
        return;
      }

      const nextSnake = [{ x: nextX, y: nextY }, ...snake];
      if (!eatingNormal && !eatingBonus) {
        nextSnake.pop();
      }
      snakeRef.current = nextSnake;

      if (eatingNormal) {
        applesRef.current += 1;
        scoreRef.current += 10;
        const occupied = bonusRef.current ? [...nextSnake, bonusRef.current] : nextSnake;
        foodRef.current = spawnFreeCell(occupied);

        if (applesRef.current % 5 === 0 && !bonusRef.current) {
          const bonusCell = spawnFreeCell([...nextSnake, foodRef.current]);
          bonusRef.current = {
            ...bonusCell,
            ticksLeft: BONUS_DURATION_TICKS,
            maxTicks: BONUS_DURATION_TICKS,
          };
        }

        setApples(applesRef.current);
        setScore(scoreRef.current);
        setSnakeLength(nextSnake.length);
        playTone(620, 0.08, 'triangle', 0.06);
      } else if (eatingBonus) {
        scoreRef.current += 30;
        bonusRef.current = null;
        setScore(scoreRef.current);
        setSnakeLength(nextSnake.length);
        playTone(880, 0.14, 'sine', 0.07);
      } else if (bonusRef.current) {
        bonusRef.current.ticksLeft -= 1;
        if (bonusRef.current.ticksLeft <= 0) {
          bonusRef.current = null;
        }
      }

      if (scoreRef.current > bestScoreRef.current) {
        bestScoreRef.current = scoreRef.current;
        setBestScore(scoreRef.current);
        saveBestScore(storageKey, scoreRef.current);
      }

      drawBoard();
    }, dynamicDelay);

    return () => window.clearInterval(timer);
  }, [apples, drawBoard, playTone, speedMode, status, storageKey]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      queueDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-5">
      {/* Game Header & Unobtrusive HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>Admin Break Room · Snake</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Use Arrow Keys or WASD to steer · Space to pause · Golden apples give +30 pts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-500" />}
            <span>{muted ? 'Muted' : 'Sound On'}</span>
          </button>

          <button
            type="button"
            onClick={togglePause}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 min-h-[38px] text-xs font-semibold whitespace-nowrap"
          >
            {status === 'PLAYING' ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : status === 'PAUSED' ? (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Start Game</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={startNewGame}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Main Split: Arena Left, Metrics & Controls Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Arena Canvas */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="relative w-full max-w-[460px] aspect-square rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#070b1a]">
            <canvas
              ref={canvasRef}
              width={CANVAS_PX}
              height={CANVAS_PX}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="w-full h-full block touch-none"
              aria-label="Snake game board"
            />

            {/* Overlay only when IDLE, PAUSED, or GAME_OVER */}
            {status !== 'PLAYING' && (
              <div className="absolute inset-0 bg-[#050816]/80 flex flex-col items-center justify-center p-6 text-center space-y-3">
                {status === 'IDLE' && (
                  <>
                    <Gamepad2 className="w-9 h-9 text-cyan-400" />
                    <h3 className="font-display text-lg font-bold text-white">Ready to Play</h3>
                    <p className="text-xs text-slate-300 max-w-xs">
                      Collect red apples (+10) and timed golden apples (+30). Press Start Game or any arrow key.
                    </p>
                    <button
                      type="button"
                      onClick={startNewGame}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 min-h-[42px] text-xs font-semibold"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Game</span>
                    </button>
                  </>
                )}

                {status === 'PAUSED' && (
                  <>
                    <Pause className="w-9 h-9 text-amber-400" />
                    <h3 className="font-display text-lg font-bold text-white">Game Paused</h3>
                    <p className="text-xs text-slate-300 tabular-nums">
                      Current Score: {score} · Length: {snakeLength}
                    </p>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={togglePause}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2.5 min-h-[40px] text-xs font-semibold"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={startNewGame}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 text-slate-200 hover:border-cyan-500/50 px-4 py-2.5 min-h-[40px] text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </>
                )}

                {status === 'GAME_OVER' && (
                  <>
                    <Trophy className="w-9 h-9 text-amber-400" />
                    <h3 className="font-display text-lg font-bold text-white">Game Over</h3>
                    <p className="text-xs text-rose-300">{deathReason ?? 'Round ended'}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-200 tabular-nums pt-1">
                      <span>Score: <strong className="text-cyan-300">{score}</strong></span>
                      <span>·</span>
                      <span>Best: <strong className="text-amber-300">{bestScore}</strong></span>
                      <span>·</span>
                      <span>Apples: <strong>{apples}</strong></span>
                    </div>
                    <button
                      type="button"
                      onClick={startNewGame}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 min-h-[42px] text-xs font-semibold mt-1"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Play Again</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Scoreboard, Settings & Touch D-Pad */}
        <div className="lg:col-span-5 space-y-5">
          {/* Metrics Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {score}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Best Score</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {bestScore}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Apples Eaten</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {apples}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Snake Length</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {snakeLength}
              </div>
            </div>
          </div>

          {/* Speed & Wall Mode Options */}
          <div className="space-y-3 pt-1 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Speed Mode
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['relaxed', 'classic', 'turbo'] as const).map((mode) => {
                  const active = speedMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSpeedMode(mode)}
                      className={`px-3 py-2 min-h-[38px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-cyan-500 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {SPEED_CONFIG[mode].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Arena Walls
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'solid', label: 'Solid Walls' },
                    { id: 'wrap', label: 'Wrap-Around' },
                  ] as const
                ).map((opt) => {
                  const active = wallMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setWallMode(opt.id)}
                      className={`px-3 py-2 min-h-[38px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-purple-500 bg-purple-500/12 text-purple-700 dark:text-purple-300'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-purple-500/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Touch & Click Directional Pad */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Directional Controls (or Swipe on Board)
            </span>
            <div className="grid grid-cols-3 gap-2 max-w-[196px] mx-auto lg:mx-0">
              <div />
              <button
                type="button"
                onClick={() => queueDirection('UP')}
                aria-label="Move Up"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 active:bg-cyan-500/15 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <div />

              <button
                type="button"
                onClick={() => queueDirection('LEFT')}
                aria-label="Move Left"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 active:bg-cyan-500/15 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => queueDirection('DOWN')}
                aria-label="Move Down"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 active:bg-cyan-500/15 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => queueDirection('RIGHT')}
                aria-label="Move Right"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 active:bg-cyan-500/15 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
