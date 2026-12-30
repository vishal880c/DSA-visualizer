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
  description: string;
  swatches: readonly string[];
}

export const THEME_OPTIONS: readonly ThemeOption[] = [
  {
    id: 'light',
    label: 'Pure Studio',
    shortLabel: 'Studio',
    description: 'Deep black, pure white, light grey, electric blue & charcoal.',
    swatches: PURE_STUDIO_SWATCHES,
  },
  {
    id: 'aurora',
    label: 'Soft Aurora',
    shortLabel: 'Aurora',
    description: 'Dusty blue, muted lavender, sage mint & blush pink.',
    swatches: SOFT_AURORA_SWATCHES,
  },
  {
    id: 'dark',
    label: 'Pure Black',
    shortLabel: 'Black',
    description: 'Deep black and charcoal workspace with electric blue accents.',
    swatches: ['#050505', '#090909', '#18181b', '#27272a', '#2563eb', '#fafafa'],
  },
];

export const THEME_STORAGE_KEY = 'dsa_theme_v3';

export function isAppTheme(value: unknown): value is AppTheme {
  return value === 'light' || value === 'aurora' || value === 'dark';
}

export function getNextTheme(current: AppTheme): AppTheme {
  if (current === 'light') return 'aurora';
  if (current === 'aurora') return 'dark';
  return 'light';
}
