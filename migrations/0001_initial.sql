-- Users (will be synced from auth provider later)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  tier TEXT NOT NULL DEFAULT 'free',
  conversion_count INTEGER NOT NULL DEFAULT 0,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Saved formats
CREATE TABLE IF NOT EXISTS formats (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  columns TEXT NOT NULL,       -- JSON array of column names
  example_data TEXT,           -- JSON array of example rows
  usage_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Conversion history (metadata only, never source content)
CREATE TABLE IF NOT EXISTS conversions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  source_filename TEXT NOT NULL,
  source_type TEXT NOT NULL,
  output_rows INTEGER NOT NULL,
  output_columns INTEGER NOT NULL,
  confidence_summary TEXT NOT NULL,  -- JSON object
  processing_time_ms INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_formats_user ON formats(user_id);
CREATE INDEX IF NOT EXISTS idx_conversions_user ON conversions(user_id);
