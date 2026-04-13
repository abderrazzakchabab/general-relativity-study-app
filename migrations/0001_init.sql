-- D1 Migration: Initial schema for GR Study App

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  lecture_id INTEGER NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  completed_at INTEGER,
  UNIQUE(user_id, lecture_id)
);

CREATE TABLE IF NOT EXISTS exercise_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  exercise_id TEXT NOT NULL,
  lecture_id INTEGER NOT NULL,
  correct INTEGER NOT NULL DEFAULT 0,
  attempted_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  score REAL NOT NULL,
  total_questions INTEGER NOT NULL,
  answers TEXT NOT NULL,
  completed_at INTEGER NOT NULL DEFAULT (unixepoch()),
  passed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  exam_attempt_id INTEGER NOT NULL REFERENCES exam_attempts(id),
  score REAL NOT NULL,
  issued_at INTEGER NOT NULL DEFAULT (unixepoch())
);
