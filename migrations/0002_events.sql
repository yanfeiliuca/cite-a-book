CREATE TABLE IF NOT EXISTS shipsite_events(id TEXT PRIMARY KEY, name TEXT, path TEXT, props TEXT, occurred_at TEXT, sid TEXT);
CREATE INDEX IF NOT EXISTS events_time ON shipsite_events(occurred_at);
CREATE TABLE IF NOT EXISTS daily_usage(bucket TEXT PRIMARY KEY, day INTEGER, count INTEGER);
