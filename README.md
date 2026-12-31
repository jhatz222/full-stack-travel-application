# Travlr — Full-Stack Travel Application

Portfolio edition of James (JJ) Hatzibiros's full-stack development coursework (2025). The original project explored an Express/Handlebars public site, an Angular administration SPA, a MongoDB data model, REST endpoints, and JWT-based authentication. The December 2026 portfolio review substantially repairs and simplifies the incomplete application using AI-assisted refactoring; the original coursework remains separately preserved.

## Architecture

```text
Public catalog (Handlebars) ── Express ── MongoDB
                                 │
Angular admin ── HTTP/JSON ── REST API
                                 │
                         JWT login / protected writes
```

- **Public site:** browse a catalog of trips served from MongoDB.
- **Admin interface:** view trips, log in, add/edit/delete records.
- **API:** consistent trip codes, validation, error responses, and authorization checks for writes.
- **Testing:** automated Node.js tests for request validation and controller responses with mocked data access.

## Run locally

Requires Node.js 22, npm, and a running local MongoDB instance. Use a dedicated demo database. Install dependencies:

```sh
npm ci
cd app_admin
npm ci
cd ..
```

Copy `.env.example` to `.env` (the actual file is ignored by Git). Set `JWT_SECRET` to a randomly generated string at least 32 characters long and choose a demo email/password (password at least 12 characters; don't reuse a real password). One way to generate a secret is `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```sh
npm run seed
npm start
```

In a separate terminal:

```sh
cd app_admin
npm start
```

- Public catalog: http://127.0.0.1:3000/travel
- Admin: http://localhost:4200
- API: http://127.0.0.1:3000/api/trips

Use the credentials you supplied to the seed script to log in. The sample seed inserts missing fictional trips and creates the local administrator if missing; it does not clear collections or change existing credentials. The server is intended for a local demo only.

## REST endpoints

| Method | Endpoint | Behavior |
| --- | --- | --- |
| GET | /api/trips | List trips |
| GET | /api/trips/:tripCode | Retrieve a trip |
| POST | /api/login | Authenticate and return JWT |
| POST | /api/trips | Create trip (token required) |
| PUT | /api/trips/:tripCode | Update trip (token required) |
| DELETE | /api/trips/:tripCode | Delete trip (token required) |

## Test and build

```sh
npm test
cd app_admin
npm run build
```

The **12 automated API unit tests passed locally** using Node's built-in test runner. They test validation, boundary inputs, duplicate and missing trip handling, and success/error status codes using mocked model calls. This does not verify a live MongoDB, deployed server, or full end-to-end browser workflows. The GitHub Actions workflow is configured to install dependencies, start a server-configuration smoke test, and build Angular; consult Actions for actual CI execution.

## Portfolio review

The original repository had unresolved server imports, mismatched API paths, an incomplete login form, and bundled dependency folders. The review version removes generated dependencies and template images of uncertain redistribution rights, builds a simplified text-based interface, connects the Angular form and API routes consistently, moves credentials out of source, and supplies synthetic trip details based on the original sample catalog. Existing academic code and archives are backed up separately. Legacy framework/dependency versions are retained for reproducibility and need additional security and integration review before any public-facing deployment. This is not production software. The December 2026 additions do not represent work originally submitted for the course.
