import type { ComponentType } from 'react';
import {
  Heading,
  KeyRound,
  MousePointerClick,
  Rows2,
  SeparatorHorizontal,
  Type,
} from 'lucide-react';

import type { EmailEditorLabels } from '../labels';
import type { EmailBlock, EmailBlockType } from '../types';

export const blockIcons: Record<EmailBlockType, ComponentType<{ size?: number }>> = {
  heading: Heading,
  text: Type,
  button: MousePointerClick,
  details: Rows2,
  code: KeyRound,
  divider: SeparatorHorizontal,
};

/** The blocks in the order of the menu. */
export const blockTypes = Object.keys(blockIcons) as EmailBlockType[];

/** An id no other block of the template has. */
function newId(type: EmailBlockType, blocks: readonly EmailBlock[]): string {
  let number = 1;
  while (blocks.some(({ id }) => id === `${type}-${number}`)) number += 1;
  return `${type}-${number}`;
}

/** A new block with words to write over, so that it can be seen on the canvas. */
export function createBlock(
  type: EmailBlockType,
  blocks: readonly EmailBlock[],
  { starters }: Pick<EmailEditorLabels, 'starters'>,
): EmailBlock {
  const id = newId(type, blocks);
  switch (type) {
    case 'heading':
    case 'text':
      return { id, type, text: starters[type] };
    case 'button':
      return { id, type, label: starters.button, url: '' };
    case 'details':
      return { id, type, rows: [{ label: starters.detailLabel, value: starters.detailValue }] };
    case 'code':
      return { id, type, value: starters.code };
    case 'divider':
      return { id, type };
  }
}

/** A line of what the block says, for the list. */
export function summary(block: EmailBlock): string {
  switch (block.type) {
    case 'heading':
    case 'text':
      return block.text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    case 'button':
      return block.label;
    case 'details':
      return block.rows
        .map(({ label }) => label)
        .filter(Boolean)
        .join(', ');
    case 'code':
      return block.value;
    case 'divider':
      return '';
  }
}
