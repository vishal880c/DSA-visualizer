import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { JS_SANDBOX_PRESETS } from '../../data/javascript';

interface ConsoleEntry {
  id: string;
  level: 'log' | 'warn' | 'error' | 'table';
  text: string;
}

interface JavaScriptSandboxViewProps {
  externalCode?: string | null;
  externalTitle?: string | null;
  onConsumeExternalCode?: () => void;
}

function formatValue(val: unknown, depth = 0): string {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (typeof val === 'string') return depth === 0 ? val : `'${val}'`;
  if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') {
    return String(val);
  }
  if (typeof val === 'symbol') return val.toString();
  if (typeof val === 'function') return `[Function: ${val.name || 'anonymous'}]`;
  if (val instanceof Error) return `${val.name}: ${val.message}`;
  if (depth > 3) return '[Object]';

  if (Array.isArray(val)) {
    const items = val.map((item) => formatValue(item, depth + 1));
    return `[ ${items.join(', ')} ]`;
  }
  if (val instanceof Map) {
    const pairs = Array.from(val.entries()).map(
      ([k, v]) => `${formatValue(k, depth + 1)} => ${formatValue(v, depth + 1)}`,
    );
    return `Map(${val.size}) { ${pairs.join(', ')} }`;
  }
  if (val instanceof Set) {
    const items = Array.from(val.values()).map((v) => formatValue(v, depth + 1));
    return `Set(${val.size}) { ${items.join(', ')} }`;
  }
  try {
    const entries = Object.entries(val as Record<string, unknown>).map(
      ([k, v]) => `${k}: ${formatValue(v, depth + 1)}`,
    );
    return `{ ${entries.join(', ')} }`;
  } catch {
    return String(val);
  }
}

