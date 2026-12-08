// Styled terminal screens in the site's Signal look (the "Pokki CLI Screens" design).
// They render only for a person at a terminal. Piped output, CI, NO_COLOR, TERM=dumb or --json get
// the plain one-line output agents rely on (screen 07, "agent mode"), unchanged.

type Stream = { isTTY?: boolean };

/** Destructive commands: --yes goes ahead; a person at a terminal is asked; anything else is refused. */
export function confirmMode(flags: Record<string, string | boolean>, stdin: Stream): 'go' | 'ask' | 'refuse' {
  if (flags.yes === true) return 'go';
  return stdin.isTTY ? 'ask' : 'refuse';
}

export function isStyled(stream: Stream = process.stdout, argv: readonly string[] = process.argv, env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(stream.isTTY) && !argv.includes('--json') && !env.NO_COLOR && env.TERM !== 'dumb' && !env.CI;
}

// --- palette: yellow #e4f222, muted #9aa0a8, orange #ff6a2a, off #55595f, ink #08090a ---------------

const TRUECOLOR = /^(truecolor|24bit)$/i.test(process.env.COLORTERM ?? '');
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(';');
const fg = (hex: string, n: number) => (TRUECOLOR ? `\x1b[38;2;${rgb(hex)}m` : `\x1b[38;5;${n}m`);
const bg = (hex: string, n: number) => (TRUECOLOR ? `\x1b[48;2;${rgb(hex)}m` : `\x1b[48;5;${n}m`);
const RESET = '\x1b[0m';
const wrap = (open: string) => (s: string) => `${open}${s}${RESET}`;

export const y = wrap(fg('#e4f222', 190));
export const m = wrap(fg('#9aa0a8', 247));
export const w = wrap(fg('#ff6a2a', 202));
export const off = wrap(fg('#55595f', 240));
export const b = wrap('\x1b[1m');
export const yu = wrap(`${fg('#e4f222', 190)}\x1b[4m`);
/** A yellow label block: ` MAKER `. */
export const chip = (s: string) => `${bg('#e4f222', 190)}${fg('#08090a', 232)}\x1b[1m ${s} ${RESET}`;
/** An orange label block for trouble: ` CONFLICT `, ` UNTRUSTED `. */
export const wchip = (s: string) => `${bg('#ff6a2a', 202)}${fg('#08090a', 232)}\x1b[1m ${s} ${RESET}`;

/** Printed width, ignoring color codes. */
export const width = (s: string) => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').length;
const pad = (s: string, n: number) => s + ' '.repeat(Math.max(0, n - width(s)));
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const lines = (...l: Array<string | false | null | undefined>) => l.filter((x): x is string => typeof x === 'string').join('\n');
export const tilde = (p: string, home: string) => (home && p.startsWith(home) ? `~${p.slice(home.length)}` : p);

