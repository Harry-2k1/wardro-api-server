# wardro-api

REST API for Wardro, the look-first fashion marketplace. It serves the customer storefront ([wardro-web](../wardro-web)) and the admin console ([wardro-admin](../wardro-admin)).

**Stack:** Node 20+ · Express 4 · MongoDB (Mongoose) · Joi · JWT · Razorpay · MSG91 · Cloudinary

## Quick start

```bash
npm install
cp .env.example .env

# Option A: no MongoDB installed. Starts an in-memory Mongo (persisted to .mongo-data),
# seeds demo data on first run and starts the API on :4000.
npm run dev:memory

# Option B: your own MongoDB (MONGO_URI in .env)
npm run seed        # wipes and loads demo data
npm run dev
```

Seeded admin login: `admin@wardro.in` / `Wardro@12345` (change it immediately outside local development).

In development, customer OTP codes are returned in the `/auth/otp/send` response as `devCode` and printed to the console. Payments run in simulated mode when Razorpay keys are blank, and uploads go to `./uploads` when Cloudinary is not configured.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | API with file watching |
| `npm run dev:memory` | In-memory MongoDB + seed + API |
| `npm start` | Production start |
| `npm run seed` | Reset the database with demo data |
| `npm run create-admin -- <email> <password> [name] [role]` | Create or reset an admin |
| `npm run db:indexes` | Sync MongoDB indexes (run after deploys; `autoIndex` is off in production) |
| `npm test` | Jest + Supertest suites against an in-memory MongoDB |
| `npm run lint` / `npm run format` | ESLint / Prettier |

## Project layout

```
src/
  config/       env validation (Joi), Mongo connection, logger
  middlewares/  auth + RBAC, validation, rate limiting, errors
  models/       Mongoose schemas and indexes
  modules/      route modules: auth, catalog, products, looks, cart, orders, account, reviews, admin
  services/     business logic: pricing, cart, checkout, payments, OTP, storage, sessions
  jobs/         background jobs (expired-order stock release every 5 minutes)
  utils/        pricing maths, tokens, helpers
scripts/        seed data, admin creation, index sync, dev in-memory server, smoke test
tests/          Jest suites (unit + HTTP integration)
```

## API overview

All routes are prefixed with `/api/v1`. Responses are JSON; errors use `{ error: { code, message, details? } }`.

| Area | Routes |
| --- | --- |
| Customer auth | `POST /auth/otp/send`, `POST /auth/otp/verify`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Catalogue | `/meta`, `/home`, `/categories`, `/brands`, `/occasions`, `/trends`, `/stores` (partner stores), `/style-guides`, `/coupons`, `/serviceability`, `/search/suggest`, `POST /subscribe` |
| Products | `GET /products`, `GET /products/:slug` |
| Looks | `GET /looks`, `GET /looks/:slug`, `POST /looks/:slug/price` (server-side pricing of a swapped selection) |
| Cart | `GET/PATCH /cart`, `POST /cart/items`, `POST /cart/looks`, item update/swap/remove. Guests send an `x-cart-id` header; the cart merges into the account on login. |
| Orders | `POST /orders/checkout`, `POST /orders/:id/verify-payment`, `POST /orders/:id/cancel`, `GET /orders` |
| Account | `/me/profile`, `/me/addresses`, `/me/wishlist`, `/me/recently-viewed` |
| Webhooks | `POST /webhooks/razorpay` (raw body, signature verified, idempotent) |
| Admin | `/admin/auth/*` and CRUD for every resource under `/admin/*` |

### Authentication

- Customers sign in with phone OTP; admins with email and password.
- Access tokens are short-lived JWTs sent as `Authorization: Bearer`. Refresh tokens are httpOnly cookies scoped to the auth path, rotated on every refresh. Replaying a revoked refresh token revokes every session for that account.
- Admin roles: `superadmin` (everything), `manager` (catalogue, CMS, orders, customers, reviews, coupons, partners), `editor` (catalogue and CMS only).

### Pricing rules

Prices are always recomputed on the server. A look's bundle discount applies only while every required piece is in the selection; optional pieces can be removed without losing it. Coupons are re-validated at checkout, including prepaid-only and first-order rules. Stock is reserved at checkout and released when an unpaid order expires (`PENDING_ORDER_TTL_MINUTES`) or an order is cancelled.

## Configuration

See [.env.example](.env.example) for every variable. In production (`NODE_ENV=production`) the API refuses to start unless these are set:

- `MONGO_URI`, plus `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (32+ characters each)
- `OTP_PROVIDER=msg91`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

It also needs `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID` to send codes, and Cloudinary credentials for uploads (local disk storage is disabled in production). Also set `CORS_ORIGINS` to the storefront and admin origins, `COOKIE_DOMAIN` if the apps share a parent domain, and `TRUST_PROXY` to the number of proxies in front of the API.

## Docker

```bash
# API + MongoDB
docker compose up --build

# Full stack: expects wardro-web and wardro-admin checked out next to this repo.
# Storefront on :8080, admin on :8081.
docker compose -f docker-compose.stack.yml up --build
docker compose -f docker-compose.stack.yml exec api npm run seed
```

The image runs as the unprivileged `node` user under `tini`, and exposes `GET /health` for health checks.

## Tests

```bash
npm test
```

The suites start their own in-memory MongoDB, so nothing else needs to be running. They cover pricing and coupon maths, look pricing and swaps, guest carts and merge on login, checkout stock reservation, payment verification, cancellation with refund and stock release, expired-order release, admin transitions, RBAC and catalogue validation.
