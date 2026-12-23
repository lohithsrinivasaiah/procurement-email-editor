import type { CSSProperties } from 'react';

import { toKebab } from './kebab';

/** The design tokens, and what each one colours or sizes. In CSS, `accentText` is `--ee-accent-text`. */
export const tokenDescriptions = {
  surface: 'The panel and the top bar.',
  surfaceRaised: 'Menus.',
  surfaceSunken: 'The area around the email.',
  surfaceMuted: 'Selected and pressed fills.',
  field: 'The inside of a field.',
  hover: 'The fill under the pointer.',
  text: 'Main text.',
  textSecondary: 'Labels and supporting text.',
  textMuted: 'Hints and placeholders.',
  border: 'Lines and the edges of fields.',
  borderStrong: 'The edge of a field under the pointer, and of small controls.',
  accent: 'The Save button and the mark around the selected block.',
  accentHover: 'A primary button under the pointer. Mixed from `accent` when not set.',
  accentPressed: 'A primary button being pressed. Mixed from `accent` when not set.',
  accentText: 'Text on `accent`. Light or dark by its brightness when not set.',
  accentSubtle: 'The tint of something selected. Mixed from `accent` when not set.',
  accentInk:
    'The accent as text, the edge of a focused field and the focus outline. `accent` when not set.',
  danger: 'Buttons that delete.',
  dangerInk: 'Error text.',
  font: 'The font of the interface. Inherited from the page when not set.',
  fontMono: 'The font of code.',
  fontSize: 'Text of controls.',
  fontSizeSmall: 'Hints and small labels.',
  radius: 'The corners of buttons and fields.',
  radiusPanel: 'The corners of menus and rows.',
  controlHeight: 'The height of fields and buttons.',
  controlHeightSmall: 'The height of the smallest buttons.',
  shadow: 'The shadow of menus.',
} as const satisfies Record<string, string>;

export type EmailEditorToken = keyof typeof tokenDescriptions;

/** Design tokens for one editor, as CSS values. */
export type EmailEditorTheme = Partial<Record<EmailEditorToken, string>>;

/** The theme as custom properties, for the `style` of an element with the `ee-theme` class. */
export const themeStyle = (theme: EmailEditorTheme | undefined): CSSProperties =>
  Object.fromEntries(
    Object.entries(theme ?? {}).map(([name, value]) => [`--ee-${toKebab(name)}`, value]),
  );
