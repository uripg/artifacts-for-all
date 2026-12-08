// Open Graph tags for link previews, injected into the SPA shell by the worker.
export interface OgMeta {
  title: string;
  description: string;
  url: string;
}

export function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildOgTags(meta: OgMeta): string {
  const tags: Array<[string, string, string]> = [
    ['property', 'og:site_name', 'Pokki'],
    ['property', 'og:type', 'website'],
    ['property', 'og:title', meta.title],
    ['property', 'og:description', meta.description],
    ['property', 'og:url', meta.url],
    ['name', 'twitter:card', 'summary'],
    ['name', 'twitter:title', meta.title],
    ['name', 'twitter:description', meta.description],
  ];
  return tags
    .map(([attr, key, content]) => `<meta ${attr}="${key}" content="${escapeAttr(content.slice(0, 300))}" />`)
    .join('');
}

// Lets agents that fetch a pokki link find its Markdown view. Only the id: never the title,
// which a sign-in-only pokki must not leak.
export function agentViewLinks(id: string): { head: string; body: string } {
  const href = `/p/${escapeAttr(id)}.md`;
  return {
    head: `<link rel="alternate" type="text/markdown" href="${href}" />`,
    body: `<noscript>Agents: read this pokki as Markdown at ${href} (or send Accept: text/markdown).</noscript>`,
  };
}

const TYPE_LABELS: Record<string, string> = {
  canvas: 'Canvas',
  doc: 'Doc',
  sheet: 'Sheet',
  slides: 'Slides',
  app: 'App',
  dashboard: 'Dashboard',
  review: 'Code review',
  diagram: 'Diagram',
  media: 'Media room',
  board: 'Board',
  form: 'Form',
};

export function pokkiOgMeta(row: { title: string; type: string } | null, url: string): OgMeta {
  if (!row) {
    return {
      title: 'Pokki',
      description: 'Live canvases, docs, sheets, slides and boards for any coding agent.',
      url,
    };
  }
  return {
    title: row.title,
    description: `${TYPE_LABELS[row.type] ?? 'Pokki'} on Pokki · shared by private link`,
    url,
  };
}
