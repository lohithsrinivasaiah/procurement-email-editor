import { DocsTable } from '../ui/example';
import { List, P, Section } from '../ui/prose';

export function BlocksPage() {
  return (
    <>
      <DocsTable
        head={['Block', 'Use it for', 'What can be set']}
        rows={[
          ['Heading', 'The title of the email.', 'Text'],
          ['Text', 'Paragraphs.', 'Text, with bold and links'],
          ['Button', 'The one thing to do next.', 'Text and link'],
          ['Details', 'Facts, such as a ticket number and its status.', 'Rows of label and value'],
          ['Code', 'A one-time code or a temporary password.', 'The code'],
          ['Divider', 'A line between two parts.', 'Nothing'],
        ]}
      />
      <Section title="The canvas">
        <P>
          Everything moves in steps of 4px. The grid shows while something is dragged, and a line
          shows what the block has snapped to: an edge, the centre or the left edge of another
          block.
        </P>
        <List
          items={[
            'Drag a block from the left onto the email, or press it to add it at the end.',
            'Drag a block up or down to change the gap over it, or past another to change the order.',
            'Drag it sideways to move it in. It jumps to the centre and to the right edge.',
            'Drag the handle on its right edge to change its width.',
            'Align it left, centre or right in its settings. A divider can be aligned once it is narrower than the email.',
          ]}
        />
        <P>
          The email is still built from tables, so Outlook and Gmail draw it as shown. A phone gives
          every block the whole width and keeps only its alignment.
        </P>
      </Section>
      <Section title="Typing in the email">
        <P>
          Click a block to select it, and click it again to type in it. The subject and the preview
          text take one click. Enter or Escape finishes. In a text, Enter starts a paragraph. The
          Settings tab has the same fields.
        </P>
      </Section>
      <Section title="Keyboard">
        <DocsTable
          head={['Keys', 'What they do']}
          rows={[
            ['Arrow keys', 'After a press on a block: move it by 4px.'],
            ['Delete', 'After a press on a block: delete it.'],
            ['Escape', 'During a drag: put the block back.'],
            ['Mod+Z, Mod+Shift+Z', 'Undo and redo.'],
          ]}
        />
        <P>
          Without a mouse, use the Layers tab to open and reorder blocks, and the Position buttons
          in a block&apos;s settings to move it.
        </P>
      </Section>
      <Section title="Gmail and Outlook">
        <P>
          The preview shows the email on its own. The two icons beside it show it as an opened
          message in Gmail and in Outlook, on a desktop or on a phone, and it can be edited there
          too. Both are a likeness of the web apps. The older Outlook for Windows has square
          corners. Send yourself a test before you rely on it.
        </P>
      </Section>
    </>
  );
}
