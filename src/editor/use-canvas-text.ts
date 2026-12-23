import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { typedText, withText } from './typed-text';
import { useEditor } from './use-email-editor';

/** Typing on the canvas. */
export type CanvasText = {
  /** The text being typed in. The canvas is not drawn again while there is one, which would lose the caret. */
  element: RefObject<HTMLElement | null>;
  /** Starts typing in the text at a point, or in the first one of `target`. Says whether there was one. */
  start: (target: Element, point?: { x: number; y: number }) => boolean;
  finish: () => void;
  /** Goes up each time the typing ends, when the canvas has to be drawn again. */
  ended: number;
};

export function useCanvasText(
  frame: RefObject<HTMLIFrameElement | null>,
  loaded: number,
  onInput: () => void,
): CanvasText {
  const editor = useEditor();
  const latest = useRef({ editor, onInput });
  useEffect(() => {
    latest.current = { editor, onInput };
  });
  const element = useRef<HTMLElement | null>(null);
  const [ended, setEnded] = useState(0);

  const actions = useMemo(() => {
    const finish = () => {
      const text = element.current;
      if (!text) return;
      element.current = null;
      text.ownerDocument.documentElement.removeAttribute('data-typing');
      text.removeAttribute('contenteditable');
      text.blur();
      setEnded((count) => count + 1);
    };
    const start: CanvasText['start'] = (target, point) => {
      const text =
        target.closest<HTMLElement>('[data-edit]') ??
        target.closest('[data-block]')?.querySelector<HTMLElement>('[data-edit]');
      if (!text) return false;
      if (element.current === text) return true;
      finish();
      const page = text.ownerDocument;
      element.current = text;
      page.documentElement.setAttribute('data-typing', '');
      text.setAttribute('contenteditable', 'true');
      text.focus({ preventScroll: true });
      const selection = page.getSelection();
      const caret = point && page.caretRangeFromPoint(point.x, point.y);
      if (caret && text.contains(caret.startContainer)) {
        selection?.removeAllRanges();
        selection?.addRange(caret);
      } else {
        selection?.selectAllChildren(text);
        selection?.collapseToEnd();
      }
      return true;
    };
    return { start, finish };
  }, []);

  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!page || !loaded) return;
    const isMarkup = () =>
      element.current?.dataset.edit === 'text' && element.current.tagName === 'DIV';
    const input = () => {
      const text = element.current;
      if (!text) return;
      const { editor: now, onInput: measure } = latest.current;
      const field = text.dataset.edit ?? '';
      const id = text.closest<HTMLElement>('[data-block]')?.dataset.block;
      const typed = typedText(text, isMarkup());
      const block = now.template.blocks.find((one) => one.id === id);
      if (block) now.changeBlock(withText(block, field, typed), field);
      else if (field === 'subject' || field === 'preheader')
        now.change({ ...now.template, [field]: typed }, field);
      measure();
    };
    // Only the words of what is pasted: its look belongs to where it came from.
    const paste = (event: ClipboardEvent) => {
      if (!element.current) return;
      event.preventDefault();
      const words = event.clipboardData?.getData('text/plain') ?? '';
      page.execCommand('insertText', false, isMarkup() ? words : words.replace(/\s+/g, ' '));
    };
    const drop = (event: DragEvent) => event.preventDefault();
    const keydown = (event: KeyboardEvent) => {
      if (!element.current || event.isComposing) return;
      const key = event.key.toLowerCase();
      const command = (event.metaKey || event.ctrlKey) && !event.altKey;
      if (key === 'escape' || (key === 'enter' && !isMarkup())) {
        event.preventDefault();
        actions.finish();
      } else if (command && key === 'z') {
        // The editor's own undo, so that one list of steps holds everything. Its listener does it.
        actions.finish();
        return;
      } else if (command && (key === 'i' || key === 'u' || (key === 'b' && !isMarkup()))) {
        event.preventDefault();
      }
      // The keys that move and delete blocks are for typing now.
      event.stopImmediatePropagation();
    };
    const blur = () => actions.finish();
    page.addEventListener('input', input);
    page.addEventListener('paste', paste);
    page.addEventListener('drop', drop);
    page.addEventListener('keydown', keydown, true);
    page.addEventListener('focusout', blur);
    return () => {
      page.removeEventListener('input', input);
      page.removeEventListener('paste', paste);
      page.removeEventListener('drop', drop);
      page.removeEventListener('keydown', keydown, true);
      page.removeEventListener('focusout', blur);
    };
  }, [frame, loaded, actions]);

  return useMemo(() => ({ element, ended, ...actions }), [ended, actions]);
}
