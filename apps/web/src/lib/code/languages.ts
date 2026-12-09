import { LanguageDescription, type LanguageSupport } from '@codemirror/language';

export type CodeLang = 'html' | 'css' | 'js' | 'jsx' | 'ts' | 'tsx' | 'json' | 'md' | 'yaml' | 'sql' | 'python' | 'rust' | 'text';

const ALIAS: Record<string, CodeLang> = {
  html: 'html', htm: 'html', svg: 'html', xml: 'html', vue: 'html',
  css: 'css', scss: 'css', less: 'css',
  js: 'js', javascript: 'js', mjs: 'js', cjs: 'js', node: 'js',
  jsx: 'jsx', ts: 'ts', typescript: 'ts', tsx: 'tsx',
  json: 'json', jsonc: 'json', json5: 'json',
  md: 'md', markdown: 'md', mdx: 'md',
  yaml: 'yaml', yml: 'yaml',
  sql: 'sql', py: 'python', python: 'python', rs: 'rust', rust: 'rust',
};

/** A language name ("typescript"), an extension ("ts") or a path ("src/a.tsx") → the grammar we load for it. */
export function resolveLang(input?: string | null): CodeLang {
  const s = input?.trim().toLowerCase();
  if (!s) return 'text';
  if (ALIAS[s]) return ALIAS[s];
  return ALIAS[s.slice(s.lastIndexOf('.') + 1)] ?? 'text';
}

type Loadable = Exclude<CodeLang, 'text'>;

const LOADERS: Record<Loadable, () => Promise<LanguageSupport>> = {
  html: () => import('@codemirror/lang-html').then((m) => m.html()),
  css: () => import('@codemirror/lang-css').then((m) => m.css()),
  js: () => import('@codemirror/lang-javascript').then((m) => m.javascript()),
  jsx: () => import('@codemirror/lang-javascript').then((m) => m.javascript({ jsx: true })),
  ts: () => import('@codemirror/lang-javascript').then((m) => m.javascript({ typescript: true })),
  tsx: () => import('@codemirror/lang-javascript').then((m) => m.javascript({ jsx: true, typescript: true })),
  json: () => import('@codemirror/lang-json').then((m) => m.json()),
  md: () => import('@codemirror/lang-markdown').then((m) => m.markdown({ codeLanguages: FENCED })),
  yaml: () => import('@codemirror/lang-yaml').then((m) => m.yaml()),
  sql: () => import('@codemirror/lang-sql').then((m) => m.sql()),
  python: () => import('@codemirror/lang-python').then((m) => m.python()),
  rust: () => import('@codemirror/lang-rust').then((m) => m.rust()),
};

// Fenced blocks inside Markdown are highlighted with the same grammars, loaded on demand.
const FENCED = (
  [
    ['javascript', ['js', 'jsx', 'node'], 'js'],
    ['typescript', ['ts', 'tsx'], 'ts'],
    ['html', ['xml', 'svg'], 'html'],
    ['css', ['scss', 'less'], 'css'],
    ['json', ['jsonc'], 'json'],
    ['yaml', ['yml'], 'yaml'],
    ['python', ['py'], 'python'],
    ['rust', ['rs'], 'rust'],
    ['sql', [], 'sql'],
  ] as const
).map(([name, alias, lang]) =>
  LanguageDescription.of({ name, alias: [...alias], load: () => LOADERS[lang]() }),
);

const loaded = new Map<CodeLang, LanguageSupport>();
const pending = new Map<CodeLang, Promise<LanguageSupport | null>>();

/** Already-loaded grammar, so a second render of the same language highlights without a flash. */
export const peekLanguage = (lang: CodeLang): LanguageSupport | null => loaded.get(lang) ?? null;

export function loadLanguage(lang: CodeLang): Promise<LanguageSupport | null> {
  if (lang === 'text') return Promise.resolve(null);
  const hit = loaded.get(lang);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(lang);
  if (!p) {
    p = LOADERS[lang]()
      .then((support) => {
        loaded.set(lang, support);
        return support;
      })
      .catch(() => null); // a failed chunk load leaves the code as plain text
    pending.set(lang, p);
  }
  return p;
}
