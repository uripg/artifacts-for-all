import { describe, expect, it } from 'vitest';
import type { BoardCard } from '@afa/shared';
import { mergeCardEdits } from '../BoardStudio';

const card = (over: Partial<BoardCard> = {}): BoardCard =>
  ({ id: 'c1', columnId: 'todo', title: 'Ship it', description: '', priority: 'medium', labels: [], checklist: [], ...over }) as BoardCard;

describe('mergeCardEdits', () => {
  it('keeps changes others made meanwhile to fields the dialog did not touch', () => {
    const original = card();
    const latest = card({ columnId: 'done', assignee: 'ana' });
    const edited = card({ title: 'Ship it now', labels: ['urgent'] });
    expect(mergeCardEdits(latest, original, edited)).toEqual(
      card({ columnId: 'done', assignee: 'ana', title: 'Ship it now', labels: ['urgent'] }),
    );
  });

  it('lets the dialog win on a field it changed', () => {
    const merged = mergeCardEdits(card({ priority: 'high' }), card(), card({ priority: 'low' }));
    expect(merged.priority).toBe('low');
  });
});
