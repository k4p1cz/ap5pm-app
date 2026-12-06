export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme-mode';

const isThemeMode = (value: string | null): value is ThemeMode =>
  value === 'light' || value === 'dark' || value === 'system';

const systemPrefersDark = (): boolean => window.matchMedia('(prefers-color-scheme: dark)').matches;

export const getThemeMode = (): ThemeMode => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return isThemeMode(stored) ? stored : 'system';
};

export const applyTheme = (mode: ThemeMode): void => {
  const dark = mode === 'dark' || (mode === 'system' && systemPrefersDark());
  document.documentElement.classList.toggle('ion-palette-dark', dark);
};

export const setThemeMode = (mode: ThemeMode): void => {
  localStorage.setItem(STORAGE_KEY, mode);
  applyTheme(mode);
};

export const initTheme = (): void => {
  applyTheme(getThemeMode());
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getThemeMode() === 'system') {
      applyTheme('system');
    }
  });
};
