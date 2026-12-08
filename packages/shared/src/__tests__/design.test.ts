import { describe, expect, it } from 'vitest';
import {
  DesignSystemDataSchema,
  checkDrift,
  contrastChecks,
  contrastRatio,
  defaultArtifactData,
  deriveSummary,
  parseTokensCss,
  resolveToken,
  toAgentMarkdown,
  tokensCss,
  tokensJson,
  tokensTailwind,
  type DesignSystemData,
} from '../index.js';

const ds = DesignSystemDataSchema.parse({
  themes: ['light', 'dark'],
  tokens: [
    { id: 'color.background', type: 'color', value: { light: '#ffffff', dark: '#08090a' } },
    { id: 'color.foreground', type: 'color', value: { light: '#08090a', dark: '#f2f3f5' } },
    { id: 'color.cta', type: 'color', value: '#e4f222' },
    { id: 'color.ink', type: 'color', value: '#08090a' },
    { id: 'color.cta-fg', alias: 'color.ink' },
    { id: 'font.display', type: 'fontFamily', value: "'Doto', monospace" },
    { id: 'radius.lg', type: 'dimension', value: '14px' },
  ],
});

describe('design system kind', () => {
  it('refuses a color typo and a token with both value and alias', () => {
    expect(() => DesignSystemDataSchema.parse({ tokens: [{ id: 'color.cta', type: 'color', value: '#e4f2zz' }] })).toThrow(/not a CSS color/);
    expect(() => DesignSystemDataSchema.parse({ tokens: [{ id: 'color.a', value: '#fff', alias: 'color.b' }] })).toThrow(/value or an alias/);
    expect(() => DesignSystemDataSchema.parse({ tokens: [{ id: 'cta', value: '#fff' }] })).toThrow();
  });

  it('resolves aliases per theme and survives a cycle', () => {
    expect(resolveToken(ds, 'color.cta-fg', 'dark')).toBe('#08090a');
    expect(resolveToken(ds, 'color.background', 'dark')).toBe('#08090a');
    const loop = { ...ds, tokens: [{ id: 'color.a', alias: 'color.b' }, { id: 'color.b', alias: 'color.a' }] } as DesignSystemData;
    expect(resolveToken(loop, 'color.a', 'light')).toBeUndefined();
  });

  it('exports CSS with only differing values under the dark theme', () => {
    const css = tokensCss(ds);
    expect(css).toContain(':root {\n  --color-background: #ffffff;');
    expect(css).toContain('--color-cta-fg: var(--color-ink);');
    expect(css).toContain('.dark, [data-theme="dark"] {\n  --color-background: #08090a;\n  --color-foreground: #f2f3f5;\n}');
    expect(tokensTailwind(ds)).toContain('"cta": "var(--color-cta)"');
    const json = JSON.parse(tokensJson(ds));
    expect(json.color['cta-fg'].$value).toBe('{color.ink}');
    expect(json.color.background.$extensions['me.pokki.themes'].dark).toBe('#08090a');
  });

  it('checks contrast by WCAG', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBe(21);
    const checks = contrastChecks(ds, 'light');
    expect(checks.find((c) => c.fg === 'color.foreground')).toMatchObject({ bg: 'color.background', level: 'AAA' });
    expect(checks.find((c) => c.fg === 'color.cta-fg')).toMatchObject({ bg: 'color.cta', level: 'AAA' });
  });

  it('imports tokens.css with themes and aliases', () => {
    const out = parseTokensCss(`/* brand */
:root { --color-bg: #fff; --color-cta: #e4f222; --color-cta-fg: var(--color-ink); --radius-lg: 14px; --font-body: 'Inter', sans-serif; }
@media (prefers-color-scheme: dark) { :root { --color-bg: #08090a; } }`);
    expect(out.themes).toEqual(['light', 'dark']);
    expect(out.tokens).toContainEqual({ id: 'color.bg', type: 'color', value: { light: '#fff', dark: '#08090a' } });
    expect(out.tokens).toContainEqual({ id: 'color.cta-fg', alias: 'color.ink' });
    expect(out.tokens).toContainEqual({ id: 'radius.lg', type: 'dimension', value: '14px' });
    expect(out.tokens.find((t) => t.id === 'font.body')?.type).toBe('fontFamily');
  });

  it('finds drift: off-system colors with the nearest token, and unknown fonts', () => {
    const r = checkDrift(ds, ['.a{color:#e5f323;font-family:"Comic Sans", cursive} .b{background:#ffffff;font-family:Doto}']);
    expect(r.offColors).toEqual([{ value: '#e5f323', count: 1, nearest: 'color.cta', distance: 2 }]);
    expect(r.offFonts).toEqual(['Comic Sans']);
  });

  it('agent view: tokens as tables with addresses, components with variants', () => {
    const md = toAgentMarkdown({ id: '3f2b8a52-0000-4000-8000-000000000000', type: 'design-system', title: 'Acme', version: 4, data: defaultArtifactData('design-system') });
    expect(md).toContain('| color.cta {#token-color.cta} | #e4f222 | #e4f222 |');
    expect(md).toContain('| color.cta-fg {#token-color.cta-fg} | → color.ink (#08090a)');
    expect(md).toContain('### Button {#component-button} · variants: primary, outline, ghost · states: default, hover, disabled');
    expect(md).toMatch(/light: color.foreground on color.background [\d.]+:1 AAA/);
    expect(deriveSummary('design-system', defaultArtifactData('design-system'))).toBe('24 tokens, 4 components · light/dark');
  });
});
