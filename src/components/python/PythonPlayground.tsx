import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Info,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { ALL_PYTHON_NOTES } from '../../data/python/notesIndex';
import { PYTHON_MODULE_MAP } from '../../data/python/meta';

interface PythonRuntimeStatus {
  supported: boolean;
  binary: string | null;
  version: string | null;
  reason?: string;
}

interface PythonRunResponse {
  supported: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  reason?: string;
}

interface PythonPlaygroundProps {
  initialTitle?: string;
  initialCode?: string;
  initialExpectedOutput?: string;
}

interface SamplePreset {
  id: string;
  label: string;
  code: string;
  expectedOutput: string;
}

const DEFAULT_STARTER_CODE = `course = "Python Full Course"
scores = [92, 88, 96, 91]
avg = sum(scores) / len(scores)

print(f"Welcome to {course}")
print(f"Average Score: {avg:.2f}")
for i, val in enumerate(scores, start=1):
    print(f"Module Quiz {i}: {val}%")`;

const DEFAULT_STARTER_OUTPUT = `Welcome to Python Full Course
Average Score: 91.75
Module Quiz 1: 92%
Module Quiz 2: 88%
Module Quiz 3: 96%
Module Quiz 4: 91%`;

export const PythonPlayground: React.FC<PythonPlaygroundProps> = ({
  initialTitle,
  initialCode,
  initialExpectedOutput,
}) => {
  const samplePresets = useMemo<SamplePreset[]>(() => {
    const out: SamplePreset[] = [
      {
        id: 'starter',
        label: 'Quick Starter (Lists, Loops & f-strings)',
        code: DEFAULT_STARTER_CODE,
        expectedOutput: DEFAULT_STARTER_OUTPUT,
      },
    ];
    for (const note of ALL_PYTHON_NOTES) {
      const mod = PYTHON_MODULE_MAP[note.moduleId];
      if (!mod) continue;
      note.practicalExamples.slice(0, 1).forEach((ex, i) => {
        out.push({
          id: `${note.moduleId}-${i}`,
          label: `M${mod.order}: ${mod.shortTitle} — ${ex.title}`,
          code: ex.code,
          expectedOutput: ex.expectedOutput,
        });
      });
    }
    return out;
  }, []);

  const [selectedPresetId, setSelectedPresetId] = useState<string>('starter');
  const [code, setCode] = useState<string>(initialCode ?? DEFAULT_STARTER_CODE);
  const [stdinText, setStdinText] = useState<string>('');
  const [expectedOutput, setExpectedOutput] = useState<string>(
    initialExpectedOutput ?? DEFAULT_STARTER_OUTPUT,
  );
  const [activeLabel, setActiveLabel] = useState<string>(
    initialTitle ?? 'Quick Starter (Lists, Loops & f-strings)',
  );

  const [runtime, setRuntime] = useState<PythonRuntimeStatus | null>(null);
  const [checkingRuntime, setCheckingRuntime] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);
  const [result, setResult] = useState<PythonRunResponse | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      setExpectedOutput(initialExpectedOutput ?? '');
      setActiveLabel(initialTitle ?? 'Loaded Snippet');
      setResult(null);
      setRequestError(null);
    }
  }, [initialCode, initialExpectedOutput, initialTitle]);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      setCheckingRuntime(true);
      try {
        const res = await fetch('/api/python/status');
        if (!res.ok) throw new Error('Unable to inspect Python runtime');
        const data = (await res.json()) as PythonRuntimeStatus;
        if (active) setRuntime(data);
      } catch {
        if (active) {
          setRuntime({
            supported: false,
            binary: null,
            version: null,
            reason:
              'Unable to reach server Python runtime check. You can still edit and copy code cleanly.',
          });
        }
      } finally {
        if (active) setCheckingRuntime(false);
      }
    };
    void fetchStatus();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const found = samplePresets.find((p) => p.id === id);
    if (found) {
      setCode(found.code);
      setExpectedOutput(found.expectedOutput);
      setActiveLabel(found.label);
      setResult(null);
      setRequestError(null);
    }
  };

  const handleReset = () => {
    if (initialCode) {
      setCode(initialCode);
      setExpectedOutput(initialExpectedOutput ?? '');
      setActiveLabel(initialTitle ?? 'Loaded Snippet');
    } else {
      const found = samplePresets.find((p) => p.id === selectedPresetId) ?? samplePresets[0];
      setCode(found.code);
      setExpectedOutput(found.expectedOutput);
      setActiveLabel(found.label);
    }
    setResult(null);
    setRequestError(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleRun = async () => {
    setRunning(true);
    setRequestError(null);
    setResult(null);
    try {
      const res = await fetch('/api/python/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, stdin: stdinText }),
      });
      const data = (await res.json()) as PythonRunResponse & { error?: string };
      if (!res.ok) {
        setRequestError(data.error ?? 'Failed to execute Python script.');
      } else {
        setResult(data);
      }
    } catch {
      setRequestError('Network error while contacting Python sandbox endpoint.');
    } finally {
      setRunning(false);
    }
  };

  const lineCount = useMemo(() => code.split('\n').length, [code]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Code2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                Interactive Python Playground — {activeLabel}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {checkingRuntime
                  ? 'Inspecting Python 3 sandbox...'
                  : runtime?.supported
                    ? `Live Sandbox Active · ${runtime.version ?? 'Python 3'} (-I -B isolated mode, 5s limit)`
                    : 'Server Python unavailable · Editing, copy & sample output active'}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-wrap items-center gap-2">
            <select
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              aria-label="Load Python module preset"
              className="w-full sm:w-auto sm:max-w-[260px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {samplePresets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleRun}
              disabled={running || checkingRuntime || runtime?.supported === false}
              className={`flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                runtime?.supported
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              {running ? 'Running Python...' : 'Run Python'}
            </button>
          </div>
        </div>

        {!checkingRuntime && runtime && !runtime.supported && (
          <div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <p className="font-semibold">Python Sandbox Notice</p>
              <p className="mt-0.5 text-amber-700 dark:text-amber-300/90">
                {runtime.reason} We never fake Python execution output.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Code Editor */}
          <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-900/90 text-[11px] font-medium text-slate-400">
              <span>main.py (UTF-8)</span>
              <span className="tabular-nums">{lineCount} lines · {code.length}/12000 chars</span>
            </div>
            <div className="flex flex-1 min-h-[250px] sm:min-h-[340px] max-h-[400px] sm:max-h-[480px] overflow-auto font-mono text-xs leading-6">
              <div
                aria-hidden="true"
                className="select-none py-3 px-2.5 text-right text-slate-600 bg-slate-900/50 border-r border-slate-800/80 tabular-nums"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                aria-label="Python Source Code Editor"
                className="flex-1 w-full bg-transparent p-3 text-slate-100 focus:outline-none resize-none font-mono text-xs leading-6"
              />
            </div>
          </div>

          {/* Stdin + Console + Expected Output */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3">
              <label
                htmlFor="python-stdin-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Standard Input (stdin for `input()`)
              </label>
              <textarea
                id="python-stdin-input"
                value={stdinText}
                onChange={(e) => setStdinText(e.target.value)}
                rows={3}
                placeholder="Optional lines passed to input() / sys.stdin..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {requestError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{requestError}</span>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 flex-1 min-h-[150px] flex flex-col">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                  Python Execution Console
                </span>
                {result && (
                  <span
                    className={
                      result.exitCode === 0
                        ? 'text-emerald-400 tabular-nums'
                        : 'text-rose-400 tabular-nums'
                    }
                  >
                    Exit {result.exitCode ?? 0}
                  </span>
                )}
              </div>

              {result ? (
                <div className="space-y-2 font-mono text-xs overflow-auto">
                  {result.reason && <p className="text-amber-300 whitespace-pre-wrap">{result.reason}</p>}
                  {result.stdout && (
                    <pre className="text-emerald-300 whitespace-pre-wrap break-words">{result.stdout}</pre>
                  )}
                  {result.stderr && (
                    <pre className="text-rose-400 whitespace-pre-wrap break-words">{result.stderr}</pre>
                  )}
                  {!result.stdout && !result.stderr && !result.reason && (
                    <p className="text-slate-500 italic">(Program exited cleanly with no stdout)</p>
                  )}
                </div>
              ) : (
                <p className="font-mono text-xs text-slate-500">
                  {runtime?.supported
                    ? 'Click "Run Python" to execute real Python 3 inside an isolated 5s sandbox.'
                    : 'Runtime execution unavailable without python3; inspect Verified Sample Output below.'}
                </p>
              )}
            </div>

            {expectedOutput && (
              <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                  Verified Sample Output
                </div>
                <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                  {expectedOutput}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
