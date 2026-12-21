import {
  createEntityAdapter,
  createSelector,
  createSlice,
  nanoid,
  type PayloadAction,
} from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import type { Priority, Task, TaskDraft } from './types';
import { canMove, STATUS_LABELS, type Status, STATUSES } from './workflow';

export interface Filters {
  query: string;
  priority: Priority | 'all';
}

export interface Notice {
  id: string;
  text: string;
  /** Present when the action behind the notice can be undone. */
  deletedTask?: Task;
}

// Most recently moved first, so a task is easy to spot in its new column.
const adapter = createEntityAdapter<Task>({
  sortComparer: (a, b) => b.statusSince - a.statusSince,
});

export const createTasksState = (tasks: Task[] = []) =>
  adapter.setAll(
    adapter.getInitialState({
      filters: { query: '', priority: 'all' } as Filters,
      notice: null as Notice | null,
    }),
    tasks,
  );

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: () => createTasksState(),
  reducers: {
    taskAdded: {
      prepare: (draft: TaskDraft) => ({
        payload: { ...draft, id: nanoid(), status: 'todo', statusSince: Date.now() } as Task,
      }),
      reducer: (state, { payload }: PayloadAction<Task>) => {
        adapter.addOne(state, payload);
        state.notice = { id: nanoid(), text: `Added “${payload.title}” to To do` };
      },
    },
    taskEdited: (state, { payload }: PayloadAction<{ id: string; changes: TaskDraft }>) => {
      adapter.updateOne(state, payload);
    },
    taskMoved: {
      prepare: (id: string, to: Status) => ({ payload: { id, to, at: Date.now() } }),
      reducer: (state, { payload }: PayloadAction<{ id: string; to: Status; at: number }>) => {
        const task = state.entities[payload.id];
        if (!task || !canMove(task.status, payload.to)) return;
        adapter.updateOne(state, {
          id: payload.id,
          changes: { status: payload.to, statusSince: payload.at },
        });
        state.notice = {
          id: nanoid(),
          text: `Moved “${task.title}” to ${STATUS_LABELS[payload.to]}`,
        };
      },
    },
    taskDeleted: (state, { payload: id }: PayloadAction<string>) => {
      const task = state.entities[id];
      if (!task) return;
      adapter.removeOne(state, id);
      state.notice = { id: nanoid(), text: `Deleted “${task.title}”`, deletedTask: { ...task } };
    },
    deleteUndone: (state) => {
      if (!state.notice?.deletedTask) return;
      adapter.addOne(state, state.notice.deletedTask);
      state.notice = null;
    },
    noticeDismissed: (state) => {
      state.notice = null;
    },
    filtersChanged: (state, { payload }: PayloadAction<Partial<Filters>>) => {
      Object.assign(state.filters, payload);
    },
  },
});

export const {
  taskAdded,
  taskEdited,
  taskMoved,
  taskDeleted,
  deleteUndone,
  noticeDismissed,
  filtersChanged,
} = tasksSlice.actions;

export const tasksReducer = tasksSlice.reducer;

const selectors = adapter.getSelectors((state: RootState) => state.tasks);
export const selectAllTasks = selectors.selectAll;
export const selectFilters = (state: RootState) => state.tasks.filters;
export const selectNotice = (state: RootState) => state.tasks.notice;

export const selectTasksByStatus = createSelector(
  [selectAllTasks, selectFilters],
  (tasks, { query, priority }) => {
    const needle = query.trim().toLowerCase();
    const columns = Object.fromEntries(STATUSES.map((s) => [s, [] as Task[]])) as Record<
      Status,
      Task[]
    >;
    for (const task of tasks) {
      const matchesText = `${task.title}\n${task.description}`.toLowerCase().includes(needle);
      if (matchesText && (priority === 'all' || task.priority === priority)) {
        columns[task.status].push(task);
      }
    }
    return columns;
  },
);
