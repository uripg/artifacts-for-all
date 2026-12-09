-- Explore: a pokki can be listed, with a description, for everyone ('public') or for its workspace.
-- Listing never widens access; the public page shows only pokkis that open by link.
ALTER TABLE pokkis ADD COLUMN description TEXT;
ALTER TABLE pokkis ADD COLUMN listed TEXT CHECK (listed IN ('public', 'workspace'));
ALTER TABLE pokkis ADD COLUMN listed_at INTEGER;
-- Who listed it: the author shown on Explore (workspace pokkis are owned by the workspace owner).
ALTER TABLE pokkis ADD COLUMN listed_by TEXT;
-- A handle: the unique username a person claims, shown as @handle on what they list.
ALTER TABLE user ADD COLUMN handle TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_handle ON user(handle) WHERE handle IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pokkis_listed ON pokkis(listed, listed_at) WHERE listed IS NOT NULL;
