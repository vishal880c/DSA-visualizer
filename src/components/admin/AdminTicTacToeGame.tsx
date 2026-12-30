import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Swords } from 'lucide-react';

type Cell = 'X' | 'O' | null;
type GameMode = 'ai-easy' | 'ai-hard' | 'pvp';

interface Stats {
  wins: number;
  losses: number;
  draws: number;
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: Cell; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

function minimax(board: Cell[], isMaximizing: boolean): number {
  const { winner } = checkWinner(board);
  if (winner === 'O') return 10;
  if (winner === 'X') return -10;
  if (board.every((c) => c !== null)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i += 1) {
      if (board[i] === null) {
        board[i] = 'O';
        best = Math.max(best, minimax(board, false));
        board[i] = null;
      }
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (board[i] === null) {
      board[i] = 'X';
      best = Math.min(best, minimax(board, true));
      board[i] = null;
    }
  }
  return best;
}

function pickAiMove(board: Cell[], hard: boolean): number {
  const empty = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  if (!hard && Math.random() < 0.55) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  let bestScore = -Infinity;
  let bestIdx = empty[0];
  for (const i of empty) {
    board[i] = 'O';
    const score = minimax(board, false);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function loadStats(key: string): Stats {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { wins: 0, losses: 0, draws: 0 };
    const parsed = JSON.parse(raw) as Partial<Stats>;
    return {
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' ? parsed.losses : 0,
      draws: typeof parsed.draws === 'number' ? parsed.draws : 0,
    };
  } catch {
    return { wins: 0, losses: 0, draws: 0 };
  }
}

export const AdminTicTacToeGame: React.FC<{ userId: string }> = ({ userId }) => {
  const statsKey = `admin_ttt_stats_${userId}`;
  const [mode, setMode] = useState<GameMode>('ai-hard');
  const [board, setBoard] = useState<Cell[]>(() => Array(9).fill(null) as Cell[]);
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [stats, setStats] = useState<Stats>(() => loadStats(statsKey));
  const [aiThinking, setAiThinking] = useState(false);
  const [recorded, setRecorded] = useState(false);

  const { winner, line: winLine } = checkWinner(board);
  const isDraw = !winner && board.every((c) => c !== null);
  const finished = Boolean(winner) || isDraw;

  const saveStats = useCallback(
    (next: Stats) => {
      setStats(next);
      try {
        localStorage.setItem(statsKey, JSON.stringify(next));
      } catch {
        // ignore
      }
    },
    [statsKey],
  );

  // Record finished match outcome once
  useEffect(() => {
    if (!finished || recorded) return;
    setRecorded(true);
    if (winner === 'X') {
      saveStats({ ...stats, wins: stats.wins + 1 });
    } else if (winner === 'O') {
      saveStats({ ...stats, losses: stats.losses + 1 });
    } else {
      saveStats({ ...stats, draws: stats.draws + 1 });
    }
  }, [finished, recorded, saveStats, stats, winner]);

  // Bot turn with natural delay
  useEffect(() => {
    if (mode === 'pvp' || turn !== 'O' || finished) return;
    setAiThinking(true);
    const timer = window.setTimeout(() => {
      setBoard((prev) => {
        const copy = [...prev];
        const moveIdx = pickAiMove(copy, mode === 'ai-hard');
        if (moveIdx !== -1 && copy[moveIdx] === null) {
          copy[moveIdx] = 'O';
        }
        return copy;
      });
      setTurn('X');
      setAiThinking(false);
    }, 360);
    return () => {
      window.clearTimeout(timer);
      setAiThinking(false);
    };
  }, [finished, mode, turn]);

  const handleCellClick = (index: number) => {
    if (finished || aiThinking || board[index] !== null) return;
    if (mode !== 'pvp' && turn === 'O') return;
    setBoard((prev) => {
      const next = [...prev];
      next[index] = turn;
      return next;
    });
    setTurn((t) => (t === 'X' ? 'O' : 'X'));
  };

  const handleReset = useCallback((nextMode?: GameMode) => {
    if (nextMode) setMode(nextMode);
    setBoard(Array(9).fill(null) as Cell[]);
    setTurn('X');
    setAiThinking(false);
    setRecorded(false);
  }, []);

  const statusText = winner
    ? mode === 'pvp'
      ? `Player ${winner} wins`
      : winner === 'X'
        ? 'You win'
        : 'AI wins'
    : isDraw
      ? 'Draw match'
      : aiThinking
        ? 'AI is thinking...'
        : mode === 'pvp'
          ? `Player ${turn} turn`
          : 'Your turn (X)';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Swords className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>Admin Break Room · Tic-Tac-Toe</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Challenge the Minimax AI or play 2-player locally on the same screen
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleReset()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 min-h-[38px] text-xs font-semibold whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Match</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col items-center space-y-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {statusText}
          </div>

          <div className="grid grid-cols-3 gap-2.5 w-full max-w-[330px] aspect-square p-3 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700">
            {board.map((cell, idx) => {
              const isWinningCell = winLine?.includes(idx) ?? false;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCellClick(idx)}
                  disabled={finished || aiThinking || cell !== null}
                  aria-label={`Cell ${idx + 1}${cell ? ` ${cell}` : ' empty'}`}
                  className={`rounded-lg border font-display text-4xl sm:text-5xl font-bold flex items-center justify-center transition-transform duration-150 active:scale-95 ${
                    isWinningCell
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:border-cyan-500/60'
                  } ${
                    cell === 'X' && !isWinningCell
                      ? 'text-cyan-600 dark:text-cyan-400'
                      : cell === 'O' && !isWinningCell
                        ? 'text-rose-500 dark:text-rose-400'
                        : ''
                  }`}
                >
                  {cell && <span className="icon-active-pop">{cell}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 text-center">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {mode === 'pvp' ? 'X Wins' : 'Wins'}
              </div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {stats.wins}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 text-center">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Draws</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {stats.draws}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 text-center">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {mode === 'pvp' ? 'O Wins' : 'Losses'}
              </div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                {stats.losses}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Opponent Mode
            </span>
            <div className="grid grid-cols-1 gap-2">
              {(
                [
                  { id: 'ai-hard', label: 'Unbeatable AI (Minimax)' },
                  { id: 'ai-easy', label: 'Casual AI (Mixed Moves)' },
                  { id: 'pvp', label: '2-Player Local (X vs O)' },
                ] as const
              ).map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleReset(opt.id)}
                    className={`px-3.5 py-2.5 min-h-[40px] rounded-lg border text-xs font-medium text-left transition-colors ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => saveStats({ wins: 0, losses: 0, draws: 0 })}
            className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline underline-offset-4"
          >
            Reset match scoreboard
          </button>
        </div>
      </div>
    </div>
  );
};
