import React from 'react';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import type { ModuleId } from '../../types/dsa';
import { useAuth } from '../../contexts/AuthContext';
import { ICON_EFFECT_CLASS, NAV_GROUPS } from '../../lib/navigation';

interface SidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const BrandMark: React.FC = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className="shrink-0 icon-brand-float"
  >
    <rect
      x="2"
      y="2"
      width="24"
      height="24"
      rx="7"
      className="fill-[#090909] dark:fill-cyan-500/15 dark:stroke-cyan-400"
      strokeWidth="1.5"
    />
    <path
      d="M14 7.5L19.5 10.75V17.25L14 20.5L8.5 17.25V10.75L14 7.5Z"
      className="stroke-white dark:stroke-blue-400"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M14 14L19.5 10.75M14 14V20.5M14 14L8.5 10.75"
      className="stroke-[#60A5FA] dark:stroke-cyan-300"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { isAdmin } = useAuth();

  const renderContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full select-none">
      {/* Brand header inside full-height sidebar */}
      <div
        className={`h-14 shrink-0 border-b border-[#E5E7EB] dark:border-slate-800/85 flex items-center ${
          isCompact ? 'justify-center px-2' : 'justify-between px-3.5'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectModule('dashboard');
            if (isMobileDrawer) onCloseMobile();
          }}
          title="DSA Learning Hub"
          className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 min-w-0"
        >
          <BrandMark />
          {!isCompact && (
            <span className="font-display font-semibold text-[15px] tracking-[-0.025em] text-[#090909] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-cyan-300 transition-colors truncate">
              DSA Learning Hub
            </span>
          )}
        </button>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          !isCompact && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="group p-1.5 rounded-lg text-[#71717A] hover:text-[#090909] hover:bg-[#F2F4F7] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70 transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4 icon-fx group-hover:-translate-x-0.5" />
            </button>
          )
        )}
      </div>

      {/* Grouped navigation list */}
      <nav
        className={`flex-1 overflow-y-auto overflow-x-hidden py-3 ${
          isCompact ? 'px-2 space-y-2' : 'px-2.5 space-y-4'
        }`}
        aria-label="Workspace modules"
      >
        {NAV_GROUPS.map((group, groupIdx) => {
          const items = group.items.filter((item) => !item.adminOnly || isAdmin);
          if (items.length === 0) return null;

          return (
            <div key={group.id} className="space-y-0.5">
              {!isCompact ? (
                <p className="px-2.5 pb-1 text-[11px] font-medium tracking-[0.02em] text-[#71717A] dark:text-slate-500">
                  {group.label}
                </p>
              ) : (
                groupIdx > 0 && (
                  <div className="mx-2 my-1.5 border-t border-[#E5E7EB] dark:border-slate-800/80" />
                )
              )}

              {items.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={isCompact ? item.label : undefined}
                    aria-label={item.label}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      onSelectModule(item.id);
                      if (isMobileDrawer) onCloseMobile();
                    }}
                    className={`group interactive-press w-full flex items-center rounded-lg text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${
                      isCompact ? 'justify-center p-2.5' : 'gap-2.5 px-2.5 py-2 hover:translate-x-0.5'
                    } ${
                      active
                        ? 'bg-[#090909] text-white dark:bg-cyan-500/15 dark:text-cyan-300 dark:border dark:border-cyan-500/30 shadow-sm'
                        : 'text-[#52525B] dark:text-slate-400 border border-transparent hover:bg-[#F2F4F7] dark:hover:bg-slate-800/60 hover:text-[#090909] dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      key={active ? `${item.id}-active` : item.id}
                      className={`w-4 h-4 shrink-0 icon-fx ${ICON_EFFECT_CLASS[item.iconEffect]} ${
                        active
                          ? 'text-white dark:text-cyan-400 icon-active-pop'
                          : 'text-[#71717A] dark:text-slate-500 group-hover:text-[#090909] dark:group-hover:text-slate-200'
                      }`}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom footer / expand control */}
      <div
        className={`shrink-0 border-t border-[#E5E7EB] dark:border-slate-800/85 ${
          isCompact ? 'p-2 flex justify-center' : 'px-3.5 py-3'
        }`}
      >
        {isCompact ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="group p-2 rounded-lg text-[#71717A] hover:text-[#090909] hover:bg-[#F2F4F7] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70 transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4 icon-fx icon-fx-nudge" />
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#71717A] dark:text-slate-400">
            <span className="truncate">
              made by{' '}
              <span className="text-[#090909] dark:text-cyan-400 font-semibold">@vishal</span>
            </span>
            <span className="font-mono text-[10px] text-[#A1A1AA] dark:text-slate-500">
              19 tools
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop full-height collapsible sidebar rail */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 border-r border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#070b1a]/95 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderContent(collapsed, false)}
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] anim-page-enter"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="anim-drawer-left relative z-10 w-64 max-w-[82vw] h-full bg-white dark:bg-[#070b1a] border-r border-[#E5E7EB] dark:border-slate-800 shadow-2xl">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
};
