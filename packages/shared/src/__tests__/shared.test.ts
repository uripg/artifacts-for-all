import { describe, expect, it } from 'vitest';
import {
  BUILTIN_TEMPLATES,
  DashboardWidgetSchema,
  TEMPLATE_NAME_RE,
  applyTextPatch,
  parseArtifactData,
} from '../index.js';

describe('dashboard widget source', () => {
  it('keeps an optional source on every widget kind and caps its length', () => {
    const kpi = { id: 'k', kind: 'kpi', title: 'MRR', value: 10, source: 'Stripe, as of 2026-12-01' };
    expect(DashboardWidgetSchema.parse(kpi)).toMatchObject({ source: 'Stripe, as of 2026-12-01' });
    expect(DashboardWidgetSchema.parse({ id: 'm', kind: 'markdown', content: 'x' }).source).toBeUndefined();
    expect(() => DashboardWidgetSchema.parse({ ...kpi, source: 'x'.repeat(501) })).toThrow();
  });
});

describe('applyTextPatch', () => {
  it('replaces exactly one match', () => {
    expect(applyTextPatch('a $1 b', '$1', '$&')).toEqual({ ok: true, text: 'a $& b', count: 1 });
  });
  it('refuses zero or ambiguous matches unless all', () => {
    expect(applyTextPatch('abc', 'x', 'y').ok).toBe(false);
    expect(applyTextPatch('aXbX', 'X', 'Y')).toMatchObject({ ok: false, count: 2 });
    expect(applyTextPatch('aXbX', 'X', 'Y', true)).toEqual({ ok: true, text: 'aYbY', count: 2 });
    expect(applyTextPatch('abc', '', 'y').ok).toBe(false);
  });
});

describe('built-in pokki types', () => {
  it('have valid names and data for their base type', () => {
    expect(BUILTIN_TEMPLATES.map((t) => t.name)).toContain('design-system');
    for (const t of BUILTIN_TEMPLATES) {
      expect(t.name).toMatch(TEMPLATE_NAME_RE);
      expect(() => parseArtifactData(t.baseType, t.data)).not.toThrow();
    }
  });
});
import {
  ArtifactTypeSchema,
  CanvasCreateSubArtifactRequestSchema,
  CanvasDataSchema,
  CanvasNodeSchema,
  CommentAnchorSchema,
  PLAN_LIMITS,
  PlanTierSchema,
  SheetDataSchema,
  SlidesDataSchema,
  a1ToRowCol,
  buildArtifactUrls,
  defaultArtifactData,
  parseArtifactData,
  rewriteAssetUrls,
  rowColToA1,
} from '../index.js';

