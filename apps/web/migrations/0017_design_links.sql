-- A pokki wearing a design system: follow its latest version (pin NULL) or pin one version.
CREATE TABLE IF NOT EXISTS design_links (
  pokki_id TEXT PRIMARY KEY,
  ds_id TEXT NOT NULL,
  pin INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_design_links_ds ON design_links(ds_id);
