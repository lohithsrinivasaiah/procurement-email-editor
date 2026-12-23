import { CodeBlock } from 'procurement-frontend-essentials';

import { Code, DocsTable } from '../ui/example';
import { P, Section } from '../ui/prose';

const python = `from procurement_backend_essentials.email import TemplateRenderer

renderer = TemplateRenderer()

row = await templates.get(key="password_reset")
context = {
    "user_name": user.name,
    "app_name": "Procurement",
    "reset_link": link,
    "expires_in": "30 minutes",
}

subject = renderer.render_text(row.subject, context, field="subject")
html = renderer.render_html(row.html, context)
text = renderer.render_text(row.text, context)`;

export function SendingPage() {
  return (
    <>
      <Section title="What to store">
        <DocsTable
          head={['Field', 'What it is']}
          rows={[
            ['template', 'JSON. Open it in the editor again. Its `key` names the row.'],
            ['subject', 'Text with variables.'],
            ['html', 'A whole email document with variables.'],
            ['text', 'The same email without HTML, for mail apps that ask for it.'],
          ]}
        />
      </Section>
      <Section title="Filling in the variables">
        <P>
          The output is made for <Code>TemplateRenderer</Code> of the backend essentials. Use{' '}
          <Code>render_html</Code> for the HTML, which escapes the values, and{' '}
          <Code>render_text</Code> for the other two. Do not swap them.
        </P>
        <CodeBlock code={python} language="python" />
        <P>
          Only variables and conditions are written as template code. Any other brace that a person
          types is escaped, so a template cannot run code of its own.
        </P>
      </Section>
      <Section title="Do not trust the browser">
        <P>
          Let only administrators save templates, and check that on the server. A request can carry
          any HTML, whatever the editor would have made.
        </P>
      </Section>
    </>
  );
}
