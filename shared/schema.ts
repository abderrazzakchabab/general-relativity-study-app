import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const progress = sqliteTable("progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id),
  lectureId: integer("lecture_id").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});

export const exerciseAttempts = sqliteTable("exercise_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id),
  exerciseId: text("exercise_id").notNull(),
  lectureId: integer("lecture_id").notNull(),
  correct: integer("correct", { mode: "boolean" }).notNull().default(false),
  attemptedAt: integer("attempted_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const examAttempts = sqliteTable("exam_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().references(() => users.id),
  score: real("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  answers: text("answers").notNull(), // JSON string
  completedAt: integer("completed_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  passed: integer("passed", { mode: "boolean" }).notNull().default(false),
});

export const certificates = sqliteTable("certificates", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  examAttemptId: integer("exam_attempt_id").notNull().references(() => examAttempts.id),
  score: real("score").notNull(),
  issuedAt: integer("issued_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ createdAt: true });
export const insertProgressSchema = createInsertSchema(progress).omit({ id: true, completedAt: true });
export const insertExerciseAttemptSchema = createInsertSchema(exerciseAttempts).omit({ id: true, attemptedAt: true });
export const insertExamAttemptSchema = createInsertSchema(examAttempts).omit({ id: true, completedAt: true });
export const insertCertificateSchema = createInsertSchema(certificates).omit({ issuedAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Progress = typeof progress.$inferSelect;
export type ExerciseAttempt = typeof exerciseAttempts.$inferSelect;
export type ExamAttempt = typeof examAttempts.$inferSelect;
export type Certificate = typeof certificates.$inferSelect;
