import { defaultEmails, EmailEditor, type SavedEmail } from 'procurement-email-editor';

import { brand } from './brand';

const email = defaultEmails[0];

async function save({ template, subject, html, text }: SavedEmail) {
  const response = await fetch(`/api/email-templates/${template.key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ template, subject, html, text }),
  });
  // Throw when saving fails, so that the editor can say so.
  if (!response.ok) throw new Error('Try again in a moment.');
}

export function ResetPasswordEmail() {
  return (
    // The editor fills its container, so the container has a height.
    <div style={{ height: '100vh' }}>
      <EmailEditor
        defaultValue={email?.template}
        variables={email?.variables}
        brand={brand}
        keyReadOnly
        onSave={save}
      />
    </div>
  );
}
