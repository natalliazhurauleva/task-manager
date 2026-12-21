import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { expect, it } from 'vitest';

import type { Task } from '../features/tasks/types';
import { App } from './App';
import { createStore } from './store';

const task = (id: string, title: string): Task => ({
  id,
  title,
  description: '',
  priority: 'medium',
  status: 'todo',
  statusSince: 1,
});

const setup = (tasks: Task[] = []) => {
  render(
    <Provider store={createStore(tasks)}>
      <App />
    </Provider>,
  );
  return userEvent.setup();
};

const column = (name: RegExp) => within(screen.getByRole('region', { name }));
const card = (name: string) => within(screen.getByRole('article', { name }));

it('creates a task from the dialog', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'New task' }));
  await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Ship it');
  await user.click(screen.getByRole('radio', { name: 'High' }));
  await user.click(screen.getByRole('button', { name: 'Add task' }));

  expect(column(/To do/).getByRole('article', { name: 'Ship it' })).toHaveTextContent('High');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('asks for a title instead of saving a blank task', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'New task' }));
  await user.type(screen.getByRole('textbox', { name: 'Title' }), '   ');
  await user.click(screen.getByRole('button', { name: 'Add task' }));

  expect(screen.getByRole('textbox', { name: 'Title' })).toHaveAccessibleDescription(
    'Enter a title to save the task.',
  );
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
});

// Version 1 kept a cancelled task marked as "being edited", so the next save overwrote both.
it('changes only the edited task after another edit was cancelled', async () => {
  const user = setup([task('a', 'Task A'), task('b', 'Task B')]);
  await user.click(card('Task A').getByRole('button', { name: 'Edit' }));
  await user.click(screen.getByRole('button', { name: 'Cancel' }));

  await user.click(card('Task B').getByRole('button', { name: 'Edit' }));
  const title = screen.getByRole('textbox', { name: 'Title' });
  expect(title).toHaveValue('Task B');
  await user.clear(title);
  await user.type(title, 'Task B2');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(screen.getByRole('article', { name: 'Task A' })).toBeInTheDocument();
  expect(screen.getByRole('article', { name: 'Task B2' })).toBeInTheDocument();
});

it('offers only allowed moves, and focus follows the moved card', async () => {
  const user = setup([task('a', 'Task A')]);
  const moves = card('Task A').getAllByRole('button', { name: /^Move to/ });
  expect(moves.map((b) => b.textContent)).toEqual(['In progress']);

  await user.click(card('Task A').getByRole('button', { name: 'Move to In progress' }));

  const moved = column(/In progress/).getByRole('article', { name: 'Task A' });
  expect(moved).toHaveFocus();
  expect(screen.getByText('Moved “Task A” to In progress')).toBeInTheDocument();
});

it('brings a deleted task back with Undo', async () => {
  const user = setup([task('a', 'Task A')]);
  await user.click(card('Task A').getByRole('button', { name: 'Delete' }));
  expect(screen.queryByRole('article')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(screen.getByRole('article', { name: 'Task A' })).toBeInTheDocument();
});
