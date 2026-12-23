/** The canvas grid: every gap, position and width of a block is a whole step of 4px, inside a column 520px wide. */

import type { EmailAlign, EmailBlock, EmailPlacement, EmailTemplate } from '../types';

export const STEP = 4;
/** The room inside the white card of a 600px email. The bold grid lines, 20px apart, meet its edges, its centre and the card's own edges. */
export const CANVAS_WIDTH = 520;
const MIN_WIDTH = 80;
const MAX_ABOVE = 200;
const DEFAULT_ABOVE = 20;
/** How near a dragged block has to come to the centre or an edge to jump to it. */
const MAGNET = 10;
/** The same for the left edge of another block. */
const NEAR = 6;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const snap = (value: number): number => Math.round(value / STEP) * STEP;

/** The gap over a block. The first block starts at the top unless it was moved. */
export const aboveOf = ({ above }: EmailPlacement, index: number): number =>
  above === undefined ? (index === 0 ? 0 : DEFAULT_ABOVE) : clamp(snap(above), 0, MAX_ABOVE);

/** The width of a block that was given one. */
export const widthOf = ({ width }: EmailPlacement): number | undefined =>
  width === undefined || width >= CANVAS_WIDTH
    ? undefined
    : clamp(snap(width), MIN_WIDTH, CANVAS_WIDTH);

/** The room left of a block that is not centred or at the right. */
export const leftOf = (block: EmailPlacement): number =>
  typeof block.x === 'number'
    ? clamp(snap(block.x), 0, CANVAS_WIDTH - (widthOf(block) ?? MIN_WIDTH))
    : 0;

/** The side a block is on: its words, or the block itself where it is a button or a divider. */
export function alignOf(block: EmailBlock): EmailAlign {
  const place = typeof block.x === 'string' ? block.x : 'left';
  switch (block.type) {
    case 'button':
    case 'divider':
      return place;
    case 'details':
      return block.align ?? 'left';
    case 'code':
      return block.align ?? 'center';
    default:
      return block.align ?? place;
  }
}

/** A block as it lies on the canvas, in canvas pixels. */
export type Box = {
  id: string;
  top: number;
  bottom: number;
  /** The width of what is in it, such as the words of a heading. */
  content: number;
};

/** The gap and the order after a block is moved up or down. */
function moveDown(blocks: readonly EmailBlock[], boxes: readonly Box[], id: string, by: number) {
  const from = blocks.findIndex((block) => block.id === id);
  const block = blocks[from];
  const box = boxes.find((one) => one.id === id);
  if (!block || !box) return [...blocks];

  // Another block gives way once the moved one covers its middle.
  const to = blocks.filter((other, index) => {
    const place = boxes.find((one) => one.id === other.id);
    if (other.id === id || !place) return false;
    const middle = (place.top + place.bottom) / 2;
    return index < from ? box.top + by >= middle : box.bottom + by > middle;
  }).length;

  if (to !== from) {
    const rest = blocks.filter((other) => other !== block);
    return [...rest.slice(0, to), block, ...rest.slice(to)];
  }

  const above = aboveOf(block, from);
  const moved = clamp(above + snap(by), 0, MAX_ABOVE) - above;
  if (moved === 0) return [...blocks];
  return blocks.map((other, index) => {
    if (index === from) return { ...other, above: above + moved };
    // What follows stays where it is while there is room.
    if (index === from + 1)
      return { ...other, above: clamp(aboveOf(other, index) - moved, 0, MAX_ABOVE) };
    return other;
  });
}

