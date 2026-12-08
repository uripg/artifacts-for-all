import { CSS_COLOR_RE, type DesignSystemData, type DesignToken, type DesignTokenType } from './types.js';

// --- reading tokens -----------------------------------------------------------------------------

/** "color.cta" → "--color-cta". */
export const cssVarName = (id: string) => `--${id.replace(/\./g, '-')}`;

/** Foundations a token belongs to, from its type or its id's first segment. */
export function tokenGroup(t: Pick<DesignToken, 'id' | 'type'>): 'Color' | 'Type' | 'Space' | 'Radius' | 'Motion' | 'Other' {
  const head = t.id.split('.')[0];
  if (t.type === 'color' || head === 'color') return 'Color';
  if (t.type === 'fontFamily' || t.type === 'fontWeight' || head === 'font' || head === 'text' || head === 'leading') return 'Type';
  if (head === 'space' || head === 'spacing' || head === 'size') return 'Space';
  if (head === 'radius') return 'Radius';
  if (t.type === 'duration' || t.type === 'cubicBezier' || head === 'motion' || head === 'ease') return 'Motion';
  return 'Other';
}
export const TOKEN_GROUPS = ['Color', 'Type', 'Space', 'Radius', 'Motion', 'Other'] as const;

/** The raw value of a token in a theme (the first theme's, or the single value, when it has none). */
function ownValue(ds: DesignSystemData, t: DesignToken, theme: string): string | undefined {
  if (t.value === undefined) return undefined;
  if (typeof t.value === 'string') return t.value;
  return t.value[theme] ?? t.value[ds.themes[0] ?? 'light'] ?? Object.values(t.value)[0];
}

/** A token's value in a theme, following aliases (a cycle or a missing target gives undefined). */
export function resolveToken(ds: DesignSystemData, id: string, theme: string): string | undefined {
  const byId = new Map(ds.tokens.map((t) => [t.id, t]));
  let t = byId.get(id);
  for (let hops = 0; t && hops < 16; hops++) {
    if (t.alias === undefined) return ownValue(ds, t, theme);
    t = byId.get(t.alias);
  }
  return undefined;
}

/** The resolved type of a token (an alias takes its target's). */
export function tokenType(ds: DesignSystemData, t: DesignToken): DesignTokenType | undefined {
  const byId = new Map(ds.tokens.map((x) => [x.id, x]));
  let cur: DesignToken | undefined = t;
  for (let hops = 0; cur && hops < 16; hops++) {
    if (cur.type) return cur.type;
    cur = cur.alias ? byId.get(cur.alias) : undefined;
  }
  return undefined;
}

// --- exports ------------------------------------------------------------------------------------

function cssBlock(ds: DesignSystemData, theme: string, only?: (t: DesignToken) => boolean): string {
  return ds.tokens
    .filter((t) => !only || only(t))
    .map((t) => `  ${cssVarName(t.id)}: ${t.alias ? `var(${cssVarName(t.alias)})` : ownValue(ds, t, theme)};`)
    .join('\n');
}

/** :root holds the first theme; each other theme overrides only the tokens that differ, under .theme and [data-theme]. */
export function tokensCss(ds: DesignSystemData): string {
  const [first = 'light', ...rest] = ds.themes;
  const out = [`:root {\n${cssBlock(ds, first)}\n}`];
  for (const theme of rest) {
    const differs = (t: DesignToken) => typeof t.value === 'object' && t.value !== null && t.value[theme] !== undefined && t.value[theme] !== ownValue(ds, t, first);
    const body = cssBlock(ds, theme, differs);
    if (body) out.push(`.${theme}, [data-theme="${theme}"] {\n${body}\n}`);
  }
  return `${out.join('\n')}\n`;
}

const TAILWIND_KEYS: Record<string, string> = { Color: 'colors', Space: 'spacing', Radius: 'borderRadius', Motion: 'transitionDuration' };

/** A Tailwind theme.extend that points at the CSS variables, so themes keep working. */
export function tokensTailwind(ds: DesignSystemData): string {
  const extend: Record<string, Record<string, string>> = {};
  for (const t of ds.tokens) {
    const group = tokenGroup(t);
    const type = tokenType(ds, t);
    const key =
      type === 'fontFamily' ? 'fontFamily' : type === 'cubicBezier' ? 'transitionTimingFunction' : group === 'Type' ? 'fontSize' : TAILWIND_KEYS[group];
    if (!key) continue;
    const name = t.id.split('.').slice(1).join('-');
    (extend[key] ??= {})[name] = `var(${cssVarName(t.id)})`;
  }
  return `/** @type {import('tailwindcss').Config} */\nexport default {\n  theme: {\n    extend: ${JSON.stringify(extend, null, 2).replace(/\n/g, '\n    ')},\n  },\n};\n`;
}

