import { ColorSchemePreference } from '../types/grammar';

export const COLOR_SCHEME_STORAGE_KEY = 'bunpou_color_scheme';

export function applyColorScheme(preference: ColorSchemePreference): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = preference === 'system' ? 'light dark' : preference;
  if (meta) {
    meta.setAttribute('content', content);
  }
  try {
    if (preference === 'system') {
      localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    } else {
      localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, preference);
    }
  } catch {
    // ignore storage errors
  }
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function subscribeToSystemThemeChange(callback: (isDark: boolean) => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = (event: MediaQueryListEvent) => callback(event.matches);
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}
