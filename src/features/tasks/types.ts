import type { Status } from './workflow';

export const PRIORITIES = ['low', 'medium', 'high'] as const;

export type Priority = (typeof PRIORITIES)[number];

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export interface TaskDraft {
  title: string;
  description: string;
  priority: Priority;
}

export interface Task extends TaskDraft {
  id: string;
  status: Status;
  /** When the task entered its current status, in ms since epoch. */
  statusSince: number;
}
