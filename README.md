# Asset Manager — Backend

RESTful API for the Asset Management Dashboard. Built with Node.js, TypeScript, Express, and PostgreSQL following a Clean Architecture / MVC pattern.

---

## Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Runtime      | Node.js 20 + TypeScript 5         |
| Framework    | Express 4                         |
| Database     | PostgreSQL 16                     |
| Validation   | Zod                               |
| Testing      | Jest + Supertest                  |
| Linting      | ESLint + @typescript-eslint       |
| Container    | Docker / Docker Compose           |

---

## Architecture

The project follows a **Clean Architecture** with clear separation of concerns:

```
src/
├── config/        # Database pool and migrations
├── models/        # TypeScript interfaces / domain types
├── schemas/       # Zod validation schemas (input DTOs)
├── repositories/  # Data access layer — raw SQL via pg
├── services/      # Business logic (duplicate check, NotFound/Conflict errors)
├── controllers/   # HTTP handlers — parse request, call service, send response
├── middleware/    # Global error handler
├── routes/        # Express routers — wire controllers to paths
├── app.ts         # Express app setup
└── server.ts      # Entry point — DB ping + app.listen
```

**Why this structure?**
- The `repository` layer keeps all SQL in one place, making it easy to swap databases.
- The `service` layer owns business rules (e.g., uniqueness enforcement) independently of HTTP.
- `Zod` schemas validate and coerce input at the controller boundary before any business logic runs.

---

## Prerequisites

- Node.js 20+
- Docker and Docker Compose (for PostgreSQL)
- `npm`

---

## Local Setup

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd asset-manager-backend
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
# Edit .env if you need custom DB credentials
```

### 3. Start PostgreSQL with Docker

```bash
docker compose up -d
```

### 4. Run database migration

```bash
npm run db:migrate
```

### 5. Start the development server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

---

## API Reference

### Health check

```
GET /health
```

### Assets

| Method  | Endpoint           | Description                    |
|---------|--------------------|--------------------------------|
| GET     | /api/assets        | List all assets (with filters) |
| GET     | /api/assets/:id    | Get a single asset             |
| POST    | /api/assets        | Create a new asset             |
| PATCH   | /api/assets/:id    | Update an existing asset       |

#### Query filters (GET /api/assets)

| Param       | Values                        |
|-------------|-------------------------------|
| type        | `Server` \| `API` \| `Database` |
| environment | `Dev` \| `Staging` \| `Prod`   |

#### Asset payload

```json
{
  "name": "prod-api-gateway",
  "type": "API",
  "environment": "Prod",
  "status": "Active"
}
```

**Allowed values:**
- `type`: `Server`, `API`, `Database`
- `environment`: `Dev`, `Staging`, `Prod`
- `status`: `Active`, `Inactive`, `Maintenance`

---

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

Tests use Jest + Supertest. The service layer tests mock the repository; the route tests mock the database pool so no real DB connection is required.

---

## CI Pipeline (GitHub Actions)

The workflow at `.github/workflows/main.yml` runs on every push/PR to `main`:

1. **Lint** — ESLint across all TypeScript source files.
2. **Test** — Full test suite with coverage.
3. **Build (Dry Run)** — TypeScript compile check (`tsc --noEmit`) followed by a real `tsc` build to verify `dist/` output.

To simulate locally:

```bash
npm run lint
npm test
npx tsc --noEmit
npm run build
```
