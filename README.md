# Support Ticket API

REST backend for a Flutter customer-support app. Users register, log in and raise support tickets; admins review all tickets and move them through a status lifecycle.

**Stack:** Node.js, Express 5, SQLite (better-sqlite3), JWT, bcrypt, Joi, Jest + Supertest.

## AI assistance disclosure

I used an AI assistant (Claude) to help generate and structure parts of this project (code scaffolding, tests, Postman collection and documentation). I reviewed the code and can explain and modify every part of it.

## Setup

Requirements: Node.js 18+ (LTS recommended). No separate database server is needed - SQLite creates a local file.

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env and set a long random JWT_SECRET
npm run migrate             # creates the tables
npm run seed                # creates admin + 2 users + sample tickets
npm run dev                 # or: npm start   -> http://localhost:3000
```

Run tests (uses an in-memory database, so your data is safe):

```bash
npm test
```

### Seeded accounts

| Role  | Email             | Password      |
|-------|-------------------|---------------|
| admin | admin@example.com | Admin@12345   |
| user  | alice@example.com | Password@123  |
| user  | bob@example.com   | Password@123  |

Admin credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`. Public registration always creates role `user` - the `role` field in the body is ignored.

## Endpoints (base path `/api/v1`)

| Method & route | Access | Description |
|---|---|---|
| POST /auth/register | public | Register (name, email, password) |
| POST /auth/login | public | Returns JWT access token |
| GET /me | user/admin | Current profile (no password data) |
| POST /tickets | user/admin | Create ticket (status OPEN) |
| GET /tickets?status=&page=&limit= | user/admin | Own tickets (admin: all), filter + pagination |
| GET /tickets/:id | owner/admin | One ticket |
| PATCH /tickets/:id/status | admin | OPEN -> IN_PROGRESS -> RESOLVED only |

Also: `GET /health` for a quick server check.

Import `postman/Support_Ticket_API.postman_collection.json` into Postman. Run the requests top-to-bottom: the login requests store tokens in collection variables automatically. Sample responses are saved under each request.

## Quick demo / verification

```bash
# 1. login and copy accessToken
curl -X POST http://localhost:3000/api/v1/auth/login -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"Password@123"}'

# 2. call a protected route
curl http://localhost:3000/api/v1/me -H "Authorization: Bearer <accessToken>"
```

To inspect the token, paste it into https://jwt.io. The payload contains `sub` (user id), `role`, `iat` (issued at) and `exp` (expiry). Never paste production tokens into third-party sites.

To see expiry behaviour, start the server with a short lifetime (`JWT_EXPIRES_IN=20` in `.env`), log in, wait 20 seconds and call `/me` again: the API returns `401 TOKEN_EXPIRED`.

## Documentation

- [Architecture & auth flow](docs/ARCHITECTURE.md)
- [Mobile integration guide](docs/MOBILE_INTEGRATION.md) - token expiry, pagination, errors, retries

## Status codes used

201 created, 200 ok, 400 invalid JSON, 401 unauthenticated, 403 forbidden, 404 not found, 409 duplicate email, 422 validation / invalid transition, 429 rate limited, 500 unexpected error.

## Assumptions

- A ticket's status can only move forward one step at a time. Same-status or backwards changes return `422 INVALID_STATUS_TRANSITION`.
- Reading another user's ticket returns `403` (ticket exists but you may not see it); a non-existent ticket returns `404`.
- Emails are stored lowercase.

## Known limitations

- No refresh tokens: after the access token expires the user logs in again.
- No logout/token revocation (tokens are stateless).
- SQLite is great for this assessment and small apps; for production with many writers I would move to PostgreSQL (the SQL is simple and portable).
- Rate limiting is per IP and in memory (resets on restart).
- No idempotency key on ticket creation, so a retried POST can create a duplicate.
- Users cannot edit or close their own tickets (not in the requirements).
