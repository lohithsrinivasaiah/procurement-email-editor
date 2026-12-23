import { defaultEmailEditorLabels } from '../labels';
import { inMailApp, type PreviewApp } from './mail-apps';

const show = (app: PreviewApp, phone = false) =>
  inMailApp('<p>Body</p>', app, {
    sender: 'Orders',
    subject: '<b>Hi</b> {{user_name}}',
    preheader: 'Soon',
    phone,
    words: { ...defaultEmailEditorLabels.mailApp, inbox: '<i>In</i>' },
  });

describe.each(['gmail', 'outlook'] as const)('%s', (app) => {
  it('goes around the email, with every text escaped', () => {
    const html = show(app);
    expect(html).toContain('&lt;b&gt;Hi&lt;/b&gt; &#123;&#123;user_name&#125;&#125;');
    expect(html).toContain('<p>Body</p>');
    expect(html).toContain('&lt;i&gt;In&lt;/i&gt;');
    expect(html).not.toContain('<i>');
  });

  it('has its folders on a desktop only', () => {
    expect(show(app)).toContain('app-side');
    expect(show(app, true)).not.toContain('app-side');
  });
});

it('shows only the subject and the preview text in the own preview', () => {
  const html = show('email');
  expect(html).toContain('&lt;b&gt;Hi&lt;/b&gt;');
  expect(html).toContain('Soon');
  expect(html).toContain('<p>Body</p>');
  expect(html).not.toContain('Orders');
});

it('shows the preview text in the list of Outlook', () => {
  expect(show('outlook')).toContain('Soon');
});
