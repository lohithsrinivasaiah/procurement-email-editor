/** Text with variables, bold and links, written out for one of two readers: a mail app or a plain-text one. */

import { CONDITION, conditionsClose } from './conditions';

/**
 * Any name the backend may send, with `.` for a field of an object. Not a private one, such as `user.__class__`, which is a way into
 * the backend; and not `not`, the one word that Jinja cannot read as a name.
 */
const VARIABLE = /\{\{\s*((?!not\s*\}\})[A-Za-z]\w*(?:\.[A-Za-z]\w*)*)\s*\}\}/g;
const MARKUP = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^()]+)\)/g;

export type Writer = {
  /** Shows the variables and conditions as they were typed, for the preview. */
  preview?: boolean;
  /** Whether the conditions may be written as code. Worked out from the text, unless it is a part of a longer one. */
  conditions?: boolean;
};

const CODE = new RegExp(`${VARIABLE.source}|${CONDITION}`, 'g');

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  // The backend renders the HTML with Jinja, where a typed `{%` or `{{` would run as code.
  '{': '&#123;',
  '}': '&#125;',
};

const escapeHtml = (text: string) => text.replace(/[&<>"'{}]/g, (char) => entities[char] ?? char);

/** Writes the variables and conditions in `text` as code, and passes the rest through `literal`. */
function fill(text: string, writer: Writer, literal: (part: string) => string): string {
  if (writer.preview) return literal(text);
  const conditions = writer.conditions ?? conditionsClose(text);
  let out = '';
  let end = 0;
  for (const match of text.matchAll(CODE)) {
    const name = match[1];
    if (name === undefined && !conditions) continue;
    out += literal(text.slice(end, match.index));
    out += name === undefined ? match[0] : `{{ ${name} }}`;
    end = match.index + match[0].length;
  }
  return out + literal(text.slice(end));
}

/** For HTML, in text and in a quoted attribute. */
export const toHtml = (text: string, writer: Writer): string => fill(text, writer, escapeHtml);

/** For plain text, such as a subject. A typed brace is written so that Jinja gives it back. */
export const toText = (text: string, writer: Writer): string =>
  fill(text, writer, (part) => (writer.preview ? part : part.replace(/\{/g, "{{ '{' }}")));

/** Whether a mail app can open it: a web or mail address, or a variable of the backend's. */
export function isUrl(url: string): boolean {
  const trimmed = url.trim();
  if (/\s/.test(trimmed.replace(VARIABLE, ''))) return false;
  if (/^https?:\/\/[^/\s]/i.test(trimmed) || /^mailto:[^\s@]+@[^\s@]+$/i.test(trimmed)) return true;
  const address = trimmed.replace(/^mailto:/i, '');
  return address.search(VARIABLE) === 0;
}

/** The addresses of the links in a text. */
export const linksIn = (text: string): string[] =>
  [...text.matchAll(MARKUP)].flatMap((match) =>
    match[3] !== undefined ? [match[3]] : match[1] !== undefined ? linksIn(match[1]) : [],
  );

function walk(
  text: string,
  plain: (part: string) => string,
  bold: (inner: string) => string,
  link: (label: string, url: string) => string,
): string {
  let out = '';
  let end = 0;
  for (const match of text.matchAll(MARKUP)) {
    out += plain(text.slice(end, match.index));
    out +=
      match[1] !== undefined
        ? bold(walk(match[1], plain, bold, link))
        : link(match[2] ?? '', (match[3] ?? '').trim());
    end = match.index + match[0].length;
  }
  return out + plain(text.slice(end));
}

/**
 * Whether the conditions of a text can be used. One must open and close on the same side of a bold part or a link: half a bold part
 * cannot be left out.
 */
export const conditionsOf = (text: string): boolean =>
  conditionsClose(text.replace(MARKUP, '')) &&
  [...text.matchAll(MARKUP)].every((match) =>
    match[1] !== undefined
      ? conditionsOf(match[1])
      : conditionsClose(match[2] ?? '') && !match[3]?.includes('{%'),
  );

/** The same writer for the parts of `text`, which cannot tell on their own whether a condition closes. */
export const writerFor = (text: string, writer: Writer): Writer => ({
  ...writer,
  conditions: writer.conditions ?? conditionsOf(text),
});

/** Bold and links as HTML. A link that no mail app can open is left as its words. */
export const markupToHtml = (text: string, given: Writer, linkStyle: string): string => {
  const writer = writerFor(text, given);
  return walk(
    text,
    (part) => toHtml(part, writer).replace(/\n/g, '<br>'),
    (inner) => `<strong>${inner}</strong>`,
    (label, url) => {
      // The preview keeps an unfinished address too, for when the text around it is typed in.
      if (writer.preview)
        return `<a data-url="${toHtml(url, writer)}" style="${linkStyle}">${toHtml(label, writer)}</a>`;
      return isUrl(url)
        ? `<a href="${toHtml(url, writer)}" style="${linkStyle}">${toHtml(label, writer)}</a>`
        : toHtml(label, writer);
    },
  );
};

/** Bold without its stars, and a link as its words with the address after them. */
export const markupToText = (text: string, given: Writer): string => {
  const writer = writerFor(text, given);
  return walk(
    text,
    (part) => toText(part, writer),
    (inner) => inner,
    (label, url) => `${toText(label, writer)} (${toText(url, writer)})`,
  );
};
