import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

import { createTasksState, tasksReducer } from '../features/tasks/tasksSlice';
import type { Task } from '../features/tasks/types';

const reducer = { tasks: tasksReducer };

export const createStore = (tasks: Task[] = []) =>
  configureStore({ reducer, preloadedState: { tasks: createTasksState(tasks) } });

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];
export interface RootState {
  tasks: ReturnType<typeof createTasksState>;
}

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
