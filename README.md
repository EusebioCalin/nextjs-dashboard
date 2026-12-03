# Next.js Dashboard

An invoicing dashboard that started from the [Next.js App Router Course](https://nextjs.org/learn) and has grown into a playground for newer Next.js and React features, and AI chat.

> [!WARNING]
> **For local learning only. Do not deploy this app or point it at a database with real data.** It contains unprotected endpoints and logs passwords. See [Security](#security).

## Features

- **Dashboard:** summary cards, revenue chart and latest invoices, each streamed with its own Suspense boundary
- **Invoices:** search, sorting, pagination, create, edit, delete and CSV export
- **Optimistic invoices:** the same list, with instant deletes through `useOptimistic`
- **Edit modal:** parallel and intercepting routes (`@modal/(.)[id]/edit`)
- **Customers:** metrics and a searchable table
- **Blog:** dynamic routes, `generateStaticParams`, metadata, error and not-found states (uses in-memory data)
- **Assistant:** streaming chat with Google Gemini that can look up invoices and report (simulated) weather
- **Auth:** sign up and log in with email and password

## Tech stack

Next.js 16 (App Router, Cache Components, Turbopack in development), React 19, TypeScript, Tailwind CSS 3, PostgreSQL via [postgres.js](https://github.com/porsager/postgres), Auth.js (NextAuth v5 beta), Zod and the Vercel AI SDK.

## Getting started

### Prerequisites

- Node.js 22 or newer
- pnpm
- A PostgreSQL database that accepts SSL connections (for example Neon or Vercel Postgres). The app always connects with `ssl: 'require'`.
- A [Google AI Studio](https://aistudio.google.com/apikey) API key, only needed for the assistant

### 1. Install

```bash
pnpm install
```

### 2. Configure environment variables

Create a `.env` file in the project root. It is ignored by Git.

```bash
# PostgreSQL connection string
POSTGRES_URL="postgres://USER:PASSWORD@HOST:5432/DATABASE"

# Generate with: openssl rand -base64 32
AUTH_SECRET=""

# Base URL of the auth routes
AUTH_URL="http://localhost:3000/api/auth"

# Only needed for the assistant
GOOGLE_GENERATIVE_AI_API_KEY=""
```

### 3. Run

```bash
pnpm dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### 4. Seed the database

With the dev server running, open [http://localhost:3000/seed](http://localhost:3000/seed) once. This creates the `users`, `customers`, `invoices` and `revenue` tables and fills them with sample data.

Run it only once: each additional visit inserts another copy of the sample invoices.

### 5. Log in

Use the seeded account, or create your own at `/signup`.

| Email | Password |
| --- | --- |
| `user@nextmail.com` | `123456` |

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server with Turbopack |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm lint:fix` | Run ESLint and fix what it can (pass paths, e.g. `pnpm lint:fix app`) |

## Project structure

```
app/
  dashboard/        Pages behind login
  login/, signup/   Authentication pages
  api/              Auth, chat and CSV export route handlers
  seed/, query/     Database seeding and a sample query
  lib/              Data fetching, Server Actions, types, utilities
  ui/               Components
auth.ts             Auth.js setup and credentials provider
auth.config.ts      Route protection rules
proxy.ts            Runs the auth check and adds security and timing headers
```

## Routes

| Path | Description |
| --- | --- |
| `/` | Landing page |
| `/login`, `/signup` | Authentication |
| `/dashboard` | Overview |
| `/dashboard/invoices` | Invoice list |
| `/dashboard/optimistic-invoices` | Invoice list with optimistic deletes |
| `/dashboard/customers` | Customers |
| `/dashboard/blog` | Blog |
| `/dashboard/assistant` | AI chat |
| `GET /api/invoices/export` | Download invoices as CSV (requires login) |
| `POST /api/chat` | Chat endpoint used by the assistant |
| `GET /seed` | Seed the database |
| `GET /query` | Sample query: invoices with an amount of 666 |

## Security

Known weaknesses:

- `/seed`, `/query` and `POST /api/chat` require no login. Anyone who can reach the chat endpoint can use your Gemini quota and look up invoices.
- The invoice Server Actions (create, update, delete) do not check the session themselves.
- `auth.ts` logs submitted credentials, **including plain-text passwords**, to the server console. Do not use a password you use elsewhere.
- Sign-up is open to anyone.

Route protection in `auth.config.ts` covers only paths under `/dashboard`. Check the session inside each route handler and Server Action that needs it.
