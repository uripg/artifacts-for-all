// Open Graph tags for link previews, injected into the SPA shell by the worker.
export interface OgMeta {
  title: string;
  description: string;
  url: string;
  /** A real picture of the page: only publicly listed pokkis have one. */
  image?: string;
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
  // One brand card (public/og.jpg) for every page, so nothing from a pokki ends up in the picture;
  // a publicly listed pokki shows its own screenshot instead (1280×800, the Explore miniature).
  const image = meta.image ?? new URL('/og.jpg', meta.url).href;
  const tags: Array<[string, string, string]> = [
    ['property', 'og:site_name', 'Pokki'],
    ['property', 'og:type', 'website'],
    ['property', 'og:title', meta.title],
    ['property', 'og:description', meta.description],
    ['property', 'og:url', meta.url],
    ['property', 'og:image', image],
    ['property', 'og:image:width', meta.image ? '1280' : '1200'],
    ['property', 'og:image:height', meta.image ? '800' : '630'],
    ['property', 'og:image:alt', meta.image ? meta.title : 'Pokki: vibe it, pokki it, send the link.'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:image', image],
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
  'design-system': 'Design system',
  board: 'Board',
  form: 'Form',
};

export function pokkiOgMeta(
  row: { title: string; type: string; listed?: string | null; description?: string | null } | null,
  url: string,
  image?: string,
): OgMeta {
  if (!row) {
    return {
      title: 'Pokki',
      description: 'Live canvases, docs, sheets, slides and boards for any coding agent.',
      url,
    };
  }
  if (row.listed === 'public') {
    return { title: row.title, description: row.description || `${TYPE_LABELS[row.type] ?? 'Pokki'} on Pokki`, url, image };
  }
  return {
    title: row.title,
    description: `${TYPE_LABELS[row.type] ?? 'Pokki'} on Pokki · shared by private link`,
    url,
  };
}
