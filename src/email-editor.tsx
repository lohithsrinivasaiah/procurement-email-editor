'use client';

import {
  forwardRef,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from 'react';

import { Alert, TooltipProvider } from 'procurement-frontend-essentials';

import { Panel } from './editor/panel';
import { Preview, type PreviewSize } from './editor/preview';
import { TopBar } from './editor/top-bar';
import { EditorContext, useEmailEditor, type SavedEmail } from './editor/use-email-editor';
import { defaultEmailEditorLabels, type EmailEditorLabels } from './labels';
import { cn } from './lib/cn';
import type { PreviewApp } from './render/mail-apps';
import type { EmailBrand, EmailTemplate, EmailVariables } from './types';
import { ThemeContext } from './ui/theme-context';
import { themeStyle, type EmailEditorTheme } from './ui/theme';

const blank: EmailTemplate = { key: '', subject: '', preheader: '', blocks: [] };

/** Props of {@link EmailEditor}. */
export interface EmailEditorProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue'
> {
  /** The template being edited (controlled). One the editor did not report opens as another email and clears undo. */
  value?: EmailTemplate;
  /** The template to start from (uncontrolled). Defaults to an empty one. */
  defaultValue?: EmailTemplate;
  /** Called with the whole template after each change. */
  onValueChange?: (template: EmailTemplate) => void;
  /**
   * Saves the email. Without it there is no Save button. It is only called when nothing is missing or wrong. A rejection shows the
   * error's message.
   */
  onSave?: (email: SavedEmail) => void | Promise<void>;
  /**
   * The variables to offer in the insert menu, by the names the backend uses: `['user_name', 'reset_link']`. People can type any other
   * `{{name}}` too. All are kept for the backend, which puts in the values.
   */
  variables?: EmailVariables;
  /** The logo, colour and footer of every email. People see them and cannot change them. */
  brand?: EmailBrand;
  /** Shows the template key without letting it be changed, for a template the backend already uses. */
  keyReadOnly?: boolean;
  /** Rewords or translates the editor. */
  labels?: Partial<EmailEditorLabels>;
  /** Design tokens for the editor's own look. In CSS, set them as `--ee-*` on `:root` or `.ee-theme`. */
  theme?: EmailEditorTheme;
}

/**
 * An editor for one notification email. Settings, layers and blocks are tabs on the left, and the email is on the
 * right. It fills the height of its container.
 *
 * Accessibility: every block can be reached, moved and edited from the list; a click in the preview is a shortcut to the same
 * settings. Undo and redo are `Mod+Z` and `Mod+Shift+Z` while focus is inside.
 */
export const EmailEditor = forwardRef<HTMLDivElement, EmailEditorProps>(function EmailEditor(
  {
    value,
    defaultValue = blank,
    onValueChange,
    onSave,
    variables,
    brand,
    keyReadOnly = false,
    labels,
    theme,
    className,
    style,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const words = useMemo(() => ({ ...defaultEmailEditorLabels, ...labels }), [labels]);
  const editor = useEmailEditor({
    value,
    defaultValue,
    onValueChange,
    onSave,
    variables,
    brand,
    labels: words,
  });
  const [size, setSize] = useState<PreviewSize>('desktop');
  const [app, setApp] = useState<PreviewApp>('email');
  const themeProps = useMemo(() => ({ className: 'ee-theme', style: themeStyle(theme) }), [theme]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !(event.metaKey || event.ctrlKey) || event.altKey) return;
    if (event.key.toLowerCase() !== 'z') return;
    event.preventDefault();
    if (event.shiftKey) editor.redo();
    else editor.undo();
  };

  return (
    <TooltipProvider>
      <ThemeContext.Provider value={themeProps}>
        <EditorContext.Provider value={editor}>
          {/* The key handler only hears shortcuts bubbling up from the controls inside. */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- see above */}
          <div
            role="group"
            aria-label={words.title}
            {...rest}
            ref={ref}
            style={{ ...themeProps.style, ...style }}
            className={cn(
              '@container flex h-full min-h-120 min-w-0 flex-col overflow-hidden bg-surface text-sm text-primary',
              themeProps.className,
              className,
            )}
            onKeyDown={handleKeyDown}
          >
            <TopBar size={size} onSizeChange={setSize} app={app} onAppChange={setApp} />
            {editor.saveError !== null ? (
              <div className="flex-none px-4 pt-3">
                <Alert tone="danger" title={words.saveFailed}>
                  {editor.saveError}
                </Alert>
              </div>
            ) : null}
            {/* Side by side where there is room, and one above the other, scrolling together, where there is not. */}
            <div className="flex min-h-0 flex-1 flex-col overflow-auto @3xl:flex-row @3xl:overflow-hidden">
              {editor.panelOpen ? (
                <div className="flex-none border-b border-default bg-surface @3xl:w-96 @3xl:overflow-y-auto @3xl:border-r @3xl:border-b-0">
                  <Panel keyReadOnly={keyReadOnly} />
                </div>
              ) : null}
              <Preview size={size} app={app} />
            </div>
          </div>
        </EditorContext.Provider>
      </ThemeContext.Provider>
    </TooltipProvider>
  );
});

EmailEditor.displayName = 'EmailEditor';
