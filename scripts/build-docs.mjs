// Publishes docs/ for the web: copies each page to apps/web/public/docs/ and builds llms-full.txt
// (every page in the order of docs/README.md plus the CLI skill). Run: pnpm docs:build
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const docs = join(root, 'docs');
const pub = join(root, 'apps/web/public');

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
const files = walk(docs).map((f) => relative(docs, f)).sort();

// Order: README first, then the order links appear in it, then anything left.
const readme = readFileSync(join(docs, 'README.md'), 'utf8');
const linked = [...readme.matchAll(/\]\(\.\/([^)#\s]+\.md)/g)].map((m) => m[1]);
const order = ['README.md', ...linked.filter((f) => files.includes(f)), ...files].filter((f, i, a) => a.indexOf(f) === i);

rmSync(join(pub, 'docs'), { recursive: true, force: true });
mkdirSync(join(pub, 'docs'), { recursive: true });
for (const f of files) {
  mkdirSync(join(pub, 'docs', f, '..'), { recursive: true });
  cpSync(join(docs, f), join(pub, 'docs', f));
}

if (existsSync(join(docs, 'benchmarks'))) cpSync(join(docs, 'benchmarks'), join(pub, 'docs/benchmarks'), { recursive: true });
const skill = join(root, 'skills/artifacts-for-all/SKILL.md');
const parts = order.map((f) => '<!-- docs/' + f + ' -->\n' + readFileSync(join(docs, f), 'utf8').trim());
if (existsSync(skill)) parts.push('<!-- skills/artifacts-for-all/SKILL.md (printed by `pokki skill`) -->\n' + readFileSync(skill, 'utf8').trim());
const head = '# Pokki: full documentation\n\n> Everything in https://pokki.me/llms.txt in one file, for agents that prefer a single fetch. Generated from docs/ by scripts/build-docs.mjs.\n';
writeFileSync(join(pub, 'llms-full.txt'), head + '\n---\n\n' + parts.join('\n\n---\n\n') + '\n');
console.log('docs: ' + files.length + ' pages -> apps/web/public/docs, llms-full.txt');
