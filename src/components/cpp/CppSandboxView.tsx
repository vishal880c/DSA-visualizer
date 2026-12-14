import React, { useEffect, useState } from 'react';
import { Check, Copy, Loader2, Play, RotateCcw, Terminal } from 'lucide-react';
import { CPP_SANDBOX_PRESETS } from '../../data/cpp';
import { SmartCodeEditor } from '../terminal/SmartCodeEditor';

interface CppSandboxViewProps {
  externalCode: string | null;
  externalTitle: string | null;
  externalStdin?: string | null;
  onConsumeExternalCode: () => void;
}

interface CppRunResponse {
  supported: boolean;
  compiled?: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  reason?: string;
  durationMs: number;
}

export const CppSandboxView: React.FC<CppSandboxViewProps> = ({
  externalCode,
  externalTitle,
  externalStdin,
  onConsumeExternalCode,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState(CPP_SANDBOX_PRESETS[0].id);
  const [code, setCode] = useState(CPP_SANDBOX_PRESETS[0].code);
  const [stdin, setStdin] = useState(CPP_SANDBOX_PRESETS[0].stdin);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CppRunResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadedBanner, setLoadedBanner] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [mobilePane, setMobilePane] = useState<'code' | 'io'>('code');

  useEffect(() => {
    if (externalCode !== null) {
      setCode(externalCode);
      setStdin(externalStdin ?? '');
      setLoadedBanner(externalTitle ?? 'Custom Snippet');
      setResult(null);
      setErrorMsg(null);
      onConsumeExternalCode();
    }
  }, [externalCode, externalTitle, externalStdin, onConsumeExternalCode]);

  const handleLoadPreset = (presetId: string) => {
    const found = CPP_SANDBOX_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setCode(found.code);
    setStdin(found.stdin);
    setLoadedBanner(null);
    setResult(null);
    setErrorMsg(null);
  };

  const handleRun = async () => {
    if (!code.trim() || running) return;
    setRunning(true);
    setErrorMsg(null);
    const started = performance.now();
    try {
      const res = await fetch('/api/cpp/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, stdin }),
      });
      const raw = await res.text();
      let data: Partial<CppRunResponse> & { error?: string } = {};
      try {
        data = JSON.parse(raw);
      } catch {
        data = { error: raw || `Server returned HTTP ${res.status}` };
      }
      const elapsed =
        typeof data.durationMs === 'number'
          ? data.durationMs
          : Math.round(performance.now() - started);

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to compile/execute C++ code.');
        setResult(null);
      } else {
        setResult({
          supported: data.supported !== false,
          compiled: data.compiled,
          exitCode: data.exitCode ?? null,
          stdout: data.stdout ?? '',
          stderr: data.stderr ?? '',
          reason: data.reason,
          durationMs: elapsed,
        });
      }
      if (window.innerWidth < 1024) {
        setMobilePane('io');
      }
    } catch {
      setErrorMsg('Network error reaching C++17 execution endpoint.');
      setResult(null);
      if (window.innerWidth < 1024) {
        setMobilePane('io');
      }
    } finally {
      setRunning(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Terminal className="w-4 h-4 text-indigo-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                C++17 Interactive Compiler Sandbox
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {loadedBanner
                  ? `Loaded: ${loadedBanner}`
                  : 'Compiled with g++ -std=c++17 -O2 · Edit code and test live output'}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <select
              value={selectedPresetId}
              onChange={(e) => handleLoadPreset(e.target.value)}
              aria-label="Choose C++ preset"
              className="w-full sm:w-auto sm:max-w-[260px] min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-200"
            >
              {CPP_SANDBOX_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleLoadPreset(selectedPresetId)}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500/40 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500/40 whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <button
                type="button"
                disabled={running || !code.trim()}
                onClick={handleRun}
                className="col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 sm:py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {running ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Compiling...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    Compile &amp; Run C++17
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setMobilePane('code')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mobilePane === 'code'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Code Editor
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('io')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mobilePane === 'io'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Input &amp; Output
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Code Editor */}
          <div className={`${mobilePane === 'code' ? 'flex' : 'hidden'} lg:flex lg:col-span-7 flex-col`}>
            <SmartCodeEditor
              language="cpp"
              fileName="main.cpp"
              code={code}
              onChange={setCode}
              onRun={handleRun}
              indentTrigger="{"
              accentTextClass="text-indigo-400"
              heightClass="h-[290px] sm:h-[410px]"
              ariaLabel="C++17 Sandbox Code Editor"
              quickSnippets={[
                { label: 'Tab', insert: '    ' },
                { label: '{ }', insert: '{}', cursorBack: 1 },
                { label: '( )', insert: '()', cursorBack: 1 },
                { label: ';', insert: ';' },
                { label: '<<', insert: ' << ' },
                { label: 'cout', insert: 'cout <<  << "\\n";', cursorBack: 9 },
              ]}
              placeholder="Write C++17 code here..."
            />
          </div>

          {/* Stdin & Execution Output */}
          <div className={`${mobilePane === 'io' ? 'flex' : 'hidden'} lg:flex lg:col-span-5 flex-col gap-3`}>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1.5">
              <label
                htmlFor="cpp-sandbox-stdin"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Standard Input (stdin)
              </label>
              <textarea
                id="cpp-sandbox-stdin"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={4}
                placeholder="Optional cin input values..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-3.5 flex flex-col justify-between min-h-[220px]">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="font-semibold text-slate-300">Program Output</span>
                  {result && (
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      exit {result.exitCode ?? '?'} · {result.durationMs} ms
                    </span>
                  )}
                </div>

                {errorMsg && (
                  <pre className="text-xs font-mono text-rose-400 whitespace-pre-wrap">
                    {errorMsg}
                  </pre>
                )}

                {!errorMsg && !result && (
                  <p className="text-xs text-slate-400 py-4">
                    Click Compile &amp; Run C++17 to execute your program against g++ 17.
                  </p>
                )}

                {result && (
                  <div className="space-y-2">
                    {!result.supported && result.reason && (
                      <pre className="text-xs font-mono text-amber-300 whitespace-pre-wrap">
                        {result.reason}
                      </pre>
                    )}
                    {result.stdout && (
                      <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                        {result.stdout}
                      </pre>
                    )}
                    {result.stderr && (
                      <pre className="text-xs font-mono text-rose-400 whitespace-pre-wrap">
                        {result.stderr}
                      </pre>
                    )}
                    {result.supported && result.reason && (
                      <p className="text-xs font-mono text-amber-300 whitespace-pre-wrap">
                        {result.reason}
                      </p>
                    )}
                    {result.supported && !result.stdout && !result.stderr && !result.reason && (
                      <p className="text-xs font-mono text-slate-400">
                        (Program finished cleanly with empty stdout.)
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
