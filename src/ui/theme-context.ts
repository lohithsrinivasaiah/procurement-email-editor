import { createContext, type CSSProperties } from 'react';

/** The class and tokens for what is drawn outside the editor's own element, such as menus. */
export const ThemeContext = createContext<{ className: string; style: CSSProperties }>({
  className: 'ee-theme',
  style: {},
});
