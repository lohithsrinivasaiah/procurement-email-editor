import { useSyncExternalStore } from 'react';

const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
};

const read = () => window.location.hash.replace(/^#/, '') || '/';

/** The path after `#`, such as `/components/top-bar`. */
export const usePath = () => useSyncExternalStore(subscribe, read, () => '/');
