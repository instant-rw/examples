import pg from "pg";

const pool = new pg.Pool({
	connectionString: process.env.DATABASE_URL,
});

export async function init() {
	await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
	await pool.query(
		"CREATE INDEX IF NOT EXISTS notes_created_at_id_idx ON notes (created_at DESC, id DESC)",
	);
}

export async function listNotes(limit, offset) {
	const { rows } = await pool.query(
		"SELECT id, title, body, created_at FROM notes ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2",
		[limit, offset],
	);
	return rows;
}

export async function countNotes() {
	const { rows } = await pool.query("SELECT COUNT(*) AS total FROM notes");
	return Number(rows[0].total);
}

export async function createNote(title, body) {
	const { rows } = await pool.query(
		"INSERT INTO notes (title, body) VALUES ($1, $2) RETURNING id, title, body, created_at",
		[title, body],
	);
	return rows[0];
}

export async function deleteNote(id) {
	const { rows } = await pool.query("DELETE FROM notes WHERE id = $1 RETURNING id", [id]);
	return rows[0] ?? null;
}

export async function ping() {
	await pool.query("SELECT 1");
}
