/** What is drawn around the email in the preview: its subject alone, or a likeness of a mail app with the message opened. */
import { toHtml, type Writer } from './inline';

export type MailApp = 'gmail' | 'outlook';
/** `email` is the editor's own preview, which looks like no mail app. */
export type PreviewApp = 'email' | MailApp;

/** The words that the two mail apps write around an email. */
export type MailAppWords = {
  /** Shown in place of an empty subject and an empty preview text. */
  noSubject: string;
  noPreheader: string;
  search: string;
  compose: string;
  mail: string;
  chat: string;
  meet: string;
  inbox: string;
  starred: string;
  snoozed: string;
  sent: string;
  drafts: string;
  more: string;
  home: string;
  view: string;
  help: string;
  newMail: string;
  delete: string;
  archive: string;
  favorites: string;
  sentItems: string;
  deletedItems: string;
  focused: string;
  other: string;
  toMe: string;
  toYou: string;
  time: string;
  reply: string;
  replyAll: string;
  forward: string;
};

/** The sign of each app, for the switch and the preview. */
export const mailAppMarks: Record<
  MailApp,
  { viewBox: string; shapes: [fill: string, d: string][] }
> = {
  gmail: {
    viewBox: '52 42 88 66',
    shapes: [
      ['#4285f4', 'M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6'],
      ['#34a853', 'M120 108h14c3.32 0 6-2.69 6-6V59l-20 15'],
      ['#fbbc04', 'M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2'],
      ['#ea4335', 'M72 74V48l24 18 24-18v26L96 92'],
      ['#c5221f', 'M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2'],
    ],
  },
  outlook: {
    viewBox: '0 0 24 24',
    shapes: [
      ['#28a8ea', 'M9 3h11a2 2 0 0 1 2 2v7H7V5a2 2 0 0 1 2-2z'],
      ['#50d9ff', 'M15 3h5a2 2 0 0 1 2 2v3h-7z'],
      ['#0a5fa8', 'M7 10.5 14.5 15 23 10.5V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z'],
      ['#1490df', 'M23 10.5V19a2 2 0 0 1-2 2H9l14-10.5z'],
      [
        '#0f6cbd',
        'M2.5 7h9A1.5 1.5 0 0 1 13 8.5v8a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 16.5v-8A1.5 1.5 0 0 1 2.5 7z',
      ],
      [
        '#ffffff',
        'M7 9.3a3 3.2 0 1 0 0 6.4 3 3.2 0 0 0 0-6.4zm0 1.5a1.5 1.7 0 1 1 0 3.4 1.5 1.7 0 0 1 0-3.4z',
      ],
    ],
  },
};

const paths = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
  help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01',
  settings:
    'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  apps: 'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  inbox: 'M4 4h16v16H4zM4 14h4l2 3h4l2-3h4',
  star: 'm12 3 2.7 5.6 6.3.9-4.5 4.3 1 6.2-5.5-3-5.5 3 1-6.2L3 9.5l6.3-.9z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  send: 'M4 4l17 8-17 8 2-8zM6 12h8',
  draft: 'M6 3h8l4 4v14H6zM14 3v4h4',
  down: 'm6 9 6 6 6-6',
  chat: 'M4 4h16v12H8l-4 4z',
  meet: 'M3 6h12v12H3zM15 11l6-4v10l-6-4',
  back: 'm12 19-7-7 7-7M19 12H5',
  archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
  spam: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v4M12 16h.01',
  trash: 'M3 6h18M19 6l-1 14H6L5 6M9 6V4h6v2',
  mail: 'M2 5h20v14H2zM2 7l10 6 10-6',
  folder: 'M3 5h6l2 3h10v11H3z',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  people:
    'M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2 20c0-4 3-6 7-6s7 2 7 6M16 5a3.5 3.5 0 0 1 0 7M18 14c2.5.7 4 2.7 4 6',
  check: 'm4 12 5 5L20 6',
  reply: 'm9 17-5-5 5-5M4 12h11a5 5 0 0 1 5 5v1',
  replyAll: 'm7 17-5-5 5-5M12 17l-5-5 5-5M7 12h10a5 5 0 0 1 5 5v1',
  forward: 'm15 17 5-5-5-5M20 12H9a5 5 0 0 0-5 5v1',
  print: 'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
};
type Icon = keyof typeof paths;

const icon = (name: Icon, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'apps' || name === 'more' ? 3 : 1.7}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const icons = (...names: Icon[]) => names.map((name) => icon(name)).join('');
const mark = (app: MailApp) => {
  const { viewBox, shapes } = mailAppMarks[app];
  return `<svg aria-hidden="true" width="26" height="22" viewBox="${viewBox}">${shapes.map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('')}</svg>`;
};
const items = (list: [Icon, string][]) =>
  list
    .map(
      ([name, word], index) =>
        `<div class="app-item"${index ? '' : ' data-on'}>${icon(name, 16)}${word}</div>`,
    )
    .join('');
const answers = (list: [Icon, string][]) =>
  `<div class="app-answers">${list.map(([name, word]) => `<div>${icon(name, 16)}${word}</div>`).join('')}</div>`;

type Message = { from: string; initial: string; subject: string; preheader: string; body: string };
type Words = Readonly<Record<keyof MailAppWords, string>>;

