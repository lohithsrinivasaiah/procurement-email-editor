import { useState } from 'react';

import {
  Button,
  CodeBlock,
  Dialog,
  DialogContent,
  DialogTitle,
  SegmentedControl,
} from 'procurement-frontend-essentials';
import {
  defaultEmails,
  EmailEditor,
  type EmailTemplate,
  type SavedEmail,
} from 'procurement-email-editor';

import { brand } from '../demos/brand';

const storageKey = (key: string) => `email-editor-demo:${key}`;

/** The template saved in this browser, or the default one. */
function load(template: EmailTemplate): EmailTemplate {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey(template.key)) ?? 'null');
    // Only this page writes the key, so the outline is all there is to check.
    if (stored && typeof stored === 'object' && 'blocks' in stored) return stored as EmailTemplate;
  } catch {
    // Storage is blocked or holds something else: start from the default.
  }
  return template;
}

/** The whole editor with each of the default emails, saved to this browser. */
export function LivePage() {
  const [key, setKey] = useState(defaultEmails[0]?.template.key ?? '');
  const [generation, setGeneration] = useState(0);
  const [saved, setSaved] = useState<SavedEmail | null>(null);
  const [open, setOpen] = useState(false);
  const email = defaultEmails.find(({ template }) => template.key === key) ?? defaultEmails[0];
  if (!email) return null;

  return (
    <>
      <div className="flex flex-none flex-wrap items-center gap-2 border-b border-default bg-surface px-4 py-2 sm:px-6 dark:bg-sunken">
        <h1 tabIndex={-1} className="sr-only">
          Live editor
        </h1>
        <SegmentedControl
          size="sm"
          aria-label="Email"
          className="max-w-full min-w-0"
          options={defaultEmails.map(({ name, template }) => ({
            value: template.key,
            label: name,
          }))}
          value={key}
          onValueChange={(next) => {
            setKey(next);
            setSaved(null);
          }}
        />
        <span className="hidden flex-1 sm:block" />
        <Button
          size="sm"
          variant="outline"
          tone="neutral"
          disabled={!saved}
          onClick={() => setOpen(true)}
        >
          What was saved
        </Button>
        <Button
          size="sm"
          variant="ghost"
          tone="neutral"
          onClick={() => {
            localStorage.removeItem(storageKey(key));
            setSaved(null);
            setGeneration((value) => value + 1);
          }}
        >
          Reset
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        <EmailEditor
          key={`${key} ${generation}`}
          defaultValue={load(email.template)}
          variables={email.variables}
          brand={brand}
          keyReadOnly
          onSave={(result) => {
            localStorage.setItem(storageKey(key), JSON.stringify(result.template));
            setSaved(result);
          }}
        />
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="max-h-[85vh] w-[min(calc(100vw-2rem),60rem)] overflow-auto"
        >
          <DialogTitle>What onSave was given</DialogTitle>
          {saved ? <CodeBlock code={JSON.stringify(saved, null, 2)} language="json" /> : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
