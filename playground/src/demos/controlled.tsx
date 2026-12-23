import { useState } from 'react';

import { defaultEmails, EmailEditor, type EmailTemplate } from 'procurement-email-editor';

const [email] = defaultEmails;
const blank: EmailTemplate = { key: '', subject: '', preheader: '', blocks: [] };

export function ControlledEmail() {
  const [template, setTemplate] = useState(email?.template ?? blank);

  return (
    <div style={{ height: 720 }}>
      <EmailEditor value={template} onValueChange={setTemplate} variables={email?.variables} />
    </div>
  );
}
