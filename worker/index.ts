/**
 * Cloudflare Worker — GR Study App API
 * Replaces the Express/SQLite backend with Hono + D1 (Cloudflare's SQLite).
 *
 * Routes:
 *   POST /api/auth/session
 *   GET  /api/user/:id
 *   GET  /api/progress/:userId
 *   POST /api/progress/complete
 *   POST /api/exercise/attempt
 *   GET  /api/exercise/attempts/:userId
 *   POST /api/exam/submit
 *   GET  /api/exam/attempts/:userId
 *   GET  /api/certificate/:userId
 *   GET  /api/certificate/id/:certId
 *
 * Static files are served automatically by Cloudflare Assets (wrangler.toml).
 */

import { Hono } from "hono";
import { cors } from "hono/cors";

type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
};

const app = new Hono<{ Bindings: Env }>();

// ── CORS ────────────────────────────────────────────────────────────────────
app.use("/api/*", cors({ origin: "*" }));

// ── Helpers ─────────────────────────────────────────────────────────────────
function uuid(): string {
  // crypto.randomUUID is available in the Workers runtime
  return crypto.randomUUID();
}

// ── Auth ────────────────────────────────────────────────────────────────────
app.post("/api/auth/session", async (c) => {
  const { userId, email, name } = await c.req.json<{
    userId: string;
    email: string;
    name?: string;
  }>();

  if (!userId || !email) {
    return c.json({ error: "userId and email required" }, 400);
  }

  const displayName = name || email.split("@")[0];

  await c.env.DB.prepare(
    `INSERT INTO users (id, email, name) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET email=excluded.email, name=excluded.name`
  )
    .bind(userId, email, displayName)
    .run();

  const user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?")
    .bind(userId)
    .first();

  return c.json({ user });
});

// ── User ────────────────────────────────────────────────────────────────────
app.get("/api/user/:id", async (c) => {
  const user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?")
    .bind(c.req.param("id"))
    .first();
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json({ user });
});

// ── Progress ────────────────────────────────────────────────────────────────
app.get("/api/progress/:userId", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM progress WHERE user_id = ?"
  )
    .bind(c.req.param("userId"))
    .all();
  return c.json({ progress: results });
});

app.post("/api/progress/complete", async (c) => {
  const { userId, lectureId } = await c.req.json<{
    userId: string;
    lectureId: number;
  }>();
  if (!userId || lectureId == null)
    return c.json({ error: "Missing fields" }, 400);

  await c.env.DB.prepare(
    `INSERT INTO progress (user_id, lecture_id, completed, completed_at)
     VALUES (?, ?, 1, unixepoch())
     ON CONFLICT(user_id, lecture_id) DO UPDATE SET completed=1, completed_at=unixepoch()`
  )
    .bind(userId, lectureId)
    .run();

  return c.json({ success: true });
});

// ── Exercises ────────────────────────────────────────────────────────────────
app.post("/api/exercise/attempt", async (c) => {
  const { userId, exerciseId, lectureId, correct } = await c.req.json<{
    userId: string;
    exerciseId: string;
    lectureId: number;
    correct: boolean;
  }>();
  if (!userId || !exerciseId || lectureId == null)
    return c.json({ error: "Missing fields" }, 400);

  await c.env.DB.prepare(
    "INSERT INTO exercise_attempts (user_id, exercise_id, lecture_id, correct) VALUES (?, ?, ?, ?)"
  )
    .bind(userId, exerciseId, lectureId, correct ? 1 : 0)
    .run();

  return c.json({ success: true });
});

app.get("/api/exercise/attempts/:userId", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM exercise_attempts WHERE user_id = ?"
  )
    .bind(c.req.param("userId"))
    .all();
  return c.json({ attempts: results });
});

// ── Exam ─────────────────────────────────────────────────────────────────────
app.post("/api/exam/submit", async (c) => {
  const { userId, answers, questions } = await c.req.json<{
    userId: string;
    answers: Record<string, number>;
    questions: Array<{ id: string; correctIndex: number }>;
  }>();
  if (!userId || !answers || !questions)
    return c.json({ error: "Missing fields" }, 400);

  // Score
  let correct = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) correct++;
  }
  const score = (correct / questions.length) * 100;
  const passed = score >= 70;

  const result = await c.env.DB.prepare(
    `INSERT INTO exam_attempts (user_id, score, total_questions, answers, passed)
     VALUES (?, ?, ?, ?, ?)
     RETURNING *`
  )
    .bind(userId, score, questions.length, JSON.stringify(answers), passed ? 1 : 0)
    .first<{ id: number }>();

  let certificateId: string | null = null;
  if (passed && result) {
    // Only create cert if none exists
    const existing = await c.env.DB.prepare(
      "SELECT id FROM certificates WHERE user_id = ? LIMIT 1"
    )
      .bind(userId)
      .first<{ id: string }>();

    if (existing) {
      certificateId = existing.id;
    } else {
      certificateId = uuid();
      await c.env.DB.prepare(
        "INSERT INTO certificates (id, user_id, exam_attempt_id, score) VALUES (?, ?, ?, ?)"
      )
        .bind(certificateId, userId, result.id, score)
        .run();
    }
  }

  return c.json({
    score,
    passed,
    correct,
    total: questions.length,
    certificateId,
  });
});

app.get("/api/exam/attempts/:userId", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM exam_attempts WHERE user_id = ? ORDER BY completed_at DESC"
  )
    .bind(c.req.param("userId"))
    .all();
  return c.json({ attempts: results });
});

// ── Certificates ──────────────────────────────────────────────────────────────
app.get("/api/certificate/:userId", async (c) => {
  const cert = await c.env.DB.prepare(
    "SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC LIMIT 1"
  )
    .bind(c.req.param("userId"))
    .first();
  if (!cert) return c.json({ error: "No certificate found" }, 404);
  return c.json({ certificate: cert });
});

app.get("/api/certificate/id/:certId", async (c) => {
  const cert = await c.env.DB.prepare(
    "SELECT * FROM certificates WHERE id = ?"
  )
    .bind(c.req.param("certId"))
    .first();
  if (!cert) return c.json({ error: "Certificate not found" }, 404);

  const user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?")
    .bind((cert as any).user_id)
    .first();

  return c.json({ certificate: cert, user });
});

// ── Fallback: serve static assets ────────────────────────────────────────────
// Any non-API route is handled by Cloudflare Assets (configured in wrangler.toml)
// No explicit catch-all needed — the Worker runtime forwards unmatched requests
// to the Assets binding automatically.

export default app;
