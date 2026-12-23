import { CodeBlock } from 'procurement-frontend-essentials';
import { defaultEmails } from 'procurement-email-editor';

import { Code, DocsTable } from '../ui/example';
import { P, Section } from '../ui/prose';

const names = `// The names your backend sends for this email, as they are.
<EmailEditor variables={['user_name', 'reset_link', 'expires_in']} />`;

const backend = `# Filled in when the email is sent. The names are the same.
values = {"user_name": user.name, "reset_link": link, "expires_in": "30 minutes"}
html = renderer.render_html(template.html, values)`;

const own = `<EmailEditor
  variables={[
    'user_name',
    { name: 'ticket.id', label: 'Ticket number' },
  ]}
/>`;

export function VariablesPage() {
  return (
    <>
      <P>
        Pass the names your backend sends. People insert them from a menu, the editor saves them as
        they are, and the backend puts in the values when it sends the email. The preview shows{' '}
        <Code>{'{{user_name}}'}</Code>.
      </P>
      <CodeBlock code={names} filename="editor.tsx" />
      <CodeBlock code={backend} language="python" filename="send.py" />
      <Section title="Labels">
        <P>
          Optional. Without one, <Code>user_name</Code> reads “User name” in the menu.
        </P>
        <CodeBlock code={own} filename="labels.tsx" />
      </Section>
      <Section title="Any other name">
        <P>
          The list only fills the menu. People can type any <Code>{'{{name}}'}</Code>, and it is
          saved as it is. A name has letters, digits and <Code>_</Code>, with a dot for a field:{' '}
          <Code>{'{{ticket.id}}'}</Code>.
        </P>
      </Section>
      <Section title="Conditions">
        <P>
          Select a part of a text and press “Show only if” to show it only when a variable has a
          value.
        </P>
        <CodeBlock
          code={
            'Approval needed{% if event_name %}: {{event_name}}{% elif vendor_name %}: {{vendor_name}}{% endif %}'
          }
          filename="subject.txt"
          language="text"
        />
        <P>
          <Code>{'{% else %}'}</Code>, <Code>not</Code>, <Code>and</Code>, <Code>or</Code>,{' '}
          <Code>is defined</Code> and comparisons such as <Code>{"status == 'open'"}</Code> work
          too. An unfinished condition stops the save. Pass every name from the backend, with{' '}
          <Code>None</Code> for no value.
        </P>
      </Section>
      <Section title="Default emails">
        <P>
          <Code>defaultEmails</Code> holds four, each with its variables. Change the names to the
          ones your backend uses.
        </P>
        <DocsTable
          head={['Email', 'Key', 'Variables']}
          rows={defaultEmails.map(({ name, template, variables }) => [
            name,
            <Code key="key">{template.key}</Code>,
            variables.map((variable) => variable.name).join(', '),
          ])}
        />
      </Section>
    </>
  );
}
