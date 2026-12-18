# MediFriend API

Express API connected to MySQL through `mysql2/promise`.

## Setup

- Create a MySQL database, then copy `.env.example` to `.env` and fill in the database user, password, and database name.
- For TCP, set `DB_HOST` and `DB_PORT` (default 3306). If `SHOW VARIABLES LIKE 'port';` returns `0`, set `DB_SOCKET` to the path returned by `SHOW VARIABLES LIKE 'socket';` instead.
- Start with `npm start` from this directory. On startup, the server validates MySQL connectivity and creates `users`, `user_sessions`, and `user_app_state` if needed.
- The database itself must exist before startup. The configured MySQL user needs permission to create and modify tables in it.

## Routes

- `GET /api/health`: database health check.
- `POST /api/auth/register`: create account and issue a bearer session token.
- `POST /api/auth/login`: verify credentials and issue a bearer session token.
- `GET /api/auth/me`: validate the current session.
- `POST /api/auth/logout`: revoke the current session.
- `GET /api/state` and `PUT /api/state`: read/write medicine inventory and dose history for the signed-in user.

All protected routes require `Authorization: Bearer <token>`. Passwords are hashed with Node's built-in scrypt and session tokens are stored only as SHA-256 hashes.
