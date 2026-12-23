import { useContext, useRef, type ReactNode, type RefObject } from 'react';
import { Bold, Braces, Link, Split } from 'lucide-react';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
  Textarea,
  TextField,
} from 'procurement-frontend-essentials';

import { describeVariables } from '../render/variables';
import { ThemeContext } from '../ui/theme-context';
import { useEditor } from './use-email-editor';

type TextControl = HTMLInputElement | HTMLTextAreaElement;

/** Puts text around or in place of the selection, then selects `picked` of it: from and to, counted from the start of the insert. */
function useInsert(
  control: RefObject<TextControl | null>,
  value: string,
  onValueChange: (value: string) => void,
) {
  return (write: (selection: string) => { text: string; picked: [number, number] }) => {
    const field = control.current;
    if (!field) return;
    const start = field.selectionStart ?? value.length;
    const end = field.selectionEnd ?? start;
    const { text, picked } = write(value.slice(start, end));
    onValueChange(value.slice(0, start) + text + value.slice(end));
    // After React has written the new value, which would move the caret to the end.
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + picked[0], start + picked[1]);
    });
  };
}

/** A text field that can hold variables, with a menu that inserts them where the caret is. */
export function VariableField({
  label,
  description,
  error,
  value,
  onValueChange,
  markup = false,
  conditions = true,
  rows,
  autoFocus,
}: {
  label: string;
  description?: string;
  error?: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Adds the Bold and Link buttons. */
  markup?: boolean;
  /** Adds the button that shows a part of the text only if a variable has a value. */
  conditions?: boolean;
  /** Makes it a box of that many lines. */
  rows?: number;
  autoFocus?: boolean;
}) {
  const { labels, variables: given } = useEditor();
  const variables = describeVariables(given);
  const theme = useContext(ThemeContext);
  const control = useRef<TextControl | null>(null);
  const setControl = (node: TextControl | null) => {
    control.current = node;
  };
  const insert = useInsert(control, value, onValueChange);
  const shared = {
    label,
    description,
    error,
    value,
    onValueChange,
    autoFocus,
    autoComplete: 'off',
    ref: setControl,
  };

  let tools: ReactNode = null;
  if (markup)
    tools = (
      <>
        <IconButton
          size="xs"
          variant="ghost"
          aria-label={labels.bold}
          tooltip
          onClick={() =>
            insert((picked) => {
              const inner = picked || labels.bold.toLowerCase();
              return { text: `**${inner}**`, picked: [2, 2 + inner.length] };
            })
          }
        >
          <Bold />
        </IconButton>
        <IconButton
          size="xs"
          variant="ghost"
          aria-label={labels.link}
          tooltip
          onClick={() =>
            insert((picked) => {
              const words = picked || labels.link.toLowerCase();
              const url = 'https://';
              const start = words.length + 3;
              return { text: `[${words}](${url})`, picked: [start, start + url.length] };
            })
          }
        >
          <Link />
        </IconButton>
      </>
    );

  return (
    <div className="flex min-w-0 flex-col gap-1">
      {rows ? <Textarea {...shared} rows={rows} /> : <TextField {...shared} />}
      {markup || conditions || variables.length > 0 ? (
        <div className="flex items-center gap-1">
          {tools}
          {variables.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="xs"
                  variant="ghost"
                  tone="neutral"
                  aria-label={`${labels.insertVariable}: ${label}`}
                >
                  <Braces size={16} aria-hidden="true" />
                  {labels.insertVariable}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className={theme.className}
                style={theme.style}
                // The insert puts focus in the field, where the variable went.
                onCloseAutoFocus={(event) => {
                  if (document.activeElement === control.current) event.preventDefault();
                }}
              >
                {variables.map((variable) => (
                  <DropdownMenuItem
                    key={variable.name}
                    onSelect={() =>
                      insert(() => {
                        const text = `{{${variable.name}}}`;
                        return { text, picked: [text.length, text.length] };
                      })
                    }
                  >
                    <span className="flex min-w-0 flex-col">
                      <span>{variable.label}</span>
                      <span className="font-mono text-xs text-muted">{`{{${variable.name}}}`}</span>
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
          {conditions ? (
            <IconButton
              size="xs"
              variant="ghost"
              tone="neutral"
              aria-label={`${labels.condition}: ${label}`}
              tooltip
              onClick={() =>
                insert((picked) => {
                  const name = variables[0]?.name ?? 'name';
                  const start = '{% if '.length;
                  return {
                    text: `{% if ${name} %}${picked || labels.text.toLowerCase()}{% endif %}`,
                    picked: [start, start + name.length],
                  };
                })
              }
            >
              <Split />
            </IconButton>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