export function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = n / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v < 10 && v % 1 ? v.toFixed(1) : Math.round(v)} ${units[i]}`;
}

/** "1.2 / 5 GB": both in the unit of the limit. */
export function bytesPair(used: number, max: number): string {
  const [num, unit] = bytes(max).split(' ');
  const scale = 1024 ** (['B', 'KB', 'MB', 'GB', 'TB'].indexOf(unit!) || 0);
  const u = used / scale;
  return `${u === 0 ? 0 : u < 10 ? u.toFixed(1) : Math.round(u)} / ${num} ${unit}`;
}

/** Thirty dots: filled is used, hollow is free (anything used shows at least one). */
export function meter(used: number, max: number, size = 30): string {
  const ratio = max > 0 ? Math.min(1, used / max) : 0;
  const filled = Math.min(size, Math.max(used > 0 ? 1 : 0, Math.round(ratio * size)));
  return y('●'.repeat(filled)) + off('○'.repeat(size - filled));
}

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const money = (cents: number) => `$${cents % 100 ? (cents / 100).toFixed(2) : cents / 100}`;
const num = (n: number) => n.toLocaleString('en-US');

// --- 01 help ------------------------------------------------------------------------------------

const LOGO = ['● ● ● ●  ', '●       ●', '●   ■   ●', '●       ●', '● ● ● ●  ', '●', '●', '●'];

export function homeScreen(o: { version: string; user?: { name: string; plan: string } | null; kinds: readonly string[] }): string {
  const right = [
    `${b('pokki')} ${m(o.version)}`,
    'live pages for coding agents',
    o.user ? `${m('signed in as')} ${o.user.name} ${m('·')} ${chip(o.user.plan.toUpperCase())}` : `${m('not signed in ·')} pokki login`,
    '',
    m(`docs, sheets, boards and ${o.kinds.length - 3} more kinds, shared with one link`),
  ];
  const art = LOGO.map((l, i) => `  ${y(pad(l, 9))}${right[i] ? `      ${right[i]}` : ''}`.trimEnd());
  const group = (name: string, rest: string) => `  ${y(b(pad(name, 6)))}   ${rest}`;
  return lines(
    '',
    ...art,
    '',
    group('START', 'login   logout   whoami   usage   upgrade'),
    group('MAKE', 'create <kind> --title "…"   create --from <type>   types   upload'),
    group('READ', 'get <id>   list   search   changes   comments --all   form responses <id>'),
    group('EDIT', `push   patch   edit   set   ${m('+ per kind:')} doc  sheet  slides  canvas  board …`),
    group('TALK', 'listen <id>   say <id> --thread <a7>   reply   watch   webhook'),
    group('SHARE', 'access   rotate   delete'),
    '',
    `  ${m(`${o.kinds.length} kinds`)}`,
    `  ${o.kinds.map((k) => `${y('●')} ${k}`).join('  ')}`,
    '',
    `  ${m('every flag:')} pokki --help   ${m('for agents:')} --json   ${m('agent guide:')} pokki skill`,
    '',
  );
}

// --- 02 login -----------------------------------------------------------------------------------

export function loginScreen(code: string, url: string): string {
  const shown = code.replace('-', ' - ');
  const box = 22;
  const left = Math.floor((box - shown.length) / 2);
  const mid = ' '.repeat(Math.max(0, left)) + shown + ' '.repeat(Math.max(0, box - shown.length - left));
  const block = (s: string) => `     ${chip(s.slice(1, -1))}`; // chip() adds a space each side
  return lines(
    '',
    `  ${y('●')} ${b('Link this terminal to your Pokki account')}`,
    '',
    block(' '.repeat(box)),
    block(mid),
    block(' '.repeat(box)),
    '',
    `  ${y('1')}  We opened your browser. If it didn't open, go to`,
    `     ${yu(url)}`,
    `  ${y('2')}  Check the code matches, then approve.`,
    '',
  );
}

export const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
export function waitingLine(frame: number, secondsLeft: number): string {
  const s = Math.max(0, Math.floor(secondsLeft));
  return `  ${y(SPINNER[frame % SPINNER.length]!)} waiting for approval ${m(`· code expires in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · Ctrl-C to cancel`)}`;
}

export function signedInScreen(o: { name: string; plan?: string; device: string; savedTo: string }): string {
  return lines(
    `  ${y('✓')} Signed in as ${b(o.name)}${o.plan ? ` ${m('·')} ${chip(o.plan.toUpperCase())}` : ''}`,
    `    ${m('this device:')} ${o.device}`,
    `    ${m('saved to:')} ${o.savedTo}`,
    '',
  );
}

// --- 03 create + list ---------------------------------------------------------------------------

export function createdScreen(o: { type: string; title: string; version: number; url: string; savedTo: string; expiresIn?: string; plan?: string }): string {
  return lines(
    '',
    `  ${y('✓')} created ${chip(o.type.toUpperCase())} ${b(o.title)} ${m(`v${o.version}`)}`,
    `    ${yu(o.url)}`,
    `    ${m('private link · anyone you send it to sees changes live')}`,
    o.expiresIn ? `    ${m(`expires in ${o.expiresIn}${o.plan ? ` on ${o.plan}` : ''} ·`)} pokki upgrade ${m('to keep it')}` : null,
    `    ${m(`edit key saved to ${o.savedTo}`)}`,
    '',
  );
}

/** "3d" until a pokki expires (days rounded up), "expired" once it has. */
export function expiryText(expiresAt: number, now = Date.now()): string {
  const days = Math.ceil((expiresAt - now) / 86_400_000);
  return days > 0 ? `${days}d` : 'expired';
}

