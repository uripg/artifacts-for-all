// Mock pokki API for the parity harness: canned answers shaped like apps/web/worker/routes/*.ts,
// every request recorded. One instance per scenario; reset() between the two CLIs.
import http from 'node:http';
import crypto from 'node:crypto';

const id = (head, n) => head + '-0000-4000-8000-' + String(n).padStart(12, '0');
export const IDS = {
  DOC: id('3f2b8a52', 1),
  DOC2: id('3f2b9c1d', 2), // shares the 3f2b prefix with DOC
  CANVAS: id('c0ffee00', 3),
  SHEET: id('5bee7000', 4),
  SLIDES: id('51de5000', 5),
  APP: id('a99a0000', 6),
  DASH: id('da5b0000', 7),
  REVIEW: id('4e714e00', 8),
  BOARD: id('b0a4d000', 9),
  FORM: id('f0a40000', 10),
  DS: id('d5d5d500', 11),
  GONE: id('dead0000', 255),
};
export const wt = (pid) => 'pk_' + pid.slice(0, 8); // the write token a seeded config holds for pid
export const USER = { id: 'usr_1', email: 'uri@example.com', name: 'Uri Tester', plan: 'pro' };
const T0 = 1765000000000; // fixed timestamps in fixtures
const DAY = 86_400_000;
const HOUR = 3_600_000;
const PRO = { name: 'Pro', maxArtifacts: 1000, maxStorageBytes: 5 * 1024 ** 3, maxUploadBytes: 100 * 1024 ** 2, retentionDays: null, aiCreditsPerMonth: 500 };
const FREE = { name: 'Free', maxArtifacts: 10, maxStorageBytes: 100 * 1024 ** 2, maxUploadBytes: 10 * 1024 ** 2, retentionDays: 30, aiCreditsPerMonth: 0 };
const usageOf = (plan) => (plan === 'free'
  ? { plan: 'free', activeArtifacts: 3, storageBytes: 52_000, aiCreditsUsed: 0, limits: FREE }
  : { plan: 'pro', activeArtifacts: 11, storageBytes: 1_536_000, aiCreditsUsed: 12, limits: PRO });
// An unclaimed guest (POST /auth/guest): its limits come from the Free product's unclaimed_* metadata.
export const GUEST_USER = { id: 'usr_guest', name: 'Guest', email: null, plan: 'unclaimed', guest: true };
const UNCLAIMED = { ...FREE, name: 'Unclaimed', maxArtifacts: 3, retentionDays: 1 };
const GUEST_USAGE = { plan: 'unclaimed', activeArtifacts: 1, storageBytes: 512, aiCreditsUsed: 0, limits: UNCLAIMED };
const PLANS = [
  { tier: 'free', free: true, ...FREE },
  { tier: 'pro', prices: { month: { amount: 900 } }, ...PRO },
  { tier: 'max', prices: { month: { amount: 2900 } }, ...PRO, name: 'Max', maxArtifacts: 10000, maxStorageBytes: 50 * 1024 ** 3 },
  { tier: 'team', team: true, prices: { month: { amount: 4900 } }, ...PRO, name: 'Team' },
];

