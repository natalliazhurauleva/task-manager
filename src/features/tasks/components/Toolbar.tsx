import { useAppDispatch, useAppSelector } from '../../../app/store';
import { type Filters, filtersChanged, selectFilters } from '../tasksSlice';
import { PRIORITIES, PRIORITY_LABELS } from '../types';

export const Toolbar = ({ onCreate }: { onCreate: () => void }) => {
  const dispatch = useAppDispatch();
  const { query, priority } = useAppSelector(selectFilters);

  return (
    <header className="toolbar">
      <h1>Task manager</h1>
      <div className="toolbar-controls">
        <input
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks"
          value={query}
          onChange={(e) => dispatch(filtersChanged({ query: e.target.value }))}
        />
        <select
          aria-label="Priority"
          value={priority}
          onChange={(e) =>
            dispatch(filtersChanged({ priority: e.target.value as Filters['priority'] }))
          }
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <button type="button" className="button-primary" onClick={onCreate}>
          New task
        </button>
      </div>
    </header>
  );
};
