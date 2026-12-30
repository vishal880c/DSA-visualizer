import type { AppTheme } from '../types/dsa';

export const PURE_STUDIO_SWATCHES = [
  '#090909', // Deep Black
  '#FFFFFF', // Pure White
  '#E5E7EB', // Light Grey
  '#2563EB', // Electric Blue
  '#A1A1AA', // Silver Grey
  '#18181B', // Charcoal
] as const;

export const SOFT_AURORA_SWATCHES = [
  '#52678a', // Dusty blue
  '#899ac5', // Periwinkle blue
  '#b5a9d6', // Muted lavender
  '#a9ced4', // Glacier mist
  '#b9d8cb', // Sage mint
  '#e6c5ce', // Blush pink
] as const;

export interface ThemeOption {
  id: AppTheme;
  label: string;
  shortLabel: string;
  mode: 'light' | 'dark';
  description: string;
  swatches: readonly string[];
}

export const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    id: 'light',
    label: 'Pure Studio',
    shortLabel: 'Studio',
    mode: 'light',
    description: 'Deep black, pure white, light grey & electric blue.',
    swatches: PURE_STUDIO_SWATCHES,
  },
  {
    id: 'sand',
    label: 'Warm Parchment',
    shortLabel: 'Parchment',
    mode: 'light',
    description: 'Soft ivory paper, espresso ink & warm terracotta.',
    swatches: ['#FAF7F2', '#FFFFFF', '#E7E0D4', '#C2410C', '#D97706', '#292524'],
  },
  {
    id: 'arctic',
    label: 'Arctic Mint',
    shortLabel: 'Arctic',
    mode: 'light',
    description: 'Glacier frost white, deep slate & crisp cool teal.',
    swatches: ['#F3F9F9', '#FFFFFF', '#DCEBEB', '#0D9488', '#0284C7', '#132A2E'],
  },
  {
    id: 'dark',
    label: 'Pure Black',
    shortLabel: 'Black',
    mode: 'dark',
    description: 'Deep black and charcoal with electric blue accents.',
    swatches: ['#050505', '#090909', '#18181b', '#27272a', '#2563eb', '#fafafa'],
  },
  {
    id: 'aurora',
    label: 'Soft Aurora',
    shortLabel: 'Aurora',
    mode: 'dark',
    description: 'Dusty blue, muted lavender, sage mint & blush pink.',
    swatches: SOFT_AURORA_SWATCHES,
  },
  {
    id: 'spider',
    label: 'Spider-Man',
    shortLabel: 'Spider',
    mode: 'dark',
    description: 'Classic web-slinger crimson red & royal suit blue.',
    swatches: ['#080A12', '#101626', '#1B2540', '#E23636', '#2563EB', '#F8FAFC'],
  },
  {
    id: 'iron',
    label: 'Iron Armor',
    shortLabel: 'Iron',
    mode: 'dark',
    description: 'Metallic crimson red, arc-reactor gold & graphite.',
    swatches: ['#100808', '#1C1010', '#2E1818', '#DC2626', '#F59E0B', '#FEF3C7'],
  },
  {
    id: 'cyber',
    label: 'Tokyo Cyber',
    shortLabel: 'Cyber',
    mode: 'dark',
    description: 'Midnight violet, electric magenta & neon cyan.',
    swatches: ['#090714', '#130E24', '#22183E', '#E879F9', '#22D3EE', '#F5F3FF'],
  },
  {
    id: 'forest',
    label: 'Emerald Forest',
    shortLabel: 'Forest',
    mode: 'dark',
    description: 'Pine obsidian, mossy slate & vibrant emerald mint.',
    swatches: ['#06110d', '#0d1f18', '#153126', '#10b981', '#34d399', '#d1fae5'],
  },
  {
    id: 'sunset',
    label: 'Amber Sunset',
    shortLabel: 'Sunset',
    mode: 'dark',
    description: 'Warm espresso dark, bronze & golden amber glow.',
    swatches: ['#110c09', '#1b1410', '#2d2119', '#ea580c', '#f59e0b', '#fde68a'],
  },
  {
    id: 'rose',
    label: 'Crimson Velvet',
    shortLabel: 'Velvet',
    mode: 'dark',
    description: 'Deep plum charcoal with crimson rose & blush pink.',
    swatches: ['#10080d', '#1c0f17', '#311a28', '#e11d48', '#fb7185', '#fbcfe8'],
  },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    shortLabel: 'Ocean',
    mode: 'dark',
    description: 'Deep abyssal slate with crisp aqua & seafoam teal.',
    swatches: ['#041117', '#0a1c24', '#13313d', '#0d9488', '#2dd4bf', '#ccfbf1'],
  },
];

export const THEME_CLASS_NAMES = [
  'dark',
  'aurora',
  'forest',
  'sunset',
  'rose',
  'ocean',
  'sand',
  'arctic',
  'spider',
  'iron',
  'cyber',
] as const;

export const DEFAULT_THEME: AppTheme = 'light';
export const THEME_STORAGE_KEY = 'dsa_theme_v4';

export function isAppTheme(value: unknown): value is AppTheme {
  return THEME_OPTIONS.some((t) => t.id === value);
}

export function getThemeOption(theme: AppTheme): ThemeOption {
  return THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];
}

export function getNextTheme(current: AppTheme): AppTheme {
  const idx = THEME_OPTIONS.findIndex((t) => t.id === current);
  const nextIdx = (idx + 1) % THEME_OPTIONS.length;
  return THEME_OPTIONS[nextIdx].id;
}

export function applyThemeToDocument(theme: AppTheme): void {
  const root = document.documentElement;
  root.classList.remove(...THEME_CLASS_NAMES);
  const meta = getThemeOption(theme);
  if (meta.mode === 'dark') {
    root.classList.add('dark');
  }
  if (theme !== 'light' && theme !== 'dark') {
    root.classList.add(theme);
  }
}
