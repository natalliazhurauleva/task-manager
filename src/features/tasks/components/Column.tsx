import { useDroppable } from '@dnd-kit/core';

import type { Task } from '../types';
import { STATUS_LABELS, type Status } from '../workflow';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  status: Status;
  tasks: Task[];
  now: number;
  /** Whether the task being dragged may stop here. */
  reach: 'idle' | 'origin' | 'open' | 'closed';
  onEdit: (task: Task) => void;
}

export const Column = ({ status, tasks, now, reach, onEdit }: ColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: status, disabled: reach !== 'open' });
  const headingId = `column-${status}`;

  return (
    <section
      ref={setNodeRef}
      className="column"
      aria-labelledby={headingId}
      data-status={status}
      data-reach={reach}
      data-over={isOver}
    >
      <div className="stop" aria-hidden="true" />
      <h2 id={headingId}>
        {STATUS_LABELS[status]} <span className="count">{tasks.length}</span>
      </h2>
      {tasks.length > 0 ? (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} now={now} onEdit={onEdit} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No tasks here</p>
      )}
    </section>
  );
};
