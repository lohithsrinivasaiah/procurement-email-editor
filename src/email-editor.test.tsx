import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';

import { defaultEmails } from './data/default-emails';
import { EmailEditor, type EmailEditorProps } from './email-editor';
import type { EmailTemplate } from './types';

const email = defaultEmails[0];
if (!email) throw new Error('There is no default email.');

const setup = (props: Partial<EmailEditorProps> = {}) => {
  const onValueChange = vi.fn<(template: EmailTemplate) => void>();
  const user = userEvent.setup();
  const view = render(
    <EmailEditor
      defaultValue={email.template}
      variables={email.variables}
      onValueChange={onValueChange}
      {...props}
    />,
  );
  return { user, onValueChange, last: () => onValueChange.mock.lastCall?.[0], ...view };
};
const field = (name: string) => screen.getByRole('textbox', { name });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const openTab = (user: ReturnType<typeof userEvent.setup>, name: RegExp) =>
  user.click(screen.getByRole('tab', { name }));

describe('EmailEditor', () => {
  it('has no axe violations, with and without a block open', async () => {
    const { user, container } = setup({ onSave: () => {} });
    // jsdom gives a frame no page that axe can enter.
    const options = { iframes: false };
    expect(await axe(container, options)).toHaveNoViolations();
    await openTab(user, /Layers/);
    await user.click(button(/^Heading, Reset/));
    expect(await axe(container, options)).toHaveNoViolations();
  });

  it('opens on the settings, and an empty email on the blocks', () => {
    const { unmount } = setup();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Settings',
      expect.stringContaining('Layers'),
      'Blocks',
    ]);
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true');
    unmount();
    setup({ defaultValue: { ...email.template, blocks: [] } });
    expect(screen.getByRole('tab', { name: 'Blocks' })).toHaveAttribute('aria-selected', 'true');
  });

  it('edits a block from the list, and undoes it as one step', async () => {
    const { user, last } = setup();
    await openTab(user, /Layers/);
    await user.click(button(/^Heading, Reset/));
    await user.type(field('Text'), ' now');
    expect(last()?.blocks[0]).toMatchObject({ text: 'Reset your password now' });
    await user.keyboard('{Control>}z{/Control}');
    expect(last()).toEqual(email.template);
  });

  it('adds a block and deletes it', async () => {
    const { user, last } = setup();
    await openTab(user, /Blocks/);
    await user.click(button('Divider'));
    expect(last()?.blocks.at(-1)).toEqual({ id: 'divider-1', type: 'divider' });
    await openTab(user, /Settings/);
    await user.click(button('Delete block'));
    expect(last()?.blocks).toHaveLength(email.template.blocks.length);
  });

  it('inserts a variable where the caret is', async () => {
    const { user, last } = setup();
    await openTab(user, /Settings/);
    const subject = field('Subject');
    await user.click(subject);
    await user.keyboard('{Home}');
    await user.click(button('Insert variable: Subject'));
    await user.click(await screen.findByRole('menuitem', { name: /User name/ }));
    expect(last()?.subject).toBe('{{user_name}}Reset your {{app_name}} password');
    await waitFor(() => expect(subject).toHaveFocus());
  });

  it('aligns a block', async () => {
    const { user, last } = setup();
    await openTab(user, /Layers/);
    await user.click(button(/^Heading, Reset/));
    expect(button('Align left')).toHaveAttribute('aria-pressed', 'true');
    await user.click(button('Align centre'));
    expect(last()?.blocks[0]).toMatchObject({ align: 'center' });
    expect(button('Align centre')).toHaveAttribute('aria-pressed', 'true');
  });

  it('narrows and moves a block from the keyboard', async () => {
    const { user, last } = setup();
    await openTab(user, /Layers/);
    await user.click(button(/^Heading, Reset/));
    await user.click(button('Narrower'));
    expect(last()?.blocks[0]).toMatchObject({ width: 516 });
    await user.click(button('Move right'));
    expect(last()?.blocks[0]).toMatchObject({ x: 4 });
  });

  it('switches the preview between desktop and phone', async () => {
    const { user } = setup();
    expect(button('Desktop')).toHaveAttribute('aria-pressed', 'true');
    await user.click(button('Phone'));
    expect(button('Phone')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Desktop')).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows its own preview first, and the mail apps on request', async () => {
    const { user } = setup();
    expect(button('Preview')).toHaveAttribute('aria-pressed', 'true');
    await user.click(button('Outlook'));
    expect(button('Outlook')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Preview')).toHaveAttribute('aria-pressed', 'false');
  });

  it('puts a condition around the selected text', async () => {
    const { user, last } = setup();
    await openTab(user, /Settings/);
    const subject = field('Subject');
    await user.clear(subject);
    await user.type(subject, 'Hello');
    await user.tripleClick(subject);
    await user.click(button('Show only if: Subject'));
    expect(last()?.subject).toBe('{% if user_name %}Hello{% endif %}');
  });

  it('saves the template with what is to be sent', async () => {
    const onSave = vi.fn();
    const { user } = setup({ onSave });
    await user.click(button('Save'));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        template: email.template,
        subject: 'Reset your {{ app_name }} password',
        html: expect.stringContaining('<!DOCTYPE html>') as string,
        text: expect.stringContaining('{{ reset_link }}') as string,
      }),
    );
  });

  it('does not save an empty field, and leads to it', async () => {
    const onSave = vi.fn();
    const { user } = setup({ onSave });
    await openTab(user, /Layers/);
    await user.click(button(/^Heading, Reset/));
    await user.clear(field('Text'));
    await user.click(button('Save'));
    expect(onSave).not.toHaveBeenCalled();
    const alert = screen.getByText('Fix this before saving').closest<HTMLElement>('[role]');
    if (!alert) throw new Error('There is no list of problems.');
    await user.click(within(alert).getByRole('button', { name: 'Heading' }));
    expect(field('Text')).toHaveAccessibleDescription(/Fill this in/);
  });

  it('needs only the names, and makes the labels from them', async () => {
    const { user, last } = setup({ variables: ['user_name', 'ticket.assigned_to'] });
    await openTab(user, /Settings/);
    await user.click(button('Insert variable: Preview text'));
    await user.click(await screen.findByRole('menuitem', { name: /Ticket assigned to/ }));
    expect(last()?.preheader).toContain('{{ticket.assigned_to}}');
  });

  it('takes a variable that is not in the menu', async () => {
    const onSave = vi.fn();
    const { user } = setup({ onSave });
    await openTab(user, /Settings/);
    await user.clear(field('Subject'));
    await user.paste('Hi {{first_name}}');
    await user.click(button('Save'));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ subject: 'Hi {{ first_name }}' }),
    );
  });

  it('hides the panel, and shows it again for what stops the save', async () => {
    const { user } = setup({ onSave: () => {}, defaultValue: { ...email.template, subject: '' } });
    await user.click(button('Hide panel'));
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    await user.click(button('Save'));
    expect(screen.getByRole('tablist')).toBeVisible();
    expect(screen.getByText('Fix this before saving')).toBeVisible();
  });

  it('says why saving failed', async () => {
    const { user } = setup({ onSave: () => Promise.reject(new Error('No connection.')) });
    await user.click(button('Save'));
    expect(await screen.findByText('No connection.')).toBeVisible();
  });

  it('opens another email that is passed in, with undo cleared', async () => {
    function App() {
      const [value, setValue] = useState(email?.template);
      return (
        <>
          <button type="button" onClick={() => setValue(defaultEmails[1]?.template)}>
            Other
          </button>
          <EmailEditor value={value} onValueChange={setValue} variables={email?.variables} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<App />);
    await openTab(user, /Settings/);
    await user.type(field('Subject'), '!');
    expect(button('Undo')).toBeEnabled();
    await user.click(button('Other'));
    expect(field('Template key')).toHaveValue('password_changed');
    expect(button('Undo')).toBeDisabled();
  });
});
