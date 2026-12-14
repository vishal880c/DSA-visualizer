import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Terminal,
  GraduationCap,
  Layers,
  TerminalSquare,
  SquareTerminal,
  FileCode2,
  Cpu,
  Bot,
  ShieldCheck,
  Mail,
  FolderOpen,
  Flame,
  Settings,
  X,
} from 'lucide-react';
import type { ModuleId } from '../../types/dsa';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'notes', label: 'Learning Notes', icon: BookOpen },
  { id: 'placement', label: 'Placement MCQs', icon: ClipboardCheck },
  { id: 'problems', label: 'Coding Problems', icon: Terminal },
  { id: 'logic-questions', label: 'Logic Questions', icon: FolderOpen },
  { id: 'dsa-5000', label: '5,000 DSA Bank', icon: Flame },
  { id: 'java-course', label: 'Java Full Course', icon: GraduationCap },
  { id: 'python-course', label: 'Python Full Course', icon: TerminalSquare },
  { id: 'spring-boot-course', label: 'Spring Boot Full Course', icon: Layers },
  { id: 'javascript-course', label: 'JS Full Course', icon: FileCode2 },
  { id: 'cpp-course', label: 'C++ Full Course', icon: Cpu },
  { id: 'terminal', label: 'Code Terminal', icon: SquareTerminal },
  { id: 'chatbot', label: 'AI Chatbot', icon: Bot },
  { id: 'contact', label: 'Contact Me', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  mobileOpen,
  onCloseMobile,
}) => {
  const { isAdmin } = useAuth();
  const visibleNavItems = isAdmin
    ? [
        ...NAV_ITEMS.slice(0, -1),
        { id: 'admin' as ModuleId, label: 'Admin Monitor', icon: ShieldCheck },
        NAV_ITEMS[NAV_ITEMS.length - 1],
      ]
    : NAV_ITEMS;

  const renderNavContent = () => (
    <div className="flex flex-col h-full py-4 px-3 select-none">
      <div className="px-3 pb-3 mb-2 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between lg:hidden">
        <span className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
          Navigation
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="DSA Modules">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectModule(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                active
                  ? 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border border-cyan-500/35 shadow-[0_0_16px_rgba(6,182,212,0.12)]'
                  : 'text-slate-600 dark:text-slate-400 border border-transparent hover:bg-slate-200/60 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800/80 px-2 space-y-1.5">
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Notes · C++, Java, Python, JS &amp; Spring Boot · Compiler &amp; Prep
        </p>
        <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
          made by <span className="text-cyan-600 dark:text-cyan-400">@vishal</span>😁
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop docked sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-56 xl:w-60 shrink-0 border-r border-slate-200 dark:border-slate-800/90 bg-white/80 dark:bg-[#070b1a]/90">
        {renderNavContent()}
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-white dark:bg-[#070b1a] border-r border-slate-200 dark:border-slate-800 shadow-2xl">
            {renderNavContent()}
          </aside>
        </div>
      )}
    </>
  );
};
