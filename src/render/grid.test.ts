import type { EmailBlock, EmailTemplate } from '../types';
import { alignBlock, alignOf, guideOf, indexAt, moveBlock, resizeBlock, type Box } from './grid';

const template: EmailTemplate = {
  key: 'a',
  subject: 'A',
  preheader: '',
  blocks: [
    { id: 'one', type: 'heading', text: 'One' },
    { id: 'two', type: 'button', label: 'Two', url: 'https://a.example' },
    { id: 'three', type: 'text', text: 'Three' },
  ],
};
// One under the other, 40px high and 20px apart.
const boxes: Box[] = [
  { id: 'one', top: 0, bottom: 40, content: 200 },
  { id: 'two', top: 60, bottom: 100, content: 136 },
  { id: 'three', top: 120, bottom: 160, content: 520 },
];
const move = (id: string, x: number, y: number, magnet = true) =>
  moveBlock(template, boxes, id, { x, y }, magnet).blocks;
const byId = (blocks: EmailTemplate['blocks'], id: string) => blocks.find((one) => one.id === id);

describe('moveBlock', () => {
  it('snaps the gap to 4px and leaves what follows where it was', () => {
    const blocks = move('two', 0, 7);
    expect(byId(blocks, 'two')?.above).toBe(28);
    expect(byId(blocks, 'three')?.above).toBe(12);
  });

  it('pushes what follows once there is no room', () => {
    const blocks = move('two', 0, 36);
    expect(blocks.map(({ id }) => id)).toEqual(['one', 'two', 'three']);
    expect(byId(blocks, 'two')?.above).toBe(56);
    expect(byId(blocks, 'three')?.above).toBe(0);
  });

  it('changes the order when a block covers the middle of another', () => {
    expect(move('one', 0, 45).map(({ id }) => id)).toEqual(['two', 'one', 'three']);
    expect(move('three', 0, -90).map(({ id }) => id)).toEqual(['one', 'three', 'two']);
  });

  it('jumps to the centre, the right and the left', () => {
    expect(byId(move('two', 194, 0), 'two')?.x).toBe('center');
    expect(byId(move('two', 395, 0), 'two')?.x).toBe('right');
    expect(byId(move('two', 7, 0), 'two')?.x).toBeUndefined();
    expect(byId(move('two', 50, 0), 'two')?.x).toBe(52);
  });

  it('moves by one step from the keyboard, with no pull', () => {
    expect(byId(move('two', 4, 0, false), 'two')?.x).toBe(4);
  });

  it('only moves in text that fills the line', () => {
    expect(byId(move('three', 40, 0), 'three')?.x).toBe(40);
    expect(byId(move('three', 9999, 0), 'three')?.x).toBe(440);
  });
});

describe('guideOf', () => {
  const inset: EmailTemplate = {
    ...template,
    blocks: template.blocks.map((one) => (one.id === 'three' ? { ...one, x: 40 } : one)),
  };

  it('jumps to the left edge of another block and shows its line', () => {
    const next = moveBlock(inset, boxes, 'two', { x: 45, y: 0 }, true);
    expect(byId(next.blocks, 'two')?.x).toBe(40);
    expect(guideOf(next, 'two')).toBe(40);
  });

  it('shows the edges and the centre, and nothing in between', () => {
    const at = (x: number) => guideOf(moveBlock(template, boxes, 'two', { x, y: 0 }, true), 'two');
    expect([at(0), at(192), at(384), at(100)]).toEqual([0, 260, 520, undefined]);
  });
});

describe('alignBlock', () => {
  const heading: EmailBlock = { id: 'one', type: 'heading', text: 'One' };
  const button: EmailBlock = { id: 'two', type: 'button', label: 'Two', url: 'https://a.example' };

  it('places a button, and lines up words', () => {
    expect(alignBlock(button, 'right')).toEqual({ ...button, x: 'right' });
    expect(alignBlock({ ...button, x: 'right' }, 'left')).toEqual(button);
    expect(alignBlock({ ...heading, x: 40 }, 'center')).toEqual({ ...heading, align: 'center' });
  });

  it('keeps the place of a block with a width', () => {
    const narrow: EmailBlock = { ...heading, x: 40, width: 200 };
    expect(alignBlock(narrow, 'right')).toEqual({ ...narrow, align: 'right' });
  });

  it('knows the side of a block that was dragged there, and of a code', () => {
    expect(alignOf({ ...heading, x: 'right' })).toBe('right');
    expect(alignOf({ id: 'c', type: 'code', value: '1' })).toBe('center');
  });

  it('drags short words from where they are seen, and keeps the side of a full line', () => {
    const drag = (block: EmailBlock, content: number, x: number) =>
      moveBlock(
        { ...template, blocks: [block] },
        [{ id: 'one', top: 0, bottom: 40, content }],
        'one',
        { x, y: 0 },
        false,
      ).blocks[0];
    // 520 - 200 leaves 160 on each side.
    expect(drag({ ...heading, align: 'center' }, 200, 4)).toEqual({ ...heading, x: 164 });
    expect(drag({ ...heading, align: 'center' }, 200, 0)).toEqual({ ...heading, align: 'center' });
    expect(drag({ ...heading, align: 'right' }, 520, 40)).toMatchObject({ align: 'right', x: 40 });
  });
});

describe('resizeBlock', () => {
  const width = (by: number) => byId(resizeBlock(template, 'three', by).blocks, 'three')?.width;

  it('keeps to the grid, the least width and the canvas', () => {
    expect(width(-102)).toBe(420);
    expect(width(-9999)).toBe(80);
    expect(width(50)).toBeUndefined();
  });
});

it('finds the place under a height', () => {
  expect([-5, 30, 90, 500].map((y) => indexAt(boxes, y))).toEqual([0, 1, 2, 3]);
});