function gmail({ from, initial, subject, body }: Message, words: Words, phone: boolean): string {
  const grow = '<span class="app-grow"></span>';
  const message = `<div class="app-mail">
<div class="app-row app-tools">${icon('back')}${phone ? grow : ''}${phone ? icons('archive', 'trash', 'mail') : icons('archive', 'spam', 'trash', 'mail', 'clock', 'folder')}${icon('more')}</div>
<div class="app-title"><div class="app-subject"><span data-edit="subject">${subject}</span><span class="app-chip">${words.inbox}</span></div>${icon(phone ? 'star' : 'print')}</div>
<div class="app-from"><div class="app-face">${initial}</div><div class="app-grow"><b class="app-cut">${from}</b><small>${words.toMe}</small></div><time>${words.time}</time>${phone ? '' : icon('star')}${icons('reply', 'more')}</div>
<div class="app-email">${body}</div>
${answers([
  ['reply', words.reply],
  ['forward', words.forward],
])}
</div>`;
  if (phone) return message;
  return `<div class="app-row app-top">${icon('menu')}<div class="app-name">${mark('gmail')}Gmail</div><div class="app-search">${icon('search')}${words.search}</div>${grow}${icons('help', 'settings', 'apps')}<div class="app-face app-me"></div></div>
<div class="app-body">
<div class="app-rail"><div>${icon('mail')}${words.mail}</div><div>${icon('chat')}${words.chat}</div><div>${icon('meet')}${words.meet}</div></div>
<div class="app-side"><div class="app-compose">${icon('pen')}${words.compose}</div>${items([
    ['inbox', words.inbox],
    ['star', words.starred],
    ['clock', words.snoozed],
    ['send', words.sent],
    ['draft', words.drafts],
    ['down', words.more],
  ])}</div>
${message}
</div>`;
}

function outlook(
  { from, initial, subject, preheader, body }: Message,
  words: Words,
  phone: boolean,
): string {
  const tools = `<div class="app-row app-tools">${icon('back')}<span class="app-grow"></span>${icons('archive', 'trash', 'mail', 'more')}</div>`;
  const message = `<div class="app-mail">${phone ? tools : ''}
<div class="app-title"><div class="app-subject"><span data-edit="subject">${subject}</span></div></div>
<div class="app-card">
<div class="app-from"><div class="app-face">${initial}</div><div class="app-grow"><b class="app-cut">${from}</b><small>${words.toYou}</small></div><time>${words.time}</time>${phone ? icon('more') : icons('reply', 'replyAll', 'forward')}</div>
<div class="app-email">${body}</div>
${answers([
  ['reply', words.reply],
  ...(phone ? ([['replyAll', words.replyAll]] satisfies [Icon, string][]) : []),
  ['forward', words.forward],
])}
</div>
</div>`;
  if (phone) return message;
  // The other messages are only their outlines: they are nobody's.
  const ghost =
    '<div class="app-ghost"><div class="app-bone" style="width: 55%"></div><div class="app-bone"></div><div class="app-bone" style="width: 80%"></div></div>';
  return `<div class="app-row app-top"><div class="app-name">${mark('outlook')}Outlook</div><div class="app-search">${icon('search', 14)}${words.search}</div>${icons('calendar', 'settings')}<div class="app-face app-me"></div></div>
<div class="app-row app-tabs">${icon('menu', 16)}<b>${words.home}</b><span>${words.view}</span><span>${words.help}</span></div>
<div class="app-row app-ribbon"><div class="app-new">${icon('mail', 16)}${words.newMail}</div><div>${icon('trash', 16)}${words.delete}</div><div>${icon('archive', 16)}${words.archive}</div><div>${icon('reply', 16)}${words.reply}</div><div>${icon('forward', 16)}${words.forward}</div><div>${icon('apps', 16)}</div></div>
<div class="app-body">
<div class="app-rail">${icons('mail', 'calendar', 'people', 'check')}</div>
<div class="app-side"><b class="app-item" style="background: none">${words.favorites}</b>${items([
    ['inbox', words.inbox],
    ['send', words.sentItems],
    ['draft', words.drafts],
    ['trash', words.deletedItems],
    ['archive', words.archive],
  ])}</div>
<div class="app-list"><div class="app-focus"><b>${words.focused}</b><span>${words.other}</span></div>
<div class="app-line"><b class="app-cut" style="display: block">${from}</b><div><span class="app-grow app-cut">${subject}</span><time>${words.time}</time></div><small class="app-cut">${preheader || '&nbsp;'}</small></div>${ghost.repeat(4)}</div>
${message}
</div>`;
}

/** The editor's own: the subject and the preview text, then the email. */
const own = ({ subject, preheader, body }: Message, words: Words) =>
  `<div class="app-head"><div data-edit="subject" data-hint="${words.noSubject}">${subject}</div><div data-edit="preheader" data-hint="${words.noPreheader}">${preheader}</div></div>
<div class="app-email">${body}</div>`;

const pages = { email: own, gmail, outlook };

/** Puts the app around `body`, which is the email's own HTML. */
export function inMailApp(
  body: string,
  app: PreviewApp,
  mail: {
    sender: string;
    subject: string;
    preheader: string;
    phone: boolean;
    words: MailAppWords;
  },
): string {
  const writer: Writer = { preview: true };
  const text = (value: string) => toHtml(value, writer);
  const words = Object.fromEntries(
    Object.entries(mail.words).map(([key, word]) => [key, text(word)]),
  ) as Words;
  const message: Message = {
    from: text(mail.sender),
    initial: text([...mail.sender][0]?.toUpperCase() ?? ''),
    subject: text(mail.subject),
    preheader: text(mail.preheader),
    body,
  };
  const page = pages[app](message, words, mail.phone);
  return `<div data-app="${app}"${mail.phone ? ' data-phone' : ''}>${page}</div>`;
}
