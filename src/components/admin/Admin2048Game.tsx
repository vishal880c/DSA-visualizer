import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Grid2x2,
  RotateCcw,
  Trophy,
  Undo2,
} from 'lucide-react';

type Board = number[][];
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const SIZE = 4;

function createEmptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0) as number[]);
}

function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

function spawnRandomTile(board: Board): Board {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneBoard(board);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard(): Board {
  return spawnRandomTile(spawnRandomTile(createEmptyBoard()));
}

function slideLineLeft(line: number[]): { row: number[]; gained: number; moved: boolean } {
  const nonZero = line.filter((n) => n !== 0);
  const result: number[] = [];
  let gained = 0;

  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      result.push(merged);
      gained += merged;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }

  while (result.length < SIZE) result.push(0);
  const moved = result.some((val, idx) => val !== line[idx]);
  return { row: result, gained, moved };
}

function rotateCW(board: Board): Board {
  const out = createEmptyBoard();
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      out[c][SIZE - 1 - r] = board[r][c];
    }
  }
  return out;
}

function applyMove(board: Board, dir: Direction): { board: Board; gained: number; moved: boolean } {
  const rotations = dir === 'LEFT' ? 0 : dir === 'DOWN' ? 1 : dir === 'RIGHT' ? 2 : 3;
  let working = cloneBoard(board);
  for (let i = 0; i < rotations; i += 1) working = rotateCW(working);

  let moved = false;
  let gained = 0;
  const slid = working.map((line) => {
    const res = slideLineLeft(line);
    if (res.moved) moved = true;
    gained += res.gained;
    return res.row;
  });

  working = slid;
  for (let i = 0; i < (4 - rotations) % 4; i += 1) working = rotateCW(working);
  return { board: working, gained, moved };
}

function canAnyMove(board: Board): boolean {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] === 0) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

function getMaxTile(board: Board): number {
  let max = 0;
  for (const row of board) {
    for (const val of row) if (val > max) max = val;
  }
  return max;
}

const TILE_STYLES: Record<number, string> = {
  0: 'bg-slate-200/75 dark:bg-slate-800/70 text-transparent',
  2: 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100',
  4: 'bg-amber-50 dark:bg-slate-600 text-amber-950 dark:text-amber-100',
  8: 'bg-orange-400 text-white',
  16: 'bg-orange-500 text-white',
  32: 'bg-rose-500 text-white',
  64: 'bg-rose-600 text-white',
  128: 'bg-amber-400 text-slate-950',
  256: 'bg-amber-500 text-slate-950',
  512: 'bg-emerald-500 text-white',
  1024: 'bg-cyan-500 text-white',
  2048: 'bg-indigo-600 text-white',
};

function getTileStyle(val: number): string {
  return TILE_STYLES[val] ?? 'bg-purple-600 text-white';
}

