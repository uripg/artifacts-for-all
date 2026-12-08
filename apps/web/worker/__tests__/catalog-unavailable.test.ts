import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class {} }));
import { CatalogUnavailableError, getCatalog } from '../lib/catalog.js';
import { fakeD1 } from './doHarness.js';

describe('no plan catalog', () => {
  it('answers 503 with a reason, not a 500', async () => {
    const d1 = fakeD1([]);
    d1.db.exec('CREATE TABLE plan_catalog (id INTEGER PRIMARY KEY, json TEXT NOT NULL, fetched_at INTEGER NOT NULL)');
    await expect(getCatalog({ DB: d1 } as never)).rejects.toBeInstanceOf(CatalogUnavailableError);
    const { default: app } = await import('../index.js');
    const res = await app.request('/api/v1/billing/plans', {}, { DB: d1 });
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ code: 'PLANS_UNAVAILABLE', error: expect.stringContaining('POLAR_ACCESS_TOKEN') });
  });
});
