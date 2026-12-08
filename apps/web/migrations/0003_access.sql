-- Per-person access: grants by verified email and an optional sign-in requirement.
ALTER TABLE pokkis ADD COLUMN require_sign_in INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS pokki_grants (
  pokki_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('viewer', 'commenter', 'editor')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (pokki_id, email)
);

CREATE INDEX IF NOT EXISTS idx_pokki_grants_email ON pokki_grants(email);