function loadBest(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    const n = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export const Admin2048Game: React.FC<{ userId: string }> = ({ userId }) => {
  const bestKey = `admin_2048_best_${userId}`;
  const [board, setBoard] = useState<Board>(() => initBoard());
  const [prevSnapshot, setPrevSnapshot] = useState<{ board: Board; score: number } | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => loadBest(bestKey));
  const [wonShown, setWonShown] = useState(false);
  const [wonDismissed, setWonDismissed] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const boardRef = useRef<Board>(board);
  const scoreRef = useRef<number>(score);
  const bestRef = useRef<number>(best);
  const wonShownRef = useRef<boolean>(wonShown);
  const gameOverRef = useRef<boolean>(gameOver);

  boardRef.current = board;
  scoreRef.current = score;
  bestRef.current = best;
  wonShownRef.current = wonShown;
  gameOverRef.current = gameOver;

  useEffect(() => {
    const loaded = loadBest(bestKey);
    bestRef.current = loaded;
    setBest(loaded);
  }, [bestKey]);

  const move = useCallback(
    (dir: Direction) => {
      if (gameOverRef.current) return;
      const current = boardRef.current;
      const currentScore = scoreRef.current;
      const res = applyMove(current, dir);
      if (!res.moved) return;

      const nextBoard = spawnRandomTile(res.board);
      const nextScore = currentScore + res.gained;

      boardRef.current = nextBoard;
      scoreRef.current = nextScore;

      setPrevSnapshot({ board: current, score: currentScore });
      setBoard(nextBoard);
      setScore(nextScore);

      if (nextScore > bestRef.current) {
        bestRef.current = nextScore;
        setBest(nextScore);
        try {
          localStorage.setItem(bestKey, String(nextScore));
        } catch {
          // ignore
        }
      }

      if (!wonShownRef.current && getMaxTile(nextBoard) >= 2048) {
        wonShownRef.current = true;
        setWonShown(true);
      }
      if (!canAnyMove(nextBoard)) {
        gameOverRef.current = true;
        setGameOver(true);
      }
    },
    [bestKey],
  );

  const handleRestart = useCallback(() => {
    setBoard(initBoard());
    setPrevSnapshot(null);
    setScore(0);
    setWonShown(false);
    setWonDismissed(false);
    setGameOver(false);
  }, []);

  const handleUndo = useCallback(() => {
    if (!prevSnapshot) return;
    setBoard(prevSnapshot.board);
    setScore(prevSnapshot.score);
    setPrevSnapshot(null);
    setGameOver(false);
  }, [prevSnapshot]);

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
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        move('UP');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        move('DOWN');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        move('LEFT');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        move('RIGHT');
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRestart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRestart, move]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'RIGHT' : 'LEFT');
    else move(dy > 0 ? 'DOWN' : 'UP');
  };

  const maxTile = getMaxTile(board);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid2x2 className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>Admin Break Room · 2048</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Slide matching tiles with Arrow keys, WASD, or swipe to reach 2048
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!prevSnapshot}
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 disabled:opacity-45 whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 min-h-[38px] text-xs font-semibold whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Game</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex justify-center">
          <div
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="relative w-full max-w-[400px] aspect-square rounded-xl p-3 bg-slate-300/70 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 touch-none select-none"
          >
            <div className="grid grid-cols-4 gap-2.5 h-full">
              {board.flatMap((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`rounded-lg flex items-center justify-center font-display font-bold tabular-nums transition-transform duration-150 ${getTileStyle(val)} ${
                      val >= 1024
                        ? 'text-lg sm:text-xl'
                        : val >= 128
                          ? 'text-xl sm:text-2xl'
                          : 'text-2xl sm:text-3xl'
                    }`}
                  >
                    {val > 0 ? val : ''}
                  </div>
                )),
              )}
            </div>

            {wonShown && !wonDismissed && !gameOver && (
              <div className="absolute inset-0 rounded-xl bg-slate-950/80 flex flex-col items-center justify-center p-5 text-center space-y-3">
                <Trophy className="w-10 h-10 text-amber-400" />
                <h3 className="font-display text-xl font-bold text-white">You reached 2048!</h3>
                <p className="text-xs text-slate-300 tabular-nums">Score: {score}</p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWonDismissed(true)}
                    className="rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 min-h-[40px] text-xs font-semibold"
                  >
                    Keep Playing
                  </button>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="rounded-lg border border-slate-600 bg-slate-900 text-slate-200 px-4 py-2 min-h-[40px] text-xs font-semibold"
                  >
                    New Game
                  </button>
                </div>
              </div>
            )}

            {gameOver && (
              <div className="absolute inset-0 rounded-xl bg-slate-950/85 flex flex-col items-center justify-center p-5 text-center space-y-3">
                <Trophy className="w-9 h-9 text-amber-400" />
                <h3 className="font-display text-xl font-bold text-white">No Moves Left</h3>
                <p className="text-xs text-slate-300 tabular-nums">
                  Final Score: {score} · Best Tile: {maxTile}
                </p>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 min-h-[40px] text-xs font-semibold"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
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
                {best}
              </div>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Highest Tile</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {maxTile}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Directional Controls
            </span>
            <div className="grid grid-cols-3 gap-2 max-w-[196px] mx-auto lg:mx-0">
              <div />
              <button
                type="button"
                onClick={() => move('UP')}
                aria-label="Slide Up"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => move('LEFT')}
                aria-label="Slide Left"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => move('DOWN')}
                aria-label="Slide Down"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 flex items-center justify-center text-slate-800 dark:text-slate-100"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => move('RIGHT')}
                aria-label="Slide Right"
                className="min-h-[46px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-cyan-500/50 flex items-center justify-center text-slate-800 dark:text-slate-100"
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
