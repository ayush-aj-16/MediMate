# MediFriend project context

Handoff notes for developers and assistants continuing this app.

## Goal

MediFriend is a mobile-first medicine reminder and inventory tracker. Users create an account, enter their name/email/password, record medicine details and stock, mark doses as taken, and view daily usage and recent dose history. The visual direction is restrained white and green with a compact three-dot options menu.

## Active codebase

Work in root `frontend/` and root `backend/`. There is a nested `mediclock/` folder with a mostly empty Vite scaffold and its own `.git`; it is not the running app implementation.

## Stack and startup

- Frontend: React 18, Vite 5, plain CSS, no Firebase SDK.
- Backend: Express 5, `mysql2/promise`, Node crypto for password hashing and session tokens.
- MySQL settings: `backend/.env`; this file is intentionally not part of the handoff and its values must not be printed or committed.
- Create the MySQL database referenced by `DB_NAME` first. Use `DB_HOST:DB_PORT` (default port 3306), or `DB_SOCKET` if MySQL reports TCP port 0.
- Start backend from `backend/` with `npm start`. It validates DB connectivity, creates required tables, then opens port 3000.
- Start frontend from `frontend/` with `npm run dev`. Vite proxies `/api` to `http://127.0.0.1:3000`.
- Build frontend from `frontend/` with `npm run build`.

## Important files

- `backend/db.js`: explicit `.env` path, MySQL pool and table initialization.
- `backend/server.js`: startup checks, auth and state API routes, session middleware, CORS and validation.
- `backend/.env.example`: blank MySQL configuration template, including optional `DB_SOCKET`. Do not overwrite a user's existing `.env`.
- `backend/README.md`: backend setup and routes.
- `frontend/src/App.jsx`: screen map and account gate.
- `frontend/src/backendApi.js`: frontend API calls and browser session handling.
- `frontend/src/context/AppContext.jsx`: screen state, account data load/save, dose inventory actions, local daily rollover.
- `frontend/src/pages/Account.jsx`: sign-in and account creation.
- `frontend/src/pages/Today.jsx`: today's schedule and action state.
- `frontend/src/pages/ConfirmDetails.jsx`: typed medicine details.
- `frontend/src/pages/Medicines.jsx`: medicine stock and refill.
- `frontend/src/pages/Wellbeing.jsx`: today's dose progress and remaining stock.
- `frontend/src/pages/History.jsx`: last seven days of saved dose snapshots.
- `frontend/src/pages/Caregiver.jsx`: preview of the signed-in user's data; sharing/calling are not connected.
- `frontend/src/components/TopBar.jsx`: three-dot menu and sign-out.
- `frontend/src/components/BottomNav.jsx`: Today, Medicines, Usage, Settings tabs.
- `frontend/src/index.css`: white/green mobile-first UI styles.
- `frontend/vite.config.js`: local `/api` proxy.

## API and persistence model

- `GET /api/health` checks MySQL connectivity.
- `POST /api/auth/register` accepts `{name,email,password}`; email is normalized to lowercase, password minimum is eight characters.
- `POST /api/auth/login` accepts `{email,password}`.
- Both auth routes return `{user:{id,name,email}, token}`.
- `GET /api/auth/me` validates a bearer token; `POST /api/auth/logout` revokes it.
- `GET /api/state` and `PUT /api/state` read/write inventory and dose state for the bearer-authenticated user.
- Tables are created automatically inside the already-existing `DB_NAME`: `users`, `user_sessions`, `user_app_state`.
- Passwords are per-user salted scrypt hashes. Random bearer tokens are stored in the database as SHA-256 hashes and expire after 30 days.
- Medicine state is stored in a MySQL JSON column per user. State contains `stock`, `todayList`, `doseHistory`, and `dayKey`; API returns profile fields from the authenticated DB user.
- AppContext debounces state writes by about 500 ms. Dose history is capped to 30 daily snapshots. On a new date, prior doses are archived and current dose statuses reset to upcoming.

## Current behavior and limits

- Typed entry captures name, dose, one daily reminder time, starting quantity/unit, and before/after food.
- Mark-taken subtracts the number at the start of the dose string (defaults to one); undo restores it; refill adds 15.
- Accounts have separate state; no sample medicines load into new accounts.
- Camera prescription parsing and voice transcription are not connected; their controls are disabled. Caregiver sharing and calls are also not connected.
- App preferences are currently in memory only. Multi-time schedules, edit/delete medicine, password reset and email verification are not implemented.
- The app previously had Firebase scaffolding; current frontend should use `backendApi.js` and the MySQL API. Do not reintroduce Firebase configuration unless requirements change.

## Known environment issue at handoff

The last TCP connection attempt was refused on localhost:3306. The user can connect from their terminal and reported MySQL's `port` variable as `0`, so MySQL likely has no TCP listener. The backend supports `DB_SOCKET`; ask the user for the value of `SHOW VARIABLES LIKE 'socket';`, then set it in `backend/.env`. The server now exits with a concise reason if it cannot connect.

## Safety and maintenance notes

- Never print, paste into chat, or commit `.env` values.
- `.env` files are ignored by the backend `.gitignore`; use `.env.example` as a template.
- SQL uses parameterized queries. Preserve per-user session checks on every account/state route.
- If you split the JSON state into normalized medicine and dose tables later, migrate API responses and Context state together.
