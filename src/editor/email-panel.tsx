import { useRef } from 'react';

import { Alert, ReorderableList, TextField } from 'procurement-frontend-essentials';

import { indexAt } from '../render/grid';
import type { EmailBlock, EmailBlockType, EmailTemplate } from '../types';
import { blockIcons, blockTypes, createBlock, summary } from './blocks';
import { useEditor } from './use-email-editor';
import { VariableField } from './variable-field';

/** What is wrong, each with a way to where it is. */
export function Issues() {
  const { attempted, issues, labels, placeOf, select } = useEditor();
  if (!attempted || issues.length === 0) return null;
  return (
    <Alert tone="danger" title={labels.fixFirst(issues.length)}>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {issues.map((issue) => (
          <li key={`${issue.blockId} ${issue.field} ${issue.kind}`}>
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0 text-left font-[inherit] text-inherit underline"
              onClick={() => select(issue.blockId)}
            >
              {placeOf(issue)}
            </button>
            {`: ${labels.issue(issue)}`}
          </li>
        ))}
      </ul>
    </Alert>
  );
}

/** The blocks there are. Each is dragged onto the canvas, or pressed to go under the last one. */
export function AddBlock() {
  const { labels, template, change, select, setTab, canvas, setDraft } = useEditor();
  const drag = useRef<{ x: number; y: number; next: EmailTemplate | null; moved: boolean } | null>(
    null,
  );

  const withNew = (type: EmailBlockType, index: number) => {
    const block = createBlock(type, template.blocks, labels);
    const { blocks } = template;
    return {
      id: block.id,
      next: { ...template, blocks: [...blocks.slice(0, index), block, ...blocks.slice(index)] },
    };
  };
  const add = (type: EmailBlockType, next?: EmailTemplate) => {
    const added = withNew(type, template.blocks.length);
    change(next ?? added.next);
    select(added.id, true);
    // Stays here, to add another. The new block can be typed in on the canvas.
    setTab('blocks');
  };
  const stop = () => {
    drag.current = null;
    setDraft(null);
  };

  return (
    <section className="flex flex-col gap-2">
      <p className="m-0 text-xs text-muted">{labels.addHint}</p>
      <div className="grid grid-cols-3 gap-2">
        {blockTypes.map((type) => {
          const Icon = blockIcons[type];
          return (
            <button
              key={type}
              type="button"
              className="flex cursor-grab touch-none flex-col items-center gap-1 rounded-panel border border-default bg-surface px-2 py-3 font-[inherit] text-xs text-secondary select-none hover:border-strong hover:text-primary active:cursor-grabbing"
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                drag.current = { x: event.clientX, y: event.clientY, next: null, moved: false };
                // The canvas is a frame of its own: without this it would take the pointer.
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const state = drag.current;
                if (!state) return;
                const far = Math.hypot(event.clientX - state.x, event.clientY - state.y) > 5;
                if (!state.moved && !far) return;
                state.moved = true;
                const point = canvas.current?.at(event.clientX, event.clientY);
                state.next = point
                  ? withNew(type, indexAt(canvas.current?.boxes() ?? [], point.y)).next
                  : null;
                setDraft(state.next);
              }}
              onPointerUp={() => {
                const state = drag.current;
                setDraft(null);
                if (state?.next) add(type, state.next);
              }}
              onPointerCancel={stop}
              onKeyDown={(event) => {
                if (event.key === 'Escape') stop();
              }}
              onClick={() => {
                // A drag ends with a click too.
                const dragged = drag.current?.moved;
                drag.current = null;
                if (!dragged) add(type);
              }}
            >
              <Icon size={20} />
              {labels.blocks[type]}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** The settings of the email itself. */
export function EmailSettings({ keyReadOnly }: { keyReadOnly: boolean }) {
  const { labels, template, change, errorOf } = useEditor();
  return (
    <section className="flex flex-col gap-4">
      <h2 className="m-0 text-base font-semibold">{labels.settings}</h2>
      <TextField
        label={labels.key}
        description={labels.keyHint}
        error={errorOf(null, 'key')}
        value={template.key}
        readOnly={keyReadOnly}
        autoComplete="off"
        spellCheck={false}
        onValueChange={(key) => change({ ...template, key }, 'key')}
      />
      <VariableField
        label={labels.subject}
        error={errorOf(null, 'subject')}
        value={template.subject}
        onValueChange={(subject) => change({ ...template, subject }, 'subject')}
      />
      <VariableField
        label={labels.preheader}
        description={labels.preheaderHint}
        error={errorOf(null, 'preheader')}
        value={template.preheader}
        onValueChange={(preheader) => change({ ...template, preheader }, 'preheader')}
      />
    </section>
  );
}

/** The blocks from top to bottom, to reorder and to open. */
export function Layers() {
  const { labels, template, change, select } = useEditor();
  const byId = new Map(template.blocks.map((block) => [block.id, block]));
  return (
    <>
      {template.blocks.length > 0 ? (
        <ReorderableList
          aria-label={labels.content}
          numbered={false}
          items={template.blocks.map((block) => ({
            id: block.id,
            title: labels.blocks[block.type],
            detail: summary(block) || undefined,
          }))}
          onReorder={(items) =>
            change(
              {
                ...template,
                blocks: items
                  .map(({ id }) => byId.get(id))
                  .filter((block): block is EmailBlock => block !== undefined),
              },
              // One drag reports every place it passes.
              'order',
            )
          }
          onItemClick={({ id }) => select(id)}
        />
      ) : (
        <p className="m-0 text-sm text-secondary">{labels.noBlocks}</p>
      )}
    </>
  );
}
