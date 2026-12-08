import { Hono } from 'hono';
import {
  type AppData,
  type ArtifactType,
  type CanvasData,
  type SlidesData,
  rewriteAssetUrls,
  forwardableKey,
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
  // The picked element stays outlined so Alt+arrows can walk from it (T-053).
  var pickedEl = null;
  var hoverEl = null;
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
  function boxAt(el) {
    var rect = el.getBoundingClientRect();
    var box = ensureBox();
    // A tag on the outline names the element and its source lines.
    var tag = box.firstChild;
    if (!tag) {
      tag = document.createElement('div');
      tag.style.cssText = 'position:absolute;left:-2px;bottom:100%;margin-bottom:2px;padding:1px 6px;border-radius:4px;background:#6366f1;color:#fff;font:11px/1.5 ui-monospace,monospace;white-space:nowrap';
      box.appendChild(tag);
    }
    var stamped = el.closest ? el.closest('[data-pk-loc]') : null;
    tag.textContent = el.tagName.toLowerCase() + (stamped ? ' · ' + stamped.getAttribute('data-pk-loc') : '');
    box.style.display = 'block';
    box.style.left = rect.left + 'px';
    box.style.top = rect.top + 'px';
    box.style.width = rect.width + 'px';
    box.style.height = rect.height + 'px';
  }
  function clearPick() {
    pickedEl = null;
    hoverEl = null;
    if (hoverBox) hoverBox.style.display = 'none';
  }
  function ours(el) { return el && el.getAttribute && el.getAttribute('data-afa-picker'); }
  function walk(el, dir) {
    var n = null;
    if (dir === 'parent') n = el.parentElement && el.parentElement !== document.documentElement ? el.parentElement : null;
    else if (dir === 'child') n = el.firstElementChild;
    else if (dir === 'prev') n = el.previousElementSibling;
    else if (dir === 'next') n = el.nextElementSibling;
    var back = dir === 'prev';
    while (n && (ours(n) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName))) n = back ? n.previousElementSibling : n.nextElementSibling;
    return n;
  }
  function move(dir) {
    var from = pickedEl || hoverEl;
    var n = from && walk(from, dir);
    if (!n) return;
    boxAt(n);
    if (pickedEl) { pickedEl = n; sendPicked(n); } else hoverEl = n;
  }
  window.addEventListener('message', function(ev) {
    var d = ev && ev.data;
    if (ev.source !== window.parent || !d || d.source !== 'afa-app-host') return;
    if (d.kind === 'set-picker') {
      picking = Boolean(d.enabled);
      clearPick();
      document.documentElement.style.cursor = picking ? 'crosshair' : '';
    } else if (d.kind === 'pick-move') {
      move(String(d.dir));
    }
  });
  document.addEventListener('mousemove', function(ev) {
    if (!picking) return;
    var t = ev.target;
    if (!t || (hoverBox && t === hoverBox)) return;
    hoverEl = t;
    boxAt(t);
  }, true);
  // Alt+arrows walk the DOM; Enter picks the element walked to. Handled here, so not forwarded.
  document.addEventListener('keydown', function(ev) {
    if ((!picking && !pickedEl) || ev.ctrlKey || ev.metaKey) return;
    var dirs = { ArrowUp: 'parent', ArrowDown: 'child', ArrowLeft: 'prev', ArrowRight: 'next' };
    if (ev.altKey && dirs[ev.key]) { ev.preventDefault(); move(dirs[ev.key]); }
    else if (picking && hoverEl && ev.key === 'Enter' && !ev.altKey) { ev.preventDefault(); pick(hoverEl); }
  }, true);
  document.addEventListener('click', function(ev) {
    if (!picking) {
      // Using the page again ends a pick, so Enter, P, C and E are the page's keys again.
      if (pickedEl) clearPick();
      return;
    }
    ev.preventDefault();
    ev.stopPropagation();
    pick(ev.target);
  }, true);
  function pick(t) {
    picking = false;
    document.documentElement.style.cursor = '';
    pickedEl = t;
    boxAt(t);
    sendPicked(t);
  }
  function sendPicked(t) {
    var selector = computeSelector(t);
    var labelText = (t && t.textContent ? t.textContent.trim().replace(/\\s+/g, ' ').slice(0, 32) : '') || selector;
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
  }
