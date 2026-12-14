import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileCode2,
  FolderTree,
  Play,
  Server,
  TerminalSquare,
} from 'lucide-react';
import {
  CATALOG_BLUEPRINT_FILES,
  CATALOG_ENDPOINT_DEMOS,
} from '../../data/springBoot';

export const SpringBootCrudBlueprintView: React.FC = () => {
  const [selectedFileId, setSelectedFileId] = useState<string>(
    CATALOG_BLUEPRINT_FILES[0]?.id ?? 'pom',
  );
  const [selectedDemoId, setSelectedDemoId] = useState<string>(
    CATALOG_ENDPOINT_DEMOS[0]?.id ?? 'post-create',
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    CATALOG_BLUEPRINT_FILES.find((f) => f.id === selectedFileId) ??
    CATALOG_BLUEPRINT_FILES[0];

  const activeDemo =
    CATALOG_ENDPOINT_DEMOS.find((d) => d.id === selectedDemoId) ??
    CATALOG_ENDPOINT_DEMOS[0];

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Architecture Header */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Chapter 8 End-to-End Blueprint · Boot 4.2.0 · Java 25 · com.springboot.catalog
            </div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-0.5">
              Product Catalog CRUD API (11 Files &amp; Request Simulator)
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {CATALOG_BLUEPRINT_FILES.length} source &amp; config files · {CATALOG_ENDPOINT_DEMOS.length} HTTP traces
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Inspect the complete production-shaped Spring Boot 4.2 catalog service—validated record DTOs, JPA entity with dirty checking, transactional service boundary, RFC 9457 ProblemDetail error advice, and @WebMvcTest with @MockitoBean.
        </p>
      </section>

      {/* Source Explorer: Left Tree + Right Code */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3 space-y-1.5 max-h-[240px] lg:max-h-[540px] overflow-y-auto">
          <div className="flex items-center gap-2 px-1.5 pb-2 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <FolderTree className="w-3.5 h-3.5 text-emerald-500" />
            Project Files (11)
          </div>
          {CATALOG_BLUEPRINT_FILES.map((file) => {
            const active = file.id === activeFile?.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedFileId(file.id)}
                className={`w-full min-h-[44px] sm:min-h-0 text-left rounded-lg px-2.5 py-2 transition-colors ${
                  active
                    ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200'
                    : 'border border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span className="text-xs font-semibold font-mono truncate">
                    {file.filename}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate pl-5 mt-0.5">
                  {file.layer}
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden flex flex-col">
          {activeFile && (
            <>
              <div className="px-4 py-3 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold text-slate-900 dark:text-white truncate">
                    {activeFile.path}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeFile.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(`file-${activeFile.id}`, activeFile.code)}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
                >
                  {copiedId === `file-${activeFile.id}` ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedId === `file-${activeFile.id}` ? 'Copied' : 'Copy File'}
                </button>
              </div>
              <pre className="p-4 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed flex-1 max-h-[470px]">
                {activeFile.code}
              </pre>
            </>
          )}
        </div>
      </section>

      {/* Interactive HTTP Request / Response Simulator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-500" />
              Interactive Endpoint Trace Simulator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select any HTTP operation below to inspect the exact curl payload, status line, headers, JSON/ProblemDetail body, and MVC-to-JPA boundary flow.
            </p>
          </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 sm:pb-0">
          {CATALOG_ENDPOINT_DEMOS.map((demo) => {
            const active = demo.id === activeDemo?.id;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => setSelectedDemoId(demo.id)}
                className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-cyan-500/45'
                }`}
              >
                <Play className="w-3 h-3" />
                {demo.title}
              </button>
            );
          })}
        </div>

        {activeDemo && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                  <TerminalSquare className="w-3.5 h-3.5 text-emerald-500" />
                  Client Request ({activeDemo.method} {activeDemo.path})
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(`curl-${activeDemo.id}`, activeDemo.curl)}
                  className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  {copiedId === `curl-${activeDemo.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedId === `curl-${activeDemo.id}` ? 'Copied' : 'Copy curl'}
                </button>
              </div>
              <pre className="p-3.5 bg-slate-950 font-mono text-xs text-cyan-200 overflow-x-auto leading-relaxed">
                {activeDemo.curl}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
              <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                  {activeDemo.statusLine}
                </span>
              </div>
              <pre className="p-3.5 bg-slate-950 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed flex-1">
                {`${activeDemo.responseHeaders}\n\n${activeDemo.responseBody || '(No body)'}`}
              </pre>
              <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-white">Boundary Trace: </span>
                {activeDemo.boundaryNote}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
