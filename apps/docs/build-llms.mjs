// After `vitepress build`: puts the raw Markdown pages next to the HTML (https://docs.pokki.me/cli.md) and builds
// llms-full.txt (every page in the order of index.md plus the CLI skill). Run by `pnpm docs:build`.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const here = new URL('.', import.meta.url).pathname;
const dist = join(here, '.vitepress/dist');
if (!existsSync(dist)) throw new Error('run vitepress build first');

const skip = new Set(['node_modules', '.vitepress', 'public']);
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (skip.has(e.name) ? [] : walk(join(dir, e.name))) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
const files = walk(here).map((f) => relative(here, f)).sort();

// Order: index first, then the order links appear in it, then anything left.
const index = readFileSync(join(here, 'index.md'), 'utf8');
const linked = [...index.matchAll(/\]\(\.\/([^)#\s]+\.md)/g)].map((m) => m[1]);
const order = ['index.md', ...linked.filter((f) => files.includes(f)), ...files].filter((f, i, a) => a.indexOf(f) === i);

for (const f of files) {
  mkdirSync(join(dist, f, '..'), { recursive: true });
  cpSync(join(here, f), join(dist, f));
}
if (existsSync(join(here, 'benchmarks'))) cpSync(join(here, 'benchmarks'), join(dist, 'benchmarks'), { recursive: true });

const skill = join(here, '../../skills/artifacts-for-all/SKILL.md');
const parts = order.map((f) => '<!-- ' + f + ' -->\n' + readFileSync(join(here, f), 'utf8').trim());
if (existsSync(skill)) parts.push('<!-- skills/artifacts-for-all/SKILL.md (printed by `pokki skill --print`) -->\n' + readFileSync(skill, 'utf8').trim());
const head = '# Pokki: full documentation\n\n> Everything in https://docs.pokki.me/llms.txt in one file, for agents that prefer a single fetch. Generated from apps/docs by build-llms.mjs.\n';
writeFileSync(join(dist, 'llms-full.txt'), head + '\n---\n\n' + parts.join('\n\n---\n\n') + '\n');
console.log('docs: ' + files.length + ' pages + llms-full.txt -> .vitepress/dist');