/** A block after it is moved sideways. */
function moveRight(
  block: EmailBlock,
  content: number,
  by: number,
  magnet: boolean,
  others: readonly number[],
): EmailBlock {
  if (snap(by) === 0) return block;
  const width = widthOf(block);
  // Words that fill the line have no centre to hold: they can only be moved in.
  const fills = width === undefined && content >= CANVAS_WIDTH - leftOf(block) - 2 * STEP;
  const size = width ?? (fills ? MIN_WIDTH : content);
  const room = CANVAS_WIDTH - size;
  // Words shorter than the line are moved from where they are seen, and then held by their place alone.
  const loose = width === undefined && !fills;
  const side = loose && block.align ? block.align : block.x;
  const start = side === 'center' ? room / 2 : side === 'right' ? room : leftOf(block);
  const put = (x: EmailPlacement['x']): EmailBlock => {
    const moved = loose ? without(block, 'align') : block;
    return x === undefined ? without(moved, 'x') : { ...moved, x };
  };
  const left = clamp(snap(start + by), 0, room);
  if (left <= (magnet ? MAGNET : 0)) return put(undefined);
  if (magnet && !fills) {
    if (Math.abs(left - room / 2) <= MAGNET) return put('center');
    if (room - left <= MAGNET) return put('right');
  }
  const beside = magnet && others.find((x) => x <= room && Math.abs(left - x) <= NEAR);
  return put(beside || snap(Math.min(left, room)));
}

const without = <T extends EmailBlock>(block: T, name: 'x' | 'width' | 'align'): T => {
  const copy = { ...block };
  delete copy[name];
  return copy;
};

/** How far the other blocks are moved in. */
const insetsBeside = ({ blocks }: EmailTemplate, id: string): number[] =>
  blocks.filter((block) => block.id !== id && typeof block.x === 'number').map(leftOf);

/** The line a block holds on to while it is moved: an edge or the centre of the email, or the left edge of another block. */
export function guideOf(template: EmailTemplate, id: string): number | undefined {
  const block = template.blocks.find((one) => one.id === id);
  if (!block) return undefined;
  if (typeof block.x !== 'number')
    return { left: 0, center: CANVAS_WIDTH / 2, right: CANVAS_WIDTH }[block.x ?? 'left'];
  const left = leftOf(block);
  return insetsBeside(template, id).includes(left) ? left : undefined;
}

/** The template after a block is moved. With `magnet`, the centre and the edges pull, which suits a pointer and not a key. */
export function moveBlock(
  template: EmailTemplate,
  boxes: readonly Box[],
  id: string,
  by: { x: number; y: number },
  magnet: boolean,
): EmailTemplate {
  const content = boxes.find((box) => box.id === id)?.content ?? CANVAS_WIDTH;
  const others = insetsBeside(template, id);
  return {
    ...template,
    blocks: moveDown(template.blocks, boxes, id, by.y).map((block) =>
      block.id === id ? moveRight(block, content, by.x, magnet, others) : block,
    ),
  };
}

/** The template after the right edge of a block is moved. A centred block grows on both sides. */
export function resizeBlock(template: EmailTemplate, id: string, by: number): EmailTemplate {
  return {
    ...template,
    blocks: template.blocks.map((block) => {
      if (block.id !== id) return block;
      const left = leftOf(block);
      const start = widthOf(block) ?? CANVAS_WIDTH - left;
      const width = clamp(
        snap(start + by * (block.x === 'center' ? 2 : 1)),
        MIN_WIDTH,
        CANVAS_WIDTH - left,
      );
      return width >= CANVAS_WIDTH - left ? without(block, 'width') : { ...block, width };
    }),
  };
}

/** The block on another side. Words line up inside a block that was given a width, and across the email otherwise. */
export function alignBlock(block: EmailBlock, align: EmailAlign): EmailBlock {
  if (block.type === 'button' || block.type === 'divider')
    return align === 'left' ? without(block, 'x') : { ...block, x: align };
  return { ...(widthOf(block) === undefined ? without(block, 'x') : block), align };
}

/** Where a block dropped at this height goes: before the first one whose middle is under it. */
export const indexAt = (boxes: readonly Box[], y: number): number =>
  boxes.filter(({ top, bottom }) => (top + bottom) / 2 < y).length;
