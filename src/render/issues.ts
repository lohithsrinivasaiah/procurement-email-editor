import type { EmailTemplate } from '../types';
import { conditionsOf, isUrl, linksIn } from './inline';

/** The template's own fields, or the field of a block. A details row has its number in it: `label.0`. */
export type IssueField = string;

export type Issue = {
  /** The block it is in, or `null` for the email itself. */
  blockId: string | null;
  field: IssueField;
  /** `condition` is an `{% if %}` that would stop the backend from sending the email. */
  kind: 'empty' | 'key' | 'url' | 'condition';
};

const KEY = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;

/** What has to be put right before the template can be used. */
export function findIssues(template: EmailTemplate): Issue[] {
  const issues: Issue[] = [];
  const check = (
    blockId: string | null,
    field: IssueField,
    text: string,
    kind?: 'required' | 'url',
  ) => {
    if (kind && !text.trim()) issues.push({ blockId, field, kind: 'empty' });
    else if (kind === 'url' && !isUrl(text)) issues.push({ blockId, field, kind: 'url' });
    else if (!conditionsOf(text)) issues.push({ blockId, field, kind: 'condition' });
  };

  if (!KEY.test(template.key)) issues.push({ blockId: null, field: 'key', kind: 'key' });
  check(null, 'subject', template.subject, 'required');
  check(null, 'preheader', template.preheader);
  if (template.blocks.length === 0) issues.push({ blockId: null, field: 'blocks', kind: 'empty' });

  for (const block of template.blocks) {
    switch (block.type) {
      case 'heading':
        check(block.id, 'text', block.text, 'required');
        break;
      case 'text':
        check(block.id, 'text', block.text, 'required');
        if (linksIn(block.text).some((url) => !isUrl(url)))
          issues.push({ blockId: block.id, field: 'text', kind: 'url' });
        break;
      case 'button':
        check(block.id, 'label', block.label, 'required');
        check(block.id, 'url', block.url, 'url');
        break;
      case 'details':
        if (block.rows.length === 0)
          issues.push({ blockId: block.id, field: 'rows', kind: 'empty' });
        block.rows.forEach((row, index) => {
          check(block.id, `label.${index}`, row.label, 'required');
          check(block.id, `value.${index}`, row.value, 'required');
        });
        break;
      case 'code':
        check(block.id, 'value', block.value, 'required');
        break;
      case 'divider':
        break;
    }
  }
  return issues;
}
