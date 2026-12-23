import { CodeBlock } from 'procurement-frontend-essentials';

import types from '../../../src/types.ts?raw';
import { Code, DocsTable } from '../ui/example';
import { P, Section } from '../ui/prose';

const render = `import { renderEmail } from 'procurement-email-editor';

// To store: the variables stay as {{ name }}.
const { subject, html, text } = renderEmail(template, { brand });`;

export function ApiPage() {
  return (
    <>
      <Section title="EmailEditor props">
        <DocsTable
          head={['Prop', 'Type', 'What it does']}
          rows={[
            ['`value`', '`EmailTemplate`', 'The template, when you keep it.'],
            ['`defaultValue`', '`EmailTemplate`', 'The template to start from.'],
            ['`onValueChange`', '`(template) => void`', 'Called after each change.'],
            [
              '`onSave`',
              '`(email) => void | Promise<void>`',
              'Saves the email. Without it there is no Save button. A rejection shows its message.',
            ],
            [
              '`variables`',
              '`(string | EmailVariable)[]`',
              'What the insert menu offers. The names are enough. Any other name can be typed.',
            ],
            ['`brand`', '`EmailBrand`', 'The name, logo, colour and footer of the email.'],
            ['`keyReadOnly`', '`boolean`', 'Keeps the template key as it is.'],
            ['`labels`', '`Partial<EmailEditorLabels>`', 'Rewords or translates the editor.'],
            ['`theme`', '`EmailEditorTheme`', 'The look of the editor.'],
          ]}
        />
        <P>
          Other <Code>div</Code> props, <Code>className</Code> and the ref go to the outer element.
        </P>
      </Section>
      <Section title="renderEmail">
        <CodeBlock code={render} language="ts" />
      </Section>
      <Section title="Types">
        <CodeBlock code={types} language="ts" filename="types.ts" />
      </Section>
    </>
  );
}
