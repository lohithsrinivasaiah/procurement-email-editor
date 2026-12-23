import { useEffect, useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronsLeftRight,
  ChevronsRightLeft,
  Plus,
  Trash2,
} from 'lucide-react';

import { Button, IconButton } from 'procurement-frontend-essentials';

import { alignBlock, alignOf, STEP, widthOf } from '../render/grid';
import type { EmailBlock } from '../types';
import { useEditor } from './use-email-editor';
import { VariableField } from './variable-field';

function BlockFields({ block }: { block: EmailBlock }) {
  const { labels, changeBlock, errorOf } = useEditor();
  const error = (field: string) => errorOf(block.id, field);

  switch (block.type) {
    case 'heading':
      return (
        <VariableField
          label={labels.text}
          error={error('text')}
          value={block.text}
          onValueChange={(text) => changeBlock({ ...block, text }, 'text')}
        />
      );
    case 'text':
      return (
        <VariableField
          label={labels.text}
          error={error('text')}
          value={block.text}
          onValueChange={(text) => changeBlock({ ...block, text }, 'text')}
          markup
          rows={8}
        />
      );
    case 'button':
      return (
        <>
          <VariableField
            label={labels.buttonLabel}
            error={error('label')}
            value={block.label}
            onValueChange={(label) => changeBlock({ ...block, label }, 'label')}
          />
          <VariableField
            label={labels.url}
            description={labels.urlHint}
            error={error('url')}
            value={block.url}
            onValueChange={(url) => changeBlock({ ...block, url }, 'url')}
            conditions={false}
          />
        </>
      );
    case 'details': {
      const setRow = (index: number, part: Partial<{ label: string; value: string }>) =>
        changeBlock(
          {
            ...block,
            rows: block.rows.map((row, at) => (at === index ? { ...row, ...part } : row)),
          },
          `${index}.${Object.keys(part).join()}`,
        );
      return (
        <>
          {block.rows.map((row, index) => (
            <div
              // Rows have no id: they are only ever added at the end.
              key={index}
              className="flex flex-col gap-3 rounded-panel border border-default p-3"
            >
              <VariableField
                label={labels.rowLabel(index + 1)}
                error={error(`label.${index}`)}
                value={row.label}
                onValueChange={(label) => setRow(index, { label })}
              />
              <VariableField
                label={labels.rowValue(index + 1)}
                error={error(`value.${index}`)}
                value={row.value}
                onValueChange={(value) => setRow(index, { value })}
              />
              <Button
                size="xs"
                variant="ghost"
                tone="neutral"
                className="self-end"
                disabled={block.rows.length === 1}
                aria-label={labels.deleteRow(index + 1)}
                onClick={() =>
                  changeBlock({ ...block, rows: block.rows.filter((_, at) => at !== index) })
                }
              >
                <Trash2 size={16} aria-hidden="true" />
              </Button>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            tone="neutral"
            className="self-start"
            onClick={() =>
              changeBlock({ ...block, rows: [...block.rows, { label: '', value: '' }] })
            }
          >
            <Plus size={16} aria-hidden="true" />
            {labels.addRow}
          </Button>
        </>
      );
    }
    case 'code':
      return (
        <VariableField
          label={labels.codeValue}
          description={labels.codeHint}
          error={error('value')}
          value={block.value}
          onValueChange={(value) => changeBlock({ ...block, value }, 'value')}
        />
      );
    case 'divider':
      return <p className="m-0 text-sm text-secondary">{labels.dividerHint}</p>;
  }
}

/** Left, centre or right. */
function Align({ block }: { block: EmailBlock }) {
  const { labels, changeBlock } = useEditor();
  const sides = [
    { side: 'left', label: labels.alignLeft, Icon: AlignLeft },
    { side: 'center', label: labels.alignCenter, Icon: AlignCenter },
    { side: 'right', label: labels.alignRight, Icon: AlignRight },
  ] as const;
  // A line across the whole email has no side to go to.
  if (block.type === 'divider' && widthOf(block) === undefined) return null;
  return (
    <div role="group" aria-label={labels.align} className="flex flex-col gap-2">
      <span className="text-sm font-medium">{labels.align}</span>
      <div className="flex gap-1">
        {sides.map(({ side, label, Icon }) => (
          <IconButton
            key={side}
            size="sm"
            variant={alignOf(block) === side ? 'subtle' : 'ghost'}
            tone="neutral"
            aria-label={label}
            aria-pressed={alignOf(block) === side}
            tooltip
            onClick={() => changeBlock(alignBlock(block, side))}
          >
            <Icon />
          </IconButton>
        ))}
      </div>
    </div>
  );
}

/** What dragging does, for the keyboard: each press is one step of the grid. */
function Position({ block }: { block: EmailBlock }) {
  const { labels, nudge, resize } = useEditor();
  const buttons = [
    { label: labels.moveLeft, Icon: ArrowLeft, run: () => nudge(block.id, -STEP, 0) },
    { label: labels.moveRight, Icon: ArrowRight, run: () => nudge(block.id, STEP, 0) },
    { label: labels.moveUp, Icon: ArrowUp, run: () => nudge(block.id, 0, -STEP) },
    { label: labels.moveDown, Icon: ArrowDown, run: () => nudge(block.id, 0, STEP) },
    ...(block.type === 'button'
      ? []
      : [
          { label: labels.narrower, Icon: ChevronsRightLeft, run: () => resize(block.id, -STEP) },
          { label: labels.wider, Icon: ChevronsLeftRight, run: () => resize(block.id, STEP) },
        ]),
  ];
  return (
    <div role="group" aria-label={labels.position} className="flex flex-col gap-2">
      <span className="text-sm font-medium">{labels.position}</span>
      <div className="flex gap-1">
        {buttons.map(({ label, Icon, run }) => (
          <IconButton key={label} size="sm" aria-label={label} tooltip onClick={run}>
            <Icon />
          </IconButton>
        ))}
      </div>
    </div>
  );
}

/** The settings of the selected block. */
export function BlockPanel({ block }: { block: EmailBlock }) {
  const { labels, remove, select, onCanvas } = useEditor();
  const heading = useRef<HTMLHeadingElement>(null);
  // The panel's content was swapped, so focus goes to what replaced it. After a press on the canvas it stays there.
  useEffect(() => {
    if (!onCanvas) heading.current?.focus({ preventScroll: true });
    // Only for the block just opened, not for a later press on it.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see above
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <IconButton size="sm" variant="ghost" aria-label={labels.back} onClick={() => select(null)}>
          <ArrowLeft />
        </IconButton>
        <h2
          ref={heading}
          tabIndex={-1}
          className="m-0 min-w-0 flex-1 text-base font-semibold outline-none"
        >
          {labels.blocks[block.type]}
        </h2>
        <IconButton
          size="sm"
          variant="ghost"
          tone="danger"
          aria-label={labels.deleteBlock}
          tooltip
          onClick={() => remove(block.id)}
        >
          <Trash2 />
        </IconButton>
      </div>
      <BlockFields block={block} />
      <Align block={block} />
      <Position block={block} />
    </div>
  );
}
