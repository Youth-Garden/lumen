# Lumen - Intelligent Vocabulary Learning Platform

Lumen is an intelligent English vocabulary learning platform built around cognitive science and modern web architecture. It empowers learners to acquire, retain, and master vocabulary effectively through spaced repetition, multi-modal study sessions, and gamified progress tracking.

## Core Philosophy & Methodology

Lumen is built around active recall and deliberate practice:

1. **Smart Vocabulary Acquisition (Spaced Repetition)**: An intelligent scheduler based on the Ebbinghaus Forgetting Curve (via `ts-fsrs`) calculates memory retention per word and surfaces flashcards at the optimal moment for long-term retention.
2. **Multi-Modal Study Sessions**: Dynamic learning queues supporting Flashcards, Multiple-Choice (Definition/Term), and Typing exercises with intelligent distractor generation and real-time audio pronunciation (US/UK).
3. **Daily Dictation (Active Listening)**: Dictation exercises convert auditory signals into typed text, strengthening listening comprehension and spelling accuracy.
4. **Gamified Progress & Habit Formation**: Daily streaks with streak freeze protection, XP leaderboard, mastery level tracking (Levels 0-6), and interactive activity heatmaps.

## Authentication (Passwordless)

Lumen uses a secure, passwordless authentication flow with two login methods:

- **Google OAuth2**: One-tap authentication via Google ID token verification (auto-creates account on first login).
- **Email OTP**: Secure 6-digit verification code delivered via transactional email with a 5-minute TTL stored in Redis.

Backend endpoints (prefix `/api/iam`):

- `POST /email-otp/send` - Generates a 6-digit OTP, stores hashed copy in Redis, and sends email.
- `POST /login` - Verifies OTP, auto-registers user if needed (`AuthProvider.EMAIL`), and sets authentication cookies.
- `POST /google-login` - Verifies Google ID token and returns session tokens.
- `POST /refresh`, `POST /logout`, `GET /me`, `GET /sessions`, `PUT /profile`.

## System Architecture

The platform is structured as a parent workspace comprising a NestJS Fastify DDD backend and a Turborepo frontend monorepo.

```mermaid
graph TD
    Client[Learners / Web Users] -->|Web Browser / PWA| Web[Next.js 16 Web Application]

    subgraph "Frontend Workspace (Turborepo Monorepo)"
        Web
        Web -.-> SharedUIKit["Shared UIKit (@lumen/uikit)"]
        Web -.-> SharedHooks["Shared Hooks (@lumen/hooks)"]
        Web -.-> SharedAPI["Shared API (@lumen/shared-api)"]
        Web -.-> SharedUtils["Shared Utils (@lumen/utils)"]
    end

    Web -->|HTTPS / REST API| Backend[NestJS Modular Monolith API]

    subgraph "Backend (NestJS Fastify + CQRS Monolith)"
        Backend --> CQRS[CQRS & In-Process Event Bus]
        CQRS --> IAM[IAM Context]
        CQRS --> Vocab[Vocabulary & FSRS Context]
        CQRS --> Progress[Progress & Gamification Context]
        CQRS --> Material[Material & Dictation Context]
        CQRS --> Notif[Notification Context]

        IAM --> DB[(PostgreSQL / Neon)]
        Vocab --> DB
        Progress --> DB
        Material --> DB
        Notif --> DB

        IAM --> Redis[(Upstash Redis: OTP & Cache)]
        Backend --> Throttler[Throttler / Rate Limiting]
        Throttler --> Redis
        IAM --> Resend[Resend Email Service]
        Material --> Storage[(Cloudflare R2 / S3 Media)]
    end
```

Repository layout:

- `backend/` - Modular Monolith API (NestJS Fastify adapter, DDD, CQRS).
- `frontend/` - Turborepo monorepo containing `apps/web` and shared `packages/`.

## Technical Stack

### Backend
- **Framework**: NestJS 11 (Modular Monolith, DDD, CQRS via `@nestjs/cqrs`)
- **HTTP Adapter**: Fastify platform adapter (`@nestjs/platform-fastify`)
- **Database & ORM**: PostgreSQL via TypeORM (hosted on Neon)
- **Caching & OTP**: Upstash Redis (`ioredis` + `cache-manager-redis-yet`)
- **Email**: Resend for transactional verification emails
- **Storage**: Cloudflare R2 / S3 for vocabulary audio and image assets
- **Authentication**: JWT (`@nestjs/jwt`) with access + refresh tokens stored as HTTP-only cookies
- **Spaced Repetition**: `ts-fsrs` algorithm engine
- **Documentation**: Swagger / OpenAPI
- **Quality & Testing**: Jest unit testing across CQRS handlers, event listeners, domain aggregates, and DTOs (under `__tests__/` subfolders)

