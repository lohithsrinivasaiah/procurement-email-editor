import { defaultEmails } from '../data/default-emails';
import type { EmailBlock, EmailTemplate } from '../types';
import { textOn } from './colors';
import { findIssues } from './issues';
import { renderEmail } from './render-email';

const withBlocks = (...blocks: EmailBlock[]): EmailTemplate => ({
  key: 'test',
  subject: 'Hello {{user_name}}',
  preheader: '',
  blocks,
});
const text = (value: string): EmailBlock => ({ id: 't', type: 'text', text: value });

describe('renderEmail', () => {
  it('keeps every variable for the backend', () => {
    const email = renderEmail(withBlocks(text('Hi {{ user_name }}')));
    expect(email.subject).toBe('Hello {{ user_name }}');
    expect(email.html).toContain('Hi {{ user_name }}');
    expect(email.text).toBe('Hi {{ user_name }}');
  });

  it('keeps any name, with a dot too, and no other code', () => {
    const typed = '{{ticket.id}} {{ user.__class__ }} {{ 7*7 }} {{ not }} {% if a %}';
    const { html } = renderEmail(withBlocks(text(typed)));
    // The subject, in the title, has the user name.
    expect(new Set(html.match(/\{\{.*?\}\}|\{%/g))).toEqual(
      new Set(['{{ user_name }}', '{{ ticket.id }}']),
    );
  });

  it('keeps conditions, over bold parts and paragraphs too', () => {
    const typed =
      "{% if a and b.c == 'x' %}One **two**\n\nThree{% elif not d %}Four{% else %}Five{% endif %}";
    const email = renderEmail({ ...withBlocks(text(typed)), subject: typed });
    for (const tag of [
      "{% if a and b.c == 'x' %}",
      '{% elif not d %}',
      '{% else %}',
      '{% endif %}',
    ])
      for (const part of [email.html, email.text, email.subject]) expect(part).toContain(tag);
  });

  it('writes no half condition, and no other tag', () => {
    for (const typed of [
      '{% if a %}x',
      'x{% endif %}',
      '{% if a %}x{% else %}y{% else %}z{% endif %}',
      '**{% if a %}x**{% endif %}',
      '[x](https://a.example/{% if a %})y{% endif %}',
      '{% if a.__class__ %}x{% endif %}',
      '{% if a() %}x{% endif %}',
      '{% for a in b %}x{% endfor %}',
      "{% include 'x' %}",
    ]) {
      const template = withBlocks(text(typed));
      expect(renderEmail(template).html).not.toContain('{%');
      expect(findIssues(template).length).toBeGreaterThan(0);
    }
  });

  it('escapes all other template code', () => {
    const typed =
      "{% for a in b %} {{ user_name.__class__ }} {# x #} {{ 7*7 }} <script>alert('x')</script>";
    const { html, subject } = renderEmail({ ...withBlocks(text(typed)), subject: typed });
    expect(html).not.toMatch(/\{\{|\{%|\{#|<script/);
    expect(subject.replaceAll("{{ '{' }}", '')).not.toContain('{');
  });

  it('writes bold and safe links only', () => {
    const { html } = renderEmail(
      withBlocks(text('**Now** [open]({{link}}) [bad](javascript:alert)')),
    );
    expect(html).toContain('<strong>Now</strong>');
    expect(html).toContain('<a href="{{ link }}"');
    expect(html).not.toContain('javascript:');
  });

  it('places blocks with tables', () => {
    const { html } = renderEmail(
      withBlocks(
        { ...text('a'), above: 12, x: 40, width: 260 },
        { id: 'b', type: 'button', label: 'Go', url: '{{link}}', x: 'center' },
      ),
    );
    expect(html).toContain('padding: 12px 0 0');
    expect(html).toContain('width="7.69%"');
    expect(html).toContain('width="50%"');
    expect(html).toContain('align="center" valign="top"');
    expect(html).not.toMatch(/position:|flex|grid|data-block/);
  });

  it('puts readable text on any brand colour', () => {
    expect(textOn('#14532d')).toBe('#ffffff');
    expect(textOn('#ffe08a')).toBe('#18181b');
  });
});

describe('findIssues', () => {
  it.each(defaultEmails)('finds none in “$name”', ({ template }) => {
    expect(findIssues(template)).toEqual([]);
  });

  it('takes any variable, and finds a bad address and an empty field', () => {
    const issues = findIssues(
      withBlocks(text('{{nobody}}'), {
        id: 'b',
        type: 'button',
        label: '',
        url: 'javascript:alert(1)',
      }),
    );
    expect(issues.map(({ kind, field }) => `${kind} ${field}`)).toEqual(['empty label', 'url url']);
  });

  it('asks for a key the backend can use', () => {
    expect(findIssues({ ...withBlocks(text('a')), key: 'Reset Password' })).toHaveLength(1);
  });
});

it.each(['left', 'center', 'right'] as const)('lines every kind of words up on the %s', (align) => {
  const { html } = renderEmail({
    key: 'a',
    subject: 'A',
    preheader: '',
    blocks: [
      { id: 'h', type: 'heading', text: 'Head', align },
      { id: 't', type: 'text', text: 'Words', align, width: 200, x: 'center' },
      { id: 'd', type: 'details', rows: [{ label: 'Name', value: 'Val' }], align },
      { id: 'c', type: 'code', value: '123', align },
    ],
  });
  const page = new DOMParser().parseFromString(html, 'text/html');
  const sides = ['Head', 'Words', 'Name', 'Val', '123'].map((words) =>
    [...page.querySelectorAll('td')]
      .filter((cell) => cell.textContent === words)
      .at(-1)
      ?.getAttribute('align'),
  );
  expect(sides).toEqual(Array(5).fill(align));
});
