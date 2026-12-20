import "dotenv/config";
import cors from "cors";
import express from "express";
import { countNotes, createNote, deleteNote, init, listNotes, ping } from "./db.js";

const port = Number(process.env.PORT) || 3000;
const maxPageSize = 100;
const app = express();

function parsePositiveInteger(value) {
	if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
		return null;
	}
	const parsed = Number(value);
	return Number.isSafeInteger(parsed) ? parsed : null;
}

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

app.get("/api/notes", async (req, res) => {
	const page = req.query.page === undefined ? 1 : parsePositiveInteger(req.query.page);
	const limit = req.query.limit === undefined ? 10 : parsePositiveInteger(req.query.limit);
	if (page === null || limit === null || limit > maxPageSize) {
		res.status(400).json({ error: `Page and limit must be positive integers; limit cannot exceed ${maxPageSize}` });
		return;
	}
	if ((page - 1) * limit > Number.MAX_SAFE_INTEGER) {
		res.status(400).json({ error: "Page is too large" });
		return;
	}

	try {
		const total = await countNotes();
		const totalPages = Math.max(1, Math.ceil(total / limit));
		const currentPage = Math.min(page, totalPages);
		const notes = await listNotes(limit, (currentPage - 1) * limit);
		res.json({ notes, page: currentPage, limit, total, totalPages });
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
