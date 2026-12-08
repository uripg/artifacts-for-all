-- Plans, prices, limits and benefits come from Polar (T-055). The last good catalog is kept here and
-- served when Polar is unreachable; it is refreshed every few minutes and on product/benefit webhooks.
CREATE TABLE IF NOT EXISTS plan_catalog (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  json TEXT NOT NULL,
  fetched_at INTEGER NOT NULL
);

-- The Polar product a user pays for. Existing users keep their plan: user.plan holds the plan key
-- (Polar metadata "tier"), which resolves through the catalog until a webhook fills this in.
ALTER TABLE user ADD COLUMN plan_product_id TEXT;
