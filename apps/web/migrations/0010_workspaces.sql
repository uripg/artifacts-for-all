-- Workspaces (Team plan): members by verified email with the same roles as grants (viewer,
-- commenter, editor). Pokkis in a workspace use the workspace's pooled limits (Pro per seat).
CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner_id TEXT NOT NULL REFERENCES user(id),
  -- Paid seats; set by billing (T-038). 0 seats holds no pokkis.
  seats INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workspaces_owner ON workspaces(owner_id);

CREATE TABLE IF NOT EXISTS workspace_members (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('viewer', 'commenter', 'editor')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, email)
);
CREATE INDEX IF NOT EXISTS idx_workspace_members_email ON workspace_members(email);

ALTER TABLE pokkis ADD COLUMN workspace_id TEXT;
CREATE INDEX IF NOT EXISTS idx_pokkis_workspace ON pokkis(workspace_id);

-- Every role a signed-in account holds on a pokki: its grants, and its workspace's membership.
CREATE VIEW IF NOT EXISTS pokki_roles AS
  SELECT g.pokki_id, u.id AS user_id, g.role
  FROM pokki_grants g JOIN user u ON lower(u.email) = g.email AND u.email_verified = 1
  UNION ALL
  SELECT p.id AS pokki_id, u.id AS user_id, m.role
  FROM pokkis p
  JOIN workspace_members m ON m.workspace_id = p.workspace_id
  JOIN user u ON lower(u.email) = m.email AND u.email_verified = 1;
