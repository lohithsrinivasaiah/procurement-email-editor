import type { EmailBlock, EmailBrand, EmailTemplate, RenderedEmail } from '../types';
import { safeColor, textOn } from './colors';
import { aboveOf, alignOf, CANVAS_WIDTH, leftOf, widthOf } from './grid';
import {
  isUrl,
  markupToHtml,
  markupToText,
  toHtml,
  toText,
  writerFor,
  type Writer,
} from './inline';

// Segoe UI first: Outlook on Windows may give up at a first font that it does not have.
const FONT = "font-family: 'Segoe UI', -apple-system, Roboto, Helvetica, Arial, sans-serif";
const INK = '#18181b';
const QUIET = '#5f5f68';
const LINE = '#e4e4e7';
const BACKGROUND = '#f4f4f5';

export type RenderOptions = {
  brand?: EmailBrand;
};

const table = (content: string, attributes = 'width="100%"') =>
  `<table role="presentation" ${attributes} cellpadding="0" cellspacing="0" border="0">${content}</table>`;

const paragraphs = (text: string) =>
  text
    .split(/\n[ \t]*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

/** Names the field an element is written from, so that it can be typed in on the canvas. */
const edit = (field: string, writer: Writer) => (writer.preview ? ` data-edit="${field}"` : '');

function blockHtml(block: EmailBlock, writer: Writer, color: string): string {
  const align = alignOf(block);
  switch (block.type) {
    case 'heading':
      return `<h1${edit('text', writer)} style="margin: 0; ${FONT}; font-size: 24px; line-height: 32px; font-weight: 600; color: ${INK}">${toHtml(block.text, writer)}</h1>`;
    case 'text': {
      // A condition may hold several paragraphs.
      const whole = writerFor(block.text, writer);
      const html = paragraphs(block.text)
        .map(
          (part, index) =>
            `<p style="margin: ${index ? '12px' : '0'} 0 0; ${FONT}; font-size: 16px; line-height: 24px; color: ${INK}">${markupToHtml(part, whole, `color: ${color}; text-decoration: underline`)}</p>`,
        )
        .join('');
      return writer.preview ? `<div data-edit="text">${html}</div>` : html;
    }
    case 'button': {
      // The colour is on the cell, because Outlook ignores the padding of a link.
      const href = isUrl(block.url) ? toHtml(block.url.trim(), writer) : '#';
      return table(
        `<tr><td bgcolor="${color}" style="border-radius: 8px; background-color: ${color}; mso-padding-alt: 12px 24px"><a${edit('label', writer)} href="${href}" target="_blank" style="display: inline-block; padding: 12px 24px; ${FONT}; font-size: 16px; line-height: 24px; font-weight: 600; color: ${textOn(color)}; text-decoration: none">${toHtml(block.label, writer)}</a></td></tr>`,
        '',
      );
    }
    case 'details':
      return table(
        block.rows
          .map(({ label, value }, index) => {
            // A row is 44px high with its line, to stay on the grid.
            const cell = `padding: ${index ? 11 : 12}px 0 12px; ${index ? `border-top: 1px solid ${LINE}; ` : ''}${FONT}; font-size: 14px; line-height: 20px; vertical-align: top`;
            return `<tr><td${edit(`label.${index}`, writer)} align="${align}" width="35%" style="${cell}; padding-right: 16px; color: ${QUIET}">${toHtml(label, writer)}</td><td${edit(`value.${index}`, writer)} align="${align}" style="${cell}; font-weight: 600; color: ${INK}; word-break: break-word">${toHtml(value, writer)}</td></tr>`;
          })
          .join(''),
      );
    case 'code':
      return table(
        `<tr><td${edit('value', writer)} align="${align}" bgcolor="${BACKGROUND}" style="padding: 20px; border-radius: 8px; background-color: ${BACKGROUND}; font-family: Consolas, Menlo, monospace; font-size: 28px; line-height: 36px; font-weight: 600; letter-spacing: 4px; color: ${INK}; word-break: break-all">${toHtml(block.value, writer)}</td></tr>`,
      );
    case 'divider':
      return table(
        `<tr><td style="border-top: 1px solid ${LINE}; height: 3px; font-size: 0; line-height: 3px">&nbsp;</td></tr>`,
      );
  }
}

function blockText(block: EmailBlock, writer: Writer): string {
  switch (block.type) {
    case 'heading':
      return toText(block.text, writer);
    case 'text': {
      const whole = writerFor(block.text, writer);
      return paragraphs(block.text)
        .map((part) => markupToText(part, whole))
        .join('\n\n');
    }
    case 'button':
      return `${toText(block.label, writer)}:\n${toText(block.url.trim(), writer)}`;
    case 'details':
      return block.rows
        .map(({ label, value }) => `${toText(label, writer)}: ${toText(value, writer)}`)
        .join('\n');
    case 'code':
      return toText(block.value, writer);
    case 'divider':
      return '----';
  }
}

const percent = (pixels: number) => `${Number(((pixels / CANVAS_WIDTH) * 100).toFixed(2))}%`;

/** A phone has no room beside a block, so there it takes the whole line. Mail apps that skip this keep the shares of the width. */
export const PHONE_CSS =
  '@media (max-width: 480px) { .card { padding: 19px !important } .wide { width: 100% !important } .aside { display: none !important } }';

/** A block in its place: a cell of its own size, with empty cells for the room beside it. */
function placed(block: EmailBlock, content: string, mark: string): string {
  const width = widthOf(block);
  const left = leftOf(block);
  const align = alignOf(block);
  const cell = (attributes: string) => `<td${mark} ${attributes} valign="top">${content}</td>`;
  if (block.x === 'center' || block.x === 'right') {
    if (width === undefined) return table(`<tr>${cell(`align="${align}"`)}</tr>`);
    const inner = table(
      `<tr>${cell(`align="${align}"`)}</tr>`,
      `class="wide" width="${percent(width)}" style="width: ${percent(width)}"`,
    );
    return table(`<tr><td align="${block.x}">${inner}</td></tr>`);
  }
  const aside = (pixels: number) =>
    pixels > 0
      ? `<td class="aside" width="${percent(pixels)}" style="width: ${percent(pixels)}; font-size: 0">&nbsp;</td>`
      : '';
  const own = width ?? CANVAS_WIDTH - left;
  return table(
    `<tr>${aside(left)}${cell(`class="wide" align="${align}" width="${percent(own)}" style="width: ${percent(own)}"`)}${aside(CANVAS_WIDTH - left - own)}</tr>`,
  );
}

/** What goes inside `<body>`. For the preview, the variables are shown as typed and each block's cell says which block it is. */
export function renderBody(
  template: EmailTemplate,
  options: RenderOptions,
  preview = false,
): string {
  const writer: Writer = { preview };
  const brand = options.brand;
  const color = safeColor(brand?.color);
  const name = toHtml(brand?.name ?? '', writer);
  const header =
    brand?.logoUrl && isUrl(brand.logoUrl)
      ? `<img src="${toHtml(brand.logoUrl, writer)}" alt="${name}" height="32" style="display: block; height: 32px; border: 0; ${FONT}; font-size: 18px; font-weight: 600; color: ${INK}">`
      : name &&
        `<div style="${FONT}; font-size: 18px; line-height: 24px; font-weight: 600; color: ${INK}">${name}</div>`;
  const rows = template.blocks
    .map(
      (block, index) =>
        `<tr><td style="padding: ${aboveOf(block, index)}px 0 0">${placed(block, blockHtml(block, writer, color), preview ? ` data-block="${toHtml(block.id, writer)}"` : '')}</td></tr>`,
    )
    .join('\n');
  const footer = paragraphs(brand?.footer ?? '')
    .map(
      (part, index) =>
        `<p style="margin: ${index ? '8px' : '0'} 0 0; ${FONT}; font-size: 12px; line-height: 18px; color: ${QUIET}">${markupToHtml(part, writer, `color: ${QUIET}; text-decoration: underline`)}</p>`,
    )
    .join('');
  // Hidden in the email, and read by the inbox. The padding keeps the email's first words out of that line.
  const preheader = template.preheader
    ? `<div style="display: none; max-height: 0; overflow: hidden; mso-hide: all">${toHtml(template.preheader, writer)}${'&nbsp;&zwnj;'.repeat(60)}</div>`
    : '';

  return `${preheader}
${table(
  `<tr><td align="center" style="padding: 32px 16px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
${table(
  `${header ? `<tr><td style="padding: 0 8px 20px">${header}</td></tr>` : ''}
<tr><td${preview ? ' data-canvas' : ''} class="card" bgcolor="#ffffff" style="padding: 39px; border: 1px solid ${LINE}; border-radius: 12px; background-color: #ffffff">${table(rows)}</td></tr>
${footer ? `<tr><td style="padding: 20px 8px 0">${footer}</td></tr>` : ''}`,
  'width="100%" style="max-width: 600px"',
)}
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>`,
  `width="100%" bgcolor="${BACKGROUND}" style="background-color: ${BACKGROUND}"`,
)}`;
}

/**
 * The email as a mail app needs it: the subject, the HTML and a plain-text version. The variables are kept as `{{ name }}` and the conditions as `{% if name %}` for the
 * backend's Jinja2 renderer, which escapes their values in the HTML. Everything else a person typed is escaped here.
 */
export function renderEmail(template: EmailTemplate, options: RenderOptions = {}): RenderedEmail {
  const writer: Writer = {};
  const subject = toText(template.subject.trim(), writer);
  return {
    subject,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<style>${PHONE_CSS}</style>
<title>${toHtml(template.subject.trim(), writer)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${BACKGROUND}">
${renderBody(template, options)}
</body>
</html>`,
    text: [
      ...template.blocks.map((block) => blockText(block, writer)),
      ...paragraphs(options.brand?.footer ?? '').map((part) => markupToText(part, writer)),
    ]
      .filter(Boolean)
      .join('\n\n'),
  };
}
