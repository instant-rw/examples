import "dotenv/config";
import cors from "cors";
import express from "express";
import { createNote, deleteNote, init, listNotes, ping } from "./db.js";

const port = Number(process.env.PORT) || 3000;
const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await ping();
    res.json({ ok: true, database: "connected" });
  } catch (error) {
    res.status(503).json({ ok: false, database: "disconnected", error: error.message });
  }
});

app.get("/api/notes", async (_req, res) => {
  try {
    res.json(await listNotes());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/notes", async (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  const body = String(req.body?.body ?? "").trim();
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  try {
    res.status(201).json(await createNote(title, body));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/notes/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid note id" });
    return;
  }
  try {
    const deleted = await deleteNote(id);
    if (!deleted) {
      res.status(404).json({ error: "Note not found" });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

try {
  await init();
  console.log("Database ready");
} catch (error) {
  console.error("Database init failed:", error.message);
}

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
