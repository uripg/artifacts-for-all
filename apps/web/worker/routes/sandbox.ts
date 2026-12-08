import { Hono } from 'hono';
import {
  type AppData,
  type ArtifactType,
  type CanvasData,
  type SlidesData,
  rewriteAssetUrls,
} from '@afa/shared';
import type { Env } from '../types.js';
import { getArtifactStub } from './api.js';
import { isLocalHost, resolveAppOrigin, resolveSandboxOrigin } from '../lib/origin.js';
import { verifyRenderToken } from '../lib/access.js';
import { stampCached } from '../lib/sourceLoc.js';

export const sandboxRouter = new Hono<{ Bindings: Env }>();

function safeInlineScript(code: string): string {
  return code.replace(/<\/script>/gi, '<\\/script>');
}

function safeInlineStyle(css: string): string {
  return css.replace(/<\/style>/gi, '<\\/style>');
}

// The element picker, shared by app, canvas-node and slide renders. Needs send() in scope.
const PICKER_JS = `
  var picking = false;
  var hoverBox = null;
  function ensureBox() {
    if (hoverBox) return hoverBox;
    hoverBox = document.createElement('div');
    hoverBox.setAttribute('data-afa-picker', '1');
    hoverBox.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #6366f1;background:rgba(99,102,241,0.14);border-radius:6px;display:none;transition:all 40ms ease;';
    (document.body || document.documentElement).appendChild(hoverBox);
    return hoverBox;
  }
  function computeSelector(el) {
    if (!el || el.nodeType !== 1) return 'body';
    if (el.getAttribute('data-testid')) return '[data-testid="' + el.getAttribute('data-testid') + '"]';
    if (el.id) return '#' + el.id;
    var parts = [];
    var cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 4) {
      var tag = cur.tagName.toLowerCase();
      if (cur.id) { parts.unshift('#' + cur.id); break; }
      var cls = typeof cur.className === 'string'
        ? cur.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.')
        : '';
      var seg = cls ? tag + '.' + cls : tag;
      var parent = cur.parentElement;
      if (parent) {
        var same = Array.prototype.filter.call(parent.children, function(c) { return c.tagName === cur.tagName; });
        if (same.length > 1) {
          seg += ':nth-of-type(' + (same.indexOf(cur) + 1) + ')';
        }
      }
      parts.unshift(seg);
      cur = parent;
    }
    return parts.join(' > ') || el.tagName.toLowerCase();
  }
  window.addEventListener('message', function(ev) {
    var d = ev && ev.data;
    if (!d || d.source !== 'afa-app-host') return;
    if (d.kind === 'set-picker') {
      picking = Boolean(d.enabled);
      if (!picking && hoverBox) hoverBox.style.display = 'none';
      document.documentElement.style.cursor = picking ? 'crosshair' : '';
    }
  });
  document.addEventListener('mousemove', function(ev) {
    if (!picking) return;
    var t = ev.target;
    if (!t || (hoverBox && t === hoverBox)) return;
    var rect = t.getBoundingClientRect();
    var box = ensureBox();
    box.style.display = 'block';
    box.style.left = rect.left + 'px';
    box.style.top = rect.top + 'px';
    box.style.width = rect.width + 'px';
    box.style.height = rect.height + 'px';
  }, true);
  document.addEventListener('click', function(ev) {
    if (!picking) return;
    ev.preventDefault();
    ev.stopPropagation();
    var t = ev.target;
    var selector = computeSelector(t);
    var labelText = (t && t.textContent ? t.textContent.trim().replace(/\\s+/g, ' ').slice(0, 32) : '') || selector;
    picking = false;
    if (hoverBox) hoverBox.style.display = 'none';
    document.documentElement.style.cursor = '';
    // Source lines from the nearest element written in the source (data-pk-loc); script-made
    // elements fall back to their closest stamped ancestor, and the selector stays as a fallback.
    var stamped = t && t.closest ? t.closest('[data-pk-loc]') : null;
    send({
      kind: 'picked',
      selector: selector,
      tag: t && t.tagName ? t.tagName.toLowerCase() : 'el',
      text: labelText,
      loc: stamped ? stamped.getAttribute('data-pk-loc') : undefined,
    });
  }, true);
`;

// Canvas HTML nodes and HTML slides get only the picker (no console or page runtime).
const PICKER_BRIDGE = `<script>
(function() {
  function send(payload) {
    try { window.parent.postMessage(Object.assign({ source: 'afa-app-sandbox' }, payload), '*'); } catch {}
  }
${PICKER_JS}
})();
</script>`;

