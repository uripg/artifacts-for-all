-- Change feed: one row per saved version or new comment, read tree-wide through pokki_edges.
-- Rows older than 90 days are pruned by the writers.
CREATE TABLE IF NOT EXISTS pokki_events (
  cursor INTEGER PRIMARY KEY AUTOINCREMENT,
  pokki_id TEXT NOT NULL,
  node TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL,
  author TEXT NOT NULL,
  kind TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pokki_events_pokki ON pokki_events(pokki_id, cursor);
CREATE INDEX IF NOT EXISTS idx_pokki_events_at ON pokki_events(at);
