import '@fontsource-variable/overpass';
import './styles.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';

import { App } from './app/App';
import { createStore } from './app/store';
import { loadTasks, saveTasks } from './features/tasks/persistence';
import { createSampleTasks } from './features/tasks/sampleTasks';
import { selectAllTasks } from './features/tasks/tasksSlice';

const store = createStore(loadTasks() ?? createSampleTasks());

let saved = selectAllTasks(store.getState());
store.subscribe(() => {
  const tasks = selectAllTasks(store.getState());
  // Typing in the search box also updates the store, so skip saves that change nothing.
  if (tasks === saved) return;
  saved = tasks;
  saveTasks(tasks);
});

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
