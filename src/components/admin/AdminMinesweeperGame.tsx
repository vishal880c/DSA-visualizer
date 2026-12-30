import React, { useCallback, useEffect, useState } from 'react';
import { Bomb, Flag, Pickaxe, RotateCcw, Trophy } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';
type GameStatus = 'IDLE' | 'PLAYING' | 'WON' | 'LOST';

interface CellState {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

const DIFF_CONFIG: Record<Difficulty, { label: string; rows: number; cols: number; mines: number }> = {
  easy: { label: 'Easy (9×9 · 10)', rows: 9, cols: 9, mines: 10 },
  medium: { label: 'Medium (11×11 · 20)', rows: 11, cols: 11, mines: 20 },
  hard: { label: 'Hard (12×14 · 32)', rows: 12, cols: 14, mines: 32 },
};

const NUM_COLORS: Record<number, string> = {
  1: 'text-blue-600 dark:text-sky-400',
  2: 'text-emerald-600 dark:text-emerald-400',
  3: 'text-rose-600 dark:text-rose-400',
  4: 'text-indigo-700 dark:text-indigo-400',
  5: 'text-amber-700 dark:text-amber-400',
  6: 'text-teal-600 dark:text-teal-400',
  7: 'text-slate-900 dark:text-white',
  8: 'text-slate-500 dark:text-slate-300',
};

function makeEmptyGrid(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    })),
  );
}

function populateMines(rows: number, cols: number, mines: number, safeR: number, safeC: number): CellState[][] {
  const grid = makeEmptyGrid(rows, cols);
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (grid[r][c].mine) continue;
    // Protect first click and its immediate neighborhood
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    grid[r][c].mine = true;
    placed += 1;
  }

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (grid[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].mine) {
            count += 1;
          }
        }
      }
      grid[r][c].adjacent = count;
    }
  }
  return grid;
}

