-- Owners may let viewers without edit rights upload from a page (pokki.use('assets')).
ALTER TABLE pokkis ADD COLUMN viewer_uploads INTEGER NOT NULL DEFAULT 0;
