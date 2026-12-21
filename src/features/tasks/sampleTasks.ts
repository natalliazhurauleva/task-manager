import type { Task } from './types';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const createSampleTasks = (now = Date.now()): Task[] => [
  {
    id: 'sample-1',
    title: 'Show the total cost before the customer signs',
    description: 'Interest, fees and the last payment date, on one screen.',
    priority: 'high',
    status: 'todo',
    statusSince: now - 5 * HOUR,
  },
  {
    id: 'sample-2',
    title: 'Remember the filters on the payments list',
    description: 'Keep them in the URL so a filtered list can be shared.',
    priority: 'low',
    status: 'todo',
    statusSince: now - 2 * DAY,
  },
  {
    id: 'sample-3',
    title: 'Load long payment histories in pages',
    description: 'Accounts with a few thousand rows freeze on older phones.',
    priority: 'high',
    status: 'inProgress',
    statusSince: now - DAY,
  },
  {
    id: 'sample-4',
    title: 'Replace the expired bank logos',
    description: 'Waiting for the new files from the brand team.',
    priority: 'low',
    status: 'blocked',
    statusSince: now - 6 * DAY,
  },
  {
    id: 'sample-5',
    title: 'Keep the form filled in after a failed upload',
    description: 'A dropped connection currently clears every field.',
    priority: 'medium',
    status: 'inQa',
    statusSince: now - 3 * HOUR,
  },
  {
    id: 'sample-6',
    title: 'Announce form errors to screen readers',
    description: 'Move focus to the first field that needs fixing.',
    priority: 'medium',
    status: 'done',
    statusSince: now - DAY,
  },
  {
    id: 'sample-7',
    title: 'Send a receipt after an early repayment',
    description: '',
    priority: 'medium',
    status: 'deployed',
    statusSince: now - 4 * DAY,
  },
];
