import {
  Mail,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  Redo2,
  Smartphone,
  Undo2,
} from 'lucide-react';

import { Button, IconButton } from 'procurement-frontend-essentials';

import type { PreviewApp } from '../render/mail-apps';
import { AppIcon } from './app-icon';
import type { PreviewSize } from './preview';
import { useEditor } from './use-email-editor';

export function TopBar({
  size,
  onSizeChange,
  app,
  onAppChange,
}: {
  size: PreviewSize;
  onSizeChange: (size: PreviewSize) => void;
  app: PreviewApp;
  onAppChange: (app: PreviewApp) => void;
}) {
  const {
    panelOpen,
    setPanelOpen,
    labels,
    canUndo,
    canRedo,
    undo,
    redo,
    canSave,
    changed,
    saving,
    save,
  } = useEditor();
  const apps = ['email', 'gmail', 'outlook'] as const;
  const sizes = [
    { id: 'desktop', label: labels.desktop, Icon: Monitor },
    { id: 'phone', label: labels.phone, Icon: Smartphone },
  ] as const;
  return (
    // Equal sides keep the preview's controls in the middle, whatever the save status says. In a narrow editor they get their own row.
    <div className="grid flex-none grid-cols-2 items-center gap-2 border-b border-default bg-surface px-4 py-2 @3xl:grid-cols-[1fr_auto_1fr]">
      <div className="flex items-center gap-2">
        <IconButton
          size="sm"
          variant="ghost"
          aria-label={panelOpen ? labels.hidePanel : labels.showPanel}
          aria-expanded={panelOpen}
          tooltip
          onClick={() => setPanelOpen(!panelOpen)}
        >
          {panelOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
        </IconButton>
        <IconButton
          size="sm"
          variant="ghost"
          aria-label={labels.undo}
          tooltip
          disabled={!canUndo}
          onClick={undo}
        >
          <Undo2 />
        </IconButton>
        <IconButton
          size="sm"
          variant="ghost"
          aria-label={labels.redo}
          tooltip
          disabled={!canRedo}
          onClick={redo}
        >
          <Redo2 />
        </IconButton>
      </div>
      <div className="col-span-2 row-start-2 flex items-center justify-center gap-3 @3xl:col-span-1 @3xl:col-start-2 @3xl:row-start-1">
        <div role="group" aria-label={labels.showIn} className="flex items-center gap-1">
          {apps.map((value) => (
            <IconButton
              key={value}
              size="sm"
              tone="neutral"
              variant={app === value ? 'subtle' : 'ghost'}
              aria-label={labels.apps[value]}
              aria-pressed={app === value}
              tooltip
              onClick={() => onAppChange(value)}
            >
              {value === 'email' ? <Mail /> : <AppIcon app={value} />}
            </IconButton>
          ))}
        </div>
        <span aria-hidden="true" className="h-5 border-l border-default" />
        <div role="group" aria-label={labels.previewSize} className="flex items-center gap-1">
          {sizes.map(({ id, label, Icon }) => (
            <IconButton
              key={id}
              size="sm"
              tone="neutral"
              variant={size === id ? 'subtle' : 'ghost'}
              aria-label={label}
              aria-pressed={size === id}
              tooltip
              onClick={() => onSizeChange(id)}
            >
              <Icon />
            </IconButton>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        {canSave ? (
          <>
            <span role="status" className="text-xs text-muted">
              {saving ? labels.saving : changed ? labels.unsaved : labels.saved}
            </span>
            <Button size="sm" loading={saving} onClick={() => void save()}>
              {labels.save}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