/** W3C Design Tokens (DTCG) JSON: nested groups, $type and $value; other themes under $extensions. */
export function tokensJson(ds: DesignSystemData): string {
  const root: Record<string, unknown> = {};
  const [first = 'light', ...rest] = ds.themes;
  for (const t of ds.tokens) {
    const path = t.id.split('.');
    let node = root;
    for (const seg of path.slice(0, -1)) node = (node[seg] ??= {}) as Record<string, unknown>;
    const entry: Record<string, unknown> = {};
    const type = tokenType(ds, t);
    if (type) entry.$type = type;
    entry.$value = t.alias ? `{${t.alias}}` : ownValue(ds, t, first);
    if (t.value && typeof t.value === 'object') {
      const themes = Object.fromEntries(rest.filter((th) => (t.value as Record<string, string>)[th] !== undefined).map((th) => [th, (t.value as Record<string, string>)[th]]));
      if (Object.keys(themes).length) entry.$extensions = { 'me.pokki.themes': themes };
    }
    if (t.description) entry.$description = t.description;
    node[path[path.length - 1]!] = entry;
  }
  return `${JSON.stringify(root, null, 2)}\n`;
}

// --- contrast -----------------------------------------------------------------------------------

/** #rgb, #rgba, #rrggbb or #rrggbbaa as [r, g, b] 0-255; null for anything else. */
export function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1]!.length <= 4 ? [...m[1]!.slice(0, 3)].map((c) => c + c).join('') : m[1]!.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

const luminance = ([r, g, b]: [number, number, number]) => {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};

