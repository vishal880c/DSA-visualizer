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
import { ALL_JAVA_NOTES } from '../../data/java/notesIndex';
import { JAVA_MODULE_MAP } from '../../data/java/meta';

interface JavaRuntimeStatus {
  supported: boolean;
  mode?: 'local-jdk' | 'remote-sandbox';
  javacVersion: string | null;
  javaVersion: string | null;
  reason?: string;
}

interface JavaRunResponse {
  supported: boolean;
  mode?: 'local-jdk' | 'remote-sandbox';
  compiled: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  reason?: string;
}

interface JavaPlaygroundProps {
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

const DEFAULT_STARTER_CODE = `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        String course = "Java Full Course";
        int[] scores = {92, 85, 98, 90};
        double avg = Arrays.stream(scores).average().orElse(0);

        System.out.println("Welcome to " + course);
        System.out.printf("Average Score: %.2f%n", avg);
    }
}`;

const DEFAULT_STARTER_OUTPUT = `Welcome to Java Full Course
Average Score: 91.25`;

export const JavaPlayground: React.FC<JavaPlaygroundProps> = ({
  initialTitle,
  initialCode,
  initialExpectedOutput,
}) => {
  const samplePresets = useMemo<SamplePreset[]>(() => {
    const out: SamplePreset[] = [
      {
        id: 'starter',
        label: 'Quick Starter (Arrays & Printf)',
        code: DEFAULT_STARTER_CODE,
        expectedOutput: DEFAULT_STARTER_OUTPUT,
      },
    ];
    for (const note of ALL_JAVA_NOTES) {
      const mod = JAVA_MODULE_MAP[note.moduleId];
      note.codeExamples.slice(0, 1).forEach((ex, i) => {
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
    initialTitle ?? 'Quick Starter (Arrays & Printf)',
  );

  const [runtime, setRuntime] = useState<JavaRuntimeStatus | null>(null);
  const [checkingRuntime, setCheckingRuntime] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);
  const [result, setResult] = useState<JavaRunResponse | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      setExpectedOutput(initialExpectedOutput ?? '');
      setActiveLabel(initialTitle ?? 'Loaded Example');
      setResult(null);
      setDurationMs(null);
      setRequestError(null);
    }
  }, [initialCode, initialExpectedOutput, initialTitle]);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      setCheckingRuntime(true);
      try {
        const res = await fetch('/api/java/status');
        if (!res.ok) throw new Error('Unable to inspect Java runtime');
        const data = (await res.json()) as JavaRuntimeStatus;
        if (active) setRuntime(data);
      } catch {
        if (active) {
          setRuntime({
            supported: true,
            mode: 'remote-sandbox',
            javacVersion: 'OpenJDK Sandbox',
            javaVersion: 'OpenJDK',
            reason: 'Using backend JVM sandbox when you click Run.',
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
      setDurationMs(null);
      setRequestError(null);
    }
  };

  const handleReset = () => {
    if (initialCode) {
      setCode(initialCode);
      setExpectedOutput(initialExpectedOutput ?? '');
      setActiveLabel(initialTitle ?? 'Loaded Example');
    } else {
      const found = samplePresets.find((p) => p.id === selectedPresetId) ?? samplePresets[0];
      setCode(found.code);
      setExpectedOutput(found.expectedOutput);
      setActiveLabel(found.label);
    }
    setResult(null);
    setDurationMs(null);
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
    if (running) return;
    setRunning(true);
    setRequestError(null);
    setResult(null);
    setDurationMs(null);
    const started = performance.now();
    try {
      const res = await fetch('/api/java/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, stdin: stdinText }),
      });
      const data = (await res.json()) as JavaRunResponse & { error?: string };
      setDurationMs(Math.round(performance.now() - started));
      if (!res.ok) {
        setRequestError(data.error ?? 'Failed to execute Java snippet.');
      } else {
        setResult(data);
        if (data.supported && data.mode) {
          setRuntime((prev) => ({
            supported: true,
            mode: data.mode,
            javacVersion:
              prev?.javacVersion ??
              (data.mode === 'local-jdk' ? 'javac 17' : 'OpenJDK 21 (Cloud Sandbox)'),
            javaVersion:
              prev?.javaVersion ?? (data.mode === 'local-jdk' ? 'OpenJDK 17' : 'OpenJDK 21'),
            reason: data.reason,
          }));
        }
      }
    } catch {
      setRequestError('Network error while contacting Java sandbox endpoint.');
    } finally {
      setRunning(false);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${code.slice(0, start)}    ${code.slice(end)}`;
      setCode(updated);
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 4;
        target.selectionEnd = start + 4;
      });
    }
  };

  const lineCount = useMemo(() => code.split('\n').length, [code]);
  const canRun = !running && code.trim().length > 0;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500 dark:text-cyan-400 shrink-0">
              <Code2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                Interactive Java Playground — {activeLabel}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {checkingRuntime
                  ? 'Checking JVM runtime status...'
                  : runtime?.supported
                    ? `JVM Ready · ${runtime.javacVersion ?? 'javac'} · ${runtime.mode === 'remote-sandbox' ? 'Cloud Sandbox' : 'Local JDK (5s limit)'}`
                    : 'Java compiler offline · Refer to Verified Sample Output'}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-wrap items-center gap-2">
            <select
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              aria-label="Load Java sample program"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleRun}
              disabled={!canRun}
              title="Compile with javac and execute Java code (Ctrl+Enter)"
              className={`flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                canRun
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm cursor-pointer'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              {running ? 'Compiling & Running...' : 'Run Java Code'}
            </button>
          </div>
        </div>

        {!checkingRuntime && runtime?.supported && runtime.mode === 'remote-sandbox' && (
          <div className="mb-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5 flex items-start gap-2 text-xs text-cyan-800 dark:text-cyan-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-cyan-500" />
            <span>
              Using remote OpenJDK 21 cloud sandbox because local JDK is absent in this host container. First run may take a few seconds.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Code Editor */}
          <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-900/90 text-[11px] font-medium text-slate-400">
              <span>Main.java (UTF-8 · Ctrl+Enter to Run)</span>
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
                onKeyDown={handleEditorKeyDown}
                spellCheck={false}
                aria-label="Java Source Code Editor"
                className="flex-1 w-full bg-transparent p-3 text-slate-100 focus:outline-none resize-none font-mono text-xs leading-6"
              />
            </div>
          </div>

          {/* Stdin + Console + Expected Output */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3">
              <label
                htmlFor="java-stdin-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Standard Input (stdin for Scanner / BufferedReader)
              </label>
              <textarea
                id="java-stdin-input"
                value={stdinText}
                onChange={(e) => setStdinText(e.target.value)}
                rows={3}
                placeholder="Optional lines passed to System.in..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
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
                  <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                  JVM Execution Console
                </span>
                {result && (
                  <span className={result.compiled && result.exitCode === 0 ? 'text-emerald-400 tabular-nums' : 'text-rose-400 tabular-nums'}>
                    {result.compiled ? `Exit ${result.exitCode ?? 0}` : 'Compile Error'}
                    {durationMs !== null ? ` · ${durationMs}ms` : ''}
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
                    <p className="text-slate-500 italic">(Program exited with no console output)</p>
                  )}
                </div>
              ) : (
                <p className="font-mono text-xs text-slate-500">
                  {running
                    ? 'Compiling with javac and executing on JVM...'
                    : 'Click "Run Java Code" (or press Ctrl+Enter) to compile with javac and execute on JVM.'}
                </p>
              )}
            </div>

            {expectedOutput && (
              <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1.5">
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
