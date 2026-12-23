import { useEffect, useRef, type RefObject } from 'react';

import { CANVAS_WIDTH, moveBlock, resizeBlock, STEP, type Box } from '../render/grid';
import type { EmailTemplate } from '../types';
import type { CanvasText } from './use-canvas-text';
import { useEditor, type Canvas } from './use-email-editor';

const START_PX = 5;

/** The width of what is in a cell: the words of a paragraph, not its whole line. */
function contentWidth(cell: Element): number {
  const range = cell.ownerDocument.createRange();
  range.selectNodeContents(cell);
  const table = cell.querySelector(':scope > table:not([width])');
  if (table) return table.getBoundingClientRect().width;
  const walker = cell.ownerDocument.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  let left = Infinity;
  let right = -Infinity;
  while (walker.nextNode()) {
    range.selectNodeContents(walker.currentNode);
    for (const rect of range.getClientRects()) {
      left = Math.min(left, rect.left);
      right = Math.max(right, rect.right);
    }
  }
  return right > left ? right - left : cell.getBoundingClientRect().width;
}

/** The inside of the white card: its left edge, its top and its width. */
export function innerOf(page: Document) {
  const card = page.querySelector('[data-canvas]');
  const inner = card?.firstElementChild?.getBoundingClientRect();
  return inner?.width ? inner : null;
}

function readBoxes(page: Document): Box[] {
  const inner = innerOf(page);
  if (!inner) return [];
  // The email is narrower than 600px where the window is, and its shares of the width stay the same.
  const scale = CANVAS_WIDTH / inner.width;
  return [...page.querySelectorAll<HTMLElement>('[data-block]')].map((cell) => {
    const rect = cell.getBoundingClientRect();
    return {
      id: cell.dataset.block ?? '',
      top: rect.top - inner.top,
      bottom: rect.bottom - inner.top,
      content: cell.querySelector('table[width]') ? CANVAS_WIDTH : contentWidth(cell) * scale,
    };
  });
}

/**
 * Dragging on the canvas. The email is drawn again at every step with the block where it would land, so nothing jumps when it is let
 * go. One drag is one undo step, and Escape puts the block back.
 */
export function useCanvasDrag(
  frame: RefObject<HTMLIFrameElement | null>,
  loaded: number,
  /** A phone shows every block at the whole width, so there it can only be moved up and down. */
  phone: boolean,
  text: CanvasText,
) {
  const editor = useEditor();
  const latest = useRef({ editor, phone, text });
  useEffect(() => {
    latest.current = { editor, phone, text };
  });

  const { canvas } = editor;
  useEffect(() => {
    const api: Canvas = {
      boxes: () => {
        const page = frame.current?.contentDocument;
        return page ? readBoxes(page) : [];
      },
      at: (x, y) => {
        const page = frame.current?.contentDocument;
        const inner = page && innerOf(page);
        const rect = frame.current?.getBoundingClientRect();
        if (!inner || !rect || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom)
          return null;
        return { x: x - rect.left - inner.left, y: y - rect.top - inner.top };
      },
    };
    canvas.current = api;
    return () => {
      canvas.current = null;
    };
  }, [canvas, frame]);

  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!page || !loaded) return;
    let drag: {
      id: string;
      x: number;
      y: number;
      resizing: boolean;
      /** What was pressed, if its block was selected before: another press types in it. */
      again: Element | null;
      boxes: Box[];
      scale: number;
      start: EmailTemplate;
      next: EmailTemplate | null;
    } | null = null;

    const end = () => {
      drag = null;
      page.documentElement.removeAttribute('data-dragging');
      latest.current.editor.setDraft(null);
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = event.target as Element | null;
      const { editor: now, text: typing } = latest.current;
      if (target && typing.element.current?.contains(target)) return;
      typing.finish();
      const resizing = Boolean(target?.closest('[data-handle]'));
      const id = resizing
        ? now.selected?.id
        : target?.closest<HTMLElement>('[data-block]')?.dataset.block;
      if (!id) {
        if (!target?.closest('[data-edit]')) return;
        // The subject and the preview text are not blocks, so there is nothing to select first. The press must not take the focus away again.
        event.preventDefault();
        typing.start(target, { x: event.clientX, y: event.clientY });
        return;
      }
      const again = now.selected?.id === id && !resizing ? target : null;
      if (!resizing) now.select(id, true);
      drag = {
        id,
        x: event.clientX,
        y: event.clientY,
        resizing,
        again,
        boxes: readBoxes(page),
        scale: CANVAS_WIDTH / (innerOf(page)?.width ?? CANVAS_WIDTH),
        start: now.template,
        next: null,
      };
      // On the root, because the block itself is drawn anew while it moves. Keeps the drag alive outside the frame.
      page.documentElement.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!drag) return;
      const x = (event.clientX - drag.x) * drag.scale;
      const y = event.clientY - drag.y;
      if (!drag.next && Math.hypot(x, y) < START_PX) return;
      page.documentElement.setAttribute('data-dragging', '');
      const side = latest.current.phone ? 0 : x;
      drag.next = drag.resizing
        ? resizeBlock(drag.start, drag.id, side)
        : moveBlock(drag.start, drag.boxes, drag.id, { x: side, y }, true);
      latest.current.editor.setDraft(drag.next);
    };
    const onUp = () => {
      if (!drag) return;
      const { next, again, x, y } = drag;
      end();
      if (next) latest.current.editor.change(next);
      else if (again) latest.current.text.start(again, { x, y });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const { editor: now, phone: small } = latest.current;
      if (event.key === 'Escape' && drag) return end();
      const command = (event.metaKey || event.ctrlKey) && !event.altKey;
      if (command && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        return event.shiftKey ? now.redo() : now.undo();
      }
      const id = now.selected?.id;
      if (!id || command) return;
      const steps: Record<string, [number, number]> = {
        ArrowUp: [0, -STEP],
        ArrowDown: [0, STEP],
        ArrowLeft: [small ? 0 : -STEP, 0],
        ArrowRight: [small ? 0 : STEP, 0],
      };
      const by = steps[event.key];
      if (event.key === 'Enter') {
        const cell = page.querySelector('[data-block][data-selected]');
        if (cell) latest.current.text.start(cell);
      } else if (by) now.nudge(id, ...by);
      else if (event.key === 'Delete' || event.key === 'Backspace') now.remove(id);
      else return;
      event.preventDefault();
    };
    // A link in the email must not leave the editor, and a drag must not pick up its text or image.
    const stop = (event: Event) => event.preventDefault();

    page.addEventListener('pointerdown', onDown);
    page.addEventListener('pointermove', onMove);
    page.addEventListener('pointerup', onUp);
    page.addEventListener('pointercancel', end);
    page.addEventListener('keydown', onKeyDown);
    page.addEventListener('click', stop);
    page.addEventListener('dragstart', stop);
    return () => {
      page.removeEventListener('pointerdown', onDown);
      page.removeEventListener('pointermove', onMove);
      page.removeEventListener('pointerup', onUp);
      page.removeEventListener('pointercancel', end);
      page.removeEventListener('keydown', onKeyDown);
      page.removeEventListener('click', stop);
      page.removeEventListener('dragstart', stop);
    };
  }, [frame, loaded]);
}