`;

const EDIT_JS = `
  // Edit in place: retype one stamped element's text, or its colour and size. The host maps the
  // change onto the element's source lines and saves it as a new version.
  var editing = false;
  var current = null;
  var before = null;
  var bar = null;
  var noteEl = null;
  function note(msg) {
    if (!noteEl) {
      noteEl = document.createElement('div');
      noteEl.setAttribute('data-afa-picker', '1');
      noteEl.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;max-width:360px;padding:8px 10px;border-radius:8px;background:#111;color:#fff;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3)';
      (document.body || document.documentElement).appendChild(noteEl);
    }
    noteEl.textContent = msg;
    noteEl.style.display = 'block';
    clearTimeout(noteEl._t);
    noteEl._t = setTimeout(function() { noteEl.style.display = 'none'; }, 5000);
  }
  function toHex(c) {
    var m = String(c).match(/\\d+/g);
    if (!m || m.length < 3) return '#000000';
    return '#' + m.slice(0, 3).map(function(n) { return ('0' + Number(n).toString(16)).slice(-2); }).join('');
  }
  function closeBar() { if (bar) { bar.remove(); bar = null; } }
  function finish(save) {
    if (!current) return;
    var el = current;
    current = null;
    el.removeAttribute('contenteditable');
    closeBar();
    if (!save) {
      el.innerHTML = before.html;
      el.style.color = before.color;
      el.style.fontSize = before.fontSize;
      return;
    }
    var style = {};
    if (el.style.color !== before.color) style.color = toHex(el.style.color);
    if (el.style.fontSize !== before.fontSize) style['font-size'] = el.style.fontSize;
    if (el.textContent === before.text && !Object.keys(style).length) return;
    send({
      kind: 'edited',
      loc: el.getAttribute('data-pk-loc'),
      tag: el.tagName.toLowerCase(),
      oldHtml: before.html,
      oldText: before.text,
      newText: el.textContent,
      style: style
    });
  }
  function button(label, title, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.title = title;
    b.style.cssText = 'all:unset;cursor:pointer;padding:2px 7px;border-radius:5px;background:#222;color:#fff';
    b.addEventListener('mousedown', function(ev) { ev.preventDefault(); });
    b.addEventListener('click', function(ev) { ev.preventDefault(); ev.stopPropagation(); fn(); });
    return b;
  }
  function openEditor(el) {
    if (el.children.length) {
      note('This text spans several elements, so it cannot be retyped here; edit the source or ask the agent.');
      return;
    }
    var cs = getComputedStyle(el);
    before = { html: el.innerHTML, text: el.textContent, color: el.style.color, fontSize: el.style.fontSize };
    current = el;
    try { el.setAttribute('contenteditable', 'plaintext-only'); } catch (e) { el.setAttribute('contenteditable', 'true'); }
    if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
    el.focus();
    if (hoverBox) hoverBox.style.display = 'none';
    bar = document.createElement('div');
    bar.setAttribute('data-afa-picker', '1');
    var r = el.getBoundingClientRect();
    bar.style.cssText = 'position:fixed;z-index:2147483647;display:flex;gap:4px;align-items:center;padding:4px;border-radius:8px;background:#111;color:#fff;font:12px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3)';
    bar.style.left = Math.max(4, r.left) + 'px';
    bar.style.top = Math.max(4, r.top - 36) + 'px';
    var color = document.createElement('input');
    color.type = 'color';
    color.title = 'Text colour';
    color.value = toHex(cs.color);
    color.style.cssText = 'width:24px;height:20px;border:0;padding:0;background:none;cursor:pointer';
    color.addEventListener('input', function() { el.style.color = color.value; });
    var size = function(f) { el.style.fontSize = Math.max(6, Math.round(parseFloat(getComputedStyle(el).fontSize) * f)) + 'px'; };
    bar.appendChild(color);
    bar.appendChild(button('A−', 'Smaller', function() { size(1 / 1.1); }));
    bar.appendChild(button('A+', 'Larger', function() { size(1.1); }));
    bar.appendChild(button('Save', 'Save (Enter)', function() { finish(true); }));
    bar.appendChild(button('Cancel', 'Cancel (Esc)', function() { finish(false); }));
    (document.body || document.documentElement).appendChild(bar);
  }
  window.addEventListener('message', function(ev) {
    var d = ev && ev.data;
    if (ev.source !== window.parent || !d || d.source !== 'afa-app-host') return;
    if (d.kind === 'set-edit') {
      editing = Boolean(d.enabled);
      if (!editing) { finish(true); if (hoverBox) hoverBox.style.display = 'none'; }
      document.documentElement.style.cursor = editing ? 'text' : '';
    } else if (d.kind === 'edit-picked') {
      // E on a picked element: edit it (or its nearest source element) in place.
      var target = pickedEl && pickedEl.closest ? pickedEl.closest('[data-pk-loc]') : null;
      editing = true;
      document.documentElement.style.cursor = 'text';
      clearPick();
      if (target) openEditor(target);
      else note('This element is not in the source, so it cannot be edited here.');
    } else if (d.kind === 'edit-result' && !d.ok) {
      note(String(d.error || 'Could not save that edit.'));
    }
  });
  document.addEventListener('mousemove', function(ev) {
    if (!editing || current || picking) return;
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-pk-loc]') : null;
    var box = ensureBox();
    if (!t) { box.style.display = 'none'; return; }
    var rect = t.getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = rect.left + 'px';
    box.style.top = rect.top + 'px';
    box.style.width = rect.width + 'px';
    box.style.height = rect.height + 'px';
  }, true);
  document.addEventListener('click', function(ev) {
    if (!editing || picking) return;
    if (bar && bar.contains(ev.target)) return;
    if (current) {
      if (!current.contains(ev.target)) finish(true);
      return;
    }
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-pk-loc]') : null;
    if (!t) return;
    ev.preventDefault();
    ev.stopPropagation();
    openEditor(t);
  }, true);
  document.addEventListener('keydown', function(ev) {
    if (!current) return;
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); finish(true); }
    else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
  }, true);
  // A save reloads the frame; the host answers this with the mode it is in.
  send({ kind: 'ready' });
