import { mailAppMarks, type MailApp } from '../render/mail-apps';

/** The sign of a mail app, in its own colours. */
export function AppIcon({ app }: { app: MailApp }) {
  const { viewBox, shapes } = mailAppMarks[app];
  return (
    <svg viewBox={viewBox} aria-hidden="true">
      {shapes.map(([fill, d]) => (
        <path key={d} fill={fill} d={d} />
      ))}
    </svg>
  );
}
