-- Full-text search over pokki text, one row per addressable node of the agent view.
-- search_nodes is the source; pokki_search is an FTS5 index over it, kept in step by triggers.
-- D1 cannot export a database that has virtual tables. Before `wrangler d1 export`:
--   DROP TABLE pokki_search;
-- and afterwards recreate it with the CREATE VIRTUAL TABLE below, then:
--   INSERT INTO pokki_search(pokki_search) VALUES ('rebuild');
CREATE TABLE IF NOT EXISTS search_nodes (
  pokki_id TEXT NOT NULL,
  address TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  version INTEGER NOT NULL,
  PRIMARY KEY (pokki_id, address)
);

CREATE VIRTUAL TABLE IF NOT EXISTS pokki_search USING fts5(
  title, body, content='search_nodes', content_rowid='rowid', tokenize='porter unicode61'
);

CREATE TRIGGER IF NOT EXISTS search_nodes_ai AFTER INSERT ON search_nodes BEGIN
  INSERT INTO pokki_search(rowid, title, body) VALUES (new.rowid, new.title, new.body);
END;
CREATE TRIGGER IF NOT EXISTS search_nodes_ad AFTER DELETE ON search_nodes BEGIN
  INSERT INTO pokki_search(pokki_search, rowid, title, body) VALUES ('delete', old.rowid, old.title, old.body);
END;
CREATE TRIGGER IF NOT EXISTS search_nodes_au AFTER UPDATE ON search_nodes BEGIN
  INSERT INTO pokki_search(pokki_search, rowid, title, body) VALUES ('delete', old.rowid, old.title, old.body);
  INSERT INTO pokki_search(rowid, title, body) VALUES (new.rowid, new.title, new.body);
END;