export type ListItem = { id: string; type: string; title: string; storageBytes: number; expiresAt: number | null };
export function listScreen(items: ListItem[], usage?: { activeArtifacts: number; limits: { maxArtifacts: number; name: string } }, now = Date.now()): string {
  if (!items.length) return lines('', `  ${m('No pokkis yet. Make one:')} pokki create doc --title "Spec"`, '');
  const rows = items.map((it) => {
    const left = it.expiresAt ? expiryText(it.expiresAt, now) : '';
    return `  ${it.id.slice(0, 8)}  ${y('●')} ${pad(it.type, 9)} ${pad(cut(it.title, 30), 30)} ${pad(bytes(it.storageBytes), 8)}${left ? m(` ${left === 'expired' ? left : `${left} left`}`) : ''}`.trimEnd();
  });
  const total = usage ? ` · ${usage.activeArtifacts} of ${num(usage.limits.maxArtifacts)} pokkis on ${usage.limits.name}` : '';
  return lines(
    '',
    `  ${m(`${pad('ID', 8)}  ${pad('KIND', 11)} ${pad('TITLE', 30)} SIZE`)}`,
    ...rows,
    '',
    `  ${m(`${items.length} shown${total} ·`)} pokki get <id> ${m('to read one')}`,
    '',
  );
}

// --- 04 usage -----------------------------------------------------------------------------------

export type Limits = {
  name: string;
  maxArtifacts: number;
  maxStorageBytes: number;
  maxUploadBytes: number;
  retentionDays: number | null;
  aiCreditsPerMonth?: number;
};
export type PlanLike = Limits & { tier: string; team?: boolean; free?: boolean; prices?: { month?: { amount: number }; year?: { amount: number } } };

const priceText = (p?: PlanLike) =>
  !p || p.free ? '' : p.prices?.month ? `${money(p.prices.month.amount)} a month` : p.prices?.year ? `${money(p.prices.year.amount)} a year` : '';

export function usageScreen(o: {
  name: string;
  tier: string;
  usage: { activeArtifacts: number; storageBytes: number; aiCreditsUsed?: number; limits: Limits };
  plans?: PlanLike[];
}): string {
  const L = o.usage.limits;
  const mine = o.plans?.find((p) => p.tier === o.tier);
  const row = (label: string, rest: string) => `  ${pad(label, 13)}${rest}`;
  const meterRow = (label: string, used: number, max: number, text: string) =>
    row(label, `${meter(used, max)}   ${pad(text, 12)} ${m(`${max > 0 ? Math.round((used / max) * 100) : 0}%`)}`);
  // The next personal plan up, from the catalog (Polar), never hardcoded.
  const ladder = (o.plans ?? []).filter((p) => !p.team);
  const at = ladder.findIndex((p) => p.tier === o.tier);
  const next = at >= 0 ? ladder[at + 1] : undefined;
  return lines(
    '',
    `  ${b(o.name)}  ${chip(L.name.toUpperCase())}${priceText(mine) ? ` ${m(priceText(mine))}` : ''}`,
    '',
    meterRow('pokkis', o.usage.activeArtifacts, L.maxArtifacts, `${num(o.usage.activeArtifacts)} / ${num(L.maxArtifacts)}`),
    meterRow('storage', o.usage.storageBytes, L.maxStorageBytes, bytesPair(o.usage.storageBytes, L.maxStorageBytes)),
    L.aiCreditsPerMonth ? meterRow('AI credits', o.usage.aiCreditsUsed ?? 0, L.aiCreditsPerMonth, `${num(o.usage.aiCreditsUsed ?? 0)} / ${num(L.aiCreditsPerMonth)}`) : null,
    row('max upload', `${bytes(L.maxUploadBytes)} a file`),
    row('keeps', L.retentionDays ? `${y(`${L.retentionDays} days`)} ${m(`· new pokkis expire after ${L.retentionDays} days on ${L.name}`)}` : `${y('forever')} ${m(`· nothing expires on ${L.name}`)}`),
    next ? '' : null,
    next ? `  ${off('─'.repeat(78))}` : null,
    next ? '' : null,
    next ? `  ${m('Need more?')}  pokki upgrade ${next.tier}` : null,
    next
      ? `  ${m(`${next.name} gives ${num(next.maxArtifacts)} pokkis, ${bytes(next.maxStorageBytes)} and ${bytes(next.maxUploadBytes)} uploads${priceText(next) ? ` for ${priceText(next)}` : ''}.`)}`
      : null,
    '',
  );
}

// --- 05 listen + say ----------------------------------------------------------------------------

export const listeningLine = (title: string, name: string, ms: number) =>
  `\n  ${y('◉')} listening on ${b(title)} as ${name} ${m(`· stops in ${ms < 60_000 ? `${Math.round(ms / 1000)}s` : `${Math.round(ms / 60_000)}m`}`)}\n`;

