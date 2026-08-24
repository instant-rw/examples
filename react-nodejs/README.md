# Notes

React frontend and Node.js backend as two separate apps.

```text
react-nodejs/
  react-frontend/
  nodejs-backend/
```

## Backend

```bash
cd nodejs-backend
cp .env.example .env
npm install
npm run dev
```

API: http://localhost:3000

## Frontend

```bash
cd react-frontend
npm install
npm run dev
```

UI: http://localhost:5173

In local dev, Vite proxies `/api` to the backend. For a production frontend build, set `VITE_API_URL` to the backend origin.
