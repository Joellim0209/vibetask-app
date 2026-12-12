# VibeTask Production App (Task 3) — Implementation Plan

## 1. Architecture
- **Framework**: Next.js App Router (TypeScript)
- **Database**: Neon Serverless Postgres via `@neondatabase/serverless`
- **Security**: `DATABASE_URL` is read exclusively server-side (`process.env.DATABASE_URL`), and all SQL queries are parameterized via Neon tagged template literals.

## 2. Database Schema (`tasks`)
```sql
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  description TEXT,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 3. API Routes
- `GET /api/tasks`: List all tasks ordered by `created_at DESC`.
- `POST /api/tasks`: Create a new task with validated `title` and optional `description`.
- `PATCH /api/tasks/[id]`: Update `title`, `description`, and/or `completed` status.
- `DELETE /api/tasks/[id]`: Permanently delete a task by UUID.

## 4. Frontend UI
- Clean **VibeTask** header with `Neon Postgres` badge.
- Task creation form, `All` / `Active` / `Completed` filters, remaining counter, completion checkboxes, inline edit mode, and delete actions wired directly to the Next.js API routes.
