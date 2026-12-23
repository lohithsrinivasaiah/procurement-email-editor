import type { EmailTemplate, EmailVariable } from '../types';

/** A notification to start from: the template, and the variables it needs from the backend. */
export type DefaultEmail = { name: string; template: EmailTemplate; variables: EmailVariable[] };

const userName: EmailVariable = { name: 'user_name', label: 'User name' };
const appName: EmailVariable = { name: 'app_name', label: 'App name' };

/** The four notifications every product sends. Their keys are `password_reset`, `password_changed`, `user_created` and `ticket_updated`. */
export const defaultEmails: DefaultEmail[] = [
  {
    name: 'Reset password',
    variables: [
      userName,
      appName,
      { name: 'reset_link', label: 'Reset link' },
      { name: 'expires_in', label: 'Link expires in' },
    ],
    template: {
      key: 'password_reset',
      subject: 'Reset your {{app_name}} password',
      preheader: 'The link works for {{expires_in}}.',
      blocks: [
        { id: 'heading', type: 'heading', text: 'Reset your password' },
        {
          id: 'intro',
          type: 'text',
          text: 'Hello {{user_name}},\n\nWe got a request to reset your {{app_name}} password. Choose a new one with the button below.',
        },
        { id: 'button', type: 'button', label: 'Reset password', url: '{{reset_link}}' },
        {
          id: 'note',
          type: 'text',
          text: 'The link works for **{{expires_in}}**. If you did not ask for this, ignore this email. Your password stays the same.',
        },
      ],
    },
  },
  {
    name: 'Password changed',
    variables: [
      userName,
      appName,
      { name: 'changed_at', label: 'Changed at' },
      { name: 'support_link', label: 'Support link' },
    ],
    template: {
      key: 'password_changed',
      subject: 'Your {{app_name}} password was changed',
      preheader: 'If this was not you, contact support.',
      blocks: [
        { id: 'heading', type: 'heading', text: 'Your password was changed' },
        {
          id: 'intro',
          type: 'text',
          text: 'Hello {{user_name}},\n\nThe password of your {{app_name}} account was changed on {{changed_at}}.',
        },
        {
          id: 'note',
          type: 'text',
          text: 'If this was not you, [contact support]({{support_link}}) now.',
        },
      ],
    },
  },
  {
    name: 'User created',
    variables: [
      userName,
      appName,
      { name: 'user_email', label: 'User email' },
      { name: 'user_role', label: 'Role' },
      { name: 'invite_link', label: 'Invite link' },
    ],
    template: {
      key: 'user_created',
      subject: 'Your {{app_name}} account is ready',
      preheader: 'Set a password to sign in for the first time.',
      blocks: [
        { id: 'heading', type: 'heading', text: 'Welcome to {{app_name}}' },
        {
          id: 'intro',
          type: 'text',
          text: 'Hello {{user_name}},\n\nAn account was made for you. Set a password to sign in for the first time.',
        },
        {
          id: 'details',
          type: 'details',
          rows: [
            { label: 'Email', value: '{{user_email}}' },
            { label: 'Role', value: '{{user_role}}' },
          ],
        },
        { id: 'button', type: 'button', label: 'Set your password', url: '{{invite_link}}' },
      ],
    },
  },
  {
    name: 'Ticket updated',
    variables: [
      userName,
      { name: 'ticket_id', label: 'Ticket number' },
      { name: 'ticket_title', label: 'Ticket title' },
      { name: 'ticket_status', label: 'Ticket status' },
      { name: 'updated_by', label: 'Updated by' },
      { name: 'ticket_link', label: 'Ticket link' },
    ],
    template: {
      key: 'ticket_updated',
      subject: '{{ticket_id}} is now {{ticket_status}}',
      preheader: '{{ticket_title}}',
      blocks: [
        { id: 'heading', type: 'heading', text: 'Your ticket was updated' },
        {
          id: 'intro',
          type: 'text',
          text: 'Hello {{user_name}},\n\n{{updated_by}} updated your ticket.',
        },
        {
          id: 'details',
          type: 'details',
          rows: [
            { label: 'Ticket', value: '{{ticket_id}}' },
            { label: 'Title', value: '{{ticket_title}}' },
            { label: 'Status', value: '{{ticket_status}}' },
          ],
        },
        { id: 'button', type: 'button', label: 'View the ticket', url: '{{ticket_link}}' },
      ],
    },
  },
];
