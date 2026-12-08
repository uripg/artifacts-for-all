// Golden fixtures for the Rust CLI (packages/cli): the shared functions it ports, over a varied set
// of inputs. UPDATE_FIXTURES=1 rewrites the file; otherwise any drift fails here and in cargo test.
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import {
  ArtifactTypeSchema,
  DesignSystemDataSchema,
  applyBudget,
  checkDrift,
  flatLine,
  parseAddress,
  parseTokensCss,
  resolvePrefix,
  resolveToken,
  rowColToA1,
  tokensCss,
  tokensJson,
  tokensTailwind,
} from '../index.js';

const FIXTURE = new URL('../../../cli/tests/fixtures/shared.json', import.meta.url);

const designSystems: Record<string, unknown> = {
  full: {
    themes: ['light', 'dark'],
    tokens: [
      { id: 'color.background', type: 'color', value: { light: '#ffffff', dark: '#0b0b0c' } },
      { id: 'color.foreground', type: 'color', value: { light: '#111111', dark: '#f5f5f5' } },
      { id: 'color.muted', type: 'color', value: { light: '#c0c4c8', dark: '#55595f' } },
      { id: 'color.card', type: 'color', value: '#F4F4F5' },
      { id: 'color.cta', type: 'color', value: '#e4f222', description: 'Signal yellow ✓ ü' },
      { id: 'color.cta-fg', value: { light: '#08090a', dark: '#ffffff' } },
      { id: 'color.link', alias: 'color.cta' },
      { id: 'color.tint', type: 'color', value: 'oklch(0.7 0.1 120)' },
      { id: 'space.4', type: 'dimension', value: '16px' },
      { id: 'space.2', type: 'dimension', value: '8px' },
      { id: 'space.md', value: '12px' },
      { id: 'radius.md', value: '6px' },
      { id: 'font.sans', type: 'fontFamily', value: 'Inter, "Helvetica Neue", sans-serif' },
      { id: 'font.body', alias: 'font.sans' },
      { id: 'font.weight-bold', type: 'fontWeight', value: '700' },
      { id: 'text.lg', value: '18px' },
      { id: 'leading.tight', type: 'number', value: '1.2' },
      { id: 'motion.fast', type: 'duration', value: '150ms' },
      { id: 'ease.out', type: 'cubicBezier', value: 'cubic-bezier(0.2, 0, 0, 1)' },
      { id: 'shadow.card', type: 'shadow', value: '0 1px 2px rgba(0,0,0,.2)' },
      { id: 'brand.logo', value: 'logo', assetId: 'a_1-B' },
      { id: 'other.deep.nested.0', value: 'x' },
    ],
    components: [{ id: 'button', title: 'Button', html: '<button>{variant}</button>' }],
    guidelines: '# Use it',
    assets: [{ assetId: 'logo1' }, { assetId: 'font_2', role: 'font', name: 'Inter' }],
    extra: 'dropped',
  },
  themes3: {
    themes: ['light', 'dark', 'sepia'],
    tokens: [
      { id: 'color.background', value: { light: '#fff', dark: '#000', sepia: '#f4ecd8' } },
      { id: 'color.foreground', value: { light: '#777', sepia: '#5b4636' } },
      { id: 'color.a', alias: 'color.b' },
      { id: 'color.b', alias: 'color.a' },
      { id: 'color.c', alias: 'color.zzz' },
      { id: 'color.d', value: { dark: '#123' } },
      { id: 'color.e', value: {} },
      { id: 'color.f', value: { light: '#abcdef', dark: '#abcdef' } },
      { id: 'space.1', value: '4px' },
      { id: 'space.10', value: '40px' },
      { id: 'space.3', value: '12px' },
    ],
  },
  empty: {},
  single: { themes: ['brand'], tokens: [{ id: 'color.primary', value: { brand: '#123456' } }, { id: 'color.primary-fg', value: '#123457' }] },
};

const parsed = Object.fromEntries(Object.entries(designSystems).map(([k, v]) => [k, DesignSystemDataSchema.parse(v)]));

