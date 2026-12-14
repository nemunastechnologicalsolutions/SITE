CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  service TEXT NOT NULL,
  category TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'new',
  payload TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  rate_key TEXT NOT NULL,
  notification_status TEXT NOT NULL DEFAULT 'unconfigured'
);
CREATE INDEX IF NOT EXISTS inquiries_rate_window ON inquiries (rate_key, created_at);
CREATE INDEX IF NOT EXISTS inquiries_duplicate_window ON inquiries (fingerprint, rate_key, created_at);
