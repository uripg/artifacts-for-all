-- Explore: how often a listed pokki was remixed, what a remix came from, and the team's featured picks.
ALTER TABLE pokkis ADD COLUMN remixes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pokkis ADD COLUMN remixed_from TEXT;
ALTER TABLE pokkis ADD COLUMN featured_at INTEGER;
