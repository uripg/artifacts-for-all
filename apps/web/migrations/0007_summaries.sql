-- One-line summaries for cards: written by an agent or person (with the version it describes)
-- and a derived fallback the pokki's Durable Object keeps current.
ALTER TABLE pokkis ADD COLUMN summary TEXT;
ALTER TABLE pokkis ADD COLUMN summary_version INTEGER;
ALTER TABLE pokkis ADD COLUMN derived_summary TEXT;
