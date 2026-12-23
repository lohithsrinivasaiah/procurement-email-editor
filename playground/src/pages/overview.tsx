import { defaultEmails, EmailEditor } from 'procurement-email-editor';

import code from '../demos/basic.tsx?raw';
import { brand } from '../demos/brand';
import { Example } from '../ui/example';
import { Cards, List, P, Section } from '../ui/prose';

const email = defaultEmails[0];

export function OverviewPage() {
  return (
    <>
      <P>
        People drag blocks onto the email, move them on a 4px grid and write the words. The backend
        fills in the variables and sends it. There is no padding, margin, HTML or CSS to set.
      </P>
      <Example code={code}>
        <div style={{ height: 720 }}>
          <EmailEditor
            defaultValue={email?.template}
            variables={email?.variables}
            brand={brand}
            keyReadOnly
          />
        </div>
      </Example>
      <Section title="What it leaves out">
        <P>
          Pages, layers, screen sizes, style panels, images, code and plugins. Use
          procurement-html-editor for web pages.
        </P>
        <List
          items={[
            'Blocks lie under each other, never side by side: a phone has no room for two.',
            'The logo, the colour and the footer come from the product, so every email matches.',
          ]}
        />
      </Section>
      <Section title="Next">
        <Cards
          items={[
            { href: '#/live', title: 'Live editor', text: 'All four default emails.' },
            {
              href: '#/getting-started',
              title: 'Getting started',
              text: 'Install it and save a template.',
            },
            { href: '#/sending', title: 'Sending', text: 'Fill in the variables on the backend.' },
          ]}
        />
      </Section>
    </>
  );
}
