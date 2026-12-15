# Bhanwar Lal Suthar — Portfolio v2

A responsive full-stack developer portfolio with a private owner dashboard.

## Stack
- React + TypeScript + Vite
- Express / Node.js 22.12+
- PostgreSQL 16
- Custom CSS, light/dark theme, accessible forms
- Single-owner password authentication with opaque, revocable sessions

## Local setup

1. Install Node.js 22.12+ and Docker, or use an existing PostgreSQL 16 instance.
2. Run `npm install`.
3. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`).
4. Run `docker compose up -d --wait`. This database password is for local development only.
5. Set ADMIN_EMAIL to your own admin email. Generate a strong unique password (12–256 characters) in a password manager and derive the hash using the commands below; put only the printed hash in ADMIN_PASSWORD_HASH.
6. Run `npm run db:init`.
7. Run `npm run dev` and open http://localhost:5173. The admin UI is at /admin. APP_ORIGIN must match the browser origin exactly.
8. For production-like serving, run `npm run build`, change APP_ORIGIN to http://localhost:3000 for local testing, then run `npm start`.

### Generate the admin password hash locally
On PowerShell 7, use a hidden prompt:
```powershell
$secret = Read-Host "Admin password" -MaskInput
$secret | node server/hash-password.js
Remove-Variable secret
```
On Bash:
```bash
read -rs -p "Admin password: " secret; printf '\n'
printf '%s' "$secret" | node server/hash-password.js
unset secret
```
Do not paste passwords or hashes into GitHub or chat. Keep .env private. Never reuse the Docker development database password in production.

## Features
Public: hero, selected work, featured filter, about, skills, contact, mobile navigation, theme switch. The initial project information is drawn from the previous portfolio README and HTML; check all linked repos and update descriptions before publication.
Admin: login, logout, project create/edit/delete, featured toggle and display order, enquiries inbox and deletion. No public account signup. The old resume is not linked because its freshness is unknown; add your current resume before publishing.

## Authentication
POST /api/auth/login validates the configured email and scrypt password hash (unique 16-byte salt, N=32768, r=8, p=1). On successful login the server creates a random 32-byte opaque token, stores only a SHA-256 digest in PostgreSQL, and sends an HttpOnly SameSite=Strict cookie. Production also requires Secure and uses a __Host- cookie. Sessions expire in 8 hours. Every admin API validates the session digest, expiration and credential version. Logout deletes the session server-side and clears the cookie. Changing the configured admin email or password hash invalidates older sessions. No JWT, refresh token or credentials in browser storage. Mutations require the exact configured Origin; SQL queries are parameterized. Public contact and login are rate limited in memory (single-instance deployment only; use a shared store before horizontal scaling).

## API
| Method | Path | Access |
|---|---|---|
| GET | /api/health | Public |
| GET | /api/projects | Public |
| POST | /api/contact | Public, rate limited |
| POST | /api/auth/login | Public, rate limited |
| GET | /api/auth/me | Session check |
| POST | /api/auth/logout | Same-origin |
| GET, POST | /api/admin/projects | Admin |
| PUT, DELETE | /api/admin/projects/:id | Admin |
| GET | /api/admin/enquiries | Admin (latest 200) |
| DELETE | /api/admin/enquiries/:id | Admin |

## Deployment
Deploy to a Node web service that supports long-running processes and a managed PostgreSQL instance. GitHub Pages cannot run the server. Build with npm install && npm run build; initialize PostgreSQL using npm run db:init; start with npm start. Set DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD_HASH, APP_ORIGIN (your exact HTTPS domain), and NODE_ENV=production using the host's secret manager. Configure TLS for your database according to your provider's instructions; do not disable certificate validation. Set TRUST_PROXY=1 only when the application is behind exactly one trusted reverse proxy and direct access is blocked. Configure database backups, enquiry retention/deletion, distributed rate limiting if scaling, and monitoring before production use. Rotate credentials if compromised. Contact stores enquiries in the admin inbox; no email delivery service is configured.

## Verification
Run npm run build and npm test. Unit tests cover password verification, session token handling and input validation. Integration tests run only with TEST_DATABASE_URL pointing to a dedicated disposable PostgreSQL database, not production. GitHub Actions is configured to run build and tests with a temporary PostgreSQL service. Generate and commit a package-lock.json after successful dependency installation, then switch CI to npm ci for reproducibility.

## Source and migration
The original portfolio remains in main until a rebuild pull request is reviewed and merged. This rewrite does not migrate any external deployment or account credentials.
