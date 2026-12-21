import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../../../app/store';
import { deleteUndone, noticeDismissed, selectNotice } from '../tasksSlice';

const VISIBLE_MS = 6000;

export const NoticeBar = () => {
  const dispatch = useAppDispatch();
  const notice = useAppSelector(selectNotice);
  const noticeId = notice?.id;

  useEffect(() => {
    if (!noticeId) return;
    const timer = setTimeout(() => dispatch(noticeDismissed()), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [noticeId, dispatch]);

  return (
    // The live region stays mounted: screen readers only announce changes inside an existing one.
    <div className="notice-area" role="status">
      {notice && (
        <div className="notice">
          <span>{notice.text}</span>
          {notice.deletedTask && (
            <button type="button" onClick={() => dispatch(deleteUndone())}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
};
