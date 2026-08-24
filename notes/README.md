# Notes

A small notes app: React (Vite) on the frontend, Express + Postgres on the backend.

## Local setup

1. Create a Postgres database named `notes`.
2. Copy the env file and adjust if needed:

```bash
cp .env.example .env
```

3. Install and run:

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3000

## Production

```bash
npm run build
npm start
```

Express serves the built frontend and the API on `PORT` (defaults to 3000).
