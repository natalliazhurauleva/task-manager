import { describe, expect, it } from 'vitest';

import { canMove, nextStatuses, STATUSES } from './workflow';

describe('workflow', () => {
  it('allows only the documented moves', () => {
    const moves = STATUSES.flatMap((from) =>
      STATUSES.filter((to) => canMove(from, to)).map((to) => `${from} > ${to}`),
    );

    expect(moves).toEqual([
      'todo > inProgress',
      'inProgress > blocked',
      'inProgress > inQa',
      'blocked > todo',
      'inQa > todo',
      'inQa > done',
      'done > deployed',
    ]);
  });

  it('ends at Deployed', () => {
    expect(nextStatuses('deployed')).toEqual([]);
  });
});
