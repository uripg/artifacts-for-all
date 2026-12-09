import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { fakeD1, ALL_MIGRATIONS, makeDO } = await import('./doHarness.js');

const MIGRATIONS = ALL_MIGRATIONS;

const board = (title: string) => ({
  columns: [{ id: 'todo', title: 'To do' }],
  cards: [
    { id: 'c1', columnId: 'todo', title },
    { id: 'c2', columnId: 'todo', title: 'Write release notes' },
  ],
});

describe('search index', () => {
  it('indexes nodes on save and re-indexes only the changed one', async () => {
    const d1 = fakeD1(MIGRATIONS);
    const writes: string[] = [];
    const DB = { ...d1, batch: async (stmts: Array<{ sql?: string }>) => (writes.push(...stmts.map((s) => String(s.sql ?? ''))), d1.batch(stmts as never)) };
    const d = await makeDO('board', board('Fix the login bug'), { DB }, undefined, { ownerId: 'u1' });
    await d.settle();
    const hits = (q: string) =>
      d1.db
        .prepare(
          `SELECT n.address, snippet(pokki_search, 1, '[', ']', '…', 6) AS s FROM pokki_search
           JOIN search_nodes n ON n.rowid = pokki_search.rowid WHERE pokki_search MATCH ? ORDER BY rank`,
        )
        .all(q);
    expect(hits('login')).toEqual([{ address: 'card-c1', s: 'Fix the [login] bug' }]);
    expect(hits('releasing')).toEqual([{ address: 'card-c2', s: 'Write [release] notes' }]); // porter stemming

    writes.length = 0;
    await d.write('/update', { data: board('Fix the signup crash') }, 'PATCH');
    await d.settle();
    expect(hits('login')).toEqual([]);
    expect(hits('signup')[0]).toMatchObject({ address: 'card-c1' });
    // One upsert for the changed card; the other card is not rewritten.
    expect(writes.filter((s) => s.includes('INSERT INTO search_nodes'))).toHaveLength(1);
  });

  it('drops a removed node and skips pokkis without an account', async () => {
    const d1 = fakeD1(MIGRATIONS);
    const d = await makeDO('board', board('Alpha'), { DB: d1 }, undefined, { ownerId: 'u1' });
    await d.settle();
    await d.write('/update', { data: { ...board('Alpha'), cards: [] } }, 'PATCH');
    await d.settle();
    expect(d1.db.prepare("SELECT COUNT(*) AS n FROM search_nodes WHERE address LIKE 'card-%'").get()).toEqual({ n: 0 });

    const anon = fakeD1(MIGRATIONS);
    const a = await makeDO('board', board('Alpha'), { DB: anon });
    await a.settle();
    expect(anon.db.prepare('SELECT COUNT(*) AS n FROM search_nodes').get()).toEqual({ n: 0 });
  });

  it('keeps saving fast: the index runs after the response', async () => {
    const d1 = fakeD1(MIGRATIONS);
    const plain = await makeDO('board', board('x'), {});
    const indexed = await makeDO('board', board('x'), { DB: d1 }, undefined, { ownerId: 'u1' });
    const time = async (d: typeof plain) => {
      const t = performance.now();
      for (let i = 0; i < 40; i++) await d.write('/update', { data: board(`card ${i}`) }, 'PATCH');
      return (performance.now() - t) / 40;
    };
    const base = await time(plain);
    const withIndex = await time(indexed);
    console.log(`save ms/op: without index ${base.toFixed(2)}, with index ${withIndex.toFixed(2)}`);
    expect(withIndex).toBeLessThan(base * 2 + 2);
    await indexed.settle();
  });
});

describe('doc search sections', () => {
  const doc = { markdown: '# Spec\n\nIntro words.\n\n## Renewals\n\nThe quokka vendor renews in March.\n\n## Owners\n\nAna.' };
  const hits = (d1: ReturnType<typeof fakeD1>, q: string) =>
    d1.db
      .prepare(
        `SELECT n.address FROM pokki_search JOIN search_nodes n ON n.rowid = pokki_search.rowid WHERE pokki_search MATCH ? ORDER BY rank`,
      )
      .all(q);

  it('indexes one node per heading, so a hit names the section', async () => {
    const d1 = fakeD1(MIGRATIONS);
    const d = await makeDO('doc', doc, { DB: d1 }, undefined, { ownerId: 'u1' });
    await d.settle();
    expect(hits(d1, 'quokka')).toEqual([{ address: 'heading-renewals' }]);
    expect(hits(d1, 'ana')).toEqual([{ address: 'heading-owners' }]);
  });

  it('re-indexes a doc saved before headings had addresses, once it is opened', async () => {
    const d1 = fakeD1(MIGRATIONS);
    const d = await makeDO('doc', doc, { DB: d1 }, undefined, { ownerId: 'u1' });
    await d.settle();
    // Back to how an old doc looked: one node, no format marker.
    d1.db.prepare("DELETE FROM search_nodes WHERE address <> ''").run();
    d1.db.prepare("UPDATE search_nodes SET body = 'Spec Intro words. The quokka vendor renews in March. Ana.'").run();
    const sql = (d.instance as unknown as { sql: { exec: (q: string) => unknown } }).sql;
    sql.exec('DELETE FROM search_hashes'); // an old doc's whole-text hash no longer matches anything
    sql.exec("DELETE FROM meta WHERE key = 'search_fmt'");
    await d.get();
    await d.settle();
    expect(hits(d1, 'quokka')).toEqual([{ address: 'heading-renewals' }]);
  });
});