function withPicker(html: string): string {
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${PICKER_BRIDGE}\n</head>`) : `${PICKER_BRIDGE}\n${html}`;
}

function buildAppHtml(
  app: AppData,
  presetParam?: string | null,
  stamp: (html: string, file: string) => string = (h) => h,
): string {
  const entry =
    app.files.find((f) => f.path === app.entryFile) ||
    app.files.find((f) => f.path.endsWith('.html')) ||
    app.files[0];

  const baseHtml =
    (entry?.content && stamp(entry.content, entry.path)) ||
    '<!doctype html><html><body><p style="font-family:system-ui;padding:24px;color:#888">Empty prototype (no index.html)</p></body></html>';

  const preset =
    app.presets.find((p) => p.id === (presetParam || app.activePresetId)) ||
    app.presets[0] ||
    null;

  const fileMap = new Map(app.files.map((f) => [f.path.replace(/^\.\//, ''), f]));
  const inlinedPaths = new Set<string>();

  // Replace matching <link rel="stylesheet" href="..."> with inline <style>
  let assembled = baseHtml.replace(
    /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
    (full, href: string) => {
      const clean = href.replace(/^\.\//, '');
      const f = fileMap.get(clean);
      if (!f) return full;
      inlinedPaths.add(f.path);
      return `<style data-afa-file="${clean}">\n${safeInlineStyle(f.content)}\n</style>`;
    },
  );

  // Replace matching <script src="..."></script> with inline <script>
  assembled = assembled.replace(
    /<script\b[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi,
    (full, src: string) => {
      const clean = src.replace(/^\.\//, '');
      const f = fileMap.get(clean);
      if (!f) return full;
      inlinedPaths.add(f.path);
      return `<script data-afa-file="${clean}">\n${safeInlineScript(f.content)}\n</script>`;
    },
  );

  const extraCss = app.files
    .filter((f) => f.language === 'css' && !inlinedPaths.has(f.path))
    .map((f) => `<style data-afa-file="${f.path}">\n${safeInlineStyle(f.content)}\n</style>`)
    .join('\n');

  const extraJs = app.files
    .filter((f) => f.language === 'js' && !inlinedPaths.has(f.path))
    .map((f) => `<script data-afa-file="${f.path}">\n${safeInlineScript(f.content)}\n</script>`)
    .join('\n');

  const presetJson = JSON.stringify(preset?.id ?? null);
  const stateJson = JSON.stringify(preset?.state ?? {}).replace(/</g, '\\u003c');

  const bridgeScript = `<script>
(function() {
  window.__AFA_PRESET__ = ${presetJson};
  window.__AFA_STATE__ = ${stateJson};
  function send(payload) {
    try { window.parent.postMessage(Object.assign({ source: 'afa-app-sandbox' }, payload), '*'); } catch {}
  }
  function fmtArgs(args) {
    return Array.prototype.slice.call(args).map(function(a) {
      if (typeof a === 'string') return a;
      try { return JSON.stringify(a); } catch { return String(a); }
    }).join(' ');
  }
  ['log', 'info', 'warn', 'error'].forEach(function(lvl) {
    var orig = console[lvl];
    console[lvl] = function() {
      send({ kind: 'console', level: lvl, text: fmtArgs(arguments), ts: Date.now() });
      if (orig) return orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function(ev) {
    send({ kind: 'console', level: 'error', text: (ev && ev.message) || 'Script error', ts: Date.now() });
  });

  // Page runtime v0: pokki.use('kv' | 'user' | 'room'), relayed through the host page.
  var rpcSeq = 0;
  var rpcPending = {};
  var roomHandlers = [];
  function rpc(op, args) {
    return new Promise(function(resolve, reject) {
      var id = ++rpcSeq;
      rpcPending[id] = { resolve: resolve, reject: reject };
      send({ kind: 'rpc', id: id, op: op, args: args || {} });
      setTimeout(function() {
        if (rpcPending[id]) { delete rpcPending[id]; reject(new Error('pokki: ' + op + ' timed out')); }
      }, 15000);
    });
  }
  window.addEventListener('message', function(ev) {
    var d = ev && ev.data;
    if (ev.source !== window.parent || !d || d.source !== 'afa-app-host') return;
    if (d.kind === 'rpc-result' && rpcPending[d.id]) {
      var p = rpcPending[d.id];
      delete rpcPending[d.id];
      if (d.error) p.reject(new Error(String(d.error))); else p.resolve(d.result);
    } else if (d.kind === 'room-message') {
      roomHandlers.slice().forEach(function(fn) { try { fn(d.payload, d.from); } catch (e) { console.error(e); } });
    }
  });
  var namespaces = {
    kv: {
      get: function(key) { return rpc('kv.get', { key: key }); },
      set: function(key, value) { return rpc('kv.set', { key: key, value: value }); },
      delete: function(key) { return rpc('kv.delete', { key: key }); },
      list: function() { return rpc('kv.list'); }
    },
    user: { get: function() { return rpc('user.get'); } },
    room: {
      send: function(payload) { return rpc('room.send', { payload: payload }); },
      onMessage: function(fn) {
        roomHandlers.push(fn);
        return function() { roomHandlers = roomHandlers.filter(function(h) { return h !== fn; }); };
      }
    }
  };
  window.pokki = Object.freeze({
    use: function(name) { return Promise.resolve(Object.prototype.hasOwnProperty.call(namespaces, name) ? namespaces[name] : null); }
  });

${PICKER_JS}
})();
</script>`;

  if (/<\/head>/i.test(assembled)) {
    assembled = assembled.replace(/<\/head>/i, `${extraCss}\n${bridgeScript}\n</head>`);
  } else {
    assembled = `${extraCss}\n${bridgeScript}\n${assembled}`;
  }

  if (extraJs) {
    if (/<\/body>/i.test(assembled)) {
      assembled = assembled.replace(/<\/body>/i, `${extraJs}\n</body>`);
    } else {
      assembled = `${assembled}\n${extraJs}`;
    }
  }

  return assembled;
}

sandboxRouter.get('/render/:id/:nodeId', async (c) => {
  const reqUrl = new URL(c.req.url);
  const sandboxOrigin = resolveSandboxOrigin(c.req.raw, c.env);
  const sandboxHost = new URL(sandboxOrigin).host;

  // Enforce strict origin separation in production: /render/* is ONLY served from SANDBOX_ORIGIN.
  if (!isLocalHost(reqUrl.hostname) && reqUrl.host !== sandboxHost) {
    return c.text('Forbidden: HTML artifacts must be rendered on sandbox origin', 403);
  }

  const id = c.req.param('id');
  const nodeId = c.req.param('nodeId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) {
    return c.text('Invalid artifact ID', 400);
  }

  // Sign-in-only pokkis render only with a render token minted by the app origin for an allowed user.
  const gate = c.env.DB
    ? await c.env.DB.prepare('SELECT require_sign_in FROM pokkis WHERE id = ? AND deleted_at IS NULL')
        .bind(id)
        .first<{ require_sign_in: number }>()
    : null;
  const gated = Number(gate?.require_sign_in) === 1;
  const renderToken = c.req.query('t');
  if (
    gated &&
    !(await verifyRenderToken(c.env.BETTER_AUTH_SECRET, id, renderToken, Math.floor(Date.now() / 1000)))
  ) {
    return c.text('This Pokki requires sign-in', 401);
  }

  const res = await stub.fetch('https://do.internal/get');
  if (!res.ok) {
    return c.text('Artifact not found', 404);
  }

  const artifact = (await res.json()) as {
    type: ArtifactType;
    data: unknown;
    version: number;
  };
  // Source lines on every written element (data-pk-loc), so a pick knows where it lives.
  const stamp = (html: string, file: string) => stampCached(`${id}@v${artifact.version}/${file}`, html, file);

  let rawHtml: string | null = null;
  if (artifact.type === 'canvas') {
    const canvas = artifact.data as CanvasData;
    const node = canvas.nodes.find((n) => n.id === nodeId && n.kind === 'html');
    if (node && node.kind === 'html') {
      rawHtml = withPicker(stamp(node.html, `node-${node.id}`));
    }
  } else if (artifact.type === 'slides') {
    const slides = artifact.data as SlidesData;
    const slide = slides.slides.find((s) => s.id === nodeId && typeof s.html === 'string');
    if (slide?.html) {
      rawHtml = withPicker(stamp(slide.html, `slide-${slide.id}`));
    }
  } else if (artifact.type === 'app') {
    const presetParam = c.req.query('preset');
    rawHtml = buildAppHtml(artifact.data as AppData, presetParam, stamp);
  }

  if (rawHtml === null) {
    return c.text('HTML node not found', 404);
  }

  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  // Sandboxed iframes send no cookies, so gated asset URLs carry the render token.
  const finalHtml = rewriteAssetUrls(
    rawHtml,
    appOrigin,
    id,
    gated && renderToken ? `?t=${encodeURIComponent(renderToken)}` : '',
  );

  const csp = [
    'sandbox allow-scripts allow-forms allow-popups allow-modals',
    "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'",
    'img-src * data: blob:',
    'media-src * data: blob:',
    `frame-ancestors ${appOrigin} http://localhost:* http://127.0.0.1:*`,
  ].join('; ');

  return new Response(finalHtml, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': csp,
    },
  });
});
