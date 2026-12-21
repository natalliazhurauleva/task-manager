export const STATUSES = ['todo', 'inProgress', 'blocked', 'inQa', 'done', 'deployed'] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To do',
  inProgress: 'In progress',
  blocked: 'Blocked',
  inQa: 'In QA',
  done: 'Done',
  deployed: 'Deployed',
};

/** The only moves a task may make. Everything else in the app reads this map. */
const TRANSITIONS: Record<Status, readonly Status[]> = {
  todo: ['inProgress'],
  inProgress: ['inQa', 'blocked'],
  blocked: ['todo'],
  inQa: ['done', 'todo'],
  done: ['deployed'],
  deployed: [],
};

export const nextStatuses = (from: Status): readonly Status[] => TRANSITIONS[from];

export const canMove = (from: Status, to: Status): boolean => TRANSITIONS[from].includes(to);

export const isStatus = (value: unknown): value is Status => STATUSES.some((s) => s === value);
