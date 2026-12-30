import type React from 'react';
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
  CalendarDays,
  Timer,
  Server,
  BookmarkCheck,
  Settings,
} from 'lucide-react';
import type { ModuleId } from '../types/dsa';

export type IconEffect = 'pop' | 'wiggle' | 'bounce' | 'flame' | 'spin' | 'twinkle';

export const ICON_EFFECT_CLASS: Record<IconEffect, string> = {
  pop: 'icon-fx-pop',
  wiggle: 'icon-fx-wiggle',
  bounce: 'icon-fx-bounce',
  flame: 'icon-fx-flame',
  spin: 'icon-fx-spin',
  twinkle: 'icon-fx-twinkle',
};

export interface NavItemConfig {
  id: ModuleId;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconEffect: IconEffect;
  adminOnly?: boolean;
}

export interface NavGroupConfig {
  id: string;
  label: string;
  items: NavItemConfig[];
}

export const NAV_GROUPS: NavGroupConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, iconEffect: 'pop' },
      { id: 'streak', label: 'Study Streak', icon: CalendarDays, iconEffect: 'wiggle' },
    ],
  },
  {
    id: 'dsa-prep',
    label: 'DSA & Prep',
    items: [
      { id: 'notes', label: 'Learning Notes', icon: BookOpen, iconEffect: 'wiggle' },
      { id: 'dsa-5000', label: '5,000 DSA Bank', shortLabel: '5,000 DSA', icon: Flame, iconEffect: 'flame' },
      { id: 'problems', label: 'Coding Problems', icon: Terminal, iconEffect: 'bounce' },
      { id: 'logic-questions', label: 'Logic Questions', icon: FolderOpen, iconEffect: 'bounce' },
      { id: 'placement', label: 'Placement MCQs', icon: ClipboardCheck, iconEffect: 'wiggle' },
      { id: 'mock-interview', label: 'Mock Interview', icon: Timer, iconEffect: 'wiggle' },
      { id: 'revision-queue', label: 'Revision Queue', shortLabel: 'Revision', icon: BookmarkCheck, iconEffect: 'bounce' },
    ],
  },
  {
    id: 'systems',
    label: 'CS & Systems',
    items: [
      { id: 'system-design', label: 'System Design & CS', shortLabel: 'System Design', icon: Server, iconEffect: 'pop' },
    ],
  },
  {
    id: 'courses',
    label: 'Courses',
    items: [
      { id: 'java-course', label: 'Java Full Course', shortLabel: 'Java', icon: GraduationCap, iconEffect: 'bounce' },
      { id: 'python-course', label: 'Python Full Course', shortLabel: 'Python', icon: TerminalSquare, iconEffect: 'pop' },
      { id: 'spring-boot-course', label: 'Spring Boot', icon: Layers, iconEffect: 'bounce' },
      { id: 'javascript-course', label: 'JavaScript', icon: FileCode2, iconEffect: 'wiggle' },
      { id: 'cpp-course', label: 'C++ Full Course', shortLabel: 'C++', icon: Cpu, iconEffect: 'spin' },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      { id: 'terminal', label: 'Code Terminal', icon: SquareTerminal, iconEffect: 'pop' },
      { id: 'chatbot', label: 'AI Chatbot', icon: Bot, iconEffect: 'twinkle' },
    ],
  },
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      { id: 'contact', label: 'Contact Me', icon: Mail, iconEffect: 'wiggle' },
      { id: 'admin', label: 'Admin Monitor', icon: ShieldCheck, iconEffect: 'pop', adminOnly: true },
      { id: 'settings', label: 'Settings', icon: Settings, iconEffect: 'spin' },
    ],
  },
];

export interface ModuleMeta {
  groupLabel: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconEffect: IconEffect;
}

const META_MAP: Partial<Record<ModuleId, ModuleMeta>> = {};
for (const group of NAV_GROUPS) {
  for (const item of group.items) {
    META_MAP[item.id] = {
      groupLabel: group.label,
      label: item.label,
      icon: item.icon,
      iconEffect: item.iconEffect,
    };
  }
}

export function getModuleMeta(id: ModuleId): ModuleMeta {
  return (
    META_MAP[id] ?? {
      groupLabel: 'Overview',
      label: 'Dashboard',
      icon: LayoutDashboard,
      iconEffect: 'pop',
    }
  );
}
