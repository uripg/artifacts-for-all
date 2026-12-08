-- pokki.use('ai') is off until the owner turns it on for that pokki (M7 gate).
ALTER TABLE pokkis ADD COLUMN ai_enabled INTEGER NOT NULL DEFAULT 0;
