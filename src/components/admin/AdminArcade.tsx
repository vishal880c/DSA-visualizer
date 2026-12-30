import React, { useState } from 'react';
import { Bomb, Brain, Gamepad2, Grid2x2, Swords } from 'lucide-react';
import { AdminSnakeGame } from './AdminSnakeGame';
import { Admin2048Game } from './Admin2048Game';
import { AdminTicTacToeGame } from './AdminTicTacToeGame';
import { AdminMemoryGame } from './AdminMemoryGame';
import { AdminMinesweeperGame } from './AdminMinesweeperGame';

type ArcadeGameId = 'snake' | '2048' | 'tictactoe' | 'memory' | 'minesweeper';

const ARCADE_GAMES: Array<{
  id: ArcadeGameId;
  title: string;
  tagline: string;
  icon: React.ComponentType<{ className?: string }>;
  iconFx: string;
  accentBg: string;
}> = [
  {
    id: 'snake',
    title: 'Snake',
    tagline: 'Classic arcade · wrap walls',
    icon: Gamepad2,
    iconFx: 'icon-fx-wiggle',
    accentBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  },
  {
    id: '2048',
    title: '2048',
    tagline: 'Slide & merge tiles + Undo',
    icon: Grid2x2,
    iconFx: 'icon-fx-pop',
    accentBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
  },
  {
    id: 'tictactoe',
    title: 'Tic-Tac-Toe',
    tagline: 'Minimax AI or 2-Player',
    icon: Swords,
    iconFx: 'icon-fx-wiggle',
    accentBg: 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-300',
  },
  {
    id: 'memory',
    title: 'Memory Match',
    tagline: 'Flip & match DSA icon pairs',
    icon: Brain,
    iconFx: 'icon-fx-bounce',
    accentBg: 'bg-purple-500/12 text-purple-600 dark:text-purple-300',
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    tagline: 'Safe first click · Flag mode',
    icon: Bomb,
    iconFx: 'icon-fx-flame',
    accentBg: 'bg-rose-500/12 text-rose-600 dark:text-rose-300',
  },
];

export const AdminArcade: React.FC<{ userId: string }> = ({ userId }) => {
  const [selectedGame, setSelectedGame] = useState<ArcadeGameId>('snake');

  return (
    <div className="space-y-4">
      {/* Compact Game Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {ARCADE_GAMES.map((game) => {
          const Icon = game.icon;
          const active = selectedGame === game.id;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => setSelectedGame(game.id)}
              aria-pressed={active}
              className={`group interactive-lift rounded-xl border p-3 text-left flex items-center gap-3 min-w-0 transition-colors ${
                active
                  ? 'border-cyan-500/70 bg-cyan-500/10 dark:bg-cyan-500/12'
                  : 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 hover:border-cyan-500/40'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 icon-badge-fx ${game.accentBg}`}
              >
                <Icon
                  key={active ? `${game.id}-on` : game.id}
                  className={`w-4 h-4 icon-fx ${game.iconFx} ${active ? 'icon-active-pop' : ''}`}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {game.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {game.tagline}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Only mount the active game to prevent conflicting keyboard listeners & timers */}
      <div key={selectedGame} className="anim-fade-up">
        {selectedGame === 'snake' && <AdminSnakeGame userId={userId} />}
        {selectedGame === '2048' && <Admin2048Game userId={userId} />}
        {selectedGame === 'tictactoe' && <AdminTicTacToeGame userId={userId} />}
        {selectedGame === 'memory' && <AdminMemoryGame userId={userId} />}
        {selectedGame === 'minesweeper' && <AdminMinesweeperGame userId={userId} />}
      </div>
    </div>
  );
};
