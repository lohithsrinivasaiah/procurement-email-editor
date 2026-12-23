/** The public data types. All of it is plain JSON, so a template can be stored as it is. */

/** One line of a details block. */
export type EmailDetail = { label: string; value: string };

/** The side that words line up on. */
export type EmailAlign = 'left' | 'center' | 'right';

/** Where a block lies on the canvas. Everything is in steps of 4px, set by dragging. */
export type EmailPlacement = {
  /** The gap over it. */
  above?: number;
  /** The room on its left, or a place that holds on every screen. A phone shows a number as 0. */
  x?: number | 'center' | 'right';
  /** Its width out of 520. A phone always gives it the whole line. */
  width?: number;
  /** The side its words line up on, on every screen. A button and a divider have no such side: `x` places them. */
  align?: EmailAlign;
};

/** What an email is made of, from top to bottom. Every text may hold `{{variable}}`. */
export type EmailBlock = { id: string } & EmailPlacement &
  (
    | { type: 'heading'; text: string }
    /** `**bold**` and `[a link](https://…)` work in `text`. An empty line starts a new paragraph. */
    | { type: 'text'; text: string }
    /** `url` is a web address, a `mailto:` address or a variable. */
    | { type: 'button'; label: string; url: string }
    | { type: 'details'; rows: EmailDetail[] }
    /** A one-time code or a temporary password, in large letters. */
    | { type: 'code'; value: string }
    | { type: 'divider' }
  );

export type EmailBlockType = EmailBlock['type'];

/** The value of an `EmailEditor`: one notification email. */
export type EmailTemplate = {
  /** The name the backend finds the template by, such as `password_reset`. */
  key: string;
  subject: string;
  /** The line an inbox shows after the subject. */
  preheader: string;
  blocks: EmailBlock[];
};

/** A value the backend fills in when it sends the email. */
export type EmailVariable = {
  /** Written `{{name}}` in the template: letters, digits, `_`, and `.` for a field of an object. */
  name: string;
  /** What the editor calls it. Made from the name when left out: `user_name` reads “User name”. */
  label?: string;
};

/** The variables people can pick from a menu. The names alone are enough, just as the backend has them: `['user_name', 'reset_link']`. */
export type EmailVariables = readonly (string | EmailVariable)[];

/** What every email of a product shares. People cannot change it in the editor. */
export type EmailBrand = {
  /** The product or company. Shown at the top when there is no logo. */
  name: string;
  /** A full `https://` address: a mail app cannot load a relative one. */
  logoUrl?: string;
  /** The colour of buttons and links, as `#rrggbb`. */
  color?: string;
  /** The small print at the bottom. */
  footer?: string;
};

/** An email ready to store and send. All three parts still hold `{{ variable }}`, unless `values` were given. */
export type RenderedEmail = {
  subject: string;
  /** A whole document with table layout and inline styles, as mail apps need. */
  html: string;
  /** The same email without HTML. */
  text: string;
};
