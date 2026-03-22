# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in a chat interface, Claude generates code via AI tools, and the result renders in a sandboxed iframe — all without writing files to disk.

## Commands

```bash
npm run setup          # Install deps, generate Prisma client, run migrations (first-time setup)
npm run dev            # Start dev server (Next.js + Turbopack)
npm run build          # Production build
npm run lint           # ESLint
npm test               # Vitest (jsdom environment)
npx vitest run src/lib/file-system.test.ts   # Run a single test file
npm run db:reset       # Force reset database migrations
```

## Environment

- `ANTHROPIC_API_KEY` (optional): Enables real Claude generation. Without it, a mock provider returns static component templates.
- `JWT_SECRET` (optional): Session signing key. Defaults to a development secret.
- Database: SQLite via Prisma at `prisma/dev.db`. Prisma client is generated to `src/generated/prisma/`.
- `node-compat.cjs`: Required shim for Node 25+ that removes `globalThis.localStorage/sessionStorage` on the server side. Referenced in the dev script's `NODE_OPTIONS`.

## Architecture

### Request Flow

1. **Chat** → User sends message via `ChatInterface` → `POST /api/chat`
2. **AI Generation** → Vercel AI SDK calls Claude with two tools: `str_replace_editor` (create/edit files) and `file_manager` (rename/delete). System prompt defined in `src/lib/prompts/generation.tsx`. Max 40 tool steps (4 in mock mode).
3. **Virtual File System** → `src/lib/file-system.ts` manages all files in-memory via a `Map<string, string>`. State flows through `FileSystemContext`.
4. **Live Preview** → `PreviewFrame` compiles JSX via `@babel/standalone` in-browser, creates blob URLs, and renders in an iframe using `esm.sh` CDN import maps.
5. **Persistence** → Authenticated users' projects (messages + file system JSON) save to SQLite. Anonymous users get localStorage-based tracking that merges into a project on sign-up.

### Key Directories

- `src/app/` — Next.js App Router pages and API routes
- `src/app/api/chat/route.ts` — Main AI chat endpoint
- `src/lib/tools/` — AI tool definitions (`str-replace.ts`, `file-manager.ts`)
- `src/lib/contexts/` — React Context providers for chat and file system state
- `src/lib/transform/` — Babel-based JSX → ES module compilation
- `src/components/ui/` — shadcn/ui components (Radix-based)
- `src/actions/` — Server actions for auth and project CRUD
- `prisma/schema.prisma` — Two models: `User` and `Project`

### Dual Auth Model

JWT-based auth via `jose` with HTTP-only cookies. Users can work anonymously; `use-auth.ts` and `anon-work-tracker.ts` handle merging anonymous work into a user account on sign-up. Middleware protects `/api/projects/*` and `/api/filesystem/*` routes.

### AI Provider (`src/lib/provider.ts`)

Returns `anthropic("claude-haiku-4-5")` when `ANTHROPIC_API_KEY` is set, otherwise a `MockLanguageModel`. The system prompt uses Anthropic's ephemeral prompt caching.

## Tech Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Prisma/SQLite, Vercel AI SDK, Monaco Editor, `@babel/standalone` for in-browser JSX transform.
