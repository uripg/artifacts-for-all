// One address format for reads and writes:
//   <id>[/<child id>…][#<kind>-<key>][!<cell>][:L<start>[-L<end>]]
// e.g. 3f2b8a52, 3f2b/9c1d, #node-n1, 3f2b#file-src/app.ts:L12-L30, 3f2b#sheet-s1!B4.
// Ids may be 4+ character prefixes; only the CLI resolves them (among the caller's own pokkis).
export interface PokkiAddress {
  ids: string[];
  anchor?: { kind: string; key: string };
  cell?: string;
  lines?: { start: number; end: number };
}

const ID_SEGMENT = /^[0-9a-f][0-9a-f-]{3,35}$/;

export function parseAddress(input: string): PokkiAddress {
  // Agent-view addresses come wrapped as {#kind-key}.
  let rest = input.trim().replace(/\{(#[^}]*)\}/, '$1');
  const out: PokkiAddress = { ids: [] };
  const lines = rest.match(/:L(\d+)(?:-L?(\d+))?$/);
  if (lines) {
    const start = Number(lines[1]);
    const end = lines[2] ? Number(lines[2]) : start;
    if (start < 1 || end < start) throw new Error(`Bad line range in "${input}"`);
    out.lines = { start, end };
    rest = rest.slice(0, lines.index);
  }
  const hash = rest.indexOf('#');
  const path = hash < 0 ? rest : rest.slice(0, hash);
  if (hash >= 0) {
    let frag = rest.slice(hash + 1);
    const cell = frag.match(/!([A-Za-z]{1,3}\d{1,7}(?::[A-Za-z]{1,3}\d{1,7})?)$/);
    if (cell) {
      out.cell = cell[1]!.toUpperCase();
      frag = frag.slice(0, cell.index);
    }
    const m = frag.match(/^([a-z]+)-(.+)$/);
    if (!m) throw new Error(`Bad anchor "#${frag}" in "${input}" (expected #kind-key, e.g. #node-n1)`);
    out.anchor = { kind: m[1]!, key: m[2]! };
    if (out.cell && out.anchor.kind !== 'sheet') throw new Error(`A cell (!${out.cell}) needs a #sheet- anchor`);
  }
  if (path) {
    for (const seg of path.split('/')) {
      const id = seg.toLowerCase();
      if (!ID_SEGMENT.test(id)) throw new Error(`Bad pokki id "${seg}" in "${input}" (a full id or its first 4+ characters)`);
      out.ids.push(id);
    }
  }
  if (!out.ids.length && !out.anchor) throw new Error(`Empty address "${input}"`);
  return out;
}

export function formatAddress(a: PokkiAddress): string {
  const lines = a.lines ? `:L${a.lines.start}${a.lines.end !== a.lines.start ? `-L${a.lines.end}` : ''}` : '';
  return `${a.ids.join('/')}${a.anchor ? `#${a.anchor.kind}-${a.anchor.key}` : ''}${a.cell ? `!${a.cell}` : ''}${lines}`;
}

// A full id passes through; a prefix must match exactly one candidate.
export function resolvePrefix(
  token: string,
  candidates: Iterable<string>,
): { id: string } | { error: string; matches: string[] } {
  const t = token.toLowerCase();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(t)) return { id: t };
  if (t.length < 4) return { error: `"${token}" is too short: use 4 or more characters of the id`, matches: [] };
  const matches = [...new Set([...candidates].map((c) => c.toLowerCase()))].filter((c) => c.startsWith(t)).sort();
  if (matches.length === 1) return { id: matches[0]! };
  if (!matches.length) {
    return { error: `No pokki of yours starts with "${token}" (prefixes resolve only among your own pokkis; use the full id)`, matches };
  }
  return { error: `"${token}" matches ${matches.length} pokkis; use more characters`, matches };
}
