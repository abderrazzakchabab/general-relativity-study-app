import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and, desc } from "drizzle-orm";
import {
  users, progress, exerciseAttempts, examAttempts, certificates,
  type User, type InsertUser, type Progress, type ExerciseAttempt, type ExamAttempt, type Certificate,
  insertUserSchema, insertProgressSchema, insertExerciseAttemptSchema, insertExamAttemptSchema, insertCertificateSchema,
} from "@shared/schema";

const sqlite = new Database("gr_study.db");
const db = drizzle(sqlite);

// Create tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
  );
  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    lecture_id INTEGER NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    completed_at INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS exercise_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    lecture_id INTEGER NOT NULL,
    correct INTEGER NOT NULL DEFAULT 0,
    attempted_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS exam_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    score REAL NOT NULL,
    total_questions INTEGER NOT NULL,
    answers TEXT NOT NULL,
    completed_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    passed INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS certificates (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    exam_attempt_id INTEGER NOT NULL,
    score REAL NOT NULL,
    issued_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id)
  );
`);

export interface IStorage {
  // Users
  getUser(id: string): User | undefined;
  getUserByEmail(email: string): User | undefined;
  upsertUser(user: { id: string; email: string; name: string }): User;

  // Progress
  getUserProgress(userId: string): Progress[];
  markLectureComplete(userId: string, lectureId: number): void;

  // Exercises
  recordExerciseAttempt(userId: string, exerciseId: string, lectureId: number, correct: boolean): void;
  getUserExerciseAttempts(userId: string): ExerciseAttempt[];

  // Exam
  recordExamAttempt(userId: string, score: number, totalQuestions: number, answers: string, passed: boolean): ExamAttempt;
  getUserExamAttempts(userId: string): ExamAttempt[];
  getBestExamAttempt(userId: string): ExamAttempt | undefined;

  // Certificates
  createCertificate(id: string, userId: string, examAttemptId: number, score: number): Certificate;
  getUserCertificate(userId: string): Certificate | undefined;
  getCertificate(id: string): Certificate | undefined;
}

export const storage: IStorage = {
  getUser(id) {
    return db.select().from(users).where(eq(users.id, id)).get();
  },

  getUserByEmail(email) {
    return db.select().from(users).where(eq(users.email, email)).get();
  },

  upsertUser({ id, email, name }) {
    const existing = db.select().from(users).where(eq(users.id, id)).get();
    if (existing) {
      db.update(users).set({ email, name }).where(eq(users.id, id)).run();
      return db.select().from(users).where(eq(users.id, id)).get()!;
    }
    db.insert(users).values({ id, email, name, createdAt: new Date() }).run();
    return db.select().from(users).where(eq(users.id, id)).get()!;
  },

  getUserProgress(userId) {
    return db.select().from(progress).where(eq(progress.userId, userId)).all();
  },

  markLectureComplete(userId, lectureId) {
    const existing = db.select().from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.lectureId, lectureId)))
      .get();
    if (existing) {
      if (!existing.completed) {
        db.update(progress).set({ completed: true, completedAt: new Date() })
          .where(eq(progress.id, existing.id)).run();
      }
    } else {
      db.insert(progress).values({ userId, lectureId, completed: true, completedAt: new Date() }).run();
    }
  },

  recordExerciseAttempt(userId, exerciseId, lectureId, correct) {
    db.insert(exerciseAttempts).values({ userId, exerciseId, lectureId, correct, attemptedAt: new Date() }).run();
  },

  getUserExerciseAttempts(userId) {
    return db.select().from(exerciseAttempts).where(eq(exerciseAttempts.userId, userId)).all();
  },

  recordExamAttempt(userId, score, totalQuestions, answers, passed) {
    return db.insert(examAttempts)
      .values({ userId, score, totalQuestions, answers, passed, completedAt: new Date() })
      .returning().get();
  },

  getUserExamAttempts(userId) {
    return db.select().from(examAttempts).where(eq(examAttempts.userId, userId))
      .orderBy(desc(examAttempts.completedAt)).all();
  },

  getBestExamAttempt(userId) {
    return db.select().from(examAttempts)
      .where(and(eq(examAttempts.userId, userId), eq(examAttempts.passed, true)))
      .orderBy(desc(examAttempts.score))
      .get();
  },

  createCertificate(id, userId, examAttemptId, score) {
    db.insert(certificates).values({ id, userId, examAttemptId, score, issuedAt: new Date() }).run();
    return db.select().from(certificates).where(eq(certificates.id, id)).get()!;
  },

  getUserCertificate(userId) {
    return db.select().from(certificates).where(eq(certificates.userId, userId))
      .orderBy(desc(certificates.issuedAt)).get();
  },

  getCertificate(id) {
    return db.select().from(certificates).where(eq(certificates.id, id)).get();
  },
};
