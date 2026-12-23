import { CodeBlock } from 'procurement-frontend-essentials';

import basic from '../demos/basic.tsx?raw';
import controlled from '../demos/controlled.tsx?raw';
import { Code } from '../ui/example';
import { P, Section } from '../ui/prose';

const install = 'pnpm add procurement-email-editor procurement-frontend-essentials';

const plainStyles = `import 'procurement-frontend-essentials/styles.css';
import 'procurement-email-editor/styles.css';`;

const tailwindStyles = `@import 'tailwindcss';
@import 'procurement-frontend-essentials/tailwind.css';
@import 'procurement-email-editor/tailwind.css';`;

export function GettingStartedPage() {
  return (
    <>
      <Section title="Install">
        <CodeBlock code={install} language="bash" />
      </Section>
      <Section title="Styles">
        <P>Without Tailwind, import both stylesheets once, the essentials first.</P>
        <CodeBlock code={plainStyles} language="ts" />
        <P>
          With your own Tailwind CSS v4 build, import the two <Code>tailwind.css</Code> files
          instead.
        </P>
        <CodeBlock code={tailwindStyles} language="css" />
      </Section>
      <Section title="Edit and save">
        <P>
          <Code>onSave</Code> is only called when nothing is missing and every variable is one you
          passed. Store all four parts it is given: <Code>template</Code> to edit again, and{' '}
          <Code>subject</Code>, <Code>html</Code> and <Code>text</Code> to send.
        </P>
        <CodeBlock code={basic} filename="reset-password-email.tsx" />
      </Section>
      <Section title="Keep the template yourself">
        <P>
          Pass <Code>value</Code> and <Code>onValueChange</Code>. A template the editor did not
          report opens as another email and clears undo.
        </P>
        <CodeBlock code={controlled} filename="controlled-email.tsx" />
      </Section>
    </>
  );
}
