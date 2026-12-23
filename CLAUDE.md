# CLAUDE.md

`procurement-email-editor`: a small editor for notification emails. Strict TypeScript, React 18 and 19, Tailwind CSS v4, pnpm.

## Commands

```bash
pnpm playground      # the playground and its docs, on :5181
pnpm typecheck && pnpm lint && pnpm test    # before calling a task done
pnpm build && pnpm check:package            # also for build, export or style changes
```

## Layout

```
src/
  types.ts     the public data
  render/      template to HTML and text, the 4px grid, and what is wrong with a template. No React, no essentials
  editor/      the state (use-email-editor.ts), the panel, and the canvas with its dragging
  ui/, styles/ the theme tokens
  data/        the default emails
playground/    docs and the live editor
```

## Rules

- Keep it small. It is for simple notifications. Anything a web page needs belongs in `procurement-html-editor`.
- Emails are tables with inline styles. No flex, grid or position, and nothing that only works with `<style>`.
- Everything a person types goes through `src/render/inline.ts`. Only plain variable names may come out as `{{ name }}`, and
  only the conditions of `conditions.ts` as `{% %}`, and any of them does: the backend
  runs the output as a Jinja2 template.
- The preview frame keeps `sandbox="allow-same-origin"` with no `allow-scripts`.
- Whatever can be dragged can also be done from the keyboard.
- Visible words come from `labels.ts`. Named exports. JSDoc on everything exported from `src/index.ts`.
- Hex colours only in `src/render` (mail apps included) and in the frame of the preview.
