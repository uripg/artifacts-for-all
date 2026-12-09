import type { Plugin } from 'prettier';
import type { CodeLang } from './languages';

const PARSER: Partial<Record<CodeLang, string>> = {
  html: 'html', css: 'css', js: 'babel', jsx: 'babel', ts: 'typescript', tsx: 'typescript', json: 'json', md: 'markdown', yaml: 'yaml',
};

export const canFormat = (lang: CodeLang): boolean => lang in PARSER;

async function plugins(lang: CodeLang): Promise<Plugin[]> {
  switch (lang) {
    case 'html':
      // html embeds css and js, so it needs those printers too
      return (await Promise.all([import('prettier/plugins/html'), import('prettier/plugins/postcss'), import('prettier/plugins/babel'), import('prettier/plugins/estree')])) as unknown as Plugin[];
    case 'css':
      return (await Promise.all([import('prettier/plugins/postcss')])) as unknown as Plugin[];
    case 'ts':
    case 'tsx':
      return (await Promise.all([import('prettier/plugins/typescript'), import('prettier/plugins/estree')])) as unknown as Plugin[];
    case 'md':
      return (await Promise.all([import('prettier/plugins/markdown')])) as unknown as Plugin[];
    case 'yaml':
      return (await Promise.all([import('prettier/plugins/yaml')])) as unknown as Plugin[];
    default: // js, jsx, json
      return (await Promise.all([import('prettier/plugins/babel'), import('prettier/plugins/estree')])) as unknown as Plugin[];
  }
}

/** Prettier, loaded only when someone formats. Throws a one-line message ("Line 3: ...") when the code does not parse. */
export async function formatCode(code: string, lang: CodeLang): Promise<string> {
  const parser = PARSER[lang];
  if (!parser) throw new Error('No formatter for this language');
  const [{ format }, pl] = await Promise.all([import('prettier/standalone'), plugins(lang)]);
  try {
    return await format(code, { parser, plugins: pl, tabWidth: 2, printWidth: 100, singleQuote: true });
  } catch (e) {
    const err = e as { message?: string; loc?: { start?: { line?: number } } };
    const first = (err.message ?? 'Could not format').split('\n')[0].replace(/\s*\(\d+:\d+\)\s*$/, '');
    throw new Error(err.loc?.start?.line ? `Line ${err.loc.start.line}: ${first}` : first);
  }
}
