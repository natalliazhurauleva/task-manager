import { describe, expect, it } from 'vitest';

import { loadTasks, saveTasks } from './persistence';
import { createSampleTasks } from './sampleTasks';

describe('persistence', () => {
  it('returns null when nothing is saved', () => {
    expect(loadTasks()).toBeNull();
  });

  it('round-trips tasks, including an empty board', () => {
    const tasks = createSampleTasks();
    saveTasks(tasks);
    expect(loadTasks()).toEqual(tasks);

    saveTasks([]);
    expect(loadTasks()).toEqual([]);
  });

  it('drops malformed entries and survives broken JSON', () => {
    const [valid] = createSampleTasks();
    localStorage.setItem('task-manager/v2', JSON.stringify([valid, { id: 1 }, null]));
    expect(loadTasks()).toEqual([valid]);

    localStorage.setItem('task-manager/v2', '{oops');
    expect(loadTasks()).toBeNull();
  });

  it('migrates boards saved by version 1', () => {
    localStorage.setItem(
      'persistantState',
      JSON.stringify({
        todosReducers: [
          { id: 1636700000000, title: 'Old', description: 'Task', status: 'inQA', edited: true },
        ],
      }),
    );

    expect(loadTasks()).toEqual([
      {
        id: '1636700000000',
        title: 'Old',
        description: 'Task',
        priority: 'medium',
        status: 'inQa',
        statusSince: 1636700000000,
      },
    ]);
  });
});
