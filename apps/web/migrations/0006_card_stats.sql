-- Per-pokki stats mirrored by each Durable Object, so cards and outlines of large trees
-- read D1 once instead of waking every child.
ALTER TABLE pokkis ADD COLUMN version INTEGER NOT NULL DEFAULT 1;
ALTER TABLE pokkis ADD COLUMN open_comments INTEGER NOT NULL DEFAULT 0;
