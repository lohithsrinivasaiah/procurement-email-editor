import { useState } from 'react';

import { CodeBlock, SegmentedControl } from 'procurement-frontend-essentials';
import { defaultEmails, EmailEditor, type EmailEditorProps } from 'procurement-email-editor';

import { tokenDescriptions } from '../../../src/ui/theme';
import { toKebab } from '../../../src/ui/kebab';
import { Code, DocsTable, Example } from '../ui/example';
import { P, Section } from '../ui/prose';

const email = defaultEmails[3];

const products: Record<string, Pick<EmailEditorProps, 'theme' | 'brand'>> = {
  Orders: {
    theme: { accent: '#0f766e', radius: '0.25rem' },
    brand: { name: 'Orders', color: '#0f766e', footer: 'Sent by Orders.' },
  },
  Campaigns: {
    theme: { accent: '#9a3f12', radius: '1rem' },
    brand: { name: 'Campaigns', color: '#9a3f12', footer: 'Sent by Campaigns.' },
  },
};

const words = `<EmailEditor labels={{ save: 'Publish', subject: 'Email subject' }} />`;

export function LookPage() {
  const [name, setName] = useState('Orders');
  const look = products[name] ?? {};
  return (
    <>
      <P>
        <Code>brand</Code> is the look of the email: name, logo, colour and footer.{' '}
        <Code>theme</Code> is the look of the editor. One <Code>accent</Code> is enough for most
        products.
      </P>
      <SegmentedControl
        size="sm"
        aria-label="Product"
        className="self-start"
        options={Object.keys(products).map((value) => ({ value, label: value }))}
        value={name}
        onValueChange={setName}
      />
      <Example
        code={`<EmailEditor\n  theme={${JSON.stringify(look.theme)}}\n  brand={${JSON.stringify(look.brand)}}\n/>`}
      >
        <div style={{ height: 640 }}>
          <EmailEditor
            defaultValue={email?.template}
            variables={email?.variables}
            onSave={() => {}}
            {...look}
          />
        </div>
      </Example>
      <Section title="Words">
        <P>
          Pass any of <Code>defaultEmailEditorLabels</Code> to reword or translate the editor.
        </P>
        <CodeBlock code={words} />
      </Section>
      <Section title="Tokens">
        <P>
          Set them in the <Code>theme</Code> prop, or in CSS on <Code>:root</Code>, outside any
          layer.
        </P>
        <DocsTable
          head={['Token', 'In CSS', 'What it colours or sizes']}
          rows={Object.entries(tokenDescriptions).map(([token, text]) => [
            <Code key="name">{token}</Code>,
            <Code key="css">{`--ee-${toKebab(token)}`}</Code>,
            text,
          ])}
        />
      </Section>
    </>
  );
}
