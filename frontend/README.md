# MediFriend frontend

React 18 + Vite. The app uses the Express API in `../backend` for accounts and MySQL-backed user data.

## Start locally

1. Create a MySQL database whose name matches `DB_NAME` in `backend/.env`.
2. Make sure the MySQL server is running and listening at `DB_HOST:DB_PORT` (port defaults to 3306).
3. In one terminal, start the API from `backend/` with `npm start`. It checks the MySQL connection, creates the app tables, then listens on port 3000.
4. In another terminal, from `frontend/`, run `npm run dev`.
5. Open the Vite URL, usually `http://localhost:5173`.

Vite proxies `/api` requests to `http://127.0.0.1:3000`. If the API uses another port, change the proxy in `vite.config.js`. For a deployed frontend/backend on different origins, set `VITE_API_BASE_URL` and configure the backend's `FRONTEND_ORIGIN`.

## Persistence

The backend creates `users`, `user_sessions`, and `user_app_state` tables in the selected database. Passwords are stored as per-user salted scrypt hashes. Medicine state is isolated by user ID and stored in MySQL JSON state. Do not commit `.env` files.
