-- AI credits (T-044): calls charged per account per calendar month (UTC).
-- account is "user:<id>" for personal pokkis, "ws:<id>" for pokkis in a paid workspace.
CREATE TABLE IF NOT EXISTS ai_usage (
  account TEXT NOT NULL,
  period TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (account, period)
);
