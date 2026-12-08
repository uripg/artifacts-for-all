import { describe, expect, it } from 'vitest';
import { agentViewHeader, cardSummary, deriveSummary } from '../agentView.js';

describe('summaries', () => {
  it('derives the first heading and sentence', () => {
    expect(deriveSummary('doc', { markdown: '# Launch plan\n\nShip on Friday. Then rest.\n' })).toBe('Launch plan: Ship on Friday.');
    expect(deriveSummary('doc', { markdown: 'Just text here' })).toBe('Just text here');
  });

  it('rolls a canvas up into counts by type', () => {
    const nodes = [
      { kind: 'artifact', artifactType: 'doc' },
      { kind: 'artifact', artifactType: 'sheet' },
      { kind: 'artifact', artifactType: 'doc' },
      { kind: 'markdown' },
    ];
    expect(deriveSummary('canvas', { nodes, pages: [] })).toBe('2 docs, 1 sheet');
  });

  it('prefers the written summary and marks it stale after 3 versions', () => {
    expect(cardSummary({ version: 12, summary: 'Q3 plan', summaryVersion: 9, derived: 'x' })).toBe('Q3 plan');
    expect(cardSummary({ version: 13, summary: 'Q3 plan', summaryVersion: 9, derived: 'x' })).toBe('summary from v9: Q3 plan');
    expect(cardSummary({ version: 13, derived: 'derived' })).toBe('derived');
  });

  it('prints the summary in the agent view header on one line', () => {
    const h = agentViewHeader({ id: 'x', type: 'doc', title: 'T', version: 2, data: {}, summary: 'line one\nline two' });
    expect(h).toContain('summary: line one line two');
  });
});
