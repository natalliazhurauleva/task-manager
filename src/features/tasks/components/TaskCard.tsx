import { useDraggable } from '@dnd-kit/core';
import { memo } from 'react';
import { flushSync } from 'react-dom';

import { useAppDispatch } from '../../../app/store';
import { formatAge } from '../formatAge';
import { taskDeleted, taskMoved } from '../tasksSlice';
import { PRIORITY_LABELS, type Task } from '../types';
import { nextStatuses, STATUS_LABELS, type Status } from '../workflow';

const CardBody = ({ task, now }: { task: Task; now: number }) => (
  <>
    <h3>{task.title}</h3>
    {task.description && <p className="description">{task.description}</p>}
    <p className="meta">
      <span className="priority" data-priority={task.priority}>
        {PRIORITY_LABELS[task.priority]}
      </span>
      <span>{formatAge(task.statusSince, now)}</span>
    </p>
  </>
);

/** What follows the pointer while a card is dragged. */
export const TaskCardPreview = ({ task, now }: { task: Task; now: number }) => (
  <div className="card card-preview" data-status={task.status}>
    <CardBody task={task} now={now} />
  </div>
);

interface TaskCardProps {
  task: Task;
  now: number;
  onEdit: (task: Task) => void;
}

export const TaskCard = memo(({ task, now, onEdit }: TaskCardProps) => {
  const dispatch = useAppDispatch();
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id });
  const elementId = `task-${task.id}`;

  const moveTo = (status: Status) => {
    // The card remounts in another column, so render first and then bring focus along with it.
    flushSync(() => dispatch(taskMoved(task.id, status)));
    document.getElementById(elementId)?.focus();
  };

  return (
    <article
      ref={setNodeRef}
      id={elementId}
      className="card"
      tabIndex={-1}
      aria-label={task.title}
      data-status={task.status}
      data-dragging={isDragging}
      {...listeners}
    >
      <CardBody task={task} now={now} />
      <div className="card-actions">
        {nextStatuses(task.status).map((status) => (
          <button
            key={status}
            type="button"
            className="move"
            data-status={status}
            aria-label={`Move to ${STATUS_LABELS[status]}`}
            onClick={() => moveTo(status)}
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
        <div className="card-tools">
          <button type="button" className="quiet" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button type="button" className="quiet" onClick={() => dispatch(taskDeleted(task.id))}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
});
TaskCard.displayName = 'TaskCard';
