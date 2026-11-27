# Subscription Tracker API

A REST API for tracking recurring subscriptions: user accounts, subscription records, automatic renewal dates, and per-IP request protection.

Built with Express and MongoDB (Mongoose), with JWT bearer-token auth, bcrypt password hashing, and Arcjet in front of every request for shield, bot detection, and rate limiting.

## Features

- **Auth** — sign up and sign in with hashed passwords and JWT access tokens
- **Users** — read a user profile and update your own
- **Subscriptions** — create, read, update and delete subscriptions, scoped to the signed-in user
- **Automatic renewals** — a missing renewal date is derived from the start date and billing frequency, and past-due subscriptions are marked `expired` on save
- **Request protection** — Arcjet shield, bot detection, and a token-bucket rate limit (capacity 10, refilled 5 tokens every 10s, per IP)
- **Centralized errors** — one error middleware normalizes Mongoose cast, duplicate-key and validation failures

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js, ES modules |
| HTTP | Express 4 |
| Database | MongoDB via Mongoose 9 |
| Auth | jsonwebtoken + bcryptjs |
| Protection | Arcjet (`@arcjet/node`) |
| Tooling | Nodemon, ESLint 10 |

## Project structure

```
.
├── app.js                       # Express app, middleware wiring, server start
├── config/
│   ├── env.js                   # loads .env.<NODE_ENV>.local, exports vars
│   └── arcjet.js                # shield + bot detection + token bucket rules
├── database/mongodb.js          # Mongoose connection
├── models/
│   ├── user.model.js
│   └── subscription.model.js    # pre-save hook derives renewalDate / status
├── controllers/                 # auth, user, subscription handlers
├── middlewares/
│   ├── auth.middleware.js       # Bearer token -> req.user
│   ├── arcjet.middleware.js     # 429 / 403 decisions
│   └── error.middleware.js      # error normalization
├── routes/                      # /api/v1/{auth,users,subscriptions}
├── context/                     # deeper docs: architecture, API payloads, issues
└── .env.example
```

## Getting started

### Prerequisites

- Node.js 22.21+ or 24.5+ (`@arcjet/node` requires it; Mongoose 9 needs 20.19+)
- A MongoDB deployment that supports transactions (Atlas, or a local replica set) — sign-up runs inside a session transaction
- An Arcjet key from [app.arcjet.com](https://app.arcjet.com)

### Install

```bash
npm install
```

### Configure

```bash
cp .env.example .env.development.local
```

The config loader only reads `.env.${NODE_ENV || 'development'}.local`, so a plain `.env` file is ignored. Use `.env.production.local` when `NODE_ENV=production`.

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | no | Selects the env file; defaults to `development` |
| `PORT` | yes | Port the server listens on |
| `DB_URI` | yes | MongoDB connection string; startup throws without it |
| `JWT_SECRET` | yes | Secret used to sign and verify access tokens |
| `JWT_EXPIRES_IN` | yes | Token lifetime, e.g. `1d` or `3600` |
| `ARCJET_KEY` | yes | Arcjet site key |
| `ARCJET_ENV` | no | Exported by `config/env.js`, not consumed by the app yet |

### Run

```bash
npm run dev     # nodemon, reloads on change
npm start       # plain node
```

The server listens on `http://localhost:<PORT>` and `GET /` returns a welcome message. The MongoDB connection is opened inside the `listen` callback, so the port accepts connections just before the database is ready.

## API at a glance

Base path: `/api/v1`. Protected routes require `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/sign-up` | — | Register; returns token + user |
| POST | `/auth/sign-in` | — | Log in; returns token + user |
| GET | `/users` | — | List users |
| GET | `/users/:id` | ✔ | Get one user, without the password |
| PUT | `/users/:id` | ✔ | Update your own profile |
| POST | `/subscriptions` | ✔ | Create a subscription |
| GET | `/subscriptions` | ✔ | List subscriptions |
| GET | `/subscriptions/:id` | ✔ | Get one subscription |
| GET | `/subscriptions/user/:id` | ✔ | List one user's subscriptions |
| PUT | `/subscriptions/:id` | ✔ | Update your own subscription |
| DELETE | `/subscriptions/:id` | ✔ | Delete your own subscription |

```bash
curl -X POST http://localhost:3000/api/v1/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"pass123"}'
```

Request and response payloads for every endpoint: [context/api.md](context/api.md).

## Data model

**User** — `name` (2–50 chars), `email` (unique, lowercased, format-checked), `password` (bcrypt hash, min 6), plus `createdAt` / `updatedAt`.

**Subscription** — `name`, `price` (0–1000), `currency` (`USD` | `EUR` | `CAD` | `GBP`), `frequency` (`daily` | `weekly` | `monthly` | `yearly`), `category`, `paymentMethod`, `status` (`active` | `cancelled` | `expired`), `startDate`, `renewalDate`, and `user` (reference to `User`, indexed). On save, a missing `renewalDate` is computed as `startDate + frequency`, and any subscription whose renewal date has passed becomes `expired`.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Run the server with `node` |
| `npm run dev` | Run the server with `nodemon` |
| `npx eslint .` | Lint (the config exists, no npm script is defined) |

## Documentation

- [CLAUDE.md](CLAUDE.md) — entry point for agents and contributors
- [context/backend.md](context/backend.md) — architecture, request lifecycle, models, conventions
- [context/api.md](context/api.md) — every endpoint with request/response payloads