describe('@afa/shared', () => {
  const sampleUuid = '123e4567-e89b-42d3-a456-426614174000';

  it('validates canvas nodes and defaults', () => {
    const canvas = defaultArtifactData('canvas');
    expect(CanvasDataSchema.parse(canvas)).toEqual({
      pages: [],
      nodes: [],
      edges: [],
    });

    const parsed = parseArtifactData('canvas', {
      pages: [{ id: 'p1', title: 'Landing', x: 0, y: 0, width: 1440, height: 900 }],
      nodes: [
        {
          id: 'n1',
          kind: 'html',
          title: 'Hero',
          x: 40,
          y: 40,
          width: 800,
          height: 600,
          pageId: 'p1',
          html: '<img src="afa-asset://img_123" />',
          viewport: 'desktop',
        },
      ],
      edges: [],
    });
    expect('nodes' in parsed && parsed.nodes).toHaveLength(1);
  });

  it('rewrites safe pokki-asset and afa-asset URLs and blocks traversal attempts', () => {
    const input =
      '<img src="pokki-asset://hero_img-1"><img src="afa-asset://legacy_1"><video src="afa-asset://../../etc/passwd"></video>';
    const out = rewriteAssetUrls(input, 'https://pokki.me/', sampleUuid);
    expect(out).toContain(`https://pokki.me/p/${sampleUuid}/assets/hero_img-1`);
    expect(out).toContain(`https://pokki.me/p/${sampleUuid}/assets/legacy_1`);
    expect(out).toContain('src="about:blank"');
    expect(out).not.toContain('passwd');
  });

  it('builds view and fragment edit URLs', () => {
    expect(buildArtifactUrls('https://pokki.me', sampleUuid, 'sec123')).toEqual({
      url: `https://pokki.me/p/${sampleUuid}`,
      editUrl: `https://pokki.me/p/${sampleUuid}#edit=sec123`,
    });
  });

  it('validates plan tiers and quota limits', () => {
    expect(PlanTierSchema.options).toEqual(['free', 'maker', 'pro']);
    expect(PLAN_LIMITS.free.maxArtifacts).toBe(15);
    expect(PLAN_LIMITS.free.retentionDays).toBe(14);
    expect(PLAN_LIMITS.maker.priceMonthlyUsd).toBe(5);
    expect(PLAN_LIMITS.maker.retentionDays).toBeNull();
    expect(PLAN_LIMITS.pro.maxArtifacts).toBe(1000);
  });

  it('converts A1 coordinates and multi-letter columns cleanly', () => {
    expect(a1ToRowCol('A1')).toEqual({ row: 0, col: 0 });
    expect(a1ToRowCol('Z1')).toEqual({ row: 0, col: 25 });
    expect(a1ToRowCol('AA10')).toEqual({ row: 9, col: 26 });
    expect(a1ToRowCol('invalid')).toBeNull();

    expect(rowColToA1(0, 0)).toBe('A1');
    expect(rowColToA1(0, 25)).toBe('Z1');
    expect(rowColToA1(9, 26)).toBe('AA10');
  });

  it('validates SheetData and SlidesData schemas', () => {
    const sheet = SheetDataSchema.parse({
      sheets: [
        {
          id: 'rev',
          name: 'Revenue',
          cells: {
            A1: { v: 'Item', s: { bold: true, bg: '#1e1b4b' } },
            B1: { f: 'SUM(B2:B5)', s: { numFmt: '$#,##0' } },
          },
          columnWidths: { A: 180 },
        },
      ],
    });
    expect(sheet.sheets[0].cells.B1.f).toBe('SUM(B2:B5)');

    const deck = SlidesDataSchema.parse({
      theme: 'indigo',
      slides: [
        {
          id: 's1',
          title: 'Intro',
          notes: 'Welcome everyone',
          elements: [
            { id: 'e1', kind: 'text', x: 10, y: 20, w: 80, h: 15, text: 'Hello' },
            { id: 'e2', kind: 'bullets', x: 10, y: 40, w: 80, h: 40, items: ['One', 'Two'] },
          ],
        },
      ],
    });
    expect(deck.slides[0].elements).toHaveLength(2);
  });

  it('provides valid defaultArtifactData and parseArtifactData round-trips for all 11 artifact types', () => {
    for (const type of ArtifactTypeSchema.options) {
      const def = defaultArtifactData(type);
      const reparsed = parseArtifactData(type, def);
      expect(reparsed).toBeTruthy();
    }

    const anchor = CommentAnchorSchema.parse({
      selector: '[data-testid="primary-cta"]',
      presetId: 'populated',
      widgetId: 'kpi-mrr',
      filePath: 'worker/lib/rateLimit.ts',
      lineStart: 8,
      lineEnd: 12,
      side: 'new',
      mediaId: 'item-1',
      timecodeSec: 12.5,
      x: 42,
      y: 68,
      cardId: 'card-1',
      columnId: 'done',
      fieldId: 'f-priority',
      label: 'CTA button',
    });
    expect(anchor.selector).toBe('[data-testid="primary-cta"]');
    expect(anchor.timecodeSec).toBe(12.5);
  });

  it('validates linked sub-artifact canvas nodes and sub-artifact create requests', () => {
    const node = CanvasNodeSchema.parse({
      id: 'art-1',
      kind: 'artifact',
      artifactId: sampleUuid,
      artifactType: 'dashboard',
      title: 'Q3 Revenue KPIs',
      subtitle: 'Live telemetry',
      x: 120,
      y: 80,
      width: 680,
      height: 440,
      pageId: 'p1',
    });
    expect(node.kind).toBe('artifact');
    if (node.kind === 'artifact') {
      expect(node.artifactType).toBe('dashboard');
      expect(node.artifactId).toBe(sampleUuid);
    }

    const req = CanvasCreateSubArtifactRequestSchema.parse({
      type: 'board',
      title: 'Launch Checklist',
      x: 80,
      y: 100,
    });
    expect(req.type).toBe('board');
    expect(req.title).toBe('Launch Checklist');
  });
});
