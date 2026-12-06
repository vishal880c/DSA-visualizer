import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { ModuleCardMeta } from '../../data/catalog';

interface ModuleCardProps {
  card: ModuleCardMeta;
  icon: React.ComponentType<{ className?: string }>;
  explored: boolean;
  index: number;
  onSelect: () => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({
  card,
  icon: Icon,
  explored,
  index,
  onSelect,
}) => {
  const accentRing =
    card.accentColor === 'purple'
      ? 'hover:border-purple-500/60 dark:hover:border-purple-400/60 hover:shadow-[0_0_24px_rgba(168,85,247,0.14)]'
      : card.accentColor === 'blue'
        ? 'hover:border-blue-500/60 dark:hover:border-blue-400/60 hover:shadow-[0_0_24px_rgba(59,130,246,0.14)]'
        : 'hover:border-cyan-500/60 dark:hover:border-cyan-400/60 hover:shadow-[0_0_24px_rgba(6,182,212,0.14)]';

  const iconAccent =
    card.accentColor === 'purple'
      ? 'text-purple-500 dark:text-purple-400'
      : card.accentColor === 'blue'
        ? 'text-blue-500 dark:text-blue-400'
        : 'text-cyan-500 dark:text-cyan-400';

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      onClick={onSelect}
      className={`group text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#090f24]/90 transition-all flex flex-col justify-between gap-4 ${accentRing}`}
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {card.category}
            {explored ? ' · Explored' : ''}
          </span>
          <Icon className={`w-4 h-4 shrink-0 ${iconAccent}`} />
        </div>
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
          {card.title}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {card.summary}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
        <span>
          {card.accessComplexity} · {card.mutationComplexity}
        </span>
        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
      </div>
    </motion.button>
  );
};