const DOC_MD = ['# Spec', '', 'The spec for the parity harness.', '', ...Array.from({ length: 60 }, (_, i) => '- line ' + (i + 1) + ': the quick brown fox jumps over the lazy dog'), ''].join('\n');
const DS_DATA = {
  themes: ['light', 'dark'],
  tokens: [
    { id: 'color.primary', type: 'color', value: { light: '#e4f222', dark: '#c0d010' } },
    { id: 'color.text', type: 'color', value: '#111111' },
    { id: 'color.link', alias: 'color.primary' },
    { id: 'font.body', type: 'fontFamily', value: 'Inter, sans-serif' },
    { id: 'space.sm', type: 'dimension', value: '4px' },
  ],
  components: [],
  guidelines: 'Use the primary color sparingly.',
  assets: [],
};
const APP_DATA = {
  files: [
    { path: 'index.html', language: 'html', content: '<!doctype html>\n<h1 style="color:#ff0000;font-family:Comic Sans MS">Hi</h1>\n<p style="color:#121212">x</p>\n' },
    { path: 'app.css', language: 'css', content: ':root {\n  --color-primary: #ff6a2a;\n  --space-md: 8px;\n}\n.dark {\n  --color-primary: #aa3300;\n}\n' },
  ],
};
const fixtures = () => ({
  [IDS.DOC]: { type: 'doc', title: 'Spec', data: { markdown: DOC_MD } },
  [IDS.DOC2]: { type: 'doc', title: 'Notes', data: { markdown: '# Notes\n' } },
  [IDS.CANVAS]: { type: 'canvas', title: 'Roadmap', data: { pages: [], nodes: [{ id: 'n1', kind: 'markdown', title: 'Note', content: 'hi' }], edges: [] } },
  [IDS.SHEET]: { type: 'sheet', title: 'Budget', data: { sheets: [{ id: 's1', name: 'Sheet 1', cells: {} }] } },
  [IDS.SLIDES]: { type: 'slides', title: 'Deck', data: { slides: [{ id: 's1', title: 'One' }] } },
  [IDS.APP]: { type: 'app', title: 'Landing', data: APP_DATA },
  [IDS.DASH]: { type: 'dashboard', title: 'KPIs', data: { widgets: [] } },
  [IDS.REVIEW]: { type: 'review', title: 'PR 12', data: { files: [] } },
  [IDS.BOARD]: { type: 'board', title: 'Sprint', data: { columns: [{ id: 'backlog' }, { id: 'done' }], cards: [{ id: 'c1', title: 'Ship' }] } },
  [IDS.FORM]: { type: 'form', title: 'Survey', data: { fields: [] } },
  [IDS.DS]: { type: 'design-system', title: 'Brand', data: DS_DATA },
});
const COMMENTS = [
  { id: 'c1', author: 'Ana', role: 'viewer', body: 'Looks good', resolved: false, createdAt: T0 },
  { id: 'c2', author: 'Bo "the dev"', role: 'editor', body: 'Fix the\n  header', resolved: true, parentId: 'c1', mentions: [{ id: 'usr_1', name: 'Uri' }], createdAt: T0 + 1 },
  { id: 'c3', author: 'Cy', role: 'commenter', body: 'Typo | here', resolved: false, createdAt: T0 + 2 },
];
export const OWNER_ASK = { id: 'ask_1', threadId: 'a7', sender: 'Uri', role: 'owner', body: 'Make the header\nbigger', context: 'card c2', createdAt: T0 };
const NEW_COMMENT = { id: 'c9', author: 'Dee', role: 'viewer', body: 'New one\nhere', resolved: false, createdAt: T0 + 9 };
const CHANGED = Array.from({ length: 15 }, (_, i) => '~ /cards/c' + i + '/title: "old ' + i + '" -> "new ' + i + '"').join('\n');

