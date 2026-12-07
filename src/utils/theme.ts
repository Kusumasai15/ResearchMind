export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'researchmind_theme';

export function isValidTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

/**
 * Resolves initial theme strictly following:
 * 1. Explicit stored preference in localStorage
 * 2. System prefers-color-scheme on first visit
 * 3. Fallback to 'light'
 */
export function resolveInitialTheme(
  storedValue: string | null,
  prefersDarkSystem: boolean
): ThemeMode {
  if (isValidTheme(storedValue)) {
    return storedValue;
  }
  return prefersDarkSystem ? 'dark' : 'light';
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'light' ? 'dark' : 'light';
}
