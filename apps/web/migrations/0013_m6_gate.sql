-- M6 gate fixes.
-- A sub-pokki's parent is fixed when it is created; links drawn later never make a pokki a child.
ALTER TABLE pokkis ADD COLUMN parent_id TEXT;
CREATE INDEX IF NOT EXISTS idx_pokkis_parent ON pokkis(parent_id);

-- Last Polar subscription change applied, so a late or replayed webhook cannot undo a newer one.
ALTER TABLE workspaces ADD COLUMN polar_modified_at INTEGER;

-- Workspace pokkis belong to the workspace owner; members reach them through their role only.
UPDATE pokkis SET owner_id = (SELECT w.owner_id FROM workspaces w WHERE w.id = pokkis.workspace_id)
WHERE workspace_id IS NOT NULL AND EXISTS (SELECT 1 FROM workspaces w WHERE w.id = pokkis.workspace_id);

-- Members who hold a paid seat: the owner first, then by invite order. 0 seats (lapsed) leaves none.
CREATE VIEW IF NOT EXISTS active_workspace_members AS
  SELECT workspace_id, email, role FROM (
    SELECT m.workspace_id, m.email, m.role, w.seats,
      ROW_NUMBER() OVER (PARTITION BY m.workspace_id ORDER BY (m.email = lower(o.email)) DESC, m.created_at, m.email) AS n
    FROM workspace_members m
    JOIN workspaces w ON w.id = m.workspace_id
    JOIN user o ON o.id = w.owner_id
  ) WHERE n <= seats;

DROP VIEW IF EXISTS pokki_roles;
CREATE VIEW pokki_roles AS
  SELECT g.pokki_id, u.id AS user_id, g.role
  FROM pokki_grants g JOIN user u ON lower(u.email) = g.email AND u.email_verified = 1
  UNION ALL
  -- Sub-pokkis share their canvas's grants.
  SELECT c.id AS pokki_id, u.id AS user_id, g.role
  FROM pokkis c
  JOIN pokki_grants g ON g.pokki_id = c.parent_id
  JOIN user u ON lower(u.email) = g.email AND u.email_verified = 1
  UNION ALL
  SELECT p.id AS pokki_id, u.id AS user_id, m.role
  FROM pokkis p
  JOIN active_workspace_members m ON m.workspace_id = p.workspace_id
  JOIN user u ON lower(u.email) = m.email AND u.email_verified = 1;
