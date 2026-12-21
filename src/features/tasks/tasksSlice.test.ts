import { describe, expect, it } from 'vitest';

import { createStore } from '../../app/store';
import {
  deleteUndone,
  filtersChanged,
  selectAllTasks,
  selectNotice,
  selectTasksByStatus,
  taskAdded,
  taskDeleted,
  taskMoved,
} from './tasksSlice';
import type { Task } from './types';

const task = (overrides: Partial<Task> = {}): Task => ({
  id: 'a',
  title: 'Fix login',
  description: 'Token expires too early',
  priority: 'high',
  status: 'todo',
  statusSince: 1,
  ...overrides,
});

describe('tasksSlice', () => {
  it('adds new tasks to To do', () => {
    const store = createStore();
    store.dispatch(taskAdded({ title: 'Write docs', description: '', priority: 'low' }));

    expect(selectTasksByStatus(store.getState()).todo).toMatchObject([{ title: 'Write docs' }]);
  });

  it('moves a task along the workflow and restarts its age', () => {
    const store = createStore([task()]);
    store.dispatch(taskMoved('a', 'inProgress'));

    const [moved] = selectAllTasks(store.getState());
    expect(moved?.status).toBe('inProgress');
    expect(moved?.statusSince).toBeGreaterThan(1);
  });

  it('ignores a move the workflow does not allow', () => {
    const store = createStore([task()]);
    store.dispatch(taskMoved('a', 'deployed'));

    expect(selectAllTasks(store.getState())).toEqual([task()]);
    expect(selectNotice(store.getState())).toBeNull();
  });

  it('restores a deleted task unchanged', () => {
    const store = createStore([task(), task({ id: 'b' })]);
    store.dispatch(taskDeleted('a'));
    expect(selectAllTasks(store.getState()).map((t) => t.id)).toEqual(['b']);

    store.dispatch(deleteUndone());
    expect(selectAllTasks(store.getState())).toContainEqual(task());
  });

  it('filters by text and priority together', () => {
    const store = createStore([
      task(),
      task({ id: 'b', title: 'Fix logout', priority: 'low' }),
      task({ id: 'c', title: 'Other', description: '' }),
    ]);
    store.dispatch(filtersChanged({ query: ' LOG', priority: 'high' }));

    expect(selectTasksByStatus(store.getState()).todo.map((t) => t.id)).toEqual(['a']);
  });
});
