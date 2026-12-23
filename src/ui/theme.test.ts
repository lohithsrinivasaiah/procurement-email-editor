import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { toKebab } from './kebab';
import { themeStyle, tokenDescriptions } from './theme';

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const css = read('src/styles/theme.css');
const essentials = read(
  'node_modules/procurement-frontend-essentials/dist/procurement-frontend-essentials.css',
);

/** The body of every rule with this selector. */
const rules = (selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((rule) => rule[1]?.trim() === selector)
    .map((rule) => rule[2])
    .join('\n');

const names = (text: string, pattern: RegExp) =>
  new Set([...text.matchAll(pattern)].map((match) => match[1] ?? ''));
const declared = (text: string) => names(text, /(--[\w-]+)\s*:/g);
const readBy = (text: string) => names(text, /var\(\s*(--[\w-]+)/g);

/** Mixed or inherited inside `.ee-theme`, so a root default would get in the way. */
const noDefault = [
  'accentHover',
  'accentPressed',
  'accentText',
  'accentSubtle',
  'accentInk',
  'font',
];
const tokens = Object.keys(tokenDescriptions);
const property = (token: string) => `--ee-${toKebab(token)}`;

describe('theme.css', () => {
  const root = rules(':root');
  const scoped = rules('.ee-theme');

  it.each(tokens)('maps %s back to the essentials', (token) => {
    expect(readBy(scoped)).toContain(property(token));
    if (noDefault.includes(token)) expect(declared(root)).not.toContain(property(token));
    else expect(declared(root)).toContain(property(token));
  });

  it('uses no --ee- name that is not a token', () => {
    const known = new Set([...tokens.map(property), '--ee-base-font']);
    const used = [...declared(css), ...readBy(css)].filter((name) => name.startsWith('--ee-'));
    expect(used.filter((name) => !known.has(name))).toEqual([]);
  });

  it('uses no essentials token that the essentials do not have', () => {
    const known = declared(essentials);
    const used = [...declared(css), ...readBy(css)].filter((name) => name.startsWith('--pfe-'));
    expect(used.filter((name) => !known.has(name))).toEqual([]);
  });

  it('never makes a token refer to itself', () => {
    for (const [, name, value] of css.matchAll(/(--[\w-]+)\s*:([^;]+);/g)) {
      expect(readBy(value ?? '')).not.toContain(name);
    }
  });

  it('keeps the root defaults and the mapping free of a circle', () => {
    // What `.ee-theme` sets, the root defaults may read: they sit on another element. The reverse must stay one way too.
    expect([...readBy(root)].filter((name) => name.startsWith('--ee-'))).toEqual([]);
  });

  it('writes the theme prop under the names the stylesheet reads', () => {
    const theme = Object.fromEntries(tokens.map((token) => [token, 'x']));
    expect(Object.keys(themeStyle(theme))).toEqual(tokens.map(property));
  });
});
