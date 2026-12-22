-- Van Lam Academy — Cloudflare D1 (SQLite) Schema
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student', -- student | teacher | admin
  grade_tier INTEGER NOT NULL DEFAULT 2,
  gold INTEGER NOT NULL DEFAULT 300,
  gems INTEGER NOT NULL DEFAULT 50,
  total_stars INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS stage_progress (
  user_id TEXT NOT NULL,
  stage_id TEXT NOT NULL,
  stars INTEGER NOT NULL DEFAULT 0,
  best_damage INTEGER NOT NULL DEFAULT 0,
  best_time_sec INTEGER NOT NULL DEFAULT 90,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, stage_id)
);

CREATE TABLE IF NOT EXISTS custom_questions (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  grade_tier INTEGER NOT NULL,
  difficulty INTEGER NOT NULL DEFAULT 2,
  prompt TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_index INTEGER NOT NULL,
  hint TEXT NOT NULL,
  author_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS class_rooms (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  stage_id TEXT NOT NULL,
  host_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS room_scores (
  room_code TEXT NOT NULL,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  stars INTEGER NOT NULL DEFAULT 0,
  accuracy INTEGER NOT NULL DEFAULT 0,
  total_damage INTEGER NOT NULL DEFAULT 0,
  elapsed_sec INTEGER NOT NULL DEFAULT 90,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (room_code, user_id)
);
