-- Parent canvas -> child pokki links, mirrored from canvas 'artifact' nodes by the canvas's
-- Durable Object (outline, search and plan caps read them here). Cycles may exist in data;
-- readers keep a visited set. A deleted child's node can stay on its canvas, so readers join
-- pokkis and skip deleted_at IS NOT NULL. Backfill existing canvases once after applying:
--   curl -X POST "$ORIGIN/api/v1/internal/backfill-edges?after=" -H "X-Admin-Token: $ADMIN_TOKEN"
--   (repeat with after=<next> until next is null)
CREATE TABLE IF NOT EXISTS pokki_edges (
  parent_id TEXT NOT NULL,
  child_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (parent_id, child_id)
);
CREATE INDEX IF NOT EXISTS idx_pokki_edges_child ON pokki_edges(child_id);
