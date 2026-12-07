import { describe, expect, it } from 'vitest';
import {
  CanvasDataSchema,
  buildArtifactUrls,
  defaultArtifactData,
  parseArtifactData,
  rewriteAssetUrls,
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

  it('rewrites safe afa-asset URLs and blocks traversal attempts', () => {
    const input =
      '<img src="afa-asset://hero_img-1"><video src="afa-asset://../../etc/passwd"></video>';
    const out = rewriteAssetUrls(input, 'https://artifacts.kedalen.dev/', sampleUuid);
    expect(out).toContain(
      `https://artifacts.kedalen.dev/a/${sampleUuid}/assets/hero_img-1`,
    );
    expect(out).toContain('src="about:blank"');
    expect(out).not.toContain('passwd');
  });

  it('builds view and fragment edit URLs', () => {
    expect(buildArtifactUrls('https://artifacts.kedalen.dev', sampleUuid, 'sec123')).toEqual({
      url: `https://artifacts.kedalen.dev/a/${sampleUuid}`,
      editUrl: `https://artifacts.kedalen.dev/a/${sampleUuid}#edit=sec123`,
    });
  });
});