/** WCAG 2 contrast ratio of two hex colors, 1 to 21; null when either is not hex. */
export function contrastRatio(a: string, b: string): number | null {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  if (!x || !y) return null;
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export type ContrastCheck = { fg: string; bg: string; ratio: number; level: 'AAA' | 'AA' | 'AA large' | 'fail' };

/** Text pairs by convention: foreground on background, muted on card and background, and each X-fg on X. */
export function contrastChecks(ds: DesignSystemData, theme: string): ContrastCheck[] {
  const ids = new Set(ds.tokens.map((t) => t.id));
  const pairs: Array<[string, string]> = [];
  const add = (fg: string, bg: string) => ids.has(fg) && ids.has(bg) && pairs.push([fg, bg]);
  add('color.foreground', 'color.background');
  add('color.muted', 'color.card');
  add('color.muted', 'color.background');
  add('color.foreground', 'color.card');
  for (const t of ds.tokens) if (t.id.endsWith('-fg')) add(t.id, t.id.slice(0, -3));
  const out: ContrastCheck[] = [];
  for (const [fg, bg] of pairs) {
    const ratio = contrastRatio(resolveToken(ds, fg, theme) ?? '', resolveToken(ds, bg, theme) ?? '');
    if (ratio === null) continue;
    const level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : 'fail';
    out.push({ fg, bg, ratio: Math.round(ratio * 100) / 100, level });
  }
  return out;
}

// --- importing tokens.css -----------------------------------------------------------------------

function inferType(name: string, value: string): DesignTokenType | undefined {
  const v = value.trim();
  if (CSS_COLOR_RE.test(v)) return 'color';
  if (/^font-?weight|^weight/.test(name) || /^[1-9]00$/.test(v)) return 'fontWeight';
  if (/^font/.test(name) && /[a-z'"]/i.test(v)) return 'fontFamily';
  if (/^-?[\d.]+m?s$/.test(v)) return 'duration';
  if (/^cubic-bezier\(/.test(v)) return 'cubicBezier';
  if (/^-?[\d.]+(px|rem|em|%|vh|vw)$/.test(v)) return 'dimension';
  if (/^-?[\d.]+$/.test(v)) return 'number';
  if (/^shadow/.test(name)) return 'shadow';
  return undefined;
}

/** "--color-cta" → "color.cta" (the first dash becomes the group dot). */
const tokenIdOf = (prop: string) => {
  const name = prop.replace(/^--/, '').toLowerCase();
  const i = name.indexOf('-');
  return i > 0 ? `${name.slice(0, i)}.${name.slice(i + 1)}` : `token.${name}`;
};

/**
 * Tokens from a tokens.css: custom properties in :root are the first theme; a .name, [data-theme=name]
 * or prefers-color-scheme: dark block gives that theme's values. var(--x) values become aliases.
 */
export function parseTokensCss(css: string): Pick<DesignSystemData, 'themes' | 'tokens'> {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const themes = ['light'];
  const values = new Map<string, Record<string, string>>();
  const order: string[] = [];
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let darkMedia = false;
  for (let m = blockRe.exec(clean); m; m = blockRe.exec(clean)) {
    const selector = m[1]!.trim();
    if (/prefers-color-scheme:\s*dark/.test(clean.slice(Math.max(0, m.index - 80), m.index + selector.length))) darkMedia = true;
    let theme: string | null = null;
    if (/:root|^html$/.test(selector) && !darkMedia) theme = 'light';
    else {
      const named = /(?:\.([a-z][a-z0-9-]*)|\[data-theme=["']?([a-z][a-z0-9-]*)["']?\])/.exec(selector);
      theme = named ? (named[1] ?? named[2]!) : darkMedia ? 'dark' : null;
    }
    darkMedia = false;
    if (!theme) continue;
    if (!themes.includes(theme)) themes.push(theme);
    for (const decl of m[2]!.split(';')) {
      const d = /^\s*(--[a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/i.exec(decl);
      if (!d) continue;
      const id = tokenIdOf(d[1]!);
      if (!values.has(id)) {
        values.set(id, {});
        order.push(id);
      }
      values.get(id)![theme] = d[2]!;
    }
  }
  const valid = /^[a-z][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/;
  const tokens: DesignToken[] = [];
  for (const id of order) {
    if (!valid.test(id)) continue;
    const per = values.get(id)!;
    const first = per.light ?? Object.values(per)[0]!;
    const alias = /^var\((--[a-z0-9-]+)\)$/i.exec(first);
    if (alias && Object.keys(per).length === 1) {
      tokens.push({ id, alias: tokenIdOf(alias[1]!) });
      continue;
    }
    const distinct = new Set(Object.values(per));
    const value = distinct.size === 1 ? first : per;
    tokens.push({ id, type: inferType(id.replace('.', '-'), first), value });
  }
  return { themes, tokens };
}

// --- drift --------------------------------------------------------------------------------------

export type DriftReport = {
  offColors: Array<{ value: string; count: number; nearest?: string; distance?: number }>;
  offFonts: string[];
  contrast: Array<ContrastCheck & { theme: string }>;
};

/** Colors and fonts used in a pokki's HTML/CSS that the system does not define, and contrast pairs under AA. */
export function checkDrift(ds: DesignSystemData, sources: string[]): DriftReport {
  const palette: Array<{ id: string; rgb: [number, number, number]; hex: string }> = [];
  for (const t of ds.tokens) {
    for (const theme of ds.themes) {
      const v = resolveToken(ds, t.id, theme);
      const rgb = v ? hexToRgb(v) : null;
      if (rgb) palette.push({ id: t.id, rgb, hex: v!.toLowerCase() });
    }
  }
  const known = new Set(palette.map((p) => p.hex));
  const counts = new Map<string, number>();
  const fonts = new Set<string>();
  for (const src of sources) {
    for (const m of src.matchAll(/#[0-9a-f]{3,8}\b/gi)) {
      const hex = m[0].toLowerCase();
      if (hexToRgb(hex) && !known.has(hex)) counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
    for (const m of src.matchAll(/font-family\s*:\s*([^;}\n]+)/gi)) {
      const first = m[1]!.split(',')[0]!.trim();
      // A quoted name runs to its closing quote; a bare one stops at any quote (the end of a style="" attribute).
      const family = /^['"]/.test(first) ? first.slice(1).split(first[0]!)[0]!.trim() : first.split(/['"]/)[0]!.trim();
      if (family && !family.startsWith('var(')) fonts.add(family);
    }
  }
  const familyTokens = ds.tokens
    .map((t) => (tokenType(ds, t) === 'fontFamily' ? resolveToken(ds, t.id, ds.themes[0]!) : undefined))
    .filter((v): v is string => Boolean(v))
    .flatMap((v) => v.split(',').map((f) => f.trim().replace(/^['"]|['"]$/g, '').toLowerCase()));
  const offColors = [...counts].map(([value, count]) => {
    const rgb = hexToRgb(value)!;
    let best: { id: string; d: number } | undefined;
    for (const p of palette) {
      const d = Math.hypot(rgb[0] - p.rgb[0], rgb[1] - p.rgb[1], rgb[2] - p.rgb[2]);
      if (!best || d < best.d) best = { id: p.id, d };
    }
    return { value, count, nearest: best?.id, distance: best ? Math.round(best.d) : undefined };
  });
  return {
    offColors: offColors.sort((a, b) => b.count - a.count),
    offFonts: [...fonts].filter((f) => !familyTokens.includes(f.toLowerCase())),
    contrast: ds.themes.flatMap((theme) => contrastChecks(ds, theme).filter((c) => c.level !== 'AAA' && c.level !== 'AA').map((c) => ({ ...c, theme }))),
  };
}
