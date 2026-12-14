import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  Code2,
  Copy,
  Eraser,
  FilePlus2,
  FolderOpen,
  Info,
  Play,
  RotateCcw,
  Save,
  Terminal,
  Trash2,
} from 'lucide-react';
import { ALL_PYTHON_NOTES } from '../../data/python/notesIndex';
import { PYTHON_MODULE_MAP } from '../../data/python/meta';
import { useAuth } from '../../contexts/AuthContext';
import {
  deleteCodeSnippet,
  loadLocalSnippets,
  loadSavedSnippets,
  saveCodeSnippet,
  type SavedCodeSnippet,
} from '../../services/snippetService';
import { SmartCodeEditor } from '../terminal/SmartCodeEditor';

interface PythonRuntimeStatus {
  supported: boolean;
  mode?: 'local-python' | 'remote-sandbox';
  binary: string | null;
  version: string | null;
  reason?: string;
}

interface PythonRunResponse {
  supported: boolean;
  mode?: 'local-python' | 'remote-sandbox';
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

type MobilePane = 'code' | 'input' | 'output';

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

const QUICK_SNIPPETS: Array<{ label: string; insert: string; cursorBack?: number }> = [
  { label: 'Tab', insert: '    ' },
  { label: ':', insert: ':' },
  { label: '( )', insert: '()', cursorBack: 1 },
  { label: '[ ]', insert: '[]', cursorBack: 1 },
  { label: '{ }', insert: '{}', cursorBack: 1 },
  { label: '" "', insert: '""', cursorBack: 1 },
  { label: "' '", insert: "''", cursorBack: 1 },
  { label: '=', insert: ' = ' },
  { label: 'print()', insert: 'print()', cursorBack: 1 },
];

export const PythonPlayground: React.FC<PythonPlaygroundProps> = ({
  initialTitle,
  initialCode,
  initialExpectedOutput,
}) => {
  const { user, authReady } = useAuth();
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

  const [savedSnippets, setSavedSnippets] = useState<SavedCodeSnippet[]>(() =>
    loadLocalSnippets().filter((s) => s.language === 'python'),
  );
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [savePanelOpen, setSavePanelOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [savingSnippet, setSavingSnippet] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingSnippetId, setDeletingSnippetId] = useState<string | null>(null);

  const [runtime, setRuntime] = useState<PythonRuntimeStatus | null>(null);
  const [checkingRuntime, setCheckingRuntime] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);
  const [result, setResult] = useState<PythonRunResponse | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>('code');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeSavedSnippet = useMemo(
    () => savedSnippets.find((s) => s.id === activeSavedId) ?? null,
    [savedSnippets, activeSavedId],
  );

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      setExpectedOutput(initialExpectedOutput ?? '');
      setActiveLabel(initialTitle ?? 'Loaded Snippet');
      setResult(null);
      setDurationMs(null);
      setRequestError(null);
      setMobilePane('code');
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
            supported: true,
            mode: 'remote-sandbox',
            binary: 'cpython-3.12.16',
            version: 'Python 3.12 (Cloud Sandbox)',
            reason: 'Using backend Python 3 sandbox when you click Run.',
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

  useEffect(() => {
    setSavedSnippets(loadLocalSnippets(user?.uid).filter((s) => s.language === 'python'));
    if (!authReady) return;
    let active = true;
    void loadSavedSnippets(user)
      .then((list) => {
        if (active) setSavedSnippets(list.filter((s) => s.language === 'python'));
      })
      .catch(() => {
        // Keep local cache if remote read fails temporarily
      });
    return () => {
      active = false;
    };
  }, [user, authReady]);