const css = [
  '',
  ':root { --color-bg: #fff; --color-fg: #111; --space-4: 16px; }',
  `/* tokens ✓ */
:root {
  --color-background: #ffffff;
  --color-foreground: #111111;
  --color-cta: var(--color-foreground);
  --Font-Sans: "Inter", sans-serif;
  --font-weight-bold: 700;
  --motion-fast: 150ms;
  --ease-out: cubic-bezier(0.2, 0, 0, 1);
  --radius-md: 0.375rem;
  --leading-tight: 1.2;
  --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.2);
  --size-full: 100%;
  --x: 1;
  --odd: ;
  --empty:;
  --bad_name: red;
  color: red;
}
.dark { --color-background: #0b0b0c; --color-foreground: #f5f5f5; --color-cta: var(--color-background); }
[data-theme="sepia"] { --color-background: #f4ecd8; }
[data-theme=night] { --color-background: #000; }
@media (prefers-color-scheme: dark) { :root { --color-foreground: #eeeeee; --color-new: #abc; } }
body { --color-ignored: #f00; }
html { --space-1: 4px }
/* unterminated comment`,
  ':root{--color-a:var(--color-b)}\n.dark{--color-a:#000}',
  '😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀 @media (prefers-color-scheme: dark) {\n .x-y, .alt { --color-u: ü; } }',
  '{ --color-a: 1 } } :root { --color-a: 2; } { :root {',
  'HTML { --color-a: #FFF } .Upper { --color-b: red } .dark .card { --color-c: blue }',
];

const sources = [
  '<div style="color:#FFFFFF;background:#fff;border:#abcd;font-family: Arial">#12345 #1234567890 #abc_ #ggg url(#ff0000)</div>',
  '.a { color: #e4f223; font-family: "Helvetica Neue", Arial; } .b { font-family: var(--font-sans) } .c { FONT-FAMILY:\n  Georgia } .d { font-family: ; }',
  "<p style='font-family:Comic Sans'>#0b0b0c #000 #e4f222 #E4F222</p>",
  '',
];

type Case = { args: unknown[]; out: unknown };
const tryOut = (f: () => unknown) => {
  try {
    return f() ?? null;
  } catch (err) {
    return { error: (err as Error).message };
  }
};
const cases = (args: unknown[][], f: (...a: any[]) => unknown): Case[] => args.map((a) => ({ args: a, out: tryOut(() => f(...a)) }));

