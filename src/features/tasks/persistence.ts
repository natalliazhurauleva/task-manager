import { PRIORITIES, type Task } from './types';
import { isStatus, type Status } from './workflow';

const KEY = 'task-manager/v2';
const LEGACY_KEY = 'persistantState';

const LEGACY_STATUSES: Record<string, Status> = {
  ToDo: 'todo',
  InProgress: 'inProgress',
  Blocked: 'blocked',
  inQA: 'inQa',
  Done: 'done',
  Deployed: 'deployed',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isTask = (value: unknown): value is Task =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.title === 'string' &&
  typeof value.description === 'string' &&
  typeof value.statusSince === 'number' &&
  PRIORITIES.some((p) => p === value.priority) &&
  isStatus(value.status);

/** Version 1 of the app stored the whole Redux state, with other status names and no priority. */
const migrateLegacy = (raw: string): Task[] => {
  const state: unknown = JSON.parse(raw);
  if (!isRecord(state) || !Array.isArray(state.todosReducers)) return [];
  return state.todosReducers.filter(isRecord).map((old) => ({
    id: String(old.id),
    title: String(old.title ?? ''),
    description: String(old.description ?? ''),
    priority: 'medium',
    status: LEGACY_STATUSES[String(old.status)] ?? 'todo',
    statusSince: typeof old.id === 'number' ? old.id : Date.now(),
  }));
};

/** Returns null when nothing usable is saved, so the caller can fall back to sample tasks. */
export const loadTasks = (storage: Storage = localStorage): Task[] | null => {
  try {
    const saved = storage.getItem(KEY);
    if (saved !== null) {
      const parsed: unknown = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter(isTask) : null;
    }
    const legacy = storage.getItem(LEGACY_KEY);
    return legacy === null ? null : migrateLegacy(legacy);
  } catch {
    return null;
  }
};

export const saveTasks = (tasks: Task[], storage: Storage = localStorage): void => {
  try {
    storage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    // Storage can be full or blocked. The board keeps working for this visit.
  }
};
