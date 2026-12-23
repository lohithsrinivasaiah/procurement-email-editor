import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CANVAS_WIDTH, guideOf, STEP } from '../render/grid';
import { inMailApp, type PreviewApp } from '../render/mail-apps';
import { MAIL_APP_CSS } from '../render/mail-apps.css';
import { PHONE_CSS, renderBody } from '../render/render-email';
import { innerOf, useCanvasDrag } from './use-canvas-drag';
import { useCanvasText } from './use-canvas-text';
import { useEditor } from './use-email-editor';

export type PreviewSize = 'desktop' | 'phone';

/** No script can run in it: the frame's sandbox does not allow them, and neither does its policy. */
const SHELL = `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline'">
<style>
${PHONE_CSS}
${MAIL_APP_CSS}
body { margin: 0; background: #f4f4f5; overflow: hidden; position: relative; }
[data-canvas] { height: 80px; vertical-align: top; }
[data-block] { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
[data-block] a { cursor: inherit; }
/* A divider is as thin as it is in the email, with room around it to take hold of. */
[data-block]:not(:has([data-edit])) { position: relative; }
[data-block]:not(:has([data-edit]))::after { content: ''; position: absolute; inset: -8px 0; }
[data-block]:hover { outline: 1px dashed var(--mark); outline-offset: 3px; }
[data-block][data-selected] { outline: 2px solid var(--mark); outline-offset: 3px; }
[data-handle] { position: absolute; width: 8px; height: 24px; border: 2px solid #fff; border-radius: 6px; background: var(--mark); cursor: ew-resize; touch-action: none; }
[data-handle]::before { content: ''; position: absolute; inset: -10px; }
[data-edit] { min-height: 20px; }
[data-edit=subject] { cursor: text; }
[contenteditable] { outline: 2px solid var(--mark); outline-offset: 3px; border-radius: 2px; cursor: text; touch-action: auto; user-select: text; -webkit-user-select: text; }
[contenteditable] * { cursor: text; }
[contenteditable] p + p { margin-top: 12px !important; }
[data-typing] [data-block][data-selected], [data-typing] [data-block][data-selected] > table { outline: none !important; }
[data-typing] [data-handle] { display: none; }
[data-dragging], [data-dragging] * { cursor: grabbing !important; }
/* The grid fills the card from edge to edge and starts where the blocks do. Its columns are shares of the width, as the places of the blocks are. */
[data-gridded] [data-canvas] { background-origin: content-box; background-clip: padding-box; background-image:
  linear-gradient(#0000001a 1px, transparent 1px), repeating-linear-gradient(90deg, #0000001a 0 1px, transparent 1px calc(100% / ${CANVAS_WIDTH / 20})),
  linear-gradient(#0000000a 1px, transparent 1px), repeating-linear-gradient(90deg, #0000000a 0 1px, transparent 1px calc(100% / ${CANVAS_WIDTH / STEP}));
  background-size: 20px 20px, 100% 100%, 4px 4px, 100% 100%; }
/* A phone moves blocks up and down only. */
[data-gridded] [data-phone] [data-canvas] { background-image: linear-gradient(#0000001a 1px, transparent 1px), linear-gradient(#0000000a 1px, transparent 1px); background-size: 20px 20px, 4px 4px; }
[data-guide] { position: absolute; width: 0; border-left: 2px solid var(--mark); margin-left: -1px; pointer-events: none; }
/* A button is marked around itself, not around its line. */
[data-block]:has(> table:not([width])) { outline: none; cursor: default; }
[data-block] > table:not([width]) { cursor: grab; border-radius: 8px; }
[data-block]:hover > table:not([width]) { outline: 1px dashed var(--mark); outline-offset: 3px; }
[data-block][data-selected] > table:not([width]) { outline: 2px solid var(--mark); outline-offset: 3px; }
</style></head><body></body></html>`;

/**
 * The email as it will arrive, with its variables shown by name, on a 4px grid, on its own or in a mail app. Blocks are dragged here, and a second press on one types in it. The list and the Position buttons beside it do
 * the same from the keyboard.
 */
