# CartCraze

A RESTful e-commerce backend API built with TypeScript, Express 5, MongoDB, and Zod. It covers the core shopping flow: accounts and sessions, a product catalog with categories, carts, and orders with stock management and role-based access control.

> **Status:** the core API is implemented. Stripe payments, OAuth, OpenAPI docs, and automated tests are still in progress.

## Features

- **Authentication** — email/password registration and login, short-lived JWT access tokens, and rotating refresh tokens stored in an `httpOnly` cookie. Refresh-token reuse revokes the entire token family.
- **Authorization** — `customer` and `admin` roles, enforced per route.
- **Catalog** — products and categories with text search, filtering, sorting, field selection, and pagination.
- **Carts** — add, update, and remove items; clear the cart; stock checks on write.
- **Orders** — checkout from the cart, stock-guarded decrement, stock restore on cancellation, and a validated status workflow (`pending → paid → shipped → delivered` / `cancelled`).
- **Validation** — request bodies, params, and query strings validated with Zod.
- **Consistent responses** — uniform success/error envelope with a request ID and timestamp.
- **Operational concerns** — structured logging (pino), request IDs, rate limiting, Helmet, CORS, body-size limits, and a database-aware health check.

## Tech stack

| Concern    | Choice                                                  |
| ---------- | ------------------------------------------------------- |
| Runtime    | Node.js 22+, ES modules, TypeScript                     |
| Framework  | Express 5                                               |
| Database   | MongoDB with Mongoose                                   |
| Validation | Zod                                                     |
| Auth       | `jose` (JWT), `bcryptjs` (password hashing)             |
| Logging    | `pino` + `pino-http` (`pino-pretty` in development)     |
| Security   | `helmet`, `cors`, `express-rate-limit`, `cookie-parser` |
| Payments   | `stripe` SDK (installed, integration pending)           |
| Tooling    | pnpm, ESLint, Prettier, Husky, lint-staged, Vitest, tsx |

## Architecture

```
HTTP → route → middleware → controller (Zod) → service → Mongoose model
```

```
src/
├── config/        # env validation, MongoDB connection
├── constants/     # HTTP status codes and error codes
├── controllers/   # HTTP layer
├── middlewares/   # auth, RBAC, rate limiting, request ID, errors
├── models/        # Mongoose schemas
├── routes/        # Express routers
├── services/      # business logic and query building
├── types/         # shared TypeScript types
├── utils/         # JWT, hashing, logger, errors, response helpers
├── validation/    # Zod schemas
├── app.ts         # Express app wiring
└── server.ts      # bootstrap: connect to MongoDB, start listening
```

## Getting started

### Prerequisites

- Node.js 22 or newer
- pnpm 10 (`corepack enable`)
- MongoDB running locally, or a MongoDB Atlas connection string

### Install and configure

```bash
pnpm install
```

Create a `.env` file in the project root. Required variables are marked below; secrets must be at least 32 characters.

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=mongodb://localhost:27017/eComm

JWT_ACCESS_SECRET=<at-least-32-random-chars>
JWT_ACCESS_EXPIRES_IN=900
JWT_REFRESH_SECRET=<at-least-32-random-chars>
JWT_REFRESH_EXPIRES_IN=604800

CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_USER_RPS=100
RATE_LIMIT_USER_WINDOW=900
BODY_LIMIT=100kb
LOG_LEVEL=info
```

Generate secrets with:

```bash
openssl rand -hex 32
```

| Variable                 | Default                 | Notes                                                  |
| ------------------------ | ----------------------- | ------------------------------------------------------ |
| `NODE_ENV`               | `development`           | `development`, `test`, or `production`                 |
| `PORT`                   | `3000`                  | HTTP port                                              |
| `DATABASE_URL`           | —                       | MongoDB connection string (**required**)               |
| `JWT_ACCESS_SECRET`      | —                       | ≥32 chars (**required**)                               |
| `JWT_ACCESS_EXPIRES_IN`  | `900`                   | Access-token lifetime in seconds                       |
| `JWT_REFRESH_SECRET`     | —                       | ≥32 chars (**required**)                               |
| `JWT_REFRESH_EXPIRES_IN` | `604800`                | Refresh-token lifetime in seconds                      |
| `CORS_ORIGIN`            | `http://localhost:3000` | Declared frontend origin (not yet wired into `cors()`) |
| `RATE_LIMIT_USER_RPS`    | `100`                   | Requests per window                                    |
| `RATE_LIMIT_USER_WINDOW` | `900`                   | Rate-limit window in seconds                           |
| `BODY_LIMIT`             | `100kb`                 | Maximum JSON/form body size                            |
| `LOG_LEVEL`              | `info`                  | pino log level                                         |

Environment variables are validated at startup; the process exits with a readable error if anything is missing or malformed. Rate limiting is skipped in `development`.

### Run

```bash
pnpm dev        # watch mode on http://localhost:3000
pnpm build      # compile to dist/
pnpm start      # run the compiled build
```

Verify the API and database connection:

```bash
curl http://localhost:3000/api/health
```

## API

Base URL: `http://localhost:3000/api`

