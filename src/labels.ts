import type { EmailBlockType } from './types';
import type { Issue } from './render/issues';
import type { PreviewApp, MailAppWords } from './render/mail-apps';

/** Every word the editor shows. */
export type EmailEditorLabels = {
  title: string;
  undo: string;
  redo: string;
  save: string;
  saving: string;
  saved: string;
  unsaved: string;
  saveFailed: string;
  previewSize: string;
  desktop: string;
  phone: string;
  /** The name of the switch between the preview and the mail apps. */
  showIn: string;
  apps: Record<PreviewApp, string>;
  /** What a mail app writes around the email in its preview. */
  mailApp: MailAppWords;
  /** The tabs beside the canvas. `content` and `addBlock` name the other two. */
  panel: string;
  settingsTab: string;
  hidePanel: string;
  showPanel: string;
  settings: string;
  preview: string;
  key: string;
  keyHint: string;
  subject: string;
  preheader: string;
  preheaderHint: string;
  content: string;
  addBlock: string;
  addHint: string;
  align: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  position: string;
  moveUp: string;
  moveDown: string;
  moveLeft: string;
  moveRight: string;
  narrower: string;
  wider: string;
  noBlocks: string;
  back: string;
  deleteBlock: string;
  insertVariable: string;
  /** Puts a condition around the selected text. */
  condition: string;
  bold: string;
  link: string;
  text: string;
  buttonLabel: string;
  url: string;
  urlHint: string;
  codeValue: string;
  codeHint: string;
  rowLabel: (row: number) => string;
  rowValue: (row: number) => string;
  addRow: string;
  deleteRow: (row: number) => string;
  dividerHint: string;
  blocks: Record<EmailBlockType, string>;
  /** What a new block says until it is written over. */
  starters: {
    heading: string;
    text: string;
    button: string;
    detailLabel: string;
    detailValue: string;
    code: string;
  };
  /** The heading over the list of problems. */
  fixFirst: (count: number) => string;
  issue: (issue: Issue) => string;
};

export const defaultEmailEditorLabels: EmailEditorLabels = {
  title: 'Email editor',
  undo: 'Undo',
  redo: 'Redo',
  save: 'Save',
  saving: 'Saving',
  saved: 'Saved',
  unsaved: 'Unsaved changes',
  saveFailed: 'The template was not saved',
  previewSize: 'Preview size',
  desktop: 'Desktop',
  phone: 'Phone',
  showIn: 'Show in',
  apps: { email: 'Preview', gmail: 'Gmail', outlook: 'Outlook' },
  mailApp: {
    noSubject: 'No subject',
    noPreheader: 'No preview text',
    search: 'Search mail',
    compose: 'Compose',
    mail: 'Mail',
    chat: 'Chat',
    meet: 'Meet',
    inbox: 'Inbox',
    starred: 'Starred',
    snoozed: 'Snoozed',
    sent: 'Sent',
    drafts: 'Drafts',
    more: 'More',
    home: 'Home',
    view: 'View',
    help: 'Help',
    newMail: 'New mail',
    delete: 'Delete',
    archive: 'Archive',
    favorites: 'Favorites',
    sentItems: 'Sent Items',
    deletedItems: 'Deleted Items',
    focused: 'Focused',
    other: 'Other',
    toMe: 'to me',
    toYou: 'To: You',
    time: '10:24',
    reply: 'Reply',
    replyAll: 'Reply all',
    forward: 'Forward',
  },
  panel: 'Editor',
  settingsTab: 'Settings',
  hidePanel: 'Hide panel',
  showPanel: 'Show panel',
  settings: 'Email settings',
  preview: 'Email preview',
  key: 'Template key',
  keyHint: 'The backend finds the template by this name.',
  subject: 'Subject',
  preheader: 'Preview text',
  preheaderHint: 'Shown after the subject in the inbox.',
  content: 'Layers',
  addBlock: 'Blocks',
  addHint: 'Drag one onto the email, or press it. Double-click a text in the email to change it.',
  align: 'Align',
  alignLeft: 'Align left',
  alignCenter: 'Align centre',
  alignRight: 'Align right',
  position: 'Position',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveLeft: 'Move left',
  moveRight: 'Move right',
  narrower: 'Narrower',
  wider: 'Wider',
  noBlocks: 'No blocks yet.',
  back: 'Back',
  deleteBlock: 'Delete block',
  insertVariable: 'Insert variable',
  condition: 'Show only if',
  bold: 'Bold',
  link: 'Link',
  text: 'Text',
  buttonLabel: 'Button text',
  url: 'Link',
  urlHint: 'An https:// address or a variable.',
  codeValue: 'Code',
  codeHint: 'Usually a variable, such as a one-time code.',
  rowLabel: (row) => `Label ${row}`,
  rowValue: (row) => `Value ${row}`,
  addRow: 'Add row',
  deleteRow: (row) => `Delete row ${row}`,
  dividerHint: 'A line between two blocks. It has no settings.',
  blocks: {
    heading: 'Heading',
    text: 'Text',
    button: 'Button',
    details: 'Details',
    code: 'Code',
    divider: 'Divider',
  },
  starters: {
    heading: 'New heading',
    text: 'Write your message here.',
    button: 'Button',
    detailLabel: 'Label',
    detailValue: 'Value',
    code: '123456',
  },
  fixFirst: (count) =>
    count === 1 ? 'Fix this before saving' : `Fix ${count} things before saving`,
  issue: ({ kind }) =>
    kind === 'key'
      ? 'Use small letters, digits, “_”, “-” and “.”, such as password_reset.'
      : kind === 'url'
        ? 'Use an address that starts with https:// or a variable.'
        : 'Fill this in.',
};