export function Preview({ size, app }: { size: PreviewSize; app: PreviewApp }) {
  const { labels, template, draft, brand, selected } = useEditor();
  const shown = draft ?? template;
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [height, setHeight] = useState(480);
  // Read where the canvas is measured again: the blocks move when the frame gets wider or narrower.
  const [width, setWidth] = useState(0);

  const phone = size === 'phone';
  const body = useMemo(
    () =>
      inMailApp(renderBody(shown, { brand }, true), app, {
        sender: brand?.name ?? '',
        subject: shown.subject,
        preheader: shown.preheader,
        phone,
        words: labels.mailApp,
      }),
    [shown, brand, app, phone, labels],
  );

  const measure = useCallback(() => {
    const content = frame.current?.contentDocument?.body;
    setWidth(frame.current?.clientWidth ?? 0);
    if (content?.scrollHeight) setHeight(content.scrollHeight);
  }, []);

  const text = useCanvasText(frame, loaded, measure);
  const { ended } = text;
  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!page?.body || !loaded || text.element.current) return;
    page.body.innerHTML = body;
    measure();
  }, [body, loaded, measure, ended, text]);

  useCanvasDrag(frame, loaded, phone, text);

  // What is being added is not in the template yet.
  const added = draft?.blocks.find(({ id }) => !template.blocks.some((one) => one.id === id));
  const selectedId = added?.id ?? selected?.id;
  const before = template.blocks.find(({ id }) => id === selectedId);
  const after = draft?.blocks.find(({ id }) => id === selectedId);
  // Not while its width is dragged: its left edge stays where it is.
  const moving = before && after && before.width === after.width;
  const guide = draft && selectedId && moving && !phone ? guideOf(draft, selectedId) : undefined;
  const resizable = !added && selected !== null && selected.type !== 'button' && !phone;
  useEffect(() => {
    const element = frame.current;
    const page = element?.contentDocument;
    if (!element || !page?.body || !loaded) return;
    page.documentElement.style.setProperty('--mark', getComputedStyle(element).color);
    page.documentElement.toggleAttribute('data-gridded', draft !== null);
    page.querySelectorAll('[data-handle], [data-guide]').forEach((mark) => mark.remove());
    const inner = innerOf(page);
    const card = page.querySelector('[data-canvas]')?.getBoundingClientRect();
    if (guide !== undefined && inner && card) {
      const line = page.createElement('div');
      line.dataset.guide = '';
      line.style.left = `${inner.left + (guide / CANVAS_WIDTH) * inner.width}px`;
      line.style.top = `${card.top}px`;
      line.style.height = `${card.height}px`;
      page.body.append(line);
    }
    page.querySelectorAll<HTMLElement>('[data-block]').forEach((cell) => {
      const active = cell.dataset.block === selectedId;
      cell.toggleAttribute('data-selected', active);
      if (!active || !resizable) return;
      // On the right edge of the block, to drag its width.
      const rect = cell.getBoundingClientRect();
      const handle = page.createElement('div');
      handle.dataset.handle = '';
      handle.style.left = `${rect.right - 1}px`;
      handle.style.top = `${(rect.top + rect.bottom) / 2 - 14}px`;
      page.body.append(handle);
    });
  }, [selectedId, resizable, guide, body, loaded, height, width, draft, ended]);

  useEffect(() => {
    const element = frame.current;
    const page = element?.contentDocument;
    if (!element || !page || !loaded) return;
    // Heard on the way down, because the load of an image does not bubble.
    page.addEventListener('load', measure, true);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      page.removeEventListener('load', measure, true);
      observer.disconnect();
    };
  }, [loaded, measure]);

  return (
    <section
      aria-label={labels.preview}
      className={
        phone
          ? 'min-w-0 flex-1 overflow-auto bg-sunken p-4 @3xl:p-6'
          : 'flex min-w-0 flex-1 flex-col overflow-auto bg-surface'
      }
    >
      <div
        className={
          phone
            ? 'mx-auto w-full max-w-96 overflow-hidden rounded-panel border border-default bg-surface'
            : 'flex flex-[1_0_auto] flex-col'
        }
      >
        <iframe
          ref={frame}
          title={labels.preview}
          sandbox="allow-same-origin"
          srcDoc={SHELL}
          tabIndex={-1}
          onLoad={() => setLoaded((count) => count + 1)}
          className="block w-full flex-[1_0_auto] border-0 text-accent"
          style={{ height }}
        />
      </div>
    </section>
  );
}
