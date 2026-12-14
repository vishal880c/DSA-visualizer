import React, { useState } from 'react';
import { Check, Code2, Copy, FolderKanban, Layers, Play, Terminal } from 'lucide-react';
import { JAVA_PROJECTS } from '../../data/java/projects';

interface JavaProjectsViewProps {
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
}

export const JavaProjectsView: React.FC<JavaProjectsViewProps> = ({
  onLoadInPlayground,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(JAVA_PROJECTS[0].id);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const project =
    JAVA_PROJECTS.find((p) => p.id === selectedProjectId) ?? JAVA_PROJECTS[0];
  const activeFile = project.files[selectedFileIndex] ?? project.files[0];

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setSelectedFileIndex(0);
  };

  const handleCopyFile = async (filename: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(filename);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left Project List */}
      <div className="lg:col-span-4 space-y-2.5">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5">
          <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-cyan-500" />
            Java Portfolio Projects (7)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Console OOP systems, JDBC CRUD, and Spring Boot REST API blueprints ready to study and extend.
          </p>
        </div>

        <div className="flex overflow-x-auto no-scrollbar lg:flex-col gap-2.5 pb-1 lg:pb-0">
          {JAVA_PROJECTS.map((item, idx) => {
            const active = item.id === project.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProject(item.id)}
                className={`shrink-0 w-[220px] sm:w-[250px] lg:w-full text-left rounded-xl border p-3.5 transition-all ${
                  active
                    ? 'border-cyan-500/50 bg-cyan-500/10 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 text-slate-700 dark:text-slate-300 hover:border-cyan-500/35'
                }`}
              >
                <div className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 tabular-nums">
                  Project {idx + 1} · {item.level} · {item.files.length} file{item.files.length > 1 ? 's' : ''}
                </div>
                <div className="text-sm font-semibold mt-0.5 truncate lg:whitespace-normal">{item.title}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {item.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Project Blueprint & Source Viewer */}
      <div className="lg:col-span-8 space-y-4 min-w-0">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                {project.level} Capstone Project
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-0.5">
                {project.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {project.summary}
              </p>
            </div>

            {activeFile && (
              <button
                type="button"
                onClick={() =>
                  onLoadInPlayground(
                    `${project.title} (${activeFile.filename})`,
                    activeFile.code,
                    project.expectedOutput,
                  )
                }
                className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Load in Playground
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-500" />
                Concepts &amp; Features
              </h4>
              <div className="text-xs text-slate-700 dark:text-slate-300 mb-2">
                <span className="font-semibold">Stack: </span>
                {project.conceptsUsed.join(' · ')}
              </div>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {project.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Architecture Walkthrough
              </h4>
              <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal pl-4">
                {project.architectureSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Code Tabs */}
          {activeFile && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-900/90 border-b border-slate-800">
                <div className="flex overflow-x-auto no-scrollbar items-center gap-1.5 max-w-full">
                  {project.files.map((file, idx) => (
                    <button
                      key={file.filename}
                      type="button"
                      onClick={() => setSelectedFileIndex(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono whitespace-nowrap shrink-0 ${
                        idx === selectedFileIndex
                          ? 'bg-cyan-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <Code2 className="w-3 h-3" />
                      {file.filename}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyFile(activeFile.filename, activeFile.code)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-500/40"
                >
                  {copiedKey === activeFile.filename ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedKey === activeFile.filename ? 'Copied' : 'Copy File'}
                </button>
              </div>
              <pre className="p-4 font-mono text-xs text-slate-100 overflow-x-auto max-h-[420px]">
                {activeFile.code}
              </pre>
            </div>
          )}

          {/* Expected Output */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1.5 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              Expected Runtime / API Output
            </div>
            <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
              {project.expectedOutput}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