export const JavaScriptSandboxView: React.FC<JavaScriptSandboxViewProps> = ({
  externalCode,
  externalTitle,
  onConsumeExternalCode,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(JS_SANDBOX_PRESETS[0].id);
  const [code, setCode] = useState<string>(JS_SANDBOX_PRESETS[0].code);
  const [activeLabel, setActiveLabel] = useState<string>(JS_SANDBOX_PRESETS[0].label);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [mobilePane, setMobilePane] = useState<'code' | 'console'>('code');
  const pendingTimersRef = useRef<number[]>([]);
  const runIdRef = useRef(0);
  const mountedRef = useRef(true);

  const clearPendingTimers = () => {
    pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
    pendingTimersRef.current = [];
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearPendingTimers();
    };
  }, []);

  useEffect(() => {
    if (externalCode) {
      clearPendingTimers();
      runIdRef.current += 1;
      setCode(externalCode);
      setActiveLabel(externalTitle || 'Loaded from Course');
      setSelectedPresetId('custom');
      setLogs([]);
      setDurationMs(null);
      setRunning(false);
      onConsumeExternalCode?.();
    }
  }, [externalCode, externalTitle, onConsumeExternalCode]);

  const handleLoadPreset = (presetId: string) => {
    const found = JS_SANDBOX_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    clearPendingTimers();
    runIdRef.current += 1;
    setSelectedPresetId(found.id);
    setCode(found.code);
    setActiveLabel(found.label);
    setLogs([]);
    setDurationMs(null);
    setRunning(false);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => {
        if (mountedRef.current) setCopied(false);
      }, 1500);
    } catch {
      // ignore
    }
  };

  const handleRun = async () => {
    clearPendingTimers();
    const currentRunId = ++runIdRef.current;
    setRunning(true);
    setLogs([]);
    setDurationMs(null);
    if (window.innerWidth < 1024) {
      setMobilePane('console');
    }

    const isStale = () => !mountedRef.current || runIdRef.current !== currentRunId;

    const captured: ConsoleEntry[] = [];
    const appendLog = (level: ConsoleEntry['level'], args: unknown[]) => {
      if (isStale()) return;
      const text =
        level === 'table'
          ? JSON.stringify(args[0], null, 2)
          : args.map((arg) => formatValue(arg, 0)).join(' ');
      const entry: ConsoleEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        level,
        text,
      };
      captured.push(entry);
      setLogs([...captured]);
    };

    const customConsole = {
      log: (...args: unknown[]) => appendLog('log', args),
      info: (...args: unknown[]) => appendLog('log', args),
      warn: (...args: unknown[]) => appendLog('warn', args),
      error: (...args: unknown[]) => appendLog('error', args),
      dir: (...args: unknown[]) => appendLog('log', args),
      table: (data: unknown) => appendLog('table', [data]),
      clear: () => {
        if (isStale()) return;
        captured.length = 0;
        setLogs([]);
      },
    };

    const scopedSetTimeout = (fn: (...args: unknown[]) => void, ms = 0, ...rest: unknown[]) => {
      const clampedMs = Math.min(Number(ms) || 0, 1500);
      const id = window.setTimeout(() => {
        if (isStale()) return;
        try {
          fn(...rest);
        } catch (err) {
          appendLog('error', [err]);
        }
      }, clampedMs);
      pendingTimersRef.current.push(id);
      return id;
    };

    const start = performance.now();
    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
        ...args: string[]
      ) => (consoleObj: typeof customConsole, setTimeoutFn: typeof scopedSetTimeout) => Promise<void>;

      const compiled = new AsyncFunction('console', 'setTimeout', code);
      await compiled(customConsole, scopedSetTimeout);
      // Allow short zero-delay timers & chained microtasks (Event Loop presets) to flush visibly
      await new Promise<void>((resolve) => {
        const flushId = window.setTimeout(resolve, 60);
        pendingTimersRef.current.push(flushId);
      });
    } catch (err) {
      appendLog('error', [err]);
    } finally {
      if (!isStale()) {
        const elapsed = +(performance.now() - start).toFixed(2);
        setDurationMs(elapsed);
        setRunning(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-amber-500" />
              JavaScript Interactive Sandbox — {activeLabel}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Runs real ES2024 JavaScript in your browser including top-level await, Promises, Microtasks, and console.table.
            </p>
          </div>

          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset(JS_SANDBOX_PRESETS[0].id)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              disabled={running}
              onClick={handleRun}
              className="col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white px-4 py-2 sm:py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              {running ? 'Running...' : 'Run Code'}
            </button>
          </div>
        </div>

        {/* Presets Bar */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 pb-0.5 sm:pb-0">
          {JS_SANDBOX_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className={`min-h-[38px] sm:min-h-0 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-amber-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-amber-500/40'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Mobile Editor/Console Tabs */}
      <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/95 dark:bg-[#090f24]/90 border border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setMobilePane('code')}
          className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            mobilePane === 'code'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Code Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('console')}
          className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            mobilePane === 'console'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Console ({logs.length})
        </button>
      </div>

      {/* Split Editor & Console Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className={`${mobilePane === 'code' ? 'flex' : 'hidden'} lg:flex lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden flex-col`}
        >
          <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>index.js</span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {code.split('\n').length} lines
            </span>
          </div>
          <textarea
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setSelectedPresetId('custom');
            }}
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            aria-label="JavaScript Code Editor"
            className="w-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] flex-1 p-3.5 sm:p-4 bg-slate-950 font-mono text-base sm:text-sm text-slate-100 leading-relaxed focus:outline-none resize-y"
          />
        </div>

        <div
          className={`${mobilePane === 'console' ? 'flex' : 'hidden'} lg:flex lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden flex-col`}
        >
          <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Console Output
              </span>
              {durationMs !== null && (
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  · {durationMs} ms
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setLogs([]);
                setDurationMs(null);
              }}
              className="min-h-[36px] sm:min-h-0 px-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-rose-500"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          </div>

          <div className="flex-1 min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] max-h-[500px] overflow-y-auto bg-slate-950 p-3.5 font-mono text-xs space-y-2">
            {logs.length === 0 ? (
              <div className="text-slate-500 italic">
                Click &ldquo;Run Code&rdquo; to execute the script and inspect console output.
              </div>
            ) : (
              logs.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`rounded-lg border px-2.5 py-2 whitespace-pre-wrap break-words leading-relaxed ${
                    entry.level === 'error'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                      : entry.level === 'warn'
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                        : 'border-slate-800 bg-slate-900/80 text-emerald-300'
                  }`}
                >
                  <span className="text-slate-500 mr-2 select-none tabular-nums">
                    {idx + 1}.
                  </span>
                  {entry.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