| Method | Endpoint                   | Access               |
| ------ | -------------------------- | -------------------- |
| GET    | `/health`                  | Public               |
| POST   | `/auth/register`           | Public               |
| POST   | `/auth/login`              | Public               |
| POST   | `/auth/refresh`            | Refresh cookie       |
| POST   | `/auth/logout`             | Refresh cookie       |
| GET    | `/users`                   | Admin                |
| GET    | `/users/me`                | Authenticated        |
| PATCH  | `/users/me`                | Authenticated        |
| DELETE | `/users/me`                | Authenticated        |
| GET    | `/users/:id`               | Admin                |
| DELETE | `/users/:id`               | Admin                |
| GET    | `/products`                | Public               |
| GET    | `/products/:id`            | Public               |
| POST   | `/products`                | Admin                |
| PATCH  | `/products/:id`            | Admin                |
| DELETE | `/products/:id`            | Admin                |
| GET    | `/categories`              | Public               |
| GET    | `/categories/:id`          | Public               |
| GET    | `/categories/:id/products` | Public               |
| POST   | `/categories`              | Admin                |
| PUT    | `/categories/:id`          | Admin                |
| DELETE | `/categories/:id`          | Admin                |
| GET    | `/carts`                   | Authenticated        |
| DELETE | `/carts`                   | Authenticated        |
| POST   | `/carts/items`             | Authenticated        |
| PATCH  | `/carts/items/:productId`  | Authenticated        |
| DELETE | `/carts/items/:productId`  | Authenticated        |
| GET    | `/orders`                  | Admin                |
| POST   | `/orders`                  | Authenticated        |
| GET    | `/orders/me`               | Authenticated        |
| GET    | `/orders/:id`              | Owner/Admin          |
| PATCH  | `/orders/:id`              | Cancel (owner/admin) |
| PATCH  | `/orders/:id/status`       | Admin                |

Protected endpoints expect:

```http
Authorization: Bearer <accessToken>
```

`POST /auth/login` returns the access token in the response body and sets the refresh token as an `httpOnly` cookie scoped to `/api/auth`. `POST /auth/refresh` rotates the refresh token; `POST /auth/logout` revokes the token family and clears the cookie.

### Querying collections

Collection endpoints (`/products`, `/categories`, `/orders`) accept:

| Parameter                   | Example            | Description                         |
| --------------------------- | ------------------ | ----------------------------------- |
| `page`                      | `2`                | 1-based page number                 |
| `limit`                     | `20`               | Items per page                      |
| `sort`                      | `price,-createdAt` | Comma-separated; `-` for descending |
| `fields`                    | `name,price`       | Return only these fields            |
| `search`                    | `hoodie`           | Full-text search on indexed fields  |
| `<field>[gte\|gt\|lte\|lt]` | `price[gte]=20`    | Numeric range filters               |

Example:

```http
GET /api/products?page=1&limit=10&sort=-price&fields=name,price&price[gte]=20
```

### Response format

Success:

```json
{
  "success": true,
  "data": {},
  "message": "Success",
  "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 },
  "requestId": "8f5c...",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email", "code": "invalid_format" }
    ]
  },
  "requestId": "8f5c...",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

Every response carries an `x-request-id` header; an inbound `x-request-id` is reused when present.

## Data model

| Model          | Key fields                                                                                                        |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| `User`         | `email`, `passwordHash`, `role`                                                                                   |
| `Product`      | `name`, `price`, `stock`, `category`                                                                              |
| `Category`     | `name`, `description`                                                                                             |
| `Cart`         | `userId`, `items[{ productId, quantity }]`                                                                        |
| `Order`        | `userId`, `items[{ product, quantity, priceAtPurchase }]`, `totalPrice`, `shippingAddress`, `status`, `paymentId` |
| `RefreshToken` | `tokenHash`, `userId`, `jti`, `familyId`, `revoked`, `replacedBy`, `expiresAt`                                    |

## Scripts

| Command              | Description                               |
| -------------------- | ----------------------------------------- |
| `pnpm dev`           | Start with `tsx` watch mode               |
| `pnpm dev:debug`     | Watch mode with the Node inspector        |
| `pnpm build`         | Clean and compile TypeScript to `dist/`   |
| `pnpm start`         | Run the compiled server                   |
| `pnpm start:prod`    | Run with `NODE_ENV=production`            |
| `pnpm typecheck`     | Type-check without emitting               |
| `pnpm lint`          | Run ESLint                                |
| `pnpm lint:fix`      | Run ESLint with autofix                   |
| `pnpm format`        | Format with Prettier                      |
| `pnpm format:check`  | Check formatting                          |
| `pnpm test`          | Run Vitest once                           |
| `pnpm test:watch`    | Run Vitest in watch mode                  |
| `pnpm test:coverage` | Run Vitest with coverage                  |
| `pnpm clean`         | Remove `dist/` and `tsconfig.tsbuildinfo` |

## Testing and code quality

Vitest is installed and the scripts are wired up, but no test suites exist yet. Husky runs `lint-staged` on commit (ESLint + Prettier for changed files) and `pnpm typecheck` on push.

## API reference

Import [`e-commerce.postman_collection.json`](./e-commerce.postman_collection.json) into Postman (a YAML export is available as [`e-commerce.yaml`](./e-commerce.yaml)). Set the `endPoint` environment variable to `http://localhost:3000`; the collection stores the access token after login.

## Roadmap

- [ ] Stripe payments
- [ ] OAuth via Passport
- [ ] OpenAPI/Swagger documentation
- [ ] Vitest unit and integration suites

## License

MIT — see [LICENSE](./LICENSE).
