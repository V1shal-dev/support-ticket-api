# Architecture

## Folder structure

```
src/
├── config/env.js            # reads .env, fails fast if JWT_SECRET missing
├── db/
│   ├── schema.sql           # tables, constraints, index
│   ├── database.js          # one SQLite connection
│   ├── migrate.js           # applies schema.sql
│   └── seed.js              # 1 admin + 2 users + sample tickets
├── models/                  # SQL queries only (parameterised)
├── controllers/             # request logic (what each endpoint does)
├── routes/                  # URL -> middleware -> controller mapping
├── middlewares/             # auth, requireRole, validate, errorHandler
├── validators/schemas.js    # Joi validation rules
├── utils/                   # AppError, asyncHandler, constants
├── app.js                   # Express app (imported by tests)
└── server.js                # starts the server
tests/                       # Jest + Supertest
```

Request flow: `route -> auth -> requireRole -> validate -> controller -> model -> DB`.
Any error is thrown as `AppError` and formatted by `errorHandler`.

## Authentication flow

1. `POST /auth/register` validates input, rejects duplicate emails (409), hashes the password with bcrypt, stores the user with role `user`.
2. `POST /auth/login` compares the password with the hash and returns a signed JWT (`sub` = user id, `role`, expires in `JWT_EXPIRES_IN` seconds).
3. The client sends `Authorization: Bearer <token>` on every protected call.
4. The `auth` middleware verifies signature and expiry, then loads the user from the DB (so a deleted user's token stops working).
5. `requireRole('admin')` guards admin-only routes. Ticket ownership is checked in the controller.

## Production improvement I would prioritise

**Refresh-token rotation with short-lived access tokens (e.g. 15 min).** Right now a stolen token is valid until it expires and the user must log in again after expiry. Rotating refresh tokens (stored hashed in the DB, revoked on reuse) gives a better mobile experience and lets us log users out / revoke sessions server-side.