### Frontend
- **Application**: Next.js 16 (App Router), React 19, Tailwind CSS v4, `next-intl` (i18n: en/vi), Framer Motion, TanStack Query, Zustand, React Hook Form + Zod, `@react-oauth/google`, Base UI. Installable as a Progressive Web App (PWA).
- **Shared Packages**:
  - `@lumen/uikit`: Design system tokens, dialogs, buttons, and UI primitives.
  - `@lumen/shared-api`: Centralized BaseApiService, BaseResponse schemas, and typed `extractApiErrors`.
  - `@lumen/hooks`: Shared hook library (`useKeyPress`, `useBreakpoint`, `useNetworkState`, `useLongPress`, `useCountdown`, `useContinuousRetry`, `useDocumentTitle`, `useFavicon`, `usePreferredLanguage`, etc.).
  - `@lumen/utils`: Generic utilities (timing, string helpers, date formatters).
  - `@lumen/eslint-config` & `@lumen/typescript-config`.
- **Quality & Testing**: Vitest + `@testing-library/react` + `jsdom` with path alias resolution.

## Local Setup

The repository is a workspace with two Git submodules. Install Node.js 22.x and pnpm 9.4.0 (the versions used by CI), and install Docker Desktop if you want local PostgreSQL and Redis.

Clone with submodules, or initialize them after cloning:

```bash
git clone --recurse-submodules <repository-url>
cd lumen
# If the repository was cloned without submodules:
git submodule update --init --recursive
```

### Backend install and infrastructure

```bash
cd backend
pnpm install --frozen-lockfile
cp .env.example .env
```

Fill the required values in `backend/.env` before starting the server. The validation schema requires `COOKIE_SECRET`, `FRONTEND_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `UPSTASH_REDIS_URL`, `RESEND_API_KEY`, and the `R2_*` variables.

For local PostgreSQL and Redis, run this from the repository root:

```bash
docker compose -f backend/docker-compose.yml up -d
```

The compose file publishes PostgreSQL on `localhost:5432` and Redis on `localhost:6379`. Stop those containers with `docker compose -f backend/docker-compose.yml down` when they are no longer needed.

### Database schema and seed

The backend currently has no TypeORM migration files or migration package scripts. In `NODE_ENV=development`, TypeORM uses `synchronize: true` to create/update the schema when the application or a seed command starts; do not treat this as a production migration workflow.

Run the full development seed from `backend/`:

```bash
pnpm run seed
```

This resets the seeded application data and runs the system, TOEIC, and NGSL seeders. The narrower seed commands exposed by the backend are `pnpm run seed:toeic` and `pnpm run seed:ngsl`. The full seed is destructive to the seeded tables, so use it only against a development database.

### Start the services

Start the backend from `backend/` (the configured default port is 8080):

```bash
pnpm run start:dev
```

The API listens at `http://localhost:8080`; the public health check is `GET /api`, and Swagger UI is available at `http://localhost:8080/api/docs`.

Install and start the frontend in a second terminal:

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm run dev
```

The frontend workspace delegates `dev` to `apps/web` (normally `http://localhost:3000`).

## Verification and Quality Gates

Run the same checks used by `.github/workflows/ci.yml` from each submodule:

```bash
cd backend
pnpm install --frozen-lockfile
pnpm run format:check
pnpm run lint
pnpm test
pnpm run build
```

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm run format:check
pnpm run lint
pnpm test
pnpm run build
```

After starting the backend, verify that the health endpoint responds and that the API documentation loads:

```bash
curl http://localhost:8080/api
```

The health response reports application and database status. CI does not run a separate migration, type-check, or live-service smoke-test command; the commands above are the repository's current documented verification surface.

## Environment Variables (backend)
- `NODE_ENV`, `PORT`, `COOKIE_SECRET`, `FRONTEND_URL`, `BACKEND_URL`
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN`
- `DATABASE_URL`
- `GOOGLE_CLIENT_ID`
- `UPSTASH_REDIS_URL`
- `RESEND_API_KEY`
- `R2_ACCESS_KEY`, `R2_SECRET_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT`, `R2_PUBLIC_URL`

## Workspaces
- Backend README: `backend/README.md`
- Frontend monorepo README: `frontend/README.md`
- Web app README: `frontend/apps/web/README.md`