const long = Array.from({ length: 40 }, (_, i) => `line ${i} ${'x'.repeat(i % 7)}`).join('\n');
const fixture = {
  designSystems,
  artifactTypes: ArtifactTypeSchema.options,
  parseArtifactType: cases([['doc'], ['design-system'], ['nope'], [], [3], [null], ['Doc']], (...a) => (a.length ? ArtifactTypeSchema.parse(a[0]) : ArtifactTypeSchema.parse(undefined))),
  parseDesignSystem: cases(
    [
      ...Object.values(designSystems).map((d) => [d]),
      [{ themes: [] }], [{ themes: ['Light'] }], [{ themes: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'] }], [{ themes: 'a', tokens: [{ id: 3 }] }],
      [{ tokens: [{ id: 'Bad', value: 'x' }] }], [{ tokens: [{ id: 'color.a', value: 3 }] }], [{ tokens: [{ id: 'color.a', value: [] }] }],
      [{ tokens: [{ id: 'color.a' }] }], [{ tokens: [{ id: 'color.a', value: 'x', alias: 'color.b' }] }],
      [{ tokens: [{ id: 'color.a', type: 'color', value: { light: '#zz', dark: 'red' } }] }],
      [{ tokens: [{ id: 'color.a', type: 'color', value: ' #fff ' }] }],
      [{ tokens: 'x' }], [{ tokens: [{ value: 'x' }] }], [null], [[]], [{ tokens: [{ id: 'color.a', type: 'bogus', value: 'x' }] }],
      [{ tokens: [{ id: 'color.a', type: 7, value: 'x' }] }], [{ tokens: [{ id: 'color.a', value: '' }] }],
      [{ tokens: [{ id: 'color.a', value: { light: '', dark: 'x'.repeat(501) } }] }], [{ tokens: [{ id: 'color.a', value: { light: 5 } }] }],
      [{ tokens: [{ id: 'color.a', alias: 'Nope', description: 'd'.repeat(501), assetId: 'a b' }] }],
      [{ components: [{ id: 'Bad', title: '', html: 1, variants: ['', 'x'.repeat(41)], states: 'x' }] }],
      [{ components: [{ id: 'ok', title: 'T', html: '' }], assets: [{ assetId: 'x', role: 'video' }, { role: 'logo' }] }],
      [{ guidelines: 5, assets: 'x', components: null }],
    ],
    (d) => DesignSystemDataSchema.parse(d),
  ),
  resolveToken: cases(
    [
      ['full', 'color.background', 'dark'], ['full', 'color.card', 'dark'], ['full', 'color.link', 'light'], ['full', 'font.body', 'light'],
      ['full', 'color.nope', 'light'], ['full', 'color.cta-fg', 'sepia'], ['themes3', 'color.a', 'light'], ['themes3', 'color.c', 'light'],
      ['themes3', 'color.foreground', 'dark'], ['themes3', 'color.d', 'light'], ['themes3', 'color.e', 'light'], ['single', 'color.primary', 'light'],
    ],
    (ds, id, theme) => resolveToken(parsed[ds]!, id, theme),
  ),
  tokensCss: cases(Object.keys(parsed).map((k) => [k]), (k) => tokensCss(parsed[k]!)),
  tokensJson: cases(Object.keys(parsed).map((k) => [k]), (k) => tokensJson(parsed[k]!)),
  tokensTailwind: cases(Object.keys(parsed).map((k) => [k]), (k) => tokensTailwind(parsed[k]!)),
  checkDrift: cases([['full', sources], ['themes3', sources], ['empty', sources], ['single', sources.slice(0, 1)], ['full', []]], (k, s) => checkDrift(parsed[k]!, s)),
  parseTokensCss: cases(css.map((c) => [c]), (c) => parseTokensCss(c)),
  applyBudget: cases(
    [
      ['short', 4000, 'hint'], [long, 100, 'Use --path.'], [long, 1, 'h'], ['x'.repeat(1000), 100, 'one line'], [`${'a'.repeat(390)}\n\`\`\`js\n${'b'.repeat(50)}`, 100, 'fence'],
      ['😀'.repeat(300), 100, 'emoji'], [`${'a'.repeat(399)}\nb`, 100, 'edge'], [`${'a'.repeat(398)}\nb`, 100, 'fits'], [`\`\`\`\n${'c'.repeat(500)}\n\`\`\`\n${'d'.repeat(10)}`, 100, 'closed'],
      [`x\r\`\`\`\n${'e'.repeat(500)}`, 100, 'cr fence'],
    ],
    applyBudget,
  ),
  flatLine: cases([['a\nb'], ['\x1b[31mred'], ['x\u2028y\u2029z'], ['tab\there'], [''], ['multi\n\n\r\nlines'], ['c1\u0085\u009fend'], ['del\u007f'], ['ünï ✓ 😀']], flatLine),
  parseAddress: cases(
    [
      ['3f2b8a52'], ['3F2B/9C1D'], ['#node-n1'], ['3f2b#file-src/app.ts:L12-L30'], ['3f2b#sheet-s1!b4'], ['3f2b#sheet-s1!B4:c9'], ['3f2b#node-n1!B4'],
      ['{#card-c2}'], ['3f2b{#card-c2}'], ['  3f2b  '], [''], ['xyz'], ['3f2b:L0'], ['3f2b:L5-L2'], ['3f2b:L3'], ['3f2b:L3-4'], ['3f2b#bad'], ['3f2b#-x'],
      ['3f2b#Kind-x'], ['3f2b//9c1d'], ['abc'], ['3f2b#file-a:L1:L2'], ['3f2b#node-ü'], ['3f2b#file-a!b'], ['3f2b#sheet-s!ABCD1'], ['3f2b#node-a\nb'],
      ['3f2b8a52-aaaa-4bbb-8ccc-000000000001/abcd#card-c2'], ['3f2b-'], ['g000'], ['3f2b#doc-x{#y}'],
    ],
    parseAddress,
  ),
  resolvePrefix: cases(
    [
      ['3F2B8A52-AAAA-4BBB-8CCC-000000000001', []], ['abc', ['abcd']], ['3f2b', ['3f2b8a52-x', '9c1d0000-y']], ['3f2', []],
      ['ab12', ['AB12ff', 'ab12cd', 'ab12ff', 'zz']], ['dead', ['beef']], ['ü000', ['ü0001']],
    ],
    resolvePrefix,
  ),
  rowColToA1: cases([[0, 0], [9, 25], [0, 26], [99, 701], [0, 702], [-1, 0], [0, -1], [1048575, 16383]], rowColToA1),
};

test('shared.json golden fixtures match the shared functions the Rust CLI ports', () => {
  const text = `${JSON.stringify(fixture, null, 2)}\n`;
  if (process.env.UPDATE_FIXTURES === '1') return void writeFileSync(FIXTURE, text);
  let saved = '';
  try {
    saved = readFileSync(FIXTURE, 'utf8');
  } catch {}
  expect(text, 'shared output changed: run UPDATE_FIXTURES=1 pnpm --filter @afa/shared test, then cargo test in packages/cli').toBe(saved);
});
