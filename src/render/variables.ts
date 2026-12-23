import type { EmailVariable, EmailVariables } from '../types';

/** Each variable with a label. `ticket.assigned_to` reads “Ticket assigned to” unless it has its own. */
export const describeVariables = (
  variables: EmailVariables = [],
): (EmailVariable & { label: string })[] =>
  variables.map((one) => {
    const variable = typeof one === 'string' ? { name: one } : one;
    const words = variable.name.replace(/[._]+/g, ' ').trim();
    return { ...variable, label: variable.label ?? words.charAt(0).toUpperCase() + words.slice(1) };
  });