function floodReveal(grid: CellState[][], startR: number, startC: number): CellState[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const next = grid.map((row) => row.map((cell) => ({ ...cell })));
  const queue: Array<[number, number]> = [[startR, startC]];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const cell = next[r][c];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adjacent === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (
            nr >= 0 &&
            nr < rows &&
            nc >= 0 &&
            nc < cols &&
            !next[nr][nc].revealed &&
            !next[nr][nc].flagged
          ) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
  return next;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AdminMinesweeperGame: React.FC<{ userId: string }> = ({ userId }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [grid, setGrid] = useState<CellState[][]>(() =>
    makeEmptyGrid(DIFF_CONFIG.easy.rows, DIFF_CONFIG.easy.cols),
  );
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [flagMode, setFlagMode] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [bestTimes, setBestTimes] = useState<Record<Difficulty, number>>(() => {
    const load = (d: Difficulty) => {
      try {
        const raw = localStorage.getItem(`admin_mines_best_${userId}_${d}`);
        const n = raw ? Number.parseInt(raw, 10) : 0;
        return Number.isFinite(n) && n > 0 ? n : 0;
      } catch {
        return 0;
      }
    };
    return { easy: load('easy'), medium: load('medium'), hard: load('hard') };
  });

  const cfg = DIFF_CONFIG[difficulty];
  const flaggedCount = grid.reduce(
    (sum, row) => sum + row.filter((c) => c.flagged).length,
    0,
  );
  const minesLeft = cfg.mines - flaggedCount;

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const resetGame = useCallback(
    (nextDiff?: Difficulty) => {
      const target = nextDiff ?? difficulty;
      if (nextDiff) setDifficulty(nextDiff);
      const nextCfg = DIFF_CONFIG[target];
      setGrid(makeEmptyGrid(nextCfg.rows, nextCfg.cols));
      setStatus('IDLE');
      setElapsedSec(0);
      setFlagMode(false);
    },
    [difficulty],
  );

  const checkWin = (board: CellState[][]): boolean => {
    for (const row of board) {
      for (const cell of row) {
        if (!cell.mine && !cell.revealed) return false;
      }
    }
    return true;
  };

  const toggleFlag = (r: number, c: number) => {
    if (status === 'WON' || status === 'LOST') return;
    setGrid((prev) => {
      if (prev[r][c].revealed) return prev;
      return prev.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c ? { ...cell, flagged: !cell.flagged } : cell,
        ),
      );
    });
  };

  const handleCellClick = (r: number, c: number) => {
    if (status === 'WON' || status === 'LOST') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    if (grid[r][c].flagged || grid[r][c].revealed) return;

    let currentGrid = grid;
    if (status === 'IDLE') {
      currentGrid = populateMines(cfg.rows, cfg.cols, cfg.mines, r, c);
      setStatus('PLAYING');
    }

    if (currentGrid[r][c].mine) {
      const revealedAll = currentGrid.map((row) =>
        row.map((cell) => (cell.mine ? { ...cell, revealed: true } : cell)),
      );
      setGrid(revealedAll);
      setStatus('LOST');
      return;
    }

    const nextGrid = floodReveal(currentGrid, r, c);
    setGrid(nextGrid);

    if (checkWin(nextGrid)) {
      setStatus('WON');
      setBestTimes((prev) => {
        const cur = prev[difficulty];
        if (cur > 0 && cur <= elapsedSec) return prev;
        const safeSec = Math.max(1, elapsedSec);
        try {
          localStorage.setItem(`admin_mines_best_${userId}_${difficulty}`, String(safeSec));
        } catch {
          // ignore
        }
        return { ...prev, [difficulty]: safeSec };
      });
    }
  };

  const bestTime = bestTimes[difficulty];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Bomb className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>Admin Break Room · Minesweeper</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            First click is always safe · Right-click or use Flag Mode to mark mines
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlagMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 min-h-[38px] text-xs font-medium whitespace-nowrap ${
              flagMode
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {flagMode ? <Flag className="w-3.5 h-3.5" /> : <Pickaxe className="w-3.5 h-3.5" />}
            <span>{flagMode ? 'Flag Mode' : 'Dig Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => resetGame()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 min-h-[38px] text-xs font-semibold whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 flex flex-col items-center space-y-3 overflow-x-auto">
          <div
            className="inline-grid gap-1 p-2.5 rounded-xl bg-slate-200/80 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 select-none"
            style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))` }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleFlag(r, c);
                  }}
                  aria-label={`Row ${r + 1} Col ${c + 1}`}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md text-xs font-mono font-bold flex items-center justify-center transition-colors ${
                    cell.revealed
                      ? cell.mine
                        ? 'bg-rose-500/90 text-white'
                        : 'bg-white dark:bg-slate-800/85 border border-slate-200/80 dark:border-slate-700/60'
                      : 'bg-slate-300/90 dark:bg-slate-700 hover:bg-slate-400/70 dark:hover:bg-slate-600 border border-slate-400/40 dark:border-slate-600'
                  }`}
                >
                  {cell.revealed ? (
                    cell.mine ? (
                      <Bomb className="w-3.5 h-3.5" />
                    ) : cell.adjacent > 0 ? (
                      <span className={NUM_COLORS[cell.adjacent] ?? ''}>{cell.adjacent}</span>
                    ) : null
                  ) : cell.flagged ? (
                    <Flag className="w-3.5 h-3.5 text-rose-500 dark:text-amber-400" />
                  ) : null}
                </button>
              )),
            )}
          </div>

          {(status === 'WON' || status === 'LOST') && (
            <div
              className={`w-full max-w-md rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                status === 'WON'
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                {status === 'WON' ? (
                  <Trophy className="w-4 h-4 text-amber-500" />
                ) : (
                  <Bomb className="w-4 h-4 text-rose-500" />
                )}
                <span>
                  {status === 'WON'
                    ? `Board cleared in ${formatTime(elapsedSec)}!`
                    : 'Boom! You hit a mine.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => resetGame()}
                className="rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Mines Left</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                {minesLeft}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Timer</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatTime(elapsedSec)}
              </div>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">Best Time</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                {bestTime > 0 ? formatTime(bestTime) : '—'}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Board Size
            </span>
            <div className="grid grid-cols-1 gap-2">
              {(['easy', 'medium', 'hard'] as const).map((diff) => {
                const active = difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => resetGame(diff)}
                    className={`px-3.5 py-2.5 min-h-[40px] rounded-lg border text-xs font-medium text-left transition-colors ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {DIFF_CONFIG[diff].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
