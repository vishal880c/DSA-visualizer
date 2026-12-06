export interface ParseArrayResult {
  valid: boolean;
  values: number[];
  error?: string;
}

export function parseNumberArrayInput(
  raw: string,
  options: { minLen?: number; maxLen?: number; minVal?: number; maxVal?: number } = {},
): ParseArrayResult {
  const { minLen = 1, maxLen = 12, minVal = -999, maxVal = 999 } = options;
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, values: [], error: 'Enter comma-separated numbers (e.g. 12, 25, 8, 40).' };
  }

  const parts = trimmed
    .split(/[\s,]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length < minLen) {
    return { valid: false, values: [], error: `Enter at least ${minLen} number${minLen > 1 ? 's' : ''}.` };
  }
  if (parts.length > maxLen) {
    return { valid: false, values: [], error: `Maximum ${maxLen} elements supported for clear 3D visualization.` };
  }

  const values: number[] = [];
  for (const part of parts) {
    const num = Number(part);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      return { valid: false, values: [], error: `"${part}" is not a valid integer.` };
    }
    if (num < minVal || num > maxVal) {
      return { valid: false, values: [], error: `Values must be between ${minVal} and ${maxVal}.` };
    }
    values.push(num);
  }

  return { valid: true, values };
}

export function parseSingleInteger(
  raw: string,
  minVal = -999,
  maxVal = 999,
): { valid: boolean; value: number; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, value: 0, error: 'Value is required.' };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num)) {
    return { valid: false, value: 0, error: 'Enter a valid integer.' };
  }
  if (num < minVal || num > maxVal) {
    return { valid: false, value: 0, error: `Enter an integer between ${minVal} and ${maxVal}.` };
  }
  return { valid: true, value: num };
}

export function generateRandomIntArray(len: number, min = 5, max = 95): number[] {
  return Array.from({ length: len }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}