export async function startMock() {
  let o = {}; // per-scenario options
  let st; // per-run state
  const log = [];
  const reset = (opts = {}) => {
    o = opts;
    log.length = 0;
    const arts = fixtures();
    for (const [k, v] of Object.entries(arts)) Object.assign(v, { id: k, version: 7, updatedAt: T0 });
    st = { arts, created: 0, writeTokens: new Set(['pk_explicit', 'pk_env']), polls: 0, changes: 0, comments: COMMENTS.map((c) => ({ ...c })), types: [{ name: 'brief', baseType: 'doc', description: 'A one-page brief', data: { markdown: '# Brief\n' } }], webhook: o.webhook ?? null };
  };
  reset();

  const origin = () => 'http://127.0.0.1:' + server.address().port;
  const summary = (a) => ({ id: a.id, type: a.type, title: a.title, version: a.version, updatedAt: a.updatedAt });
  const bump = (a, extra = {}) => { a.version += 1; return [200, { ...extra, artifact: summary(a) }]; };

  function route(req, u, body) {
    const m = req.method;
    const p = u.pathname;
    const q = u.searchParams;
    const bearer = (req.headers.authorization || '').replace(/^Bearer /, '') || null;
    const signed = bearer === 'tok_valid';
    const guest = bearer === 'tok_guest';
    const badBearer = bearer !== null && !signed;
    if (o.routes) for (const [k, fn] of Object.entries(o.routes)) {
      const [km, kp] = k.split(' ');
      if (km === m && new RegExp('^' + kp + '$').test(p)) { const r = fn({ q, body, st, req }); if (r) return r; }
    }

    // --- auth -------------------------------------------------------------------------------
    if (m === 'POST' && p === '/api/v1/auth/device/start') {
      if (o.startFail) return [500, 'upstream exploded'];
      return [200, { deviceCode: 'dev_123', userCode: 'WXYZ-2345', verificationUrl: origin() + '/cli-auth?code=WXYZ-2345', intervalSec: 1, expiresInSec: 600 }];
    }
    if (m === 'POST' && p === '/api/v1/auth/device/poll') {
      const seq = o.poll ?? ['approved'];
      const step = seq[Math.min(st.polls++, seq.length - 1)];
      const plan = o.plan ?? 'pro';
      switch (step) {
        case 'approved': return [200, { status: 'approved', token: 'tok_new', user: { ...USER, plan }, usage: usageOf(plan) }];
        case 'approved-no-usage': return [200, { status: 'approved', token: 'tok_new', user: { ...USER, name: '' }, usage: null }];
        case 'no-token': return [200, { status: 'approved', token: '', user: USER, usage: null }];
        case 'pending': return [200, { status: 'pending' }];
        case 'denied': return [200, { status: 'denied' }];
        case 'weird': return [200, { status: 'paused' }];
        case 'consumed': return [410, { status: 'consumed' }];
        case 'expired': return [410, { status: 'expired' }];
        case '404': return [404, { error: 'No such device code' }];
        case '409': return [409, { error: 'Code has already been used.' }];
        case '400': return [400, 'bad'];
        case '503': return [503, { error: 'Service unavailable' }];
        case 'html': return [200, '<html>captive portal</html>'];
      }
    }
    if (m === 'POST' && p === '/api/v1/auth/guest') {
      if (o.guest === 'disabled') return [403, { error: 'Sign in required. Run `pokki login` in your terminal or sign in on the web.', code: 'GUESTS_DISABLED' }];
      if (o.guest === 'limited') return [429, { error: 'Too many requests', code: 'RATE_LIMITED' }];
      return [201, { token: 'tok_guest', user: GUEST_USER, limits: UNCLAIMED }];
    }
    if (m === 'POST' && p === '/api/v1/auth/claim') {
      if (!bearer) return [401, { error: 'Sign in required.' }];
      if (guest) return [403, { error: 'Sign in with `pokki login` to claim pokkis.' }];
      if (o.claimFail) return [503, { error: 'Service unavailable' }];
      return [200, { claimed: body.guestToken === 'tok_guest' ? 2 : 0 }];
    }
    if (m === 'GET' && p === '/api/v1/auth/me') {
      if (guest) return [200, { user: GUEST_USER, usage: GUEST_USAGE, providers: { github: true } }];
      return [200, signed ? { user: USER, usage: usageOf(o.plan ?? 'pro'), providers: { github: true } } : { user: null, usage: null, providers: { github: true } }];
    }
    if (m === 'GET' && p === '/api/v1/billing/plans') return [200, { plans: PLANS }];
    if (m === 'GET' && p === '/api/v1/workspaces') {
      if (!signed) return [401, { error: 'Sign in required.' }];
      return [200, { workspaces: [{ id: 'ws_work0001', name: 'Acme', seats: 3, role: 'owner' }, { id: 'ws_side0002', name: 'Side project', seats: 1, role: 'editor' }] }];
    }
    if (m === 'GET' && p === '/api/v1/me/pokkis') {
      const hour = Math.ceil(Date.now() / HOUR) * HOUR; // same value in both runs, and still "3d" left
      if (guest) return [200, { pokkis: [{ id: IDS.DOC, type: 'doc', title: 'Spec', url: origin() + '/p/' + IDS.DOC, editUrl: origin() + '/p/' + IDS.DOC + '#edit=sec', storageBytes: 512, expiresAt: hour + 20 * HOUR, createdAt: T0, updatedAt: T0 }], usage: GUEST_USAGE }];
      if (!signed) return [401, { error: 'Sign in required.' }];
      const all = Object.values(st.arts).filter((a) => !a.child).map((a) => ({
        id: a.id, type: a.type, title: a.title, url: origin() + '/p/' + a.id, editUrl: origin() + '/p/' + a.id + '#edit=sec',
        storageBytes: a.type === 'app' ? 20480 : 512, expiresAt: a.id === IDS.DOC ? hour + 2.5 * DAY : a.id === IDS.DOC2 ? hour - 2 * DAY : null,
        createdAt: T0, updatedAt: T0,
      }));
      return [200, { pokkis: o.noPokkis ? [] : all, usage: usageOf(o.plan ?? 'pro') }];
    }

    // --- types ------------------------------------------------------------------------------
    if (p === '/api/v1/types' && m === 'GET') return [200, { types: o.noTypes ? [] : st.types.map((t) => ({ name: t.name, baseType: t.baseType, description: t.description, builtin: t.name === 'brief' })) }];
    let r = p.match(/^\/api\/v1\/types\/([^/]+)$/);
    if (r) {
      const name = decodeURIComponent(r[1]);
      if (!signed) return [401, { error: 'Sign in required. Run `pokki login`.' }];
      const t = st.types.find((x) => x.name === name);
      if (m === 'GET') return t ? [200, { name: t.name, baseType: t.baseType, description: t.description, title: t.name, data: t.data, builtin: false }] : [404, { error: 'Unknown type "' + name + '". Run `pokki types` to list them.' }];
      if (m === 'PUT') { st.types.push({ name, ...body }); return [200, { name, baseType: body.baseType, description: body.description }]; }
      if (m === 'DELETE') return t ? [200, { ok: true }] : [404, { error: 'No such type' }];
    }

    // --- search / changes -------------------------------------------------------------------
    if (m === 'GET' && p === '/api/v1/search') {
      return [200, (q.get('root') ? 'under ' + q.get('root').slice(0, 8) + ':\n' : '') + '3f2b8a52#card-c2 [doc] Spec v7 · "' + q.get('q') + '" matched in the intro\n9c1d0000 [sheet] Budget v3 · row 4\n', 'text/markdown'];
    }
    if (m === 'GET' && p === '/api/v1/changes') {
      if (q.get('format') !== 'json') return [200, '#11 3f2b8a52 [doc] Spec v8 save by "Uri"\n#12 c0ffee00 node n1 [canvas] Roadmap v4 comment by "Ana"\nnext: pokki changes ' + q.get('root') + ' --since 12\n', 'text/markdown'];
      st.changes++;
      if (o.changesFailOnce && st.changes === 2) return [503, { error: 'Service unavailable' }];
      const since = q.get('since');
      if (since === null) return [200, { events: [], cursor: 10 }];
      if (since === '12') return [404, { error: 'No such pokki' }];
      return [200, { events: [
        { cursor: 11, pokki_id: IDS.DOC, type: 'doc', title: 'Spec', version: 8, kind: 'save', author: 'Uri' },
        { cursor: 12, pokki_id: IDS.CANVAS, node: 'n1\nx', type: 'canvas', title: 'Road\nmap', version: 4, kind: 'comment', author: 'Ana "A"' },
      ], cursor: 12 }];
    }

    // --- explore, handle ---------------------------------------------------------------------
    if (m === 'GET' && p === '/api/v1/explore') {
      if (q.get('workspace') && !signed) return [403, { error: 'Not a member of this workspace' }];
      return [200, { pokkis: o.noExplore ? [] : [
        { id: IDS.DOC, type: 'doc', title: 'Launch\nplan', description: 'How we ship', version: 3, listedAt: T0, author: 'Ana', authorImage: null, authorHandle: 'ana', remixes: 3, featured: true, url: origin() + '/p/' + IDS.DOC },
        { id: IDS.SHEET, type: 'sheet', title: 'Budget', description: null, version: 1, listedAt: T0, author: 'Bo', authorImage: null, authorHandle: null, remixes: 0, featured: false, url: origin() + '/p/' + IDS.SHEET },
      ], next: null }];
    }
    if (m === 'PUT' && p === '/api/v1/me/handle') {
      if (!signed) return [401, { error: 'Sign in required.' }];
      return body.handle === 'taken' ? [409, { error: '@taken is taken', code: 'HANDLE_TAKEN' }] : [200, { handle: String(body.handle).toLowerCase() }];
    }

    // --- design-system tokens.css (the --pin check) -----------------------------------------
    r = p.match(/^\/ds\/([^/]+)\/tokens\.css$/);
    if (r && m === 'GET') return q.get('v') && Number(q.get('v')) > 3 ? [404, 'no such version'] : [200, ':root{}', 'text/css'];

    // --- artifacts --------------------------------------------------------------------------
    if (m === 'POST' && p === '/api/v1/artifacts') {
      if (!signed && !guest) return [401, { error: 'Sign in required. Run `pokki login` in your terminal or sign in on the web.' }];
      if (o.quota) return [402, { error: 'Plan limit reached (10/10 Pokkis on Free). Upgrade at ' + origin() + '/pricing.', code: 'QUOTA_EXCEEDED', upgradeUrl: origin() + '/pricing' }];
      const n = ++st.created;
      const nid = id('aaaa000' + n, n);
      const a = { id: nid, type: body.type, title: body.title, data: body.data ?? null, version: 1, updatedAt: T0 };
      st.arts[nid] = a;
      st.writeTokens.add('pk_new_' + n);
      // Guests: under a day left ("1d"); o.expiresAt pins it where stdout prints the raw value.
      const expiresAt = o.expiresAt ?? (guest ? Math.ceil(Date.now() / HOUR) * HOUR + 20 * HOUR : o.plan === 'free' ? Math.ceil(Date.now() / HOUR) * HOUR + 2.5 * DAY : null);
      return [201, { id: nid, url: origin() + '/p/' + nid, editUrl: origin() + '/p/' + nid + '#edit=sec_new_' + n, writeToken: 'pk_new_' + n, editSecret: 'sec_new_' + n, expiresAt, artifact: summary(a) }];
    }
    r = p.match(/^\/api\/v1\/artifacts\/([^/]+)(\/.*)?$/);
    if (!r) return [404, { error: 'Not found' }];
    const aid = r[1];
    const sub = r[2] ?? '';
    const a = st.arts[aid];
    const fmt = q.get('format');
    if (!a) return fmt && fmt !== 'json' ? [404, 'Artifact not found\n', 'text/markdown'] : [404, { error: 'Artifact not found' }];
    const xwt = req.headers['x-write-token'];
    const canWrite = signed || (xwt && (xwt === wt(aid) || st.writeTokens.has(xwt)));
    const needWrite = () => (canWrite ? null : badBearer && !xwt ? [401, { error: 'Invalid or revoked sign-in' }] : [403, { error: 'Unauthorized: write token or edit secret required' }]);
    const needOwner = () => (signed ? null : badBearer ? [401, { error: 'Invalid or revoked sign-in' }] : [403, { error: 'Only the owner can do that' }]);
    const base = req.headers['x-base-version'] ?? body.baseVersion ?? body.base;
    const conflict = () => (base !== undefined && base !== null && Number(base) !== a.version
      ? [409, { error: 'Pokki changed since v' + base + ' (now v' + a.version + '); re-read it and retry with --base ' + a.version, code: 'VERSION_CONFLICT', version: a.version, changedSince: CHANGED }]
      : null);

    if (sub === '') {
      if (m === 'GET') {
        if (fmt === 'md') return [200, '# ' + a.title + ' {#' + a.type + '}\nv' + a.version + ' · ' + a.type + (q.toString() !== 'format=md' ? '\n(query ' + q.toString() + ')' : '') + '\n\n' + (a.type === 'doc' ? a.data.markdown : JSON.stringify(a.data) + '\n'), 'text/markdown'];
        if (fmt === 'card') return [200, a.id.slice(0, 8) + ' [' + a.type + '] ' + a.title + ' v' + a.version + ' · 2 children · 1 open comment\n', 'text/markdown'];
        if (fmt === 'outline') return [200, 'outline of ' + a.title + ' (' + q.toString() + ')\n  3f2b8a52 [doc] Spec v7\n  5bee7000 [sheet] Budget v7\n', 'text/markdown'];
        return [200, { id: a.id, type: a.type, title: a.title, version: a.version, data: a.data, summary: null, updatedAt: a.updatedAt, comments: 1 }];
      }
      if (m === 'PATCH') return needWrite() ?? conflict() ?? (body.title && (a.title = body.title), bump(a));
      if (m === 'DELETE') { const e = needWrite(); if (e) return e; delete st.arts[aid]; return [200, { ok: true }]; }
    }
    const W = () => needWrite() ?? conflict();
    switch (m + ' ' + sub.replace(/^\/(canvas\/nodes|slides|comments|db|live)\/[^/]+/, '/$1/:x')) {
      case 'POST /canvas/pages': return W() ?? bump(a, { page: body.page });
      case 'POST /canvas/nodes': return W() ?? bump(a, { node: body.node });
      case 'DELETE /canvas/nodes/:x': return W() ?? (sub.endsWith('/missing') ? [404, { error: 'Node not found' }] : bump(a, { ok: true }));
      case 'POST /canvas/edges': return W() ?? bump(a, { edge: body.edge });
      case 'POST /canvas/sub-artifacts': {
        const e = W(); if (e) return e;
        const n = ++st.created;
        const cid = id('cccc000' + n, n);
        st.arts[cid] = { id: cid, type: body.type, title: body.title, data: body.data ?? null, version: 1, updatedAt: T0, child: true };
        const child = { id: cid, writeToken: 'pk_child_' + n, editSecret: 'sec_child_' + n, url: origin() + '/p/' + cid, editUrl: origin() + '/p/' + cid + '#edit=sec_child_' + n };
        return bump(a, { child, node: { id: body.nodeId ?? 'art-' + cid.slice(0, 8), kind: 'artifact', artifactId: cid } });
      }
      case 'POST /doc/markdown': case 'POST /sheet/cells': case 'POST /app/files': case 'POST /dashboard/widgets': case 'POST /review/files': case 'POST /board/cards': case 'POST /board/move':
        return W() ?? bump(a);
      case 'POST /slides': return W() ?? bump(a, { slide: body.slide });
      case 'DELETE /slides/:x': return W() ?? (sub.endsWith('/missing') ? [404, { error: 'Slide not found' }] : bump(a, { ok: true }));
      case 'POST /ops': { const e = W(); if (e) return e; a.version += 1; return [200, { version: a.version }]; }
      case 'POST /patch': {
        const e = W(); if (e) return e;
        if (body.find === 'twice') return [409, { error: '--find matches 2 times; pass --all or a longer --find', matches: 2 }];
        if (body.suggest) return [201, { suggestion: { id: 'sg_1', find: body.find, replace: body.replace, author: body.author } }];
        a.version += 1;
        return [200, { replacements: body.all ? 3 : 1, version: a.version, artifact: summary(a) }];
      }
      case 'GET /design': return [200, { design: o.design === undefined ? { dsId: IDS.DS, pin: 2 } : o.design }];
      case 'PUT /design': return W() ?? [200, { design: { dsId: body.dsId, pin: body.pin } }];
      case 'DELETE /design': return W() ?? [200, { design: null }];
      case 'GET /consumers': return [200, { count: 2, consumers: [{ id: IDS.APP, type: 'app', title: 'Landing', pin: 2 }, { id: IDS.DOC, type: 'doc', title: 'Spec' }] }];
      case 'GET /db': return W() ?? [200, { collections: o.noCollections ? [] : [{ name: 'votes', rows: 3, read: 'anyone', write: 'signed-in' }, { name: 'notes', rows: 0, read: 'owner', write: 'owner' }] }];
      case 'PUT /db/:x': return W() ?? [200, { rules: body }];
      case 'GET /db/:x': return W() ?? [200, { rows: [
        { id: 'r1', author: 'Ana', data: { choice: 'A', note: 'pipe | here\nand newline' } },
        { id: 'r2', author: null, data: { choice: 'B', extra: { n: 1 } } },
        { id: 'r3', author: 'Bo', data: 42 },
      ], next: o.moreRows ? 'cur_2' : null }];
      case 'GET /form/responses': return [200, { responses: [{ id: 'fr1', respondent: 'Ana', answers: { q1: 'yes', q2: ['a', 'b'] }, createdAt: T0 }, { id: 'fr2', respondent: 'anonymous', answers: {}, createdAt: T0 }] }];
      case 'POST /assets': {
        const e = needWrite(); if (e) return e;
        const f = body.parts?.find((x) => x.name === 'file');
        return [201, { asset: { id: 'as_1', filename: f?.filename, mimeType: f?.type, sizeBytes: f?.size, sha256: f?.sha, createdAt: T0 }, assetUrl: origin() + '/p/' + aid + '/assets/as_1', assetUri: 'pokki-asset://as_1' }];
      }
      case 'GET /comments': return [200, { comments: o.noComments ? [] : st.comments.filter((c) => !q.get('unresolved') || !c.resolved) }];
      case 'POST /comments': { const e = needWrite(); if (e) return e; return [201, { comment: { id: 'c10', author: body.author, role: 'agent', body: body.body, parentId: body.parentId, resolved: false, createdAt: T0 } }]; }
      case 'PATCH /comments/:x': { const e = needWrite(); if (e) return e; return sub.endsWith('/missing') ? [404, { error: 'Comment not found' }] : [200, { comment: { id: sub.split('/')[2], resolved: true } }]; }
      case 'POST /asks/settings': return needOwner() ?? [200, { editorsMayAsk: body.editorsMayAsk }];
      case 'GET /access': return needOwner() ?? [200, { requireSignIn: true, aiEnabled: false, viewerUploads: true, grants: o.noGrants ? [] : [{ email: 'ana@example.com', role: 'editor' }, { email: 'bo@example.com', role: 'viewer' }] }];
      case 'POST /access': case 'DELETE /access': case 'PUT /access/settings': return needOwner() ?? [200, { ok: true }];
      case 'PUT /listing': return needOwner() ?? [200, { listed: body.listed ?? null, description: body.description ?? null, workspaceId: null, requireSignIn: false, owner: true }];
      case 'POST /remix': return signed ? [201, { id: IDS.DOC2, url: origin() + '/p/' + IDS.DOC2, editUrl: origin() + '/p/' + IDS.DOC2 + '#edit=sec_remix', writeToken: 'pk_remix', editSecret: 'sec_remix', expiresAt: null }] : [401, { error: 'Sign in required. Run `pokki login` in your terminal or sign in on the web.' }];
      case 'GET /webhook': return needOwner() ?? [200, { url: st.webhook }];
      case 'PUT /webhook': return needOwner() ?? [200, { url: body.url, secret: 'whsec_123' }];
      case 'DELETE /webhook': return needOwner() ?? [200, { ok: true }];
      case 'PUT /live/:x/secret': return needOwner() ?? [200, { ok: true, header: body.header }];
      case 'DELETE /live/:x/secret': return needOwner() ?? [200, { ok: true }];
      case 'POST /secrets/rotate': return needOwner() ?? [200, { editSecret: 'sec_rotated', editUrl: origin() + '/p/' + aid + '#edit=sec_rotated' }];
    }
    r = sub.match(/^\/asks\/([^/]+)\/replies$/);
    if (r && m === 'POST') return needWrite() ?? (r[1] === 'zz' ? [404, { error: 'No ask thread zz' }] : [200, { message: { id: 'ask_2', threadId: decodeURIComponent(r[1]), sender: 'Agent', role: 'agent', body: body.body, context: null, createdAt: T0 } }]);
    return [404, { error: 'Not found' }];
  }

  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks);
      const u = new URL(req.url, 'http://x');
      const ct = req.headers['content-type'] || '';
      let body;
      if (ct.startsWith('multipart/')) body = { parts: parseMultipart(raw, ct) };
      else if (raw.length) { try { body = JSON.parse(raw.toString('utf8')); } catch { body = { text: raw.toString('utf8') }; } }
      log.push({ method: req.method, path: u.pathname, query: u.search, headers: pickHeaders(req.headers), body, multipart: ct.startsWith('multipart/') });
      const [status, payload, type] = route(req, u, body && typeof body === 'object' ? body : {});
      const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
      res.writeHead(status, { 'content-type': typeof payload === 'string' ? (type ?? 'text/plain') + '; charset=utf-8' : 'application/json' });
      res.end(text);
    });
  });

  const sockets = new Set();
  server.on('upgrade', (req, socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    const u = new URL(req.url, 'http://x');
    const entry = { method: 'WS', path: u.pathname, query: u.search, headers: pickHeaders(req.headers), frames: [] };
    log.push(entry);
    const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    const w = o.ws ?? {};
    const pid = u.pathname.split('/').pop();
    const a = st.arts[pid];
    const timers = [];
    let closed = false;
    const send = (msg) => !closed && socket.write(frame(1, Buffer.from(typeof msg === 'string' ? msg : JSON.stringify(msg))));
    const close = () => { if (closed) return; socket.write(frame(8, Buffer.from([0x03, 0xe8]))); closed = true; setTimeout(() => socket.destroy(), 100); };
    // Scripted messages go out 100ms apart so they never race the client's own auth/listen round trip.
    const script = (msgs) => msgs.forEach((x, i) => timers.push(setTimeout(() => (x === 'close' ? close() : send(x)), 100 * (i + 1))));
    socket.on('close', () => timers.forEach(clearTimeout));
    socket.on('error', () => {});
    if (!a || w.closeAtOnce) { close(); return; }
    send({ type: 'init', clientId: 'cl_1', title: a.title, artifactType: a.type, version: a.version, updatedAt: a.updatedAt, comments: st.comments.slice(0, 1), role: 'viewer' });
    const expand = (x) => (x === 'sync' ? { type: 'comments_sync', comments: [...st.comments.slice(0, 1), NEW_COMMENT] } : x === 'state' ? { type: 'state_sync', title: a.title, version: 8, updatedAt: T0 + 5 } : x === 'ask' ? { type: 'ask', message: { ...OWNER_ASK, id: 'ask_9', threadId: 'b2', body: 'Second ask' } } : x);
    script((w.afterInit ?? []).map(expand));
    let buf = Buffer.alloc(0);
    socket.on('data', (d) => {
      buf = Buffer.concat([buf, d]);
      for (;;) {
        const f = readFrame(buf);
        if (!f) return;
        buf = buf.subarray(f.length);
        if (f.op === 8) { if (!closed) { socket.write(frame(8, Buffer.alloc(0))); closed = true; } socket.end(); return; }
        if (f.op === 9) { socket.write(frame(10, f.payload)); continue; }
        if (f.op !== 1) continue;
        const text = f.payload.toString('utf8');
        if (text === 'ping') { send('pong'); continue; }
        let msg;
        try { msg = JSON.parse(text); } catch { msg = text; }
        entry.frames.push(msg);
        if (msg.type === 'auth') send(msg.writeToken === wt(pid) || st.writeTokens.has(msg.writeToken) ? { type: 'auth_ok', role: 'editor' } : { type: 'auth_error', error: 'Invalid edit secret' });
        if (msg.type === 'listen') {
          if (w.forbidden) send({ type: 'error', code: 'LISTEN_FORBIDDEN', error: 'Listening needs the write token or the owner' });
          else { send({ type: 'listen_ok', asks: w.asks ?? [OWNER_ASK] }); script((w.afterListen ?? []).map(expand)); }
        }
      }
    });
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  // Not awaiting server.close(): it can wait forever on an upgraded socket the client dropped.
  return { get url() { return origin(); }, log, reset, close: () => { server.closeAllConnections(); for (const s of sockets) s.destroy(); server.close(); } };
}

function pickHeaders(h) {
  const out = {};
  for (const k of Object.keys(h).sort()) {
    if (k === 'authorization' || k === 'content-type' || k.startsWith('x-')) out[k] = k === 'content-type' ? h[k].replace(/boundary=.*/, 'boundary=<b>') : h[k];
  }
  return out;
}

function parseMultipart(raw, ct) {
  const boundary = '--' + /boundary=("?)([^";]+)\1/.exec(ct)?.[2];
  const parts = [];
  let at = raw.indexOf(boundary);
  while (at >= 0) {
    const start = at + boundary.length + 2; // skip CRLF
    const next = raw.indexOf(boundary, start);
    if (next < 0) break;
    const part = raw.subarray(start, next - 2);
    const sep = part.indexOf('\r\n\r\n');
    const head = part.subarray(0, sep).toString('utf8');
    const data = part.subarray(sep + 4);
    parts.push({
      name: /name="([^"]*)"/.exec(head)?.[1],
      filename: /filename="([^"]*)"/.exec(head)?.[1],
      type: /content-type:\s*([^\r\n]+)/i.exec(head)?.[1],
      size: data.length,
      sha: crypto.createHash('sha256').update(data).digest('hex').slice(0, 16),
    });
    at = next;
  }
  return parts;
}

function frame(op, payload) {
  const n = payload.length;
  const len = Buffer.alloc(n < 126 ? 0 : n < 65536 ? 2 : 8);
  if (n >= 65536) len.writeBigUInt64BE(BigInt(n));
  else if (n >= 126) len.writeUInt16BE(n);
  return Buffer.concat([Buffer.from([0x80 | op, n < 126 ? n : n < 65536 ? 126 : 127]), len, payload]);
}

// shortcut: unfragmented client frames only (all the CLI sends); add reassembly if a client fragments.
function readFrame(buf) {
  if (buf.length < 2) return null;
  const op = buf[0] & 15;
  const masked = buf[1] & 128;
  let len = buf[1] & 127;
  let at = 2;
  if (len === 126) { if (buf.length < 4) return null; len = buf.readUInt16BE(2); at = 4; }
  else if (len === 127) { if (buf.length < 10) return null; len = Number(buf.readBigUInt64BE(2)); at = 10; }
  const mask = masked ? buf.subarray(at, at + 4) : null;
  if (masked) at += 4;
  if (buf.length < at + len) return null;
  const payload = Buffer.from(buf.subarray(at, at + len));
  if (mask) for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
  return { op, payload, length: at + len };
}
