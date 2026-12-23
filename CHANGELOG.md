# Changelog

## 0.0.1

The first version: a small editor for notification emails, cut down from `procurement-html-editor`.

- `EmailEditor`, with six blocks, a canvas on a 4px grid that is typed in directly, left, centre and right alignment, variables, conditions, undo, and a preview of its own and in Gmail and Outlook, on a desktop
  and on a phone.
- `renderEmail`, which gives the subject, table-based HTML and plain text, ready for the backend's Jinja2 renderer.
- `defaultEmails`: reset password, password changed, user created and ticket updated.
- `brand` for the look of the email, `theme` (`--ee-*`) and `labels` for the editor.
