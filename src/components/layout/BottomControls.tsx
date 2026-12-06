import React from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Gauge } from 'lucide-react';

interface BottomControlsProps {
  isPlaying: boolean;
  canPlay: boolean;
  currentStepIndex: number;
  totalSteps: number;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onSeekStep: (idx: number) => void;
  onSpeedChange: (speed: number) => void;
}

export const BottomControls: React.FC<BottomControlsProps> = ({
  isPlaying,
  canPlay,
  currentStepIndex,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onPrevStep,
  onNextStep,
  onReset,
  onSeekStep,
  onSpeedChange,
}) => {
  const hasSteps = totalSteps > 1;

  return (
    <footer className="shrink-0 px-3 sm:px-4 py-2 sm:py-2.5 border-t border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#070b1a]/95 flex flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-3 z-20">
      {/* Playback buttons */}
      <div className="flex items-center gap-1.5 order-1">
        <button
          type="button"
          onClick={onReset}
          disabled={!canPlay}
          title="Reset to step 0"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onPrevStep}
          disabled={!hasSteps || currentStepIndex <= 0}
          title="Previous Step"
          aria-label="Previous Step"
          className="p-2 min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        {isPlaying ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.3)] transition-colors whitespace-nowrap"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlay}
            disabled={!hasSteps}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_18px_rgba(6,182,212,0.28)] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNextStep}
          disabled={!hasSteps || currentStepIndex >= totalSteps - 1}
          title="Next Step"
          aria-label="Next Step"
          className="p-2 min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Step progress scrubber */}
      <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[160px] sm:max-w-md flex items-center gap-2.5 sm:gap-3 order-3 sm:order-2">
        <span className="text-[11px] sm:text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
          Step {totalSteps > 0 ? currentStepIndex + 1 : 0}/{totalSteps}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStepIndex}
          disabled={!hasSteps}
          onChange={(e) => onSeekStep(Number(e.target.value))}
          aria-label="Animation step timeline"
          className="flex-1 h-2 sm:h-1.5 rounded-lg accent-cyan-500 cursor-pointer disabled:opacity-40"
        />
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 order-2 sm:order-3">
        <Gauge className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
        <label htmlFor="speed-slider" className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Speed
        </label>
        <input
          id="speed-slider"
          type="range"
          min={0.25}
          max={3}
          step={0.25}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          aria-label="Playback speed"
          className="w-16 sm:w-24 h-1.5 rounded-lg accent-purple-500 cursor-pointer"
        />
        <span className="w-9 sm:w-11 text-right text-[11px] sm:text-xs font-mono tabular-nums font-medium text-cyan-600 dark:text-cyan-300">
          {speed.toFixed(2).replace(/\.00$/, '')}x
        </span>
      </div>
    </footer>
  );
};
