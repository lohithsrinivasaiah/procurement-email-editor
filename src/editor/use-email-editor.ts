import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useControllableState } from 'procurement-frontend-essentials';

import type { EmailEditorLabels } from '../labels';
import { findIssues, type Issue, type IssueField } from '../render/issues';
import { renderEmail } from '../render/render-email';
import type {
  EmailBlock,
  EmailBrand,
  EmailTemplate,
  EmailVariables,
  RenderedEmail,
} from '../types';
import { moveBlock, resizeBlock, type Box } from '../render/grid';
import { emptyHistory, record, step, type History } from './history';

/** What `onSave` is given: the template to edit again, and the email to send. */
export type SavedEmail = RenderedEmail & { template: EmailTemplate };

type Options = {
  value: EmailTemplate | undefined;
  defaultValue: EmailTemplate;
  onValueChange: ((template: EmailTemplate) => void) | undefined;
  onSave: ((email: SavedEmail) => void | Promise<void>) | undefined;
  variables: EmailVariables | undefined;
  brand: EmailBrand | undefined;
  labels: EmailEditorLabels;
};

/** What the canvas can tell about itself. `at` turns a point of the window into one of the canvas, or `null` when it is outside. */
export type Canvas = {
  boxes: () => Box[];
  at: (x: number, y: number) => { x: number; y: number } | null;
};

/** The parts of the panel: the settings of the email or of the selected block, the order of the blocks, and what can be added. */
export type PanelTab = 'settings' | 'layers' | 'blocks';

const same = (a: EmailTemplate, b: EmailTemplate) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

/** The state of one editor, and everything that can be done to it. */
export function useEmailEditor(options: Options) {
  const { variables, brand, labels, onSave } = options;
  const [template, setTemplate] = useControllableState(
    options.value,
    options.defaultValue,
    options.onValueChange,
  );
  const [history, setHistory] = useState<History<EmailTemplate>>(emptyHistory);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saved, setSaved] = useState(template);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);

  /** The template while something is being dragged. It becomes a change when it is dropped. */
  const [draft, setDraft] = useState<EmailTemplate | null>(null);
  const canvas = useRef<Canvas | null>(null);
  const [tab, setTab] = useState<PanelTab>(
    // An empty email needs a block first.
    template.blocks.length > 0 ? 'settings' : 'blocks',
  );
  const [panelOpen, setPanelOpen] = useState(true);
  /** Whether the selection came from the canvas, which then keeps the focus for the arrow keys. */
  const [onCanvas, setOnCanvas] = useState(false);

  // A template the editor did not report is another email: its undo steps and problems start over.
  const known = useRef(template);
  useEffect(() => {
    if (same(known.current, template)) return;
    known.current = template;
    setHistory(emptyHistory);
    setSelectedId(null);
    setSaved(template);
    setSaveError(null);
    setAttempted(false);
  }, [template]);

  const issues = useMemo(() => findIssues(template), [template]);
  const selected = template.blocks.find(({ id }) => id === selectedId) ?? null;

  const show = (next: EmailTemplate) => {
    known.current = next;
    setTemplate(next);
  };
  /** `key` names what is typed in, so that quick edits of it are one undo step. */
  const change = (next: EmailTemplate, key?: string) => {
    if (same(next, template)) return;
    setHistory(record(history, template, key, Date.now()));
    show(next);
  };
  const go = (direction: 'undo' | 'redo') => {
    const result = step(history, template, direction);
    if (!result) return;
    setHistory(result.history);
    show(result.value);
  };

  return {
    template,
    variables,
    brand,
    labels,
    issues,
    attempted,
    selected,
    /** Selects a block, or the email itself with `null`, and opens its settings. A press on the canvas leaves the layers open. */
    select(id: string | null, fromCanvas = false) {
      setSelectedId(id);
      if (!fromCanvas || tab !== 'layers') setTab('settings');
      setOnCanvas(fromCanvas);
    },
    tab,
    setTab,
    panelOpen,
    setPanelOpen,
    onCanvas,
    draft,
    setDraft,
    canvas,
    remove(id: string) {
      setSelectedId(null);
      change({ ...template, blocks: template.blocks.filter((block) => block.id !== id) });
    },
    /** Moves a block by a few pixels, from the keyboard. */
    nudge: (id: string, x: number, y: number) =>
      change(
        moveBlock(template, canvas.current?.boxes() ?? [], id, { x, y }, false),
        `${id}.place`,
      ),
    resize: (id: string, by: number) => change(resizeBlock(template, id, by), `${id}.width`),
    change,
    changeBlock: (block: EmailBlock, key?: string) =>
      change(
        { ...template, blocks: template.blocks.map((one) => (one.id === block.id ? block : one)) },
        key && `${block.id}.${key}`,
      ),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undo: () => go('undo'),
    redo: () => go('redo'),
    canSave: onSave !== undefined,
    changed: !same(saved, template),
    saving,
    saveError,
    async save() {
      if (!onSave || saving) return;
      setAttempted(true);
      setSaveError(null);
      if (issues.length > 0) {
        // The problems are listed there.
        setPanelOpen(true);
        setSelectedId(null);
        return;
      }
      setSaving(true);
      try {
        await onSave({ template, ...renderEmail(template, { brand }) });
        setSaved(template);
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : String(error));
      } finally {
        setSaving(false);
      }
    },
    /** The message under a field. An empty one is left alone until the first try to save. */
    errorOf(blockId: string | null, field: IssueField): string | undefined {
      const issue = issues.find((one) => one.blockId === blockId && one.field === field);
      const quiet = issue?.kind === 'empty' || issue?.kind === 'url';
      return issue && (attempted || !quiet) ? labels.issue(issue) : undefined;
    },
    /** Where a problem is, in words. */
    placeOf(issue: Issue): string {
      const block = template.blocks.find(({ id }) => id === issue.blockId);
      if (block) return labels.blocks[block.type];
      if (issue.field === 'key') return labels.key;
      if (issue.field === 'blocks') return labels.content;
      return issue.field === 'subject' ? labels.subject : labels.preheader;
    },
  };
}

export type EditorState = ReturnType<typeof useEmailEditor>;

export const EditorContext = createContext<EditorState | null>(null);

export function useEditor(): EditorState {
  const editor = useContext(EditorContext);
  if (!editor) throw new Error('This part belongs inside an EmailEditor.');
  return editor;
}
