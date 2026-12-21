import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useState } from 'react';

import { useAppDispatch, useAppSelector } from '../../../app/store';
import { selectTasksByStatus, taskMoved } from '../tasksSlice';
import type { Task } from '../types';
import { useNow } from '../useNow';
import { canMove, isStatus, STATUSES } from '../workflow';
import { Column } from './Column';
import { TaskCardPreview } from './TaskCard';

// NoticeBar already announces finished moves by task title. The library's own messages read out ids.
const silent = () => undefined;
const accessibility = {
  announcements: {
    onDragStart: silent,
    onDragOver: silent,
    onDragEnd: silent,
    onDragCancel: silent,
  },
};

export const Board = ({ onEdit }: { onEdit: (task: Task) => void }) => {
  const dispatch = useAppDispatch();
  const columns = useAppSelector(selectTasksByStatus);
  const now = useNow();
  const [dragged, setDragged] = useState<Task | null>(null);

  // A small distance keeps clicks on a card's buttons from starting a drag, and the touch delay
  // leaves swiping free for scrolling. Keyboard users move tasks with the buttons on each card.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDragged(STATUSES.flatMap((s) => columns[s]).find((t) => t.id === active.id) ?? null);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDragged(null);
    if (over && isStatus(over.id)) dispatch(taskMoved(String(active.id), over.id));
  };

  return (
    <DndContext
      sensors={sensors}
      accessibility={accessibility}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDragged(null)}
    >
      <div className="board">
        {STATUSES.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={columns[status]}
            now={now}
            reach={dragged ? reachOf(dragged, status) : 'idle'}
            onEdit={onEdit}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {dragged && <TaskCardPreview task={dragged} now={now} />}
      </DragOverlay>
    </DndContext>
  );
};

const reachOf = (task: Task, status: Task['status']) => {
  if (task.status === status) return 'origin';
  return canMove(task.status, status) ? 'open' : 'closed';
};
