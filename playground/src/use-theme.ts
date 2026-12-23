import { useEffect, useState } from 'react';

const KEY = 'email-editor-playground-theme';

function initial(): boolean {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) return stored === 'dark';
  } catch {
    // Storage is blocked: follow the system.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Light or dark, from the system until chosen. The `dark` class on `<html>` is what the libraries read. */
export function useTheme() {
  const [dark, setDark] = useState(initial);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  const toggle = () => {
    setDark(!dark);
    try {
      localStorage.setItem(KEY, dark ? 'light' : 'dark');
    } catch {
      // The choice lasts until the page is closed.
    }
  };
  return { dark, toggle };
}