`;


const KEY_BRIDGE_JS = `
  var forwardableKey = ${forwardableKey.toString()};
  window.addEventListener('keydown', function(ev) {
    if (ev.defaultPrevented || ev.isComposing) return;
    var t = ev.target;
    var editable = !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')));
    if (!forwardableKey(ev, editable, picking || pickedEl !== null)) return;
    // Escape and ? stay usable by the page itself (close its dialog, type it); the rest are ours.
    var k = String(ev.key);
    if (k !== 'Escape' && k !== '?') ev.preventDefault();
    send({ kind: 'key', key: ev.key, code: ev.code, ctrlKey: ev.ctrlKey, metaKey: ev.metaKey, shiftKey: ev.shiftKey, altKey: ev.altKey });
  });
  // The host hides its toolbars while the pointer rests; it cannot see the pointer inside this frame.
  var lastMove = 0;
  window.addEventListener('pointermove', function() {
    var now = Date.now();
    if (now - lastMove < 250) return;
    lastMove = now;
    send({ kind: 'activity' });
  }, { passive: true });
`;

// Page runtime (T-061..T-064): pokki.use(name), relayed through the host page, which scopes it to this
// pokki (and to this canvas node or slide). Every sandboxed HTML page gets the same runtime.
const RUNTIME_JS = `
  var rpcSeq = 0;
  var rpcPending = {};
  var roomHandlers = [];
  var SLOW = { 'ai.ask': 1, 'assets.upload': 1, 'dictation.listen': 1 };
  function rpc(op, args) {
    return new Promise(function(resolve, reject) {
      var id = ++rpcSeq;
      rpcPending[id] = { resolve: resolve, reject: reject };
      send({ kind: 'rpc', id: id, op: op, args: args || {} });
      setTimeout(function() {
        if (rpcPending[id]) { delete rpcPending[id]; reject(new Error('pokki: ' + op + ' timed out')); }
      }, SLOW[op] ? 60000 : 15000);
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
  function collection(name) {
    return {
      list: function(opts) { return rpc('db.list', { c: name, opts: opts || {} }); },
      get: function(id) { return rpc('db.get', { c: name, id: id }); },
      insert: function(data) { return rpc('db.insert', { c: name, data: data }); },
      update: function(id, data) { return rpc('db.update', { c: name, id: id, data: data }); },
      delete: function(id) { return rpc('db.delete', { c: name, id: id }); }
    };
  }
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var namespaces = {
    kv: {
      get: function(key) { return rpc('kv.get', { key: key }); },
      set: function(key, value) { return rpc('kv.set', { key: key, value: value }); },
      delete: function(key) { return rpc('kv.delete', { key: key }); },
      list: function() { return rpc('kv.list'); }
    },
    user: { get: function() { return rpc('user.get'); } },
    // ai.ask("prompt") or ai.ask({ system, messages, prompt }) -> { text, credits: { used, limit } }
    ai: { ask: function(input) { return rpc('ai.ask', typeof input === 'string' ? { prompt: input } : (input || {})); } },
    room: {
      send: function(payload) { return rpc('room.send', { payload: payload }); },
      onMessage: function(fn) {
        roomHandlers.push(fn);
        return function() { roomHandlers = roomHandlers.filter(function(h) { return h !== fn; }); };
      }
    },
    // assets.upload(blob | file, name?) -> { id, url, mimeType, sizeBytes }
    assets: { upload: function(blob, name) { return rpc('assets.upload', { blob: blob, name: name || (blob && blob.name) || 'upload' }); } },
    // downloads.save(name, text | blob, mimeType?)
    downloads: { save: function(name, data, mime) { return rpc('downloads.save', { name: name, data: data, mime: mime }); } },
    // db.collection("signups").insert({...}) / list({ where, after, limit }) / get / update / delete
    db: { collection: collection },
    // comments.list() / post(body) / reply(commentId, body): the pokki's shared comment store, as the viewer
    comments: {
      list: function() { return rpc('comments.list'); },
      post: function(body) { return rpc('comments.post', { body: body }); },
      reply: function(id, body) { return rpc('comments.post', { body: body, parentId: id }); }
    },
    // dictation.listen({ lang? }) -> the transcript (the host page holds the microphone)
    dictation: Recognition ? { listen: function(opts) { return rpc('dictation.listen', opts || {}); } } : null,
    // tts.speak(text, { lang?, rate? })
    tts: window.speechSynthesis ? { speak: function(text, opts) { return rpc('tts.speak', Object.assign({ text: String(text) }, opts || {})); } } : null
  };
  window.pokki = Object.freeze({
    use: function(name) { return Promise.resolve(Object.prototype.hasOwnProperty.call(namespaces, name) ? namespaces[name] : null); }
  });
`;

// Canvas HTML nodes and HTML slides: the page runtime, the picker and editing (no console stream).
const PICKER_BRIDGE = `<script>
(function() {
  function send(payload) {
    try { window.parent.postMessage(Object.assign({ source: 'afa-app-sandbox' }, payload), '*'); } catch {}
  }
${RUNTIME_JS}
${PICKER_JS}
${EDIT_JS}
${KEY_BRIDGE_JS}
})();
</script>`;

function withPicker(html: string): string {
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${PICKER_BRIDGE}\n</head>`) : `${PICKER_BRIDGE}\n${html}`;
}

export function buildAppHtml(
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

  ${RUNTIME_JS}
${PICKER_JS}
${EDIT_JS}
${KEY_BRIDGE_JS}
})();
</script>`;

  if (/<\/head>/i.test(assembled)) {
    // Function replacers: a replacement string would expand $' and $& found in the page's own code.
    assembled = assembled.replace(/<\/head>/i, () => `${extraCss}\n${bridgeScript}\n</head>`);
  } else {
    assembled = `${extraCss}\n${bridgeScript}\n${assembled}`;
  }

  if (extraJs) {
    if (/<\/body>/i.test(assembled)) {
      assembled = assembled.replace(/<\/body>/i, () => `${extraJs}\n</body>`);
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
    viewRev?: number;
  };
  // Source lines on every written element (data-pk-loc), so a pick knows where it lives.
  const stamp = (html: string, file: string) =>
    stampCached(`${id}@v${artifact.version}r${artifact.viewRev ?? 0}/${file}`, html, file);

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
  // A pokki wearing a design system gets its tokens first in <head>, so the page's own CSS can override them.
  const design = c.env.DB
    ? await c.env.DB.prepare('SELECT ds_id, pin FROM design_links WHERE pokki_id = ?').bind(id).first<{ ds_id: string; pin: number | null }>()
    : null;
  if (design) {
    const link = `<link rel="stylesheet" href="${appOrigin}/ds/${design.ds_id}/tokens.css${design.pin ? `?v=${design.pin}` : ''}">`;
    rawHtml = /<head[^>]*>/i.test(rawHtml) ? rawHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${link}`) : `${link}\n${rawHtml}`;
  }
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
