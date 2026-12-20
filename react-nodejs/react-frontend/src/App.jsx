import { useEffect, useState } from "react";
import { api } from "./api.js";
import { InstantWatermark } from "./InstantWatermark.jsx";

export default function App() {
	const [notes, setNotes] = useState([]);
	const [title, setTitle] = useState("");
	const [body, setBody] = useState("");
	const [status, setStatus] = useState("loading");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);

	async function loadNotes(requestedPage = 1) {
		setStatus("loading");
		try {
			const response = await api(`/api/notes?page=${requestedPage}`);
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.error || "Could not load notes");
			}
			setNotes(data.notes);
			setPage(data.page);
			setTotalPages(data.totalPages);
			setStatus("ready");
			setError("");
		} catch (err) {
			setStatus("error");
			setError(err.message);
		}
	}

	useEffect(() => {
		loadNotes();
	}, []);

	async function handleSubmit(event) {
		event.preventDefault();
		if (!title.trim()) return;
		setSaving(true);
		setError("");
		try {
			const response = await api("/api/notes", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ title, body }),
			});
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.error || "Could not save note");
			}
			setTitle("");
			setBody("");
			await loadNotes(1);
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	}

	async function handleDelete(id) {
		setError("");
		try {
			const response = await api(`/api/notes/${id}`, { method: "DELETE" });
			const data = await response.json();
			if (!response.ok) {
				throw new Error(data.error || "Could not delete note");
			}
			await loadNotes(page);
		} catch (err) {
			setError(err.message);
		}
	}

	return (
		<main className="page">
			<header>
				<p className="eyebrow">Local notes</p>
				<h1>Write something down</h1>
				<p className="lede">A tiny Express + Postgres API with a Vite React frontend.</p>
			</header>

			<form className="composer" onSubmit={handleSubmit}>
				<input
					value={title}
					onChange={(event) => setTitle(event.target.value)}
					placeholder="Title"
					maxLength={120}
				/>
				<textarea
					value={body}
					onChange={(event) => setBody(event.target.value)}
					placeholder="What's on your mind?"
					rows={4}
				/>
				<button type="submit" disabled={saving || !title.trim()}>
					{saving ? "Saving..." : "Add note"}
				</button>
			</form>

			{error ? <p className="error">{error}</p> : null}

			{status === "loading" ? <p className="muted">Loading notes...</p> : null}

			{status === "ready" && notes.length === 0 ? (
				<p className="muted">No notes yet. Add the first one.</p>
			) : null}

			<ul className="notes">
				{notes.map((note) => (
					<li key={note.id}>
						<div>
							<h2>{note.title}</h2>
							{note.body ? <p>{note.body}</p> : null}
							<time dateTime={note.created_at}>{new Date(note.created_at).toLocaleString()}</time>
						</div>
						<button
							type="button"
							className="ghost"
							disabled={status === "loading"}
							onClick={() => handleDelete(note.id)}
						>
							Delete
						</button>
					</li>
				))}
			</ul>
			{totalPages > 1 ? (
				<nav className="pagination" aria-label="Notes pagination">
					<button type="button" disabled={status === "loading" || page <= 1} onClick={() => loadNotes(page - 1)}>
						Previous
					</button>
					<span className="muted" aria-live="polite">
						Page {page} of {totalPages}
					</span>
					<button
						type="button"
						disabled={status === "loading" || page >= totalPages}
						onClick={() => loadNotes(page + 1)}
					>
						Next
					</button>
				</nav>
			) : null}
			<InstantWatermark />
		</main>
	);
}
