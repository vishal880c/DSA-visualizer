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
  preview: {
    surface: string;
    panel: string;
    barFrom: string;
    barTo: string;
    dot: string;
    border: string;
  };
}

export const THEME_OPTIONS: readonly ThemeOption[] = [
  // ── Light Themes ────────────────────────────────────────────
  {
    id: 'light',
    label: 'Pure Studio',
    shortLabel: 'Studio',
    mode: 'light',
    description: 'Deep black, pure white, light grey & electric blue',
    swatches: PURE_STUDIO_SWATCHES,
    preview: {
      surface: '#FFFFFF',
      panel: '#F2F4F7',
      barFrom: '#090909',
      barTo: '#2563EB',
      dot: '#2563EB',
      border: '#E5E7EB',
    },
  },
  {
    id: 'fresh-cream',
    label: 'Fresh Cream',
    shortLabel: 'Cream',
    mode: 'light',
    description: 'Warm off-white with emerald & amber glow',
    swatches: ['#FAF9F5', '#FFFFFF', '#E7E2D8', '#059669', '#D97706', '#1C1917'],
    preview: {
      surface: '#FAF9F5',
      panel: '#EFECE3',
      barFrom: '#059669',
      barTo: '#D97706',
      dot: '#059669',
      border: '#E7E2D8',
    },
  },
  {
    id: 'mint-studio',
    label: 'Mint Studio',
    shortLabel: 'Mint',
    mode: 'light',
    description: 'Airy mint frost with crisp teal accents',
    swatches: ['#F2FBF8', '#FFFFFF', '#D1ECE3', '#0D9488', '#14B8A6', '#0F2D2A'],
    preview: {
      surface: '#F2FBF8',
      panel: '#DFF4ED',
      barFrom: '#0D9488',
      barTo: '#38BDF8',
      dot: '#0D9488',
      border: '#C8EAE0',
    },
  },
  {
    id: 'paper-editorial',
    label: 'Paper Editorial',
    shortLabel: 'Paper',
    mode: 'light',
    description: 'Ivory book paper with ink & terracotta',
    swatches: ['#FBF7F0', '#FFFDF9', '#E6DAC8', '#C2410C', '#D97706', '#292018'],
    preview: {
      surface: '#FBF7F0',
      panel: '#EFE5D6',
      barFrom: '#B91C1C',
      barTo: '#D97706',
      dot: '#C2410C',
      border: '#E2D4C0',
    },
  },
  {
    id: 'sky-cloud',
    label: 'Sky Cloud',
    shortLabel: 'Sky',
    mode: 'light',
    description: 'Crisp studio sky with sapphire blue',
    swatches: ['#F2F7FE', '#FFFFFF', '#D5E3F8', '#2563EB', '#6366F1', '#0F1F3D'],
    preview: {
      surface: '#F2F7FE',
      panel: '#DFECFC',
      barFrom: '#2563EB',
      barTo: '#6366F1',
      dot: '#2563EB',
      border: '#CFE0F7',
    },
  },
  {
    id: 'rose-quartz',
    label: 'Rose Quartz',
    shortLabel: 'Quartz',
    mode: 'light',
    description: 'Soft pearl blush with berry & plum',
    swatches: ['#FDF4F7', '#FFFFFF', '#F1D4E0', '#E11D48', '#9333EA', '#331626'],
    preview: {
      surface: '#FDF4F7',
      panel: '#F8E3EB',
      barFrom: '#E11D48',
      barTo: '#9333EA',
      dot: '#E11D48',
      border: '#EFD0DC',
    },
  },
  {
    id: 'sand',
    label: 'Warm Parchment',
    shortLabel: 'Parchment',
    mode: 'light',
    description: 'Soft ivory paper, espresso ink & warm terracotta',
    swatches: ['#FAF7F2', '#FFFFFF', '#E7E0D4', '#C2410C', '#D97706', '#292524'],
    preview: {
      surface: '#FAF7F2',
      panel: '#EFE8DC',
      barFrom: '#C2410C',
      barTo: '#D97706',
      dot: '#C2410C',
      border: '#E7E0D4',
    },
  },
  {
    id: 'arctic',
    label: 'Arctic Mint',
    shortLabel: 'Arctic',
    mode: 'light',
    description: 'Glacier frost white, deep slate & crisp cool teal',
    swatches: ['#F3F9F9', '#FFFFFF', '#DCEBEB', '#0D9488', '#0284C7', '#132A2E'],
    preview: {
      surface: '#F3F9F9',
      panel: '#DFEEEE',
      barFrom: '#0D9488',
      barTo: '#0284C7',
      dot: '#0D9488',
      border: '#D5E6E6',
    },
  },

  // ── Dark Themes ─────────────────────────────────────────────
  {
    id: 'midnight-neon',
    label: 'Midnight Neon',
    shortLabel: 'Midnight',
    mode: 'dark',
    description: 'Deep navy with electric cyan & blue',
    swatches: ['#060B18', '#0B152B', '#1D355E', '#22D3EE', '#3B82F6', '#E0F2FE'],
    preview: {
      surface: '#060B18',
      panel: '#10203E',
      barFrom: '#22D3EE',
      barTo: '#3B82F6',
      dot: '#22D3EE',
      border: '#1D355E',
    },
  },
  {
    id: 'crimson-glass',
    label: 'Crimson Glass',
    shortLabel: 'Crimson',
    mode: 'dark',
    description: 'Frosted dark glass with crimson & indigo',
    swatches: ['#0A0812', '#171024', '#2C1B3A', '#F43F5E', '#6366F1', '#FCE7F3'],
    preview: {
      surface: '#0E0A16',
      panel: '#23162D',
      barFrom: '#F43F5E',
      barTo: '#6366F1',
      dot: '#F43F5E',
      border: '#442442',
    },
  },
  {
    id: 'obsidian-emerald',
    label: 'Obsidian Emerald',
    shortLabel: 'Obsidian',
    mode: 'dark',
    description: 'Matte obsidian with neon emerald',
    swatches: ['#070C0A', '#0D1613', '#193228', '#10B981', '#34D399', '#D1FAE5'],
    preview: {
      surface: '#070C0A',
      panel: '#10201B',
      barFrom: '#10B981',
      barTo: '#34D399',
      dot: '#10B981',
      border: '#1C3B2F',
    },
  },
  {
    id: 'aurora-violet',
    label: 'Aurora Violet',
    shortLabel: 'Violet',
    mode: 'dark',
    description: 'Cosmic plum with violet & fuchsia',
    swatches: ['#0C0714', '#150D24', '#2F1D4D', '#A855F7', '#E879F9', '#F5F3FF'],
    preview: {
      surface: '#0C0714',
      panel: '#1D1233',
      barFrom: '#8B5CF6',
      barTo: '#E879F9',
      dot: '#C084FC',
      border: '#3A235E',
    },
  },
  {
    id: 'sunset-ember',
    label: 'Sunset Ember',
    shortLabel: 'Ember',
    mode: 'dark',
    description: 'Warm charcoal with amber & coral',
    swatches: ['#120D0B', '#1D1411', '#3A251D', '#F97316', '#FBBF24', '#FFEDD5'],
    preview: {
      surface: '#120D0B',
      panel: '#261813',
      barFrom: '#F97316',
      barTo: '#FB7185',
      dot: '#F97316',
      border: '#442A20',
    },
  },
  {
    id: 'ocean-abyss',
    label: 'Ocean Abyss',
    shortLabel: 'Abyss',
    mode: 'dark',
    description: 'Deep sea teal with aqua luminescence',
    swatches: ['#040E13', '#081C24', '#133B48', '#06B6D4', '#2DD4BF', '#CCFBF1'],
    preview: {
      surface: '#040E13',
      panel: '#0B242F',
      barFrom: '#06B6D4',
      barTo: '#2DD4BF',
      dot: '#22D3EE',
      border: '#174454',
    },
  },
  {
    id: 'graphite-pro',
    label: 'Graphite Pro',
    shortLabel: 'Graphite',
    mode: 'dark',
    description: 'Minimal carbon dark with crisp indigo',
    swatches: ['#0B0C0F', '#14161B', '#262A36', '#6366F1', '#818CF8', '#E0E7FF'],
    preview: {
      surface: '#0B0C0F',
      panel: '#191C24',
      barFrom: '#6366F1',
      barTo: '#60A5FA',
      dot: '#818CF8',
      border: '#2B3040',
    },
  },
  {
    id: 'dark',
    label: 'Pure Black',
    shortLabel: 'Black',
    mode: 'dark',
    description: 'Deep black and charcoal with electric blue accents',
    swatches: ['#050505', '#090909', '#18181b', '#27272a', '#2563eb', '#fafafa'],
    preview: {
      surface: '#050505',
      panel: '#18181B',
      barFrom: '#3B82F6',
      barTo: '#2563EB',
      dot: '#3B82F6',
      border: '#27272A',
    },
  },
  {
    id: 'spider',
    label: 'Spider-Man',
    shortLabel: 'Spider',
    mode: 'dark',
    description: 'Rainy twilight crimson glass & royal blue',
    swatches: ['#080A12', '#101626', '#1B2540', '#E23636', '#2563EB', '#F8FAFC'],
    preview: {
      surface: '#080D18',
      panel: '#241428',
      barFrom: '#E11D48',
      barTo: '#2563EB',
      dot: '#F43F5E',
      border: '#342442',
    },
  },
  {
    id: 'aurora',
    label: 'Soft Aurora',
    shortLabel: 'Aurora',
    mode: 'dark',
    description: 'Dusty blue, muted lavender, sage mint & blush pink',
    swatches: SOFT_AURORA_SWATCHES,
    preview: {
      surface: '#0B0E14',
      panel: '#1B2133',
      barFrom: '#899AC5',
      barTo: '#B5A9D6',
      dot: '#A9CED4',
      border: '#2E3650',
    },
  },
  {
    id: 'iron',
    label: 'Iron Armor',
    shortLabel: 'Iron',
    mode: 'dark',
    description: 'Metallic crimson red, arc-reactor gold & graphite',
    swatches: ['#100808', '#1C1010', '#2E1818', '#DC2626', '#F59E0B', '#FEF3C7'],
    preview: {
      surface: '#100808',
      panel: '#271412',
      barFrom: '#DC2626',
      barTo: '#F59E0B',
      dot: '#F59E0B',
      border: '#42201C',
    },
  },
  {
    id: 'cyber',
    label: 'Tokyo Cyber',
    shortLabel: 'Cyber',
    mode: 'dark',
    description: 'Midnight violet, electric magenta & neon cyan',
    swatches: ['#090714', '#130E24', '#22183E', '#E879F9', '#22D3EE', '#F5F3FF'],
    preview: {
      surface: '#090714',
      panel: '#1B1333',
      barFrom: '#E879F9',
      barTo: '#22D3EE',
      dot: '#22D3EE',
      border: '#332258',
    },
  },
  {
    id: 'forest',
    label: 'Emerald Forest',
    shortLabel: 'Forest',
    mode: 'dark',
    description: 'Pine obsidian, mossy slate & vibrant emerald mint',
    swatches: ['#06110d', '#0d1f18', '#153126', '#10b981', '#34d399', '#d1fae5'],
    preview: {
      surface: '#06110D',
      panel: '#10261D',
      barFrom: '#10B981',
      barTo: '#2DD4BF',
      dot: '#34D399',
      border: '#1D4233',
    },
  },
  {
    id: 'sunset',
    label: 'Amber Sunset',
    shortLabel: 'Sunset',
    mode: 'dark',
    description: 'Warm espresso dark, bronze & golden amber glow',
    swatches: ['#110c09', '#1b1410', '#2d2119', '#ea580c', '#f59e0b', '#fde68a'],
    preview: {
      surface: '#110C09',
      panel: '#241A13',
      barFrom: '#EA580C',
      barTo: '#F59E0B',
      dot: '#F59E0B',
      border: '#3C2B20',
    },
  },
  {
    id: 'rose',
    label: 'Crimson Velvet',
    shortLabel: 'Velvet',
    mode: 'dark',
    description: 'Deep plum charcoal with crimson rose & blush pink',
    swatches: ['#10080d', '#1c0f17', '#311a28', '#e11d48', '#fb7185', '#fbcfe8'],
    preview: {
      surface: '#10080D',
      panel: '#24121D',
      barFrom: '#E11D48',
      barTo: '#F472B6',
      dot: '#FB7185',
      border: '#422034',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean Teal',
    shortLabel: 'Ocean',
    mode: 'dark',
    description: 'Deep abyssal slate with crisp aqua & seafoam teal',
    swatches: ['#041117', '#0a1c24', '#13313d', '#0d9488', '#2dd4bf', '#ccfbf1'],
    preview: {
      surface: '#041117',
      panel: '#0E2630',
      barFrom: '#0D9488',
      barTo: '#38BDF8',
      dot: '#2DD4BF',
      border: '#1A404E',
    },
  },
];

export const THEME_CLASS_NAMES = [
  'dark',
  'fresh-cream',
  'mint-studio',
  'paper-editorial',
  'sky-cloud',
  'rose-quartz',
  'sand',
  'arctic',
  'midnight-neon',
  'crimson-glass',
  'obsidian-emerald',
  'aurora-violet',
  'sunset-ember',
  'ocean-abyss',
  'graphite-pro',
  'aurora',
  'forest',
  'sunset',
  'rose',
  'ocean',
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
