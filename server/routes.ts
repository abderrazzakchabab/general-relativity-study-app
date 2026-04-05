import type { Express } from "express";
import { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { randomUUID } from "crypto";

export function registerRoutes(httpServer: Server, app: Express) {
  // Auth - upsert user from Stytch session
  app.post("/api/auth/session", async (req, res) => {
    try {
      const { userId, email, name } = req.body;
      if (!userId || !email) {
        return res.status(400).json({ error: "userId and email required" });
      }
      const user = storage.upsertUser({ id: userId, email, name: name || "" });
      res.json({ user });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Get current user
  app.get("/api/user/:id", (req, res) => {
    const user = storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  });

  // Progress
  app.get("/api/progress/:userId", (req, res) => {
    const prog = storage.getUserProgress(req.params.userId);
    res.json({ progress: prog });
  });

  app.post("/api/progress/complete", (req, res) => {
    const { userId, lectureId } = req.body;
    if (!userId || lectureId == null) return res.status(400).json({ error: "Missing fields" });
    storage.markLectureComplete(userId, lectureId);
    res.json({ success: true });
  });

  // Exercises
  app.post("/api/exercise/attempt", (req, res) => {
    const { userId, exerciseId, lectureId, correct } = req.body;
    if (!userId || !exerciseId || lectureId == null) return res.status(400).json({ error: "Missing fields" });
    storage.recordExerciseAttempt(userId, exerciseId, lectureId, !!correct);
    res.json({ success: true });
  });

  app.get("/api/exercise/attempts/:userId", (req, res) => {
    const attempts = storage.getUserExerciseAttempts(req.params.userId);
    res.json({ attempts });
  });

  // Exam
  app.post("/api/exam/submit", (req, res) => {
    const { userId, answers, questions } = req.body;
    if (!userId || !answers || !questions) return res.status(400).json({ error: "Missing fields" });

    // Score: each question has a correct answer index
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) correct++;
    }
    const score = (correct / questions.length) * 100;
    const passed = score >= 70;
    const attempt = storage.recordExamAttempt(
      userId, score, questions.length, JSON.stringify(answers), passed
    );

    let certificateId: string | null = null;
    if (passed) {
      // Check if cert already exists
      const existing = storage.getUserCertificate(userId);
      if (!existing) {
        certificateId = randomUUID();
        storage.createCertificate(certificateId, userId, attempt.id, score);
      } else {
        certificateId = existing.id;
      }
    }

    res.json({ attempt, score, passed, correct, total: questions.length, certificateId });
  });

  app.get("/api/exam/attempts/:userId", (req, res) => {
    const attempts = storage.getUserExamAttempts(req.params.userId);
    res.json({ attempts });
  });

  // Certificates
  app.get("/api/certificate/:userId", (req, res) => {
    const cert = storage.getUserCertificate(req.params.userId);
    if (!cert) return res.status(404).json({ error: "No certificate found" });
    res.json({ certificate: cert });
  });

  app.get("/api/certificate/id/:certId", (req, res) => {
    const cert = storage.getCertificate(req.params.certId);
    if (!cert) return res.status(404).json({ error: "Certificate not found" });
    const user = storage.getUser(cert.userId);
    res.json({ certificate: cert, user });
  });

  return httpServer;
}
