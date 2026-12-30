import React, { useCallback, useEffect, useState } from 'react';
import {
  Binary,
  Braces,
  Brain,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Rocket,
  RotateCcw,
  Shield,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';

interface CardItem {
  uid: string;
  pairId: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  matched: boolean;
}

const DECK_POOL: Array<{
  pairId: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
}> = [
  { pairId: 'code', label: 'Code', icon: Code2, colorClass: 'text-cyan-600 dark:text-cyan-300' },
  { pairId: 'cpu', label: 'CPU', icon: Cpu, colorClass: 'text-indigo-600 dark:text-indigo-300' },
  { pairId: 'db', label: 'Database', icon: Database, colorClass: 'text-emerald-600 dark:text-emerald-300' },
  { pairId: 'git', label: 'Git', icon: GitBranch, colorClass: 'text-orange-600 dark:text-orange-300' },
  { pairId: 'term', label: 'Terminal', icon: Terminal, colorClass: 'text-slate-700 dark:text-slate-200' },
  { pairId: 'bin', label: 'Binary', icon: Binary, colorClass: 'text-purple-600 dark:text-purple-300' },
  { pairId: 'shield', label: 'Security', icon: Shield, colorClass: 'text-rose-600 dark:text-rose-300' },
  { pairId: 'zap', label: 'Fast', icon: Zap, colorClass: 'text-amber-600 dark:text-amber-300' },
  { pairId: 'layers', label: 'Layers', icon: Layers, colorClass: 'text-teal-600 dark:text-teal-300' },
  { pairId: 'braces', label: 'Object', icon: Braces, colorClass: 'text-blue-600 dark:text-blue-300' },
  { pairId: 'globe', label: 'Network', icon: Globe, colorClass: 'text-sky-600 dark:text-sky-300' },
  { pairId: 'rocket', label: 'Deploy', icon: Rocket, colorClass: 'text-pink-600 dark:text-pink-300' },
];

const DIFFICULTY_CFG: Record<Difficulty, { label: string; pairs: number; gridClass: string }> = {
  easy: { label: 'Easy (4×3)', pairs: 6, gridClass: 'grid-cols-4' },
  medium: { label: 'Medium (4×4)', pairs: 8, gridClass: 'grid-cols-4' },
  hard: { label: 'Hard (6×4)', pairs: 12, gridClass: 'grid-cols-4 sm:grid-cols-6' },
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(diff: Difficulty): CardItem[] {
  const selected = DECK_POOL.slice(0, DIFFICULTY_CFG[diff].pairs);
  const doubled: CardItem[] = selected.flatMap((entry) => [
    { ...entry, uid: `${entry.pairId}-a`, matched: false },
    { ...entry, uid: `${entry.pairId}-b`, matched: false },
  ]);
  return shuffle(doubled);
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AdminMemoryGame: React.FC<{ userId: string }> = ({ userId }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [deck, setDeck] = useState<CardItem[]>(() => buildDeck('medium'));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [started, setStarted] = useState(false);
  const [bestMovesMap, setBestMovesMap] = useState<Record<Difficulty, number>>(() => {
    const load = (d: Difficulty) => {
      try {
        const raw = localStorage.getItem(`admin_memory_best_${userId}_${d}`);
        const n = raw ? Number.parseInt(raw, 10) : 0;
        return Number.isFinite(n) && n > 0 ? n : 0;
      } catch {
        return 0;
      }
    };
    return { easy: load('easy'), medium: load('medium'), hard: load('hard') };
  });

  const matchedPairs = deck.filter((c) => c.matched).length / 2;
  const totalPairs = DIFFICULTY_CFG[difficulty].pairs;
  const won = matchedPairs === totalPairs && totalPairs > 0;

  useEffect(() => {
    if (!started || won) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, won]);

  useEffect(() => {
    if (!won || moves <= 0) return;
    setBestMovesMap((prev) => {
      const currentBest = prev[difficulty];
      if (currentBest > 0 && currentBest <= moves) return prev;
      try {
        localStorage.setItem(`admin_memory_best_${userId}_${difficulty}`, String(moves));
      } catch {
        // ignore
      }
      return { ...prev, [difficulty]: moves };
    });
  }, [difficulty, moves, userId, won]);

  const resetGame = useCallback((nextDiff?: Difficulty) => {
    const target = nextDiff ?? difficulty;
    if (nextDiff) setDifficulty(nextDiff);
    setDeck(buildDeck(target));
    setFlippedIndices([]);
    setLocked(false);
    setMoves(0);
    setElapsedSec(0);
    setStarted(false);
  }, [difficulty]);

  const handleCardClick = (index: number) => {
    if (locked || won) return;
    const card = deck[index];
    if (!card || card.matched || flippedIndices.includes(index)) return;

    if (!started) setStarted(true);

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      const first = deck[firstIdx];
      const second = deck[secondIdx];

      if (first.pairId === second.pairId) {
        setDeck((prev) =>
          prev.map((c, idx) =>
            idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c,
          ),
        );
        setFlippedIndices([]);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlippedIndices([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  const bestMoves = bestMovesMap[difficulty];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Brain className="w-4 h-4 text-cyan-500 shrink-0" />
            <span>Admin Break Room · Memory Match</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Flip cards and match all DSA &amp; developer icon pairs in the fewest moves
          </p>
        </div>

        <button
          type="button"
          onClick={() => resetGame()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 min-h-[38px] text-xs font-semibold whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Shuffle Deck</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <div className={`grid ${DIFFICULTY_CFG[difficulty].gridClass} gap-2.5 sm:gap-3 max-w-[540px] mx-auto`}>
            {deck.map((card, idx) => {
              const Icon = card.icon;
              const isOpen = card.matched || flippedIndices.includes(idx);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardClick(idx)}
                  aria-label={isOpen ? card.label : 'Hidden card'}
                  className={`aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 transition-transform duration-150 active:scale-95 ${
                    card.matched
                      ? 'border-emerald-500/60 bg-emerald-500/12'
                      : isOpen
                        ? 'border-cyan-500 bg-white dark:bg-slate-800 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/90 hover:border-cyan-500/50'
                  }`}
                >
                  {isOpen ? (
                    <div className="icon-active-pop flex flex-col items-center gap-1">
                      <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${card.colorClass}`} />
                      <span className="hidden sm:inline text-[10px] font-medium text-slate-600 dark:text-slate-300">
                        {card.label}
                      </span>
                    </div>
                  ) : (
                    <span className="font-mono text-lg font-semibold text-slate-400 dark:text-slate-600">
                      ?
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {won && (
            <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    All {totalPairs} pairs matched!
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Completed in {moves} moves · {formatTime(elapsedSec)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => resetGame()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 min-h-[38px] text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Moves</div>
              <div className="mt-1 font-display text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {moves}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatTime(elapsedSec)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Matched</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {matchedPairs}/{totalPairs}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Best Moves</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                {bestMoves > 0 ? bestMoves : '—'}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Deck Size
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
                    {DIFFICULTY_CFG[diff].label}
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
