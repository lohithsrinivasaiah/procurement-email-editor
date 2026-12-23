/** Undo and redo over whole values. Nothing is changed in place. */
export type History<T> = {
  past: readonly T[];
  future: readonly T[];
  /** What the last step changed, and when: quick edits of one field are one step. */
  last: { key: string; time: number } | null;
};

const LIMIT = 60;
const MERGE_MS = 1000;

export const emptyHistory: History<never> = { past: [], future: [], last: null };

/** The history after `current` was changed. Give a `key` to a change that is typed. */
export function record<T>(
  history: History<T>,
  current: T,
  key: string | undefined,
  time: number,
): History<T> {
  const { last, past } = history;
  const same = key !== undefined && last?.key === key && time - last.time < MERGE_MS;
  return {
    past: same ? past : [...past, current].slice(-LIMIT),
    future: [],
    last: key === undefined ? null : { key, time },
  };
}

/** One step back or forward: the value to show and the history after it, or `null` at the end. */
export function step<T>(
  { past, future }: History<T>,
  current: T,
  direction: 'undo' | 'redo',
): { value: T; history: History<T> } | null {
  if (direction === 'undo') {
    const value = past[past.length - 1];
    return value === undefined
      ? null
      : { value, history: { past: past.slice(0, -1), future: [current, ...future], last: null } };
  }
  const value = future[0];
  return value === undefined
    ? null
    : { value, history: { past: [...past, current], future: future.slice(1), last: null } };
}
