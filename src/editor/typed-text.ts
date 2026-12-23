import type { EmailBlock } from '../types';

const isBold = (element: HTMLElement) =>
  /^(?:B|STRONG)$/.test(element.tagName) || /^(?:bold|[6-9]00)$/.test(element.style.fontWeight);

/** Stars around each line: a bold part cannot hold a line break. */
const starred = (text: string) =>
  text.replace(/[^\n]+/g, (line) => {
    const words = line.replaceAll('**', '');
    const inner = words.trim();
    return inner ? words.replace(inner, () => `**${inner}**`) : words;
  });

function read(node: Node, markup: boolean): string {
  if (node.nodeType === Node.TEXT_NODE)
    return (node.nodeValue ?? '').replace(/\u00a0/g, ' ').replace(/\n/g, ' ');
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const element = node as HTMLElement;
  if (element.tagName === 'BR') return '\n';
  const inner = [...element.childNodes].map((child) => read(child, markup)).join('');
  if (/^(?:P|DIV)$/.test(element.tagName)) return `\n\n${inner.replace(/\n$/, '')}\n\n`;
  if (!markup || !inner.trim()) return inner;
  if (element.tagName === 'A')
    return `[${inner.replaceAll('**', '')}](${element.dataset.url ?? ''})`;
  return isBold(element) ? starred(inner) : inner;
}

/** What was typed on the canvas, as the template keeps it: bold and links as `**` and `[]()` where the field has them. */
export function typedText(root: HTMLElement, markup: boolean): string {
  const text = [...root.childNodes].map((child) => read(child, markup)).join('');
  return markup
    ? text
        .replace(/\*\*\*\*/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/^\n+|\n+$/g, '')
    : text.replace(/\s+/g, ' ').trim();
}

/** The block with the text of one field changed. The fields are named as in an `Issue`: `text`, `label`, `value.0`. */
export function withText(block: EmailBlock, field: string, text: string): EmailBlock {
  const [name = '', row] = field.split('.');
  if (block.type === 'details')
    return {
      ...block,
      rows: block.rows.map((one, index) =>
        String(index) === row && (name === 'label' || name === 'value')
          ? { ...one, [name]: text }
          : one,
      ),
    };
  if ((block.type === 'heading' || block.type === 'text') && name === 'text')
    return { ...block, text };
  if (block.type === 'button' && name === 'label') return { ...block, label: text };
  if (block.type === 'code' && name === 'value') return { ...block, value: text };
  return block;
}
