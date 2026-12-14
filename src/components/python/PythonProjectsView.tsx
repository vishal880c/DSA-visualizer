import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileCode2,
  FolderKanban,
  Layers,
  Play,
} from 'lucide-react';
import { PYTHON_PROJECTS } from '../../data/python/projects';

interface PythonProjectsViewProps {
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
}

export const PythonProjectsView: React.FC<PythonProjectsViewProps> = ({
  onLoadInPlayground,
}) => {
  const [levelFilter, setLevelFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(PYTHON_PROJECTS[0].id);
  const [selectedFileIdx, setSelectedFileIdx] = useState<number>(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const visibleProjects = useMemo(() => {
    if (levelFilter === 'all') return PYTHON_PROJECTS;
    return PYTHON_PROJECTS.filter((p) => p.level === levelFilter);
  }, [levelFilter]);

  const activeProject =
    visibleProjects.find((p) => p.id === selectedProjectId) ?? visibleProjects[0] ?? PYTHON_PROJECTS[0];
  const activeFile = activeProject.files[selectedFileIdx] ?? activeProject.files[0];

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setSelectedFileIdx(0);
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderKanban className="w-4.5 h-4.5 text-emerald-500" />
            15 Guided Python Projects (Beginner · Intermediate · Advanced)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            5 Beginner CLI projects, 5 Intermediate utility &amp; API apps, and 5 Advanced backend systems (FastAPI, Django, Auth, E-Commerce, AI Proxy).
          </p>
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
          {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevelFilter(lvl);
                const first =
                  lvl === 'all'
                    ? PYTHON_PROJECTS[0]
                    : PYTHON_PROJECTS.find((p) => p.level === lvl);
                if (first) handleSelectProject(first.id);
              }}
              className={`min-h-[40px] sm:min-h-0 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                levelFilter === lvl
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {lvl === 'all' ? 'All 15 Projects' : `${lvl} (5)`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left / Mobile Project Picker */}
        <aside className="xl:col-span-4 space-y-2">
          <div className="flex xl:flex-col overflow-x-auto no-scrollbar xl:overflow-visible gap-2.5 pb-1 xl:pb-0">
            {visibleProjects.map((proj, idx) => {
              const active = proj.id === activeProject.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleSelectProject(proj.id)}
                  className={`min-w-[235px] sm:min-w-[260px] xl:min-w-0 xl:w-full shrink-0 text-left rounded-xl border p-3.5 transition-colors ${
                    active
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 hover:border-emerald-500/35'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    Project #{idx + 1} · {proj.level}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {proj.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {proj.summary}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Project Details & Source */}
        <div className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {activeProject.level} Project Blueprint · {activeProject.files.length} file(s)
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-0.5">
                {activeProject.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {activeProject.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onLoadInPlayground(
                  `${activeProject.title} (${activeFile.filename})`,
                  activeFile.code,
                  activeProject.expectedOutput,
                )
              }
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              Open in Python Playground
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-500" />
                Core Features &amp; Concepts
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                {activeProject.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
              <p className="pt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                Concepts: {activeProject.conceptsUsed.join(' · ')}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-white">
                Architecture Steps
              </div>
              <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                {activeProject.architectureSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Multi-file Switcher */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {activeProject.files.map((f, idx) => (
                  <button
                    key={f.filename}
                    type="button"
                    onClick={() => setSelectedFileIdx(idx)}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-mono whitespace-nowrap ${
                      idx === selectedFileIdx
                        ? 'bg-slate-950 text-emerald-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    {f.filename}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopy(activeFile.filename, activeFile.code)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
              >
                {copiedKey === activeFile.filename ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedKey === activeFile.filename ? 'Copied' : 'Copy File'}
              </button>
            </div>

            <pre className="p-3.5 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto max-h-[380px]">
              {activeFile.code}
            </pre>
          </div>

          <div className="rounded-lg bg-slate-900 text-emerald-300 p-3 font-mono text-xs whitespace-pre-wrap">
            Expected Output:{'\n'}
            {activeProject.expectedOutput}
          </div>
        </div>
      </div>
    </div>
  );
};
