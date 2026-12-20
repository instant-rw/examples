# react-nodejs

A small notes app with two separate services: a Vite React frontend and an Express + Postgres API.

```text
react-nodejs/
  react-frontend/
  nodejs-backend/
```

Create, list, and delete notes. The UI includes a small “Deployed on Instant” watermark that links to [instant.rw](https://instant.rw).

## Backend

```bash
cd nodejs-backend
cp .env.example .env
npm install
npm run dev
```

API: http://localhost:3000

| Variable | Example |
| --- | --- |
| `PORT` | `3000` |
| `DATABASE_URL` | `postgresql://postgres:1234@localhost:5432/notes` |
| `FRONTEND_URL` | `http://localhost:5173` |

Create a Postgres database named `notes` before starting the server. The API creates the table on boot.

## Frontend

```bash
cd react-frontend
npm install
npm run dev
```

UI: http://localhost:5173

In local dev, Vite proxies `/api` to the backend. For a production frontend build, set `VITE_API_URL` to the backend origin.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Database connection check |
| `GET` | `/api/notes?page=1&limit=10` | List a page of notes (limit is capped at 100) |
| `POST` | `/api/notes` | Create a note (`title`, `body`) |
| `DELETE` | `/api/notes/:id` | Delete a note |

The notes endpoint returns `{ notes, page, limit, total, totalPages }`. Page and limit must be positive integers; requesting a page beyond the last page returns the last page.
