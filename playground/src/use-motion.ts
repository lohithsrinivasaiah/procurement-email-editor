import { useEffect, useState } from 'react';

const KEY = 'email-editor-playground-motion';

function initial(): boolean {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) return stored === 'reduce';
  } catch {
    // Storage is blocked: follow the system.
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Motion on or off, from the system until chosen. The essentials read `data-motion` on `<html>`. */
export function useMotion() {
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduce' : 'full';
  }, [reduced]);
  const toggle = () => {
    setReduced(!reduced);
    try {
      localStorage.setItem(KEY, reduced ? 'full' : 'reduce');
    } catch {
      // The choice lasts until the page is closed.
    }
  };
  return { reduced, toggle };
}
