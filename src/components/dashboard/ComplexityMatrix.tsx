import React from 'react';

const COMPLEXITY_TABLE = [
  { structure: 'Array (Contiguous)', access: 'O(1)', search: 'O(n)', insert: 'O(n)', delete: 'O(n)', space: 'O(n)' },
  { structure: 'Stack (LIFO)', access: 'O(1) top', search: 'O(n)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
  { structure: 'Queue (FIFO)', access: 'O(1) front', search: 'O(n)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
  { structure: 'Singly Linked List', access: 'O(n)', search: 'O(n)', insert: 'O(1) head', delete: 'O(1) head', space: 'O(n)' },
  { structure: 'Binary Search Tree (Avg)', access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
  { structure: 'Merge Sort', access: '—', search: '—', insert: 'O(n log n)', delete: '—', space: 'O(n)' },
  { structure: 'Binary Search (Sorted)', access: 'O(1)', search: 'O(log n)', insert: '—', delete: '—', space: 'O(1)' },
];

export const ComplexityMatrix: React.FC = () => {
  return (
    <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24]/90 overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base sm:text-lg font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
          Big-O Complexity Reference
        </h2>
        <span className="text-xs text-[#71717A] dark:text-slate-400">
          Average / Worst-Case Bounds
        </span>
      </div>

      {/* Mobile card list */}
      <div className="sm:hidden divide-y divide-[#E5E7EB] dark:divide-slate-800/70">
        {COMPLEXITY_TABLE.map((row) => (
          <div key={row.structure} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#090909] dark:text-white">
                {row.structure}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-slate-400">
                Space {row.space}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums">
              <div className="px-2.5 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-slate-900/70 flex justify-between">
                <span className="text-[#71717A]">Access</span>
                <span className="text-[#2563EB] dark:text-cyan-400 font-medium">{row.access}</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-slate-900/70 flex justify-between">
                <span className="text-[#71717A]">Search</span>
                <span className="text-[#18181B] dark:text-slate-200">{row.search}</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-slate-900/70 flex justify-between">
                <span className="text-[#71717A]">Insert</span>
                <span className="text-[#18181B] dark:text-purple-400 font-medium">{row.insert}</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-slate-900/70 flex justify-between">
                <span className="text-[#71717A]">Delete</span>
                <span className="text-[#18181B] dark:text-slate-200">{row.delete}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-transparent text-[#71717A] dark:text-slate-400">
              <th className="py-3 px-5 font-medium">Structure / Algorithm</th>
              <th className="py-3 px-4 font-medium">Access</th>
              <th className="py-3 px-4 font-medium">Search</th>
              <th className="py-3 px-4 font-medium">Insert / Time</th>
              <th className="py-3 px-4 font-medium">Delete</th>
              <th className="py-3 px-5 font-medium text-right">Space</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800/70">
            {COMPLEXITY_TABLE.map((row, idx) => (
              <tr
                key={row.structure}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="anim-row-enter hover:bg-[#F7F8FA] dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="py-3 px-5 font-medium text-[#090909] dark:text-slate-200 transition-transform duration-200 hover:translate-x-0.5">
                  {row.structure}
                </td>
                <td className="py-3 px-4 font-mono font-medium tabular-nums text-[#2563EB] dark:text-cyan-400">
                  {row.access}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-[#52525B] dark:text-slate-300">
                  {row.search}
                </td>
                <td className="py-3 px-4 font-mono font-medium tabular-nums text-[#18181B] dark:text-purple-400">
                  {row.insert}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-[#52525B] dark:text-slate-300">
                  {row.delete}
                </td>
                <td className="py-3 px-5 font-mono tabular-nums text-right text-[#52525B] dark:text-slate-300">
                  {row.space}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
