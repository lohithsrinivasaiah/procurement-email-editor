# procurement-email-editor

A small editor for notification emails: password resets, new users, ticket updates. People drag blocks onto the email, move them
on a 4px grid and write the words. The backend fills in the variables and sends it.

Run `pnpm playground` to try it. It started as a copy of `procurement-html-editor`, which is for web pages.

## Install

```bash
pnpm add procurement-email-editor procurement-frontend-essentials
```

Without Tailwind, import both stylesheets once, the essentials first:

```ts
import 'procurement-frontend-essentials/styles.css';
import 'procurement-email-editor/styles.css';
```

With your own Tailwind CSS v4 build, import the two `tailwind.css` files after Tailwind instead.

## Use

The editor fills the height of its container, so give the container a height.

```tsx
import { defaultEmails, EmailEditor } from 'procurement-email-editor';

const [resetPassword] = defaultEmails;

export const ResetPasswordEmail = () => (
  <div style={{ height: '100vh' }}>
    <EmailEditor
      defaultValue={resetPassword?.template}
      variables={resetPassword?.variables}
      brand={{ name: 'Procurement', color: '#e30a76', footer: 'Sent by Procurement.' }}
      keyReadOnly
      onSave={async ({ template, subject, html, text }) => {
        // Store all four under template.key. Throw when it fails, so that the editor can say so.
      }}
    />
  </div>
);
```

| Prop                     | What it does                                                                                                                                             |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`, `onValueChange` | The template, when you keep it.                                                                                                                          |
| `defaultValue`           | The template to start from, when the editor keeps it.                                                                                                    |
| `onSave`                 | Saves the email. Called only when nothing is missing or wrong. Without it there is no Save.                                                              |
| `variables`              | What the insert menu offers: `['user_name', 'reset_link']`, or `{ name, label }`. Any other `{{name}}` can be typed. The preview shows each by its name. |
| `brand`                  | The name, logo, colour and footer of the email.                                                                                                          |
| `keyReadOnly`            | Keeps the template key as it is.                                                                                                                         |
| `labels`                 | Rewords or translates the editor.                                                                                                                        |
| `theme`                  | The look of the editor. In CSS, `--ee-*`.                                                                                                                |

`defaultEmails` holds four emails: `password_reset`, `password_changed`, `user_created` and `ticket_updated`.
`renderEmail(template, { brand })` gives the same output as `onSave` without the editor.

## Blocks and canvas

Heading, text, button, details, code and divider. A block's gap, position and width are set by dragging and are always a step of
4px. There are no padding or margin fields. Every block can be aligned left, centre or right in its settings, a divider once it is narrower than the email. Blocks lie under each other, never side by side.

The email is built from tables with inline styles. A phone gives every block the whole width and keeps only its alignment.

## Typing in the email

Click a block to select it, and click it again to type in it: headings, texts, button labels, details and codes. The subject and the
preview text take one click. Enter or Escape finishes; in a text, Enter starts a paragraph. The same fields are in the Settings tab.

## Preview

The editor's own preview shows the subject, the preview text and the email. Two more show it as an opened message in Gmail and in
Outlook. Each has a desktop and a phone size, and can be edited. Gmail and Outlook are a likeness of the web apps, not the real ones. The older Outlook for Windows draws square corners where this shows round ones.

## Conditions

A part of a text can depend on a variable: `{% if event_name %}: {{event_name}}{% endif %}`, with `{% elif %}`, `{% else %}`, `not`,
`and`, `or`, `is defined` and comparisons such as `status == 'open'`. An unfinished one stops the save. Any other `{% %}` is refused.
`TemplateRenderer` raises on a name it was not given, so pass every name, with `None` for no value.

## Sending

The output is made for `TemplateRenderer` of `procurement-backend-essentials`: `render_html` for `html`, which escapes the values,
and `render_text` for `subject` and `text`. Every variable is kept as `{{ name }}`, and the backend puts in
the values when it sends. Every brace that is not a variable or a
condition is escaped, so a template cannot run code of its own.

Let only administrators save templates, and check that on the server: a request can carry any HTML, whatever the editor makes.

## Limits

- Not tested in real mail apps yet. Send yourself each email in the ones your users have before you rely on it.
- An image can only be the logo.

## Development

The essentials are not published yet, so this package installs them from the folder beside it. Run `pnpm build` there first, and
`pnpm install --force` here after it changes.

```bash
pnpm install
pnpm playground     # on http://localhost:5181
pnpm typecheck && pnpm lint && pnpm test
pnpm build && pnpm check:package
```

## License

Proprietary. See [LICENSE](./LICENSE).
