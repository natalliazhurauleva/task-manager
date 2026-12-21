import { useCallback, useState } from 'react';

import { Board } from '../features/tasks/components/Board';
import { NoticeBar } from '../features/tasks/components/NoticeBar';
import { TaskDialog } from '../features/tasks/components/TaskDialog';
import { Toolbar } from '../features/tasks/components/Toolbar';
import type { Task } from '../features/tasks/types';

type DialogState = { mode: 'create' } | { mode: 'edit'; task: Task } | null;

export const App = () => {
  const [dialog, setDialog] = useState<DialogState>(null);
  const openEditor = useCallback((task: Task) => setDialog({ mode: 'edit', task }), []);

  return (
    <>
      <Toolbar onCreate={() => setDialog({ mode: 'create' })} />
      <main>
        <Board onEdit={openEditor} />
      </main>
      {dialog && (
        <TaskDialog
          task={dialog.mode === 'edit' ? dialog.task : undefined}
          onClose={() => setDialog(null)}
        />
      )}
      <NoticeBar />
    </>
  );
};
