import type { SceneSpec } from './engine';

// Five product scenes, 16:9, laid out in cqw (1cqw = 1% of the stage width, so the stage is 100 x 56.25).
// Pokki figures are measured (scripts/bench-tokens.mjs, scripts/bench-scale.mjs; tokens ~ bytes / 4).
// Claude artifact figures were measured the same way through the artifact tools on 2026-12-09 (apps/docs/vs-claude-artifacts.md).
const P = (x: number, y: number, w: number, h?: number) => 'left:' + x + 'cqw;top:' + y + 'cqw;width:' + w + 'cqw;' + (h === undefined ? '' : 'height:' + h + 'cqw;');
const A = (st: string, inner = '', cls = '', attrs = '') => '<div class="a ' + cls + '" style="' + st + '" ' + attrs + '>' + inner + '</div>';
const win = (st: string, title: string, body: string, attrs = '') =>
  A(st, '<div class="bar"><i></i><i></i><i></i><span>' + title + '</span></div>' + body, 'win', attrs);
const head = (n: string, label: string, title: string) =>
  A(P(3.5, 3, 60), n + ' · ' + label, 'head') + A(P(3.5, 6.2, 93), title, 'ttl');
const typed = (text: string, at: number, speed = 30) => '<span data-type="' + text.replace(/"/g, '&quot;') + '" data-at="' + at + '" data-speed="' + speed + '"></span>';
const PS = '<span class="ps">$</span> ';
const FOOT = (s: string) => A(P(3.5, 51.6, 93), s, 'note');
// A counter climbs from 0 to its value between two moments: data-count="from,to,value".
const count = (st: string, from: number, to: number, value: number, cls: string) =>
  A(st, '0', 'num ' + cls, 'data-count="' + from + ',' + to + ',' + value + '" data-at="' + from + '" data-fx="fade"');
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const TK_MD = 653;
const TK_HTML = 834;
const TK_EDIT = 29; // pokki patch, with its answer
const TK_EDIT_CLAUDE = 275; // edit_version, with its answer
const RATIO = Math.round(TK_EDIT_CLAUDE / TK_EDIT);
const TK_PAGE_CLAUDE = 142268; // a 1,000-section page, read in six parts


const hk = (st: string, inner: string, at: number, until?: number, cls = '') =>
  A(st, inner, 'hk ' + cls, 'data-at="' + at + '"' + (until === undefined ? '' : ' data-until="' + until + '"') + ' data-fx="rise"');
const manifesto: SceneSpec = {
  id: 'manifesto',
  duration: 15,
  poster: 14,
  html:
    A(P(3.5, 3, 93), 'POKKI · OPEN-SOURCE ARTIFACTS FOR ANY CODING AGENT', 'head') +
    hk(P(3.5, 15, 93), 'Artifacts are <em>great</em>.', 0.3, 6.6) +
    hk(P(3.5, 27, 93), '<span class="stk">vendor lock-in<i data-prog="3.9,4.6"></i></span> is not.', 2.7, 6.6) +
    hk(P(3.5, 17, 93), 'Any coding agent.', 6.4, 9, '') +
    A(P(3.5, 31, 93), ['Claude Code', 'Codex', 'Cursor', 'OpenCode', 'Antigravity'].map((n) => '<span class="chip">' + n + '</span>').join(' '), '', 'data-at="7.3" data-until="9" data-fx="rise"') +
    hk(P(3.5, 17, 93), 'Fully <em>open source</em>.', 8.8, 11.4) +
    A(P(3.5, 31, 93), '<span class="tag lime">MIT licensed</span> <span class="tag">self-host it</span> <span class="tag">github.com/uripg/artifacts-for-all</span>', '', 'data-at="9.7" data-until="11.4" data-fx="rise"') +
    hk(P(3.5, 17, 93), '<em>Efficiency</em> first.', 11.2, 13.4) +
    A(P(3.5, 31, 93), '<span class="tag lime">' + TK_EDIT + ' tokens</span> <span class="tag">to change a line</span> <span class="tag lime">46 tokens</span> <span class="tag">to ask a 1,000-page canvas what it is</span>', '', 'data-at="12" data-until="13.4" data-fx="rise"') +
    ['Artifacts are great. <em>Lock-in isn\'t.</em>', 'Any coding agent.', 'Fully open source.', '<em>Efficiency</em> first.']
      .map((t, i) => hk(P(3.5, 12 + i * 8.6, 93), t, 13.2 + i * 0.25, undefined, 'sm')).join('') +
    A(P(3.5, 48, 60), '<span class="tag lime">pokki.me</span>', '', 'data-at="14"'),
};

const AGENTS = ['Claude Code', 'Codex', 'Cursor', 'OpenCode', 'Antigravity'];
const OUTS = ['MIT licensed', 'Self-hostable', 'Reads as Markdown'];
const openness: SceneSpec = {
  id: 'openness',
  duration: 11,
  poster: 10,
  html:
    head('01', 'NO LOCK-IN', 'Any agent in. <em>No lock-in</em>.') +
    A('right:3.5cqw;top:3.6cqw;', '<span class="tag">Claude artifact: lives on claude.ai</span>', '', 'data-at="0.3" data-fx="fade"') +
    '<svg class="lines" viewBox="0 0 100 56.25">' +
    AGENTS.map((_, i) => '<path pathLength="100" data-prog="' + (1.2 + i * 0.25) + ',' + (1.9 + i * 0.25) + '" d="M27.5 ' + (19.3 + i * 6.2).toFixed(1) + ' C 35 ' + (19.3 + i * 6.2).toFixed(1) + ' 36 31.5 43 31.5"/>').join('') +
    OUTS.map((_, i) => '<path pathLength="100" data-prog="' + (3.6 + i * 0.3) + ',' + (4.3 + i * 0.3) + '" d="M70 31.5 C 73 31.5 74 ' + (21.8 + i * 9).toFixed(1) + ' 77 ' + (21.8 + i * 9).toFixed(1) + '"/>').join('') +
    '</svg>' +
    AGENTS.map((n, i) => A(P(3.5, 17.5 + i * 6.2, 24), n, 'chip fix', 'data-at="' + (0.4 + i * 0.25) + '" data-fx="left"')).join('') +
    win(P(43, 21, 27, 21), 'pokki.me/p/3f2b8a52',
      '<div class="doc" style="gap:1cqw;padding:1.6cqw 1.8cqw"><div class="h" style="font-size:2.2cqw">Q3 launch plan</div>' +
      ['92%', '70%', '84%', '56%'].map((w) => '<div style="height:1.2cqw;border-radius:1cqw;background:#2e3137;width:' + w + '"></div>').join('') + '</div>', 'data-at="2.4" data-fx="pop"') +
    OUTS.map((n, i) => A(P(77, 20 + i * 9, 19.5), n, 'chip fix', 'data-at="' + (4 + i * 0.3) + '" data-fx="right"' + (i === 0 ? ' style="background:var(--pm-lime);color:#08090a;border-color:var(--pm-lime);font-weight:700"' : ''))).join('') +
    A(P(3.5, 48, 93), '<span class="tag lime">github.com/uripg/artifacts-for-all</span> <span class="tag">your own Cloudflare account, your own data</span>', '', 'data-at="7"'),
};

const deep: SceneSpec = {
  id: 'deep',
  duration: 10.5,
  poster: 9.6,
  html:
    head('02', 'DEEP CANVASES', 'A canvas <em>1,000 pages</em> deep.') +
    win(P(3.5, 17, 42, 32), 'Claude artifact · one HTML page',
      A('left:2cqw;top:5.5cqw;right:2cqw;height:10.5cqw;', '', 'dots', 'data-prog="0.4,3.6"') +
      count('left:2cqw;top:17.4cqw;font-size:5.4cqw;color:#b4b8bf;', 0.4, 4.6, TK_PAGE_CLAUDE, '') +
      A('left:2cqw;top:24.6cqw;', 'tokens to read it all', 'vs', 'data-at="1"') +
      A('left:2cqw;top:27.6cqw;', 'Six reads of about 25,000 tokens each', 'vs', 'data-at="4.8"')) +
    win(P(50.5, 17, 46, 32), 'Pokki · agent', '<div class="term" style="font-size:1.35cqw;line-height:1.5;padding:1.4cqw 1.6cqw;">' +
      [['pokki get 4dab9184 --card', '46', 0.5, 1.5], ['pokki search 4dab9184 "invoice disputes"', '497', 2.0, 3.6], ['pokki changes 4dab9184 --since 3014', '112', 4.0, 5.3], ['pokki get 4dab9184', '4,150', 5.7, 6.5]]
        .map(([c, k, at, kat]) => '<div class="ln sp" style="height:3.8cqw;"><span>' + PS + typed(String(c), Number(at), 34) + '</span><span class="tok" data-at="' + kat + '" data-fx="pop">' + k + ' tok</span></div>').join('') +
      '</div>' + A('left:1.6cqw;right:1.6cqw;bottom:1.6cqw;', 'Always under a token budget', 'tag lime', 'data-at="7.4" style="justify-content:center;"')) +
    FOOT('Both measured (tokens ≈ bytes ÷ 4). Claude artifact: one page of 1,000 sections, no search. Pokki: a canvas of 1,000 pokkis, local server.'),
};

const code = (lines: string[], at: number, step: number) => lines.map((l, i) => '<div data-at="' + (at + i * step) + '" data-fx="fade">' + l + '</div>').join('');
const markdown: SceneSpec = {
  id: 'markdown',
  duration: 9.5,
  poster: 8.6,
  html:
    head('03', 'MARKDOWN', 'Every pokki reads as <em>Markdown</em>.') +
    win(P(3.5, 17, 44, 29), 'Claude artifact · page.html',
      '<div class="code">' + code([
        '<b>&lt;!DOCTYPE html&gt;</b>', '&lt;html lang="en"&gt;&lt;head&gt;&lt;meta charset="utf-8"&gt;', '&lt;title&gt;Launch plan&lt;/title&gt;&lt;/head&gt;',
        '&lt;body&gt;&lt;h1&gt;Launch plan&lt;/h1&gt;&lt;ul&gt;', '&lt;li&gt;Step 1: confirm the owner…&lt;/li&gt;', '&lt;li&gt;Step 2: confirm the owner…&lt;/li&gt;', '&lt;li&gt;Step 3: confirm the owner…&lt;/li&gt;', '… 37 more items', '&lt;/ul&gt;&lt;p&gt;Status: draft&lt;/p&gt;&lt;/body&gt;&lt;/html&gt;',
      ], 0.4, 0.3) + '</div>' +
      count('right:2cqw;bottom:1.6cqw;font-size:4.2cqw;color:#b4b8bf;', 3.2, 5, TK_HTML, '') +
      A('left:2cqw;bottom:2cqw;', 'tokens in the file', 'vs', 'data-at="3.4"')) +
    win(P(50.5, 17, 46, 29), 'pokki.me/p/3f2b8a52.md',
      '<div class="code" style="color:#cfd3d9">' + code([
        '<span class="g"># Launch plan</span>', '', '- Step 1: confirm the owner…', '- Step 2: confirm the owner…', '- Step 3: confirm the owner…', '… 37 more items', '', 'Status: draft',
      ], 0.6, 0.3) + '</div>' +
      count('right:2cqw;bottom:1.6cqw;font-size:4.2cqw;', 3.2, 5, TK_MD, 'lime') +
      A('left:2cqw;bottom:2cqw;', 'tokens, same 40 steps', 'vs', 'data-at="3.4"')) +
    A(P(3.5, 47.2, 93), '<span class="tag lime">curl pokki.me/p/&lt;id&gt;.md</span> <span class="tag">stable {#addresses} on every part</span>', '', 'data-at="6"') +
    FOOT('Both measured as file size (tokens ≈ bytes ÷ 4). Unstyled page, before any CSS: a styled artifact is larger.'),
};

const edit: SceneSpec = {
  id: 'edit',
  duration: 10,
  poster: 9,
  html:
    head('04', 'TOKEN SAVINGS', 'Change one line. <em>' + TK_EDIT + ' tokens</em>.') +
    win(P(3.5, 17, 44, 31), 'Claude artifact · edit the page',
      '<div class="doc" style="gap:0.4cqw;padding:1cqw 1.2cqw">' +
      ['Send the old and new text', 'Get the version record back'].map((s, i) => '<div class="row" data-at="' + (0.5 + i * 1.6) + '" data-fx="fade">' + s + '</div>').join('') + '</div>' +
      count('left:2cqw;top:13cqw;font-size:6.4cqw;color:#b4b8bf;', 0.8, 3.2, TK_EDIT_CLAUDE, '') +
      A('left:2cqw;top:21.4cqw;', 'tokens, edit_version', 'vs', 'data-at="1.4"') +
      A('left:2cqw;right:2cqw;bottom:2.4cqw;', '<b data-prog="0.8,3.2" style="--w:100"></b>', 'bar2')) +
    win(P(52.5, 17, 44, 31), 'Pokki · terminal',
      '<div class="term" style="font-size:1.4cqw;line-height:1.55;padding:1.4cqw 1.6cqw;">' +
      '<div class="ln">' + PS + typed('pokki patch 3f2b8a52 \\', 3.6, 30) + '</div>' +
      '<div class="ln">&nbsp;&nbsp;&nbsp;' + typed('--find "Sept 12" --replace "Sept 19"', 4.6, 30) + '</div>' +
      '<div class="ln" data-at="5.9" data-fx="fade"><span class="ok">✓</span> v13</div></div>' +
      A('left:2cqw;top:13cqw;font-size:6.4cqw;', String(TK_EDIT), 'num lime', 'data-at="6" data-fx="pop"') +
      A('left:2cqw;top:21.4cqw;', 'tokens, the whole round trip', 'vs', 'data-at="6.2"') +
      A('left:2cqw;right:2cqw;bottom:2.4cqw;', '<b data-prog="6,6.6" style="--w:' + (TK_EDIT / TK_EDIT_CLAUDE * 100).toFixed(2) + '"></b>', 'bar2 lime')) +
    A('right:3.5cqw;top:12.4cqw;', '<span class="tag lime">~' + RATIO + '× fewer tokens</span>', '', 'data-at="7.2" data-fx="pop"') +
    FOOT('Both measured on 2026-12-09, median of 5 runs, the call plus its answer (tokens ≈ bytes ÷ 4). Claude artifact: edit_version.'),
};

const KINDS: Array<[string, string, string]> = [
  ['Canvas', 'canvas', '<rect x="3" y="4" width="8" height="7" rx="1"/><rect x="13" y="10" width="8" height="9" rx="1"/><path d="M11 8h4v2"/>'],
  ['Doc', 'doc', '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>'],
  ['Sheet', 'sheet', '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M3 15h18M9 4v16"/>'],
  ['Slides', 'slides', '<rect x="3" y="5" width="18" height="12" rx="1"/><path d="M8 21h8M12 17v4"/>'],
  ['App', 'app', '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 18h4"/>'],
  ['Dashboard', 'dashboard', '<path d="M5 20v-6M11 20V6M17 20v-9M3 20h18"/>'],
  ['Review', 'review', '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>'],
  ['Board', 'board', '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>'],
  ['Form', 'form', '<path d="M5 6l2 2 3-3M13 7h6M5 15l2 2 3-3M13 16h6"/>'],
  ['Design system', 'design-system', '<circle cx="8" cy="9" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="12" cy="16" r="4"/>'],
];
const options: SceneSpec = {
  id: 'options',
  duration: 9,
  poster: 8.2,
  html:
    head('05', 'MORE OPTIONS', '<em>10 kinds</em> of live page.') +
    A('right:3.5cqw;top:3.6cqw;', '<span class="tag">Claude artifact: one HTML page</span>', '', 'data-at="0.3" data-fx="fade"') +
    KINDS.map(([label, type, svg], i) => {
      const x = 3.5 + (i % 5) * (17.4 + 1.5);
      const y = 19 + Math.floor(i / 5) * 15.5;
      return A(P(x, y, 17.4, 14), '<svg viewBox="0 0 24 24">' + svg + '</svg><b>' + label + '</b><small>create ' + type + '</small>', 'tile', 'data-at="' + (0.5 + i * 0.36) + '" data-fx="pop" data-lit="' + (4.6 + i * 0.28) + '"');
    }).join('') +
    A(P(2.2, 16.6, 95.6, 33.4), '', 'frame', 'data-at="7" data-fx="fade"') +
    A('right:4cqw;top:14.6cqw;', '<span class="tag lime">any kind can sit inside a canvas</span>', '', 'data-at="7.2"'),
};

const share: SceneSpec = {
  id: 'share',
  duration: 10,
  poster: 9,
  html:
    head('06', 'SHARING', 'Share by link. <em>No detour</em>.') +
    win(P(3.5, 17, 32, 29), 'Claude artifact',
      '<div class="doc" style="gap:0.4cqw;padding:1cqw 1.2cqw">' +
      ['Publish: private to you', 'Open the page on claude.ai', 'Change sharing there', 'Then send the link'].map((s, i) => '<div class="row" data-at="' + (0.5 + i * 1.1) + '" data-fx="fade">' + s + '</div>').join('') + '</div>' +
      A('left:2cqw;bottom:2cqw;', 'Owner sets it, on claude.ai', 'vs', 'data-at="5"')) +
    win(P(39.5, 17, 57, 29), 'pokki · Q3 launch plan',
      '<div class="doc"><div class="h">Q3 launch plan</div><div class="l s">GOALS</div><div class="l">Ship onboarding Sept 12</div><div class="l">Pricing to usage tiers</div><div class="l flash">' + typed('Launch moved to Sept 19', 6.6, 24) + '</div></div>' +
      A('right:2cqw;top:5cqw;', 'Share', 'tag lime') +
      A('right:0.6cqw;top:4.4cqw;width:11cqw;height:5.2cqw;', '', 'ring', 'data-at="1.2" data-until="1.9"') +
      A('right:2cqw;top:10cqw;width:26cqw;', '<div class="linkbox"><span>🔒 pokki.me/p/3f2b8a52</span><span class="lime" data-at="2.8" data-fx="fade">Copied</span></div>', '', 'data-at="1.8"') +
      A('right:2cqw;top:17cqw;', '<span class="tag"><span style="width:0.9cqw;height:0.9cqw;border-radius:50%;background:var(--pm-green)"></span>Maya viewing</span>', '', 'data-at="4.4"') +
      A('right:2cqw;bottom:2cqw;', 'Maya: looks good, ship it', 'bubble', 'data-at="8" data-fx="pop"')) +
    A(P(39.5, 47.2, 57), '<span class="tag lime">private link</span> <span class="tag">edits appear for everyone, live</span>', '', 'data-at="5.6"') +
    FOOT('Claude artifact: sharing step as documented for the artifact server; the owner changes it on claude.ai.'),
};

export const SCENES: SceneSpec[] = [manifesto, openness, deep, markdown, edit, options, share].map((s) => ({
  ...s,
  tick(t, r) {
    r.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const [a, b, v] = el.dataset.count!.split(',').map(Number);
      const p = Math.min(1, Math.max(0, (t - a!) / (b! - a!)));
      el.textContent = fmt(v! * (1 - Math.pow(1 - p, 3)));
    });
  },
}));
export const SCENE_INFO: Array<{ id: string; label: string; line: string }> = [
  { id: 'manifesto', label: 'The pitch', line: 'Artifacts are great. Vendor lock-in is not. Any coding agent, fully open source, efficiency first.' },
  { id: 'openness', label: 'No lock-in', line: 'Claude Code, Codex, Cursor, OpenCode and Antigravity all make the same link. MIT licensed, and you can host it yourself.' },
  { id: 'deep', label: 'Deep canvases', line: 'On a 1,000-child canvas an agent asks what it is for 46 tokens. A one-page artifact has no search: 142,268 tokens to read 1,000 sections.' },
  { id: 'markdown', label: 'Markdown', line: 'Every pokki reads as Markdown at /p/<id>.md, with stable addresses and comments quoted in place.' },
  { id: 'edit', label: 'Token savings', line: 'A patch is a one-line find and replace: 29 tokens, against 275 for the artifact edit tool, both measured.' },
  { id: 'options', label: 'More options', line: 'Ten kinds of page, each with its own editor, against one HTML page.' },
  { id: 'share', label: 'Sharing', line: 'A private link made by the same command, and edits that show up for everyone as they happen.' },
];
