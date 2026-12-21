import { type FormEvent, useEffect, useId, useRef, useState } from 'react';

import { useAppDispatch } from '../../../app/store';
import { taskAdded, taskEdited } from '../tasksSlice';
import { PRIORITIES, PRIORITY_LABELS, type Task, type TaskDraft } from '../types';

const EMPTY_DRAFT: TaskDraft = { title: '', description: '', priority: 'medium' };

interface TaskDialogProps {
  /** The task to edit. Without it the dialog creates a new one. */
  task?: Task;
  onClose: () => void;
}

export const TaskDialog = ({ task, onClose }: TaskDialogProps) => {
  const dispatch = useAppDispatch();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const [showError, setShowError] = useState(false);
  const [draft, setDraft] = useState<TaskDraft>(() =>
    task
      ? { title: task.title, description: task.description, priority: task.priority }
      : EMPTY_DRAFT,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog?.showModal();
    titleRef.current?.focus();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  const update = (changes: Partial<TaskDraft>) => setDraft((prev) => ({ ...prev, ...changes }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const changes = {
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
    };
    if (!changes.title) {
      setShowError(true);
      titleRef.current?.focus();
      return;
    }
    dispatch(task ? taskEdited({ id: task.id, changes }) : taskAdded(changes));
    onClose();
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={`${id}-heading`} onCancel={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <h2 id={`${id}-heading`}>{task ? 'Edit task' : 'New task'}</h2>

        <label htmlFor={`${id}-title`}>Title</label>
        <input
          ref={titleRef}
          id={`${id}-title`}
          value={draft.title}
          maxLength={120}
          aria-invalid={showError}
          aria-describedby={showError ? `${id}-error` : undefined}
          onChange={(e) => {
            update({ title: e.target.value });
            setShowError(false);
          }}
        />
        {showError && (
          <p className="field-error" id={`${id}-error`}>
            Enter a title to save the task.
          </p>
        )}

        <label htmlFor={`${id}-description`}>Description (optional)</label>
        <textarea
          id={`${id}-description`}
          rows={4}
          value={draft.description}
          onChange={(e) => update({ description: e.target.value })}
        />

        <fieldset>
          <legend>Priority</legend>
          {PRIORITIES.map((priority) => (
            <label key={priority} className="choice">
              <input
                type="radio"
                name={`${id}-priority`}
                checked={draft.priority === priority}
                onChange={() => update({ priority })}
              />
              {PRIORITY_LABELS[priority]}
            </label>
          ))}
        </fieldset>

        <div className="dialog-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button-primary">
            {task ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </dialog>
  );
};
