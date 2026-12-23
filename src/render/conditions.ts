/** `{% if name %}…{% elif other %}…{% else %}…{% endif %}` in a text: which of it is safe to give to the backend's Jinja. */

const RESERVED = 'not|and|or|is|in|if|elif|else|true|false|none|True|False|None';
const NAME = `(?!(?:${RESERVED})\\b)[A-Za-z]\\w*(?:\\.[A-Za-z]\\w*)*`;
const LITERAL = `(?:'[^'"{}%\\\\<>&\\n]*'|"[^'"{}%\\\\<>&\\n]*"|-?\\d+(?:\\.\\d+)?|[Tt]rue|[Ff]alse|[Nn]one)`;
const TERM = `(?:not\\s+)?${NAME}(?:\\s+is\\s+(?:not\\s+)?(?:defined|none)|\\s*(?:==|!=|>=|<=|>|<)\\s*${LITERAL})?`;
const TEST = `${TERM}(?:\\s+(?:and|or)\\s+${TERM})*`;

/** A tag as a source, to join with other patterns. It has no groups of its own. */
export const CONDITION = `\\{%-?\\s*(?:(?:if|elif)\\s+${TEST}|else|endif)\\s*-?%\\}`;

/** Whether every `{%` is a tag that can be read, and every `if` has its `endif`. */
export function conditionsClose(text: string): boolean {
  const tags = new RegExp(CONDITION, 'g');
  if (text.replace(tags, '').includes('{%')) return false;
  // One entry for each open `if`: whether its `else` has come.
  const open: boolean[] = [];
  for (const [tag] of text.matchAll(tags)) {
    const word = /[a-z]+/.exec(tag)?.[0];
    if (word === 'if') open.push(false);
    else if (open.length === 0) return false;
    else if (word === 'endif') open.pop();
    else if (open.at(-1)) return false;
    else if (word === 'else') open[open.length - 1] = true;
  }
  return open.length === 0;
}