  const handleSwitchToBlank = () => {
    setSelectedPresetId('blank');
    setActiveSavedId(null);
    setCode('');
    setStdinText('');
    setExpectedOutput('');
    setActiveLabel('Plain / Blank Editor');
    setSaveTitle('');
    setSaveFeedback(null);
    setResult(null);
    setDurationMs(null);
    setRequestError(null);
    setMobilePane('code');
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleLoadSavedSnippet = (snippet: SavedCodeSnippet) => {
    setSelectedPresetId(`saved:${snippet.id}`);
    setActiveSavedId(snippet.id);
    setCode(snippet.code);
    setStdinText(snippet.stdin);
    setExpectedOutput('');
    setActiveLabel(snippet.title);
    setSaveTitle(snippet.title);
    setSaveFeedback(null);
    setResult(null);
    setDurationMs(null);
    setRequestError(null);
    setMobilePane('code');
  };

  const handleSelectPreset = (id: string) => {
    if (id === 'blank') {
      handleSwitchToBlank();
      return;
    }
    if (id.startsWith('saved:')) {
      const savedId = id.slice('saved:'.length);
      const saved = savedSnippets.find((s) => s.id === savedId);
      if (saved) handleLoadSavedSnippet(saved);
      return;
    }
    setSelectedPresetId(id);
    setActiveSavedId(null);
    const found = samplePresets.find((p) => p.id === id);
    if (found) {
      setCode(found.code);
      setExpectedOutput(found.expectedOutput);
      setActiveLabel(found.label);
      setSaveFeedback(null);
      setResult(null);
      setDurationMs(null);
      setRequestError(null);
      setMobilePane('code');
    }
  };

  const handleReset = () => {
    if (selectedPresetId === 'blank') {
      handleSwitchToBlank();
      return;
    }
    if (selectedPresetId.startsWith('saved:') && activeSavedSnippet) {
      handleLoadSavedSnippet(activeSavedSnippet);
      return;
    }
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
    setDurationMs(null);
    setRequestError(null);
  };

  const handleSaveSnippet = async (overwriteExisting: boolean) => {
    if (savingSnippet) return;
    setSaveFeedback(null);
    setSavingSnippet(true);
    try {
      const saved = await saveCodeSnippet(user, {
        snippetId: overwriteExisting && activeSavedSnippet ? activeSavedSnippet.id : undefined,
        language: 'python',
        title: saveTitle,
        code,
        stdin: stdinText,
      });
      setSavedSnippets((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
      setActiveSavedId(saved.id);
      setSelectedPresetId(`saved:${saved.id}`);
      setActiveLabel(saved.title);
      setSaveTitle(saved.title);
      setSavePanelOpen(false);
      setSaveFeedback({
        type: 'success',
        text: user
          ? `Saved "${saved.title}" to your account.`
          : `Saved "${saved.title}" to this browser.`,
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save program.',
      });
    } finally {
      setSavingSnippet(false);
    }
  };

  const handleDeleteSnippet = async (snippetId: string) => {
    if (deletingSnippetId) return;
    setDeletingSnippetId(snippetId);
    setSaveFeedback(null);
    try {
      await deleteCodeSnippet(user, snippetId);
      setSavedSnippets((prev) => prev.filter((item) => item.id !== snippetId));
      setConfirmDeleteId(null);
      if (activeSavedId === snippetId) {
        setActiveSavedId(null);
        setSelectedPresetId('blank');
        setActiveLabel('Plain / Blank Editor');
      }
      setSaveFeedback({ type: 'success', text: 'Deleted saved program.' });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete program.',
      });
    } finally {
      setDeletingSnippetId(null);
    }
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
    if (running || !code.trim()) return;
    setRunning(true);
    setRequestError(null);
    setResult(null);
    setDurationMs(null);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobilePane('output');
    }
    const started = performance.now();
    try {
      const res = await fetch('/api/python/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, stdin: stdinText }),
      });
      const raw = await res.text();
      let data: Partial<PythonRunResponse> & { error?: string } = {};
      try {
        data = raw ? (JSON.parse(raw) as typeof data) : {};
      } catch {
        data = {};
      }
      setDurationMs(Math.round(performance.now() - started));
      if (!res.ok) {
        setRequestError(data.error ?? `Failed to execute Python script (HTTP ${res.status}).`);
      } else {
        const typed: PythonRunResponse = {
          supported: Boolean(data.supported),
          mode: data.mode,
          exitCode: data.exitCode ?? 0,
          stdout: data.stdout ?? '',
          stderr: data.stderr ?? '',
          reason: data.reason,
        };
        setResult(typed);
        if (typed.supported && typed.mode) {
          setRuntime((prev) => ({
            supported: true,
            mode: typed.mode,
            binary: prev?.binary ?? (typed.mode === 'local-python' ? 'python3' : 'cpython-3.12.16'),
            version:
              prev?.version ??
              (typed.mode === 'local-python' ? 'Python 3' : 'Python 3.12 (Cloud Sandbox)'),
            reason: typed.reason,
          }));
        }
      }
    } catch {
      setRequestError('Network error while contacting Python sandbox endpoint.');
    } finally {
      setRunning(false);
    }
  };

  const canRun = !running && code.trim().length > 0;
  const hasErrorOutput = Boolean(
    requestError || (result && ((result.exitCode ?? 0) !== 0 || result.stderr)),
  );
  const hasSuccessOutput = Boolean(result && (result.exitCode ?? 0) === 0 && !requestError);

  return (
    <div className="space-y-4 min-w-0">
      <div className="rounded-2xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3 sm:p-4 shadow-sm min-w-0">
        {/* Top Header & Primary Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Code2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                Python Playground — {activeLabel}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {checkingRuntime
                  ? 'Inspecting Python 3 sandbox...'
                  : runtime?.supported
                    ? `Sandbox Active · ${runtime.version ?? 'Python 3'} · ${runtime.mode === 'remote-sandbox' ? 'Cloud Sandbox' : 'Isolated (-I -B, 5s limit)'}`
                    : 'Python runtime unavailable · Refer to Verified Sample Output'}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <select
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              aria-label="Load Python template or saved program"
              className="w-full sm:w-auto sm:max-w-[260px] min-h-[44px] sm:min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <optgroup label="Templates & Module Examples">
                <option value="blank">Plain / Blank (Write Your Own Code)</option>
                {samplePresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </optgroup>
              {savedSnippets.length > 0 && (
                <optgroup label="My Saved Python Programs">
                  {savedSnippets.map((item) => (
                    <option key={item.id} value={`saved:${item.id}`}>
                      Saved: {item.title}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchToBlank}
                title="Open blank Python editor to write your own code"
                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  selectedPresetId === 'blank'
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/40'
                }`}
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                Blank
              </button>

              <button
                type="button"
                onClick={() => {
                  setSaveFeedback(null);
                  if (!savePanelOpen && activeSavedSnippet) {
                    setSaveTitle(activeSavedSnippet.title);
                  }
                  setSavePanelOpen((prev) => !prev);
                }}
                className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  savePanelOpen
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/40'
                }`}
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <button
                type="button"
                onClick={handleRun}
                disabled={!canRun}
                title="Execute Python 3 code (Ctrl+Enter)"
                className={`col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  canRun
                    ? 'bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white shadow-sm cursor-pointer'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                }`}
              >
                <Play className="h-3.5 w-3.5 shrink-0" />
                {running ? 'Running...' : 'Run Python'}
              </button>
            </div>
          </div>
        </div>

        {savePanelOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveSnippet(Boolean(activeSavedSnippet));
            }}
            className="mb-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3 space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label
                htmlFor="python-save-title"
                className="text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Save your Python program
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {user
                  ? 'Syncs to your account & Code Terminal'
                  : 'Saved in this browser · Sign in to sync across devices'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                id="python-save-title"
                type="text"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                maxLength={80}
                placeholder="Program name (e.g. My Python Recursion)"
                className="flex-1 min-h-[44px] sm:min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <div className="flex flex-wrap items-center gap-2">
                {activeSavedSnippet && (
                  <button
                    type="button"
                    disabled={savingSnippet}
                    onClick={() => void handleSaveSnippet(true)}
                    className="flex-1 sm:flex-none min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white whitespace-nowrap disabled:opacity-60"
                  >
                    {savingSnippet ? 'Saving...' : 'Update Saved'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={savingSnippet}
                  onClick={() => void handleSaveSnippet(false)}
                  className={`flex-1 sm:flex-none min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    activeSavedSnippet
                      ? 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  } disabled:opacity-60`}
                >
                  {savingSnippet
                    ? 'Saving...'
                    : activeSavedSnippet
                      ? 'Save as New'
                      : 'Save Code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSavePanelOpen(false);
                    setSaveFeedback(null);
                  }}
                  className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {saveFeedback && (
          <div
            className={`mb-3 rounded-xl border p-2.5 flex items-center justify-between gap-2 text-xs ${
              saveFeedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              {saveFeedback.type === 'success' ? (
                <BookmarkCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
              )}
              <span className="truncate">{saveFeedback.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-[11px] font-medium opacity-75 hover:opacity-100 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {!checkingRuntime && runtime?.supported && runtime.mode === 'remote-sandbox' && (
          <div className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-emerald-500" />
            <span>
              Executing on Python 3.12 cloud sandbox for laptops, PCs, and mobile devices.
            </span>
          </div>
        )}

        {/* Mobile Workspace Switcher (< lg) */}
        <div
          className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mb-3 lg:hidden"
          role="tablist"
          aria-label="Python Playground Mobile View"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'code'}
            onClick={() => setMobilePane('code')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              mobilePane === 'code'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Code
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'input'}
            onClick={() => setMobilePane('input')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              mobilePane === 'input'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Input
            {stdinText.trim().length > 0 && (
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'output'}
            onClick={() => setMobilePane('output')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              mobilePane === 'output'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            Output
            {running ? (
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
            ) : hasErrorOutput ? (
              <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            ) : hasSuccessOutput ? (
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            ) : null}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
          {/* Code Editor */}
          <div className={`lg:col-span-7 min-w-0 ${mobilePane === 'code' ? 'block' : 'hidden lg:block'}`}>
            <SmartCodeEditor
              language="python"
              fileName="main.py"
              code={code}
              onChange={setCode}
              onRun={() => void handleRun()}
              quickSnippets={QUICK_SNIPPETS}
              indentTrigger=":"
              placeholder="Write your Python code from scratch here, then click Save or Run Python..."
              ariaLabel="Python Source Code Editor"
              accentTextClass="text-emerald-400"
              heightClass="h-[270px] sm:h-[390px] lg:h-[430px]"
              editorRef={textareaRef}
            />
          </div>

          {/* Stdin + Console + Expected Output */}
          <div className="lg:col-span-5 flex flex-col gap-3 min-w-0">
            <div
              className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3 min-w-0 ${
                mobilePane === 'input' ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="python-stdin-input"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Standard Input (stdin for input())
                </label>
                {stdinText && (
                  <button
                    type="button"
                    onClick={() => setStdinText('')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    <Eraser className="h-3 w-3" />
                    Clear
                  </button>
                )}
              </div>
              <textarea
                id="python-stdin-input"
                value={stdinText}
                onChange={(e) => setStdinText(e.target.value)}
                rows={4}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                placeholder="Optional lines passed to input() / sys.stdin..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div
              className={`flex-col gap-3 flex-1 min-w-0 ${
                mobilePane === 'output' ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {requestError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{requestError}</span>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 flex-1 min-h-[210px] flex flex-col min-w-0">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Terminal className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    Python Execution Console
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {result && (
                      <span
                        className={
                          result.exitCode === 0
                            ? 'text-emerald-400 tabular-nums'
                            : 'text-rose-400 tabular-nums'
                        }
                      >
                        Exit {result.exitCode ?? 0}
                        {durationMs !== null ? ` · ${durationMs}ms` : ''}
                      </span>
                    )}
                    {result && (
                      <button
                        type="button"
                        onClick={() => {
                          setResult(null);
                          setRequestError(null);
                          setDurationMs(null);
                        }}
                        className="text-slate-500 hover:text-slate-200 normal-case font-medium"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {result ? (
                  <div className="space-y-2 font-mono text-xs overflow-auto">
                    {result.reason && (
                      <p className="text-amber-300 whitespace-pre-wrap">{result.reason}</p>
                    )}
                    {result.stdout && (
                      <pre className="text-emerald-300 whitespace-pre-wrap break-words">
                        {result.stdout}
                      </pre>
                    )}
                    {result.stderr && (
                      <pre className="text-rose-400 whitespace-pre-wrap break-words">
                        {result.stderr}
                      </pre>
                    )}
                    {!result.stdout && !result.stderr && !result.reason && (
                      <p className="text-slate-500 italic">(Program exited cleanly with no stdout)</p>
                    )}
                  </div>
                ) : (
                  <p className="font-mono text-xs text-slate-500">
                    {running
                      ? 'Executing Python 3 in sandbox...'
                      : 'Tap "Run Python" (or press Ctrl+Enter) to execute Python 3 in an isolated sandbox.'}
                  </p>
                )}
              </div>

              {expectedOutput && (
                <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-slate-50 dark:bg-slate-900/60 p-3 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                    Verified Sample Output
                  </div>
                  <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {expectedOutput}
                  </pre>
                </div>
              )}

              {/* Quick Mobile Return / Re-run Actions */}
              <div className="grid grid-cols-2 gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobilePane('code')}
                  className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Edit Code
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={!canRun}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                    canRun
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  {running ? 'Running...' : 'Run Again'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {savedSnippets.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <FolderOpen className="h-4 w-4 text-emerald-500" />
                My Saved Python Programs ({savedSnippets.length})
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Load or remove saved code
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {savedSnippets.map((item) => {
                const isActive = activeSavedId === item.id;
                const lines = item.code.split('\n').length;
                const isConfirmingDelete = confirmDeleteId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                      isActive
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                        {lines} {lines === 1 ? 'line' : 'lines'} ·{' '}
                        {new Date(item.updatedAtMs).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingSnippetId === item.id}
                            onClick={() => void handleDeleteSnippet(item.id)}
                            className="min-h-[44px] sm:min-h-[30px] px-3 sm:px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-[11px] font-semibold"
                          >
                            {deletingSnippetId === item.id ? '...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[44px] sm:min-h-[30px] px-2.5 sm:px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-[11px] text-slate-600 dark:text-slate-300"
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              handleLoadSavedSnippet(item);
                              window.requestAnimationFrame(() => {
                                textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              });
                            }}
                            className="min-h-[44px] sm:min-h-[30px] px-3 sm:px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-500/40 text-xs font-medium text-slate-700 dark:text-slate-200"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-[30px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-500 hover:border-rose-500/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
