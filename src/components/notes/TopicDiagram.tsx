import React from 'react';
import type { NoteDiagramKind } from '../../types/notes';

interface TopicDiagramProps {
  kind: NoteDiagramKind;
  caption: string;
}

export const TopicDiagram: React.FC<TopicDiagramProps> = ({ kind, caption }) => {
  const renderSvg = () => {
    switch (kind) {
      case 'dsa-overview':
        return (
          <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-label="DSA Architecture diagram">
            <rect x="24" y="34" width="160" height="86" rx="10" className="fill-cyan-500/12 stroke-cyan-500/60" strokeWidth="1.5" />
            <text x="104" y="68" textAnchor="middle" className="fill-cyan-600 dark:fill-cyan-300 text-[13px] font-semibold">Data Structure</text>
            <text x="104" y="90" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Organized Memory</text>
            <path d="M192 77 L232 77" className="stroke-cyan-400" strokeWidth="2" markerEnd="url(#arrow-cyan)" />
            <rect x="240" y="34" width="160" height="86" rx="10" className="fill-purple-500/12 stroke-purple-500/60" strokeWidth="1.5" />
            <text x="320" y="68" textAnchor="middle" className="fill-purple-600 dark:fill-purple-300 text-[13px] font-semibold">Algorithm</text>
            <text x="320" y="90" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Step-by-Step Logic</text>
            <path d="M408 77 L448 77" className="stroke-blue-400" strokeWidth="2" />
            <rect x="456" y="34" width="160" height="86" rx="10" className="fill-emerald-500/12 stroke-emerald-500/60" strokeWidth="1.5" />
            <text x="536" y="68" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-300 text-[13px] font-semibold">Scalable Output</text>
            <text x="536" y="90" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Fast Time &amp; Space</text>
          </svg>
        );

      case 'complexity-curves':
        return (
          <svg viewBox="0 0 640 180" className="w-full h-auto" role="img" aria-label="Big-O complexity growth curves">
            <line x1="60" y1="145" x2="580" y2="145" className="stroke-slate-400/60" strokeWidth="1.5" />
            <line x1="60" y1="20" x2="60" y2="145" className="stroke-slate-400/60" strokeWidth="1.5" />
            <text x="320" y="168" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Input Size (n)</text>
            <text x="28" y="85" textAnchor="middle" transform="rotate(-90 28 85)" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Operations</text>
            {/* O(1) */}
            <path d="M60 135 L560 135" fill="none" className="stroke-emerald-400" strokeWidth="2.5" />
            <text x="568" y="139" className="fill-emerald-500 dark:fill-emerald-400 text-[11px] font-mono">O(1)</text>
            {/* O(log n) */}
            <path d="M60 142 Q 160 112 560 105" fill="none" className="stroke-cyan-400" strokeWidth="2.5" />
            <text x="568" y="109" className="fill-cyan-500 dark:fill-cyan-400 text-[11px] font-mono">O(log n)</text>
            {/* O(n) */}
            <path d="M60 145 L560 65" fill="none" className="stroke-blue-400" strokeWidth="2.5" />
            <text x="568" y="69" className="fill-blue-500 dark:fill-blue-400 text-[11px] font-mono">O(n)</text>
            {/* O(n^2) */}
            <path d="M60 145 Q 240 138 350 22" fill="none" className="stroke-purple-400" strokeWidth="2.5" />
            <text x="360" y="30" className="fill-purple-500 dark:fill-purple-400 text-[11px] font-mono">O(n²)</text>
            {/* O(2^n) */}
            <path d="M60 145 Q 150 142 195 20" fill="none" className="stroke-rose-400" strokeWidth="2.5" />
            <text x="206" y="28" className="fill-rose-500 dark:fill-rose-400 text-[11px] font-mono">O(2ⁿ)</text>
          </svg>
        );

      case 'arrays-1d-2d':
        return (
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="1D and 2D Array memory layout">
            <text x="36" y="26" className="fill-cyan-600 dark:fill-cyan-300 text-[12px] font-semibold">1D Contiguous Array</text>
            {[14, 28, 9, 42, 17].map((val, idx) => (
              <g key={idx} transform={`translate(${36 + idx * 60}, 38)`}>
                <rect width="54" height="44" rx="6" className="fill-cyan-500/12 stroke-cyan-500/70" strokeWidth="1.5" />
                <text x="27" y="27" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-semibold">{val}</text>
                <text x="27" y="60" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono">[{idx}]</text>
              </g>
            ))}
            <text x="390" y="26" className="fill-purple-600 dark:fill-purple-300 text-[12px] font-semibold">2D Matrix (3×3)</text>
            {[
              [1, 2, 3],
              [4, 5, 6],
              [7, 8, 9],
            ].map((row, r) =>
              row.map((val, c) => (
                <g key={`${r}-${c}`} transform={`translate(${390 + c * 48}, ${38 + r * 36})`}>
                  <rect width="44" height="32" rx="4" className="fill-purple-500/12 stroke-purple-500/60" strokeWidth="1.2" />
                  <text x="22" y="21" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono">{val}</text>
                </g>
              )),
            )}
          </svg>
        );

      case 'strings':
        return (
          <svg viewBox="0 0 640 150" className="w-full h-auto" role="img" aria-label="String character indexing">
            {['N', 'E', 'O', 'N', '_', 'D', 'S', 'A'].map((ch, idx) => {
              const highlight = idx === 0 || idx === 7;
              return (
                <g key={idx} transform={`translate(${56 + idx * 66}, 38)`}>
                  <rect
                    width="56"
                    height="52"
                    rx="7"
                    className={highlight ? 'fill-cyan-500/20 stroke-cyan-400' : 'fill-blue-500/10 stroke-blue-500/50'}
                    strokeWidth="1.5"
                  />
                  <text x="28" y="32" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[16px] font-mono font-bold">
                    {ch}
                  </text>
                  <text x="28" y="68" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono">
                    [{idx}]
                  </text>
                </g>
              );
            })}
            <text x="84" y="24" textAnchor="middle" className="fill-cyan-500 text-[11px] font-mono font-semibold">left=0</text>
            <text x="546" y="24" textAnchor="middle" className="fill-cyan-500 text-[11px] font-mono font-semibold">right=7</text>
          </svg>
        );

      case 'linked-list':
        return (
          <svg viewBox="0 0 640 150" className="w-full h-auto" role="img" aria-label="Singly Linked List pointer chain">
            <text x="64" y="26" textAnchor="middle" className="fill-cyan-500 text-[11px] font-mono font-semibold">HEAD</text>
            {[12, 24, 36, 48].map((val, idx) => {
              const x = 32 + idx * 145;
              return (
                <g key={idx}>
                  <rect x={x} y="42" width="62" height="48" rx="6" className="fill-cyan-500/12 stroke-cyan-500/70" strokeWidth="1.5" />
                  <rect x={x + 62} y="42" width="38" height="48" rx="6" className="fill-purple-500/15 stroke-purple-500/60" strokeWidth="1.5" />
                  <text x={x + 31} y="71" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-semibold">{val}</text>
                  <text x={x + 81} y="70" textAnchor="middle" className="fill-purple-500 dark:fill-purple-300 text-[10px] font-mono">next</text>
                  <line x1={x + 100} y1="66" x2={x + 140} y2="66" className="stroke-cyan-400" strokeWidth="2" />
                  <polygon points={`${x + 140},61 ${x + 140},71 ${x + 148},66`} className="fill-cyan-400" />
                </g>
              );
            })}
            <text x="598" y="71" className="fill-slate-500 dark:fill-slate-400 text-[13px] font-mono">null</text>
          </svg>
        );

      case 'stack':
        return (
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="LIFO Stack tower with TOP pointer">
            <path d="M235 28 L235 144 L405 144 L405 28" fill="none" className="stroke-slate-500/70" strokeWidth="2.5" />
            {[
              { v: 30, y: 40, top: true },
              { v: 20, y: 74, top: false },
              { v: 10, y: 108, top: false },
            ].map((b, i) => (
              <g key={i}>
                <rect
                  x="248"
                  y={b.y}
                  width="144"
                  height="28"
                  rx="6"
                  className={b.top ? 'fill-cyan-500/20 stroke-cyan-400' : 'fill-blue-500/12 stroke-blue-500/60'}
                  strokeWidth="1.5"
                />
                <text x="320" y={b.y + 19} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-semibold">
                  {b.v}
                </text>
              </g>
            ))}
            <text x="430" y="59" className="fill-cyan-500 dark:fill-cyan-300 text-[12px] font-mono font-semibold">← TOP (index 2)</text>
            <text x="155" y="42" textAnchor="middle" className="fill-emerald-500 text-[11px] font-mono">Push / Pop O(1)</text>
            <path d="M195 22 Q 245 8 280 34" fill="none" className="stroke-emerald-400" strokeWidth="1.8" strokeDasharray="4 3" />
          </svg>
        );

      case 'queue':
        return (
          <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-label="FIFO Queue with FRONT and REAR pointers">
            <text x="64" y="84" textAnchor="middle" className="fill-rose-500 text-[11px] font-mono font-semibold">Dequeue ←</text>
            {[15, 27, 42, 60].map((v, i) => (
              <g key={i} transform={`translate(${120 + i * 95}, 52)`}>
                <rect width="84" height="52" rx="8" className="fill-purple-500/12 stroke-purple-500/70" strokeWidth="1.5" />
                <text x="42" y="32" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-semibold">{v}</text>
              </g>
            ))}
            <text x="162" y="36" textAnchor="middle" className="fill-cyan-500 text-[11px] font-mono font-semibold">FRONT</text>
            <text x="447" y="36" textAnchor="middle" className="fill-purple-400 text-[11px] font-mono font-semibold">REAR</text>
            <text x="562" y="84" textAnchor="middle" className="fill-emerald-500 text-[11px] font-mono font-semibold">← Enqueue</text>
          </svg>
        );

      case 'recursion':
        return (
          <svg viewBox="0 0 640 170" className="w-full h-auto" role="img" aria-label="Recursion call stack unwind">
            {['fact(3)', 'fact(2)', 'fact(1) -> Base: 1'].map((lbl, i) => {
              const x = 60 + i * 185;
              return (
                <g key={i}>
                  <rect x={x} y="42" width="150" height="52" rx="8" className={i === 2 ? 'fill-emerald-500/15 stroke-emerald-400' : 'fill-cyan-500/12 stroke-cyan-500/60'} strokeWidth="1.5" />
                  <text x={x + 75} y="73" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono font-semibold">{lbl}</text>
                  {i < 2 && (
                    <>
                      <path d={`M ${x + 152} 58 L ${x + 182} 58`} className="stroke-cyan-400" strokeWidth="2" />
                      <path d={`M ${x + 182} 78 L ${x + 152} 78`} className="stroke-purple-400" strokeWidth="2" strokeDasharray="4 3" />
                    </>
                  )}
                </g>
              );
            })}
            <text x="320" y="132" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[12px]">
              Push Stack Frames Forward → Hit Base Case → Unwind Results Back
            </text>
          </svg>
        );

      case 'searching':
        return (
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Binary search low mid high halving">
            {[4, 11, 18, 25, 34, 49, 63].map((v, i) => {
              const isMid = i === 3;
              const elim = i > 3;
              return (
                <g key={i} transform={`translate(${54 + i * 76}, 50)`}>
                  <rect
                    width="64"
                    height="50"
                    rx="7"
                    className={
                      isMid
                        ? 'fill-cyan-500/25 stroke-cyan-400'
                        : elim
                          ? 'fill-slate-500/10 stroke-slate-500/30'
                          : 'fill-blue-500/12 stroke-blue-500/60'
                    }
                    strokeWidth="1.5"
                  />
                  <text x="32" y="30" textAnchor="middle" className={`text-[14px] font-mono font-semibold ${elim ? 'fill-slate-400' : 'fill-slate-900 dark:fill-white'}`}>
                    {v}
                  </text>
                </g>
              );
            })}
            <text x="86" y="34" textAnchor="middle" className="fill-cyan-500 text-[11px] font-mono font-semibold">LOW</text>
            <text x="314" y="34" textAnchor="middle" className="fill-purple-400 text-[11px] font-mono font-semibold">MID (Target &lt; 25)</text>
            <text x="542" y="34" textAnchor="middle" className="fill-slate-400 text-[11px] font-mono">Discarded Half</text>
          </svg>
        );

      case 'sorting':
        return (
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Divide and conquer sorting bars">
            {[48, 26, 72, 18, 36, 62, 85].map((h, i) => (
              <g key={i} transform={`translate(${95 + i * 64}, ${130 - h})`}>
                <rect
                  width="46"
                  height={h}
                  rx="6"
                  className={i >= 4 ? 'fill-emerald-500/25 stroke-emerald-400' : 'fill-cyan-500/20 stroke-cyan-400'}
                  strokeWidth="1.5"
                />
                <text x="23" y={h + 16} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono">
                  {h}
                </text>
              </g>
            ))}
          </svg>
        );

      case 'trees':
      case 'bst':
        return (
          <svg viewBox="0 0 640 175" className="w-full h-auto" role="img" aria-label="Binary Tree and BST hierarchy">
            <line x1="320" y1="36" x2="195" y2="92" className="stroke-cyan-500/60" strokeWidth="2" />
            <line x1="320" y1="36" x2="445" y2="92" className="stroke-cyan-500/60" strokeWidth="2" />
            <line x1="195" y1="92" x2="130" y2="144" className="stroke-purple-500/60" strokeWidth="2" />
            <line x1="195" y1="92" x2="255" y2="144" className="stroke-purple-500/60" strokeWidth="2" />
            <line x1="445" y1="92" x2="390" y2="144" className="stroke-purple-500/60" strokeWidth="2" />
            <line x1="445" y1="92" x2="510" y2="144" className="stroke-purple-500/60" strokeWidth="2" />
            {[
              { x: 320, y: 36, v: kind === 'bst' ? 40 : 10, root: true },
              { x: 195, y: 92, v: kind === 'bst' ? 20 : 20, root: false },
              { x: 445, y: 92, v: kind === 'bst' ? 60 : 30, root: false },
              { x: 130, y: 144, v: kind === 'bst' ? 10 : 40, root: false },
              { x: 255, y: 144, v: kind === 'bst' ? 30 : 50, root: false },
              { x: 390, y: 144, v: kind === 'bst' ? 50 : 60, root: false },
              { x: 510, y: 144, v: kind === 'bst' ? 70 : 70, root: false },
            ].map((n, idx) => (
              <g key={idx}>
                <circle cx={n.x} cy={n.y} r="19" className={n.root ? 'fill-cyan-500/25 stroke-cyan-400' : 'fill-slate-900/90 dark:fill-[#0c1430] stroke-purple-400'} strokeWidth="2" />
                <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-semibold">{n.v}</text>
              </g>
            ))}
          </svg>
        );

      case 'graphs':
        return (
          <svg viewBox="0 0 640 175" className="w-full h-auto" role="img" aria-label="Weighted cyclic Graph network">
            <line x1="160" y1="88" x2="290" y2="38" className="stroke-cyan-500/60" strokeWidth="2" />
            <line x1="160" y1="88" x2="290" y2="138" className="stroke-cyan-500/60" strokeWidth="2" />
            <line x1="290" y1="38" x2="450" y2="88" className="stroke-purple-500/60" strokeWidth="2" />
            <line x1="290" y1="138" x2="450" y2="88" className="stroke-purple-500/60" strokeWidth="2" />
            <line x1="290" y1="38" x2="290" y2="138" className="stroke-blue-400/60" strokeWidth="2" />
            {[
              { x: 160, y: 88, l: 'A' },
              { x: 290, y: 38, l: 'B' },
              { x: 290, y: 138, l: 'C' },
              { x: 450, y: 88, l: 'D' },
            ].map((v) => (
              <g key={v.l}>
                <circle cx={v.x} cy={v.y} r="20" className="fill-cyan-500/20 stroke-cyan-400" strokeWidth="2" />
                <text x={v.x} y={v.y + 5} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-bold">{v.l}</text>
              </g>
            ))}
          </svg>
        );

      case 'hashing':
        return (
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Hash function mapping keys to array buckets">
            <rect x="44" y="42" width="120" height="36" rx="6" className="fill-cyan-500/15 stroke-cyan-400" strokeWidth="1.5" />
            <text x="104" y="65" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono">"alice"</text>
            <rect x="44" y="94" width="120" height="36" rx="6" className="fill-purple-500/15 stroke-purple-400" strokeWidth="1.5" />
            <text x="104" y="117" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[12px] font-mono">"bob"</text>
            <rect x="225" y="66" width="140" height="44" rx="8" className="fill-blue-500/15 stroke-blue-400" strokeWidth="1.5" />
            <text x="295" y="92" textAnchor="middle" className="fill-blue-600 dark:fill-blue-300 text-[12px] font-mono">hash(k) % 4</text>
            <line x1="164" y1="60" x2="225" y2="84" className="stroke-cyan-400" strokeWidth="1.8" />
            <line x1="164" y1="112" x2="225" y2="94" className="stroke-purple-400" strokeWidth="1.8" />
            {[0, 1, 2, 3].map((b) => (
              <g key={b} transform={`translate(430, ${22 + b * 34})`}>
                <rect width="160" height="28" rx="5" className={b === 1 || b === 3 ? 'fill-cyan-500/15 stroke-cyan-400' : 'fill-slate-500/10 stroke-slate-500/40'} strokeWidth="1.3" />
                <text x="14" y="18" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono">[{b}]</text>
                <text x="48" y="18" className="fill-slate-900 dark:fill-white text-[11px] font-mono">
                  {b === 1 ? '→ alice' : b === 3 ? '→ bob' : 'empty'}
                </text>
              </g>
            ))}
            <line x1="365" y1="88" x2="430" y2="70" className="stroke-cyan-400" strokeWidth="1.8" />
            <line x1="365" y1="92" x2="430" y2="138" className="stroke-purple-400" strokeWidth="1.8" />
          </svg>
        );

      case 'heap':
        return (
          <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label="Min-Heap tree and backing flat array">
            <line x1="170" y1="40" x2="105" y2="92" className="stroke-cyan-400" strokeWidth="2" />
            <line x1="170" y1="40" x2="235" y2="92" className="stroke-cyan-400" strokeWidth="2" />
            <circle cx="170" cy="40" r="20" className="fill-emerald-500/20 stroke-emerald-400" strokeWidth="2" />
            <text x="170" y="45" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-bold">5</text>
            <circle cx="105" cy="92" r="18" className="fill-cyan-500/15 stroke-cyan-400" strokeWidth="1.8" />
            <text x="105" y="97" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono">12</text>
            <circle cx="235" cy="92" r="18" className="fill-cyan-500/15 stroke-cyan-400" strokeWidth="1.8" />
            <text x="235" y="97" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono">19</text>
            <text x="455" y="45" textAnchor="middle" className="fill-purple-500 dark:fill-purple-300 text-[12px] font-semibold">Flat Array Storage</text>
            {[5, 12, 19, 30, 44].map((v, i) => (
              <g key={i} transform={`translate(${330 + i * 54}, 62)`}>
                <rect width="48" height="44" rx="6" className={i === 0 ? 'fill-emerald-500/20 stroke-emerald-400' : 'fill-purple-500/12 stroke-purple-400/70'} strokeWidth="1.5" />
                <text x="24" y="27" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-mono font-semibold">{v}</text>
                <text x="24" y="60" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">[{i}]</text>
              </g>
            ))}
          </svg>
        );

      case 'greedy':
        return (
          <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-label="Greedy interval selection by earliest end time">
            <rect x="60" y="34" width="130" height="24" rx="6" className="fill-emerald-500/25 stroke-emerald-400" strokeWidth="1.5" />
            <text x="125" y="50" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-200 text-[11px] font-mono">Keep [1, 4]</text>
            <rect x="130" y="68" width="210" height="24" rx="6" className="fill-rose-500/15 stroke-rose-400/60" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="235" y="84" textAnchor="middle" className="fill-rose-500 text-[11px] font-mono">Skip Overlap [3, 8]</text>
            <rect x="220" y="102" width="150" height="24" rx="6" className="fill-emerald-500/25 stroke-emerald-400" strokeWidth="1.5" />
            <text x="295" y="118" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-200 text-[11px] font-mono">Keep [5, 9]</text>
            <rect x="410" y="102" width="160" height="24" rx="6" className="fill-emerald-500/25 stroke-emerald-400" strokeWidth="1.5" />
            <text x="490" y="118" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-200 text-[11px] font-mono">Keep [10, 14]</text>
          </svg>
        );

      case 'dp':
        return (
          <svg viewBox="0 0 640 160" className="w-full h-auto" role="img" aria-label="Bottom-Up DP table transitions">
            {[1, 1, 2, 3, 5, 8, 13].map((v, i) => (
              <g key={i} transform={`translate(${66 + i * 74}, 54)`}>
                <rect width="62" height="48" rx="7" className={i === 6 ? 'fill-purple-500/25 stroke-purple-400' : 'fill-cyan-500/12 stroke-cyan-500/70'} strokeWidth="1.5" />
                <text x="31" y="30" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[14px] font-mono font-semibold">{v}</text>
                <text x="31" y="64" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">dp[{i}]</text>
              </g>
            ))}
            <path d="M 465 52 Q 498 20 538 50" fill="none" className="stroke-purple-400" strokeWidth="2" />
            <text x="470" y="24" textAnchor="middle" className="fill-purple-400 text-[11px] font-mono">dp[i-1] + dp[i-2]</text>
          </svg>
        );
    }
  };

  return (
    <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070d20] p-4 space-y-2.5">
      {renderSvg()}
      <figcaption className="text-xs text-slate-600 dark:text-slate-400 text-center leading-relaxed">
        {caption}
      </figcaption>
    </figure>
  );
};