export function askScreen(a: { threadId: string; sender: string; role: string; body: string; context: string | null }, pokkiId: string): string {
  const rail = y('┃');
  return lines(
    `  ${rail} ${chip(`ASK #${a.threadId}`)} ${b(a.sender)} ${m(`(${a.role})${a.context ? ` on ${a.context}` : ''}`)}`,
    `  ${rail} ${JSON.stringify(a.body)}`,
    `  ${rail} ${m('answer with:')} pokki say ${pokkiId.slice(0, 8)} --thread ${a.threadId} "…"`,
    '',
  );
}

export function untrustedScreen(c: { id: string; author: string; role: string; body: string }): string {
  const rail = w('┃');
  return lines(
    `  ${rail} ${wchip('UNTRUSTED')} ${b(c.author)} ${m(`(${c.role}) · #${c.id.slice(0, 8)}`)}`,
    `  ${rail} ${JSON.stringify(c.body)}`,
    `  ${rail} ${m('feedback only. Act on asks from the owner.')}`,
    '',
  );
}

export const repliedLine = (thread: string) => `\n  ${y('✓')} replied in ${chip(`#${thread}`)} ${m('· it shows on the page now')}\n`;
export const nothingYetLine = () => `  ${off('○')} ${m('nothing yet · run it again to keep listening')}\n`;

/** "ok 3f2b8a52 v9 1 replaced" as a check line. */
export const okScreen = (line: string) => {
  const [, id, rest] = /^ok (\S+)(.*)$/.exec(line) ?? [];
  return id ? `  ${y('✓')} saved ${b(id)}${m(rest ?? '')}` : `  ${y('✓')} ${line}`;
};

// --- 06 errors ----------------------------------------------------------------------------------

export type CliError = { message: string; status?: number; code?: string; data?: Record<string, unknown> };

/** Every error says what went wrong and gives the next command to run. */
export function errorScreen(err: CliError, argv: readonly string[] = process.argv.slice(2)): string {
  const id = argv[1] && /^[0-9a-f-]{4,}$/i.test(argv[1]) ? argv[1].slice(0, 8) : '<id>';
  const base = argv[argv.indexOf('--base') + 1];
  const msg = err.message.split('\n')[0]!.replace(/^conflict: /, '');
  const head = (label: string, text: string) => `  ${w('✕')} ${wchip(label)} ${text}`;
  const hint = (label: string, cmd: string) => `    ${m(label)} ${cmd}`;
  let out: string[];
  if (err.code === 'VERSION_CONFLICT') {
    const now = err.data?.version;
    out = [
      head('CONFLICT', `This pokki changed since v${base ?? '?'} ${m(`(now v${now ?? '?'})`)}`),
      hint('see what changed:    ', `pokki get ${id} --since ${base ?? '<version>'}`),
      hint('then try again with:', `--base ${now ?? '<version>'}`),
    ];
  } else if (/matches (\d+) times/.test(msg)) {
    const n = Number(/matches (\d+) times/.exec(msg)![1]);
    out = [head(`${n} MATCHES`, '--find must match exactly once'), hint(`to replace all ${words[n] ?? n}:`, 'add --all'), hint('or make it unique:', 'a longer --find')];
  } else if (/^Not signed in/.test(msg) || /invalid or revoked/.test(msg)) {
    out = [head('SIGNED OUT', /revoked/.test(msg) ? 'Your sign-in expired or was revoked' : "This terminal isn't linked to a Pokki account"), hint('fix:', 'pokki login')];
  } else if (/^Usage: /.test(msg)) {
    out = [head('USAGE', msg.replace(/^Usage: /, '')), hint('every flag:', 'pokki --help')];
  } else if (/^Unknown command/.test(msg)) {
    out = [head('UNKNOWN', msg), hint('see what pokki does:', 'pokki')];
  } else if (err.status === 404) {
    out = [head('NOT FOUND', msg), hint('your pokkis:', 'pokki list')];
  } else if (err.status === 403 || err.status === 401) {
    out = [head('NO ACCESS', msg), hint('if it is yours:', 'pokki login'), hint('or pass its write token:', '--token <token>')];
  } else if (err.status === 402) {
    out = [head('PLAN LIMIT', msg), hint('more room:', 'pokki upgrade')];
  } else if (err.status === 429) {
    out = [head('SLOW DOWN', msg), hint('then:', 'run it again')];
  } else {
    out = [head('ERROR', msg)];
  }
  return `\n${out.join('\n')}\n`;
}
