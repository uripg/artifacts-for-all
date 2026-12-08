-- Owner-private pokki types: a named starting point (base type + starter data).
CREATE TABLE IF NOT EXISTS pokki_types (
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  base_type TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  data_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (owner_id, name),
  FOREIGN KEY (owner_id) REFERENCES user(id) ON DELETE CASCADE
);
