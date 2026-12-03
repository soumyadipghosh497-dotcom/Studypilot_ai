import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  answerSubjectQuestion,
  formatGeminiError,
  generateDeepExplanation,
  generateMcqExam,
  generateQuickRevision,
  generateShortNotes,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/study/ask", async (req, res) => {
    try {
      const subject = String(req.body?.subject ?? "General Studies").trim().slice(0, 80);
      const level = String(req.body?.level ?? "High School").trim().slice(0, 60);
      const question = String(req.body?.question ?? "").trim();
      const rawHistory: unknown[] = Array.isArray(req.body?.history)
        ? req.body.history
        : [];

      if (!question || question.length > 2000) {
        return res.status(400).json({
          error: "Please enter a question between 1 and 2,000 characters.",
        });
      }

      const history = rawHistory
        .filter(
          (item: unknown): item is { role: "user" | "model"; text: string } =>
            typeof item === "object" &&
            item !== null &&
            "role" in item &&
            "text" in item &&
            ((item as { role: unknown }).role === "user" ||
              (item as { role: unknown }).role === "model") &&
            typeof (item as { text: unknown }).text === "string"
        )
        .map((item: { role: "user" | "model"; text: string }) => ({
          role: item.role,
          text: item.text.slice(0, 3000),
        }));

      const data = await answerSubjectQuestion({ subject, level, question, history });
      return res.json(data);
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/study/notes", async (req, res) => {
    try {
      const subject = String(req.body?.subject ?? "General Studies").trim().slice(0, 80);
      const topic = String(req.body?.topic ?? "").trim();
      const level = String(req.body?.level ?? "High School").trim().slice(0, 60);
      const focusArea =
        typeof req.body?.focusArea === "string" ? req.body.focusArea.trim().slice(0, 300) : "";

      if (!topic || topic.length > 300) {
        return res.status(400).json({
          error: "Please enter a topic (up to 300 characters) to generate short notes.",
        });
      }

      const data = await generateShortNotes({ subject, topic, level, focusArea });
      return res.json(data);
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/study/mcqs", async (req, res) => {
    try {
      const subject = String(req.body?.subject ?? "General Studies").trim().slice(0, 80);
      const topic = String(req.body?.topic ?? "").trim();
      const difficulty = String(req.body?.difficulty ?? "Standard").trim().slice(0, 40);
      const level = String(req.body?.level ?? "High School").trim().slice(0, 60);
      const count = Number(req.body?.count ?? 5);

      if (!topic || topic.length > 300) {
        return res.status(400).json({
          error: "Please enter a topic (up to 300 characters) to build an MCQ exam.",
        });
      }

      const data = await generateMcqExam({
        subject,
        topic,
        difficulty,
        level,
        count: Number.isFinite(count) ? count : 5,
      });
      return res.json(data);
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/study/explain", async (req, res) => {
    try {
      const subject = String(req.body?.subject ?? "General Studies").trim().slice(0, 80);
      const topic = String(req.body?.topic ?? "").trim();
      const style = String(req.body?.style ?? "step-by-step").trim().slice(0, 40);
      const level = String(req.body?.level ?? "High School").trim().slice(0, 60);

      if (!topic || topic.length > 300) {
        return res.status(400).json({
          error: "Please enter a difficult topic (up to 300 characters) to explain.",
        });
      }

      const data = await generateDeepExplanation({ subject, topic, style, level });
      return res.json(data);
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/study/revision", async (req, res) => {
    try {
      const subject = String(req.body?.subject ?? "General Studies").trim().slice(0, 80);
      const topic = String(req.body?.topic ?? "").trim();
      const level = String(req.body?.level ?? "High School").trim().slice(0, 60);

      if (!topic || topic.length > 300) {
        return res.status(400).json({
          error: "Please enter a topic (up to 300 characters) to generate revision material.",
        });
      }

      const data = await generateQuickRevision({ subject, topic, level });
      return res.json(data);
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Scholara server running on http://localhost:${PORT}`);
  });
}

startServer();
