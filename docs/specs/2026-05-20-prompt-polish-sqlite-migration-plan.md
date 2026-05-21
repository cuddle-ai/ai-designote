# Prompt Polish & SQLite Migration — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Polish the AI image analysis prompt, replace PostgreSQL with SQLite for simpler deployment, and sync all documentation.

**Architecture:** Swap `pg` driver for `better-sqlite3` (sync, zero-config, single-file DB) while keeping Drizzle ORM as the query layer. All route code stays the same — only the DB driver, schema imports, and connection init change. Prompt polish is a single-file text edit. Doc updates reflect the new DB layer.

**Tech Stack:** better-sqlite3, drizzle-orm/better-sqlite3 (replacing pg + drizzle-orm/node-postgres)

---

## Task 1: Polish DEFAULT_PROMPT

**Files:**
- Modify: `server/src/services/vision.ts:4-11`

- [ ] **Step 1: Update DEFAULT_PROMPT text in vision.ts**

Replace the DEFAULT_PROMPT constant (lines 4-11) with the polished version:

```ts
const DEFAULT_PROMPT = `请基于这张截图的使用场景和界面语境，从专业 UI / 视觉设计角度，提炼 5-10 个最关键的设计关键词。
重点解析以下维度：布局结构、组件形态、字体排版、配色方案、材质质感、层级关系、交互模式。
描述需具体、可直接用于复刻或检索类似设计，避免笼统的评价性表述。

以 JSON 数组返回，不要包含其他内容：
[{"label": "术语名称（Chinese Name）", "description": "3-4行具体描述，使用中文"}]

注意：label 和 description 均使用中文。`
```

- [ ] **Step 2: Verify the file has no syntax errors**

Run: `cd server && npx tsc --noEmit src/services/vision.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add server/src/services/vision.ts
git commit -m "refactor: polish DEFAULT_PROMPT wording and structure"
```

---

## Task 2: Swap npm packages — remove pg, add better-sqlite3

**Files:**
- Modify: `server/package.json`

- [ ] **Step 1: Uninstall pg and install better-sqlite3**

```bash
cd server
npm uninstall pg @types/pg
npm install better-sqlite3
npm install -D @types/better-sqlite3
```

- [ ] **Step 2: Verify package.json updated correctly**

Open `server/package.json` and confirm:
- `dependencies` no longer has `pg`
- `devDependencies` no longer has `@types/pg`
- `dependencies` has `better-sqlite3`
- `devDependencies` has `@types/better-sqlite3`

- [ ] **Step 3: Commit**

```bash
git add server/package.json server/package-lock.json
git commit -m "chore: replace pg with better-sqlite3"
```

---

## Task 3: Rewrite DB schema for SQLite

**Files:**
- Modify: `server/src/db/schema.ts`

- [ ] **Step 1: Replace the entire schema file**

Replace the contents of `server/src/db/schema.ts` with:

```ts
import { sqliteTable, integer, text, uniqueIndex, index } from 'drizzle-orm/sqlite-core'

export const weeks = sqliteTable('weeks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  year: integer('year').notNull(),
  weekNumber: integer('week_number').notNull(),
  note: text('note'),
  noteHeight: integer('note_height').default(120).notNull(),
}, (t) => ({
  unq: uniqueIndex('weeks_year_week_unique').on(t.year, t.weekNumber),
}))

export const images = sqliteTable('images', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  weekId: integer('week_id').references(() => weeks.id).notNull(),
  dayOfWeek: integer('day_of_week').notNull(),
  filePath: text('file_path').notNull(),
  position: integer('position').default(0).notNull(),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
}, (t) => ({
  weekIdx: index('images_week_id_idx').on(t.weekId),
}))

export const terms = sqliteTable('terms', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  imageId: integer('image_id').references(() => images.id, { onDelete: 'cascade' }).notNull(),
  label: text('label').notNull(),
  description: text('description'),
  position: integer('position').default(0).notNull(),
}, (t) => ({
  imageIdx: index('terms_image_id_idx').on(t.imageId),
}))
```

Key changes from the PG version:
- `pgTable` → `sqliteTable`
- `serial` → `integer().primaryKey({ autoIncrement: true })`
- `timestamp` → `text` with `$defaultFn(() => new Date().toISOString())`
- `unique()` → `uniqueIndex()` (SQLite constraint syntax)
- Added explicit indexes on FK columns (`images.week_id`, `terms.image_id`)

- [ ] **Step 2: Verify no TypeScript errors**

Run: `cd server && npx tsc --noEmit`
Expected: No errors (the route files import `{ weeks, images, terms }` — same named exports, same column names in JS)

- [ ] **Step 3: Commit**

```bash
git add server/src/db/schema.ts
git commit -m "refactor: convert DB schema from PostgreSQL to SQLite dialect"
```

---

## Task 4: Rewrite DB connection for SQLite

**Files:**
- Modify: `server/src/db/index.ts`

- [ ] **Step 1: Replace the entire connection file**

Replace the contents of `server/src/db/index.ts` with:

```ts
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

const sqlite = new Database('data.db')
export const db = drizzle(sqlite, { schema })
```

Changes:
- No more `pg.Pool`, no more `DATABASE_URL` env var
- `data.db` file is auto-created by better-sqlite3 in the server/ cwd
- No `dotenv/config` import needed for DB connection

- [ ] **Step 2: Verify no TypeScript errors**

Run: `cd server && npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add server/src/db/index.ts
git commit -m "refactor: swap pg Pool for better-sqlite3 connection"
```

---

## Task 5: Update Drizzle config for SQLite

**Files:**
- Modify: `server/drizzle.config.ts`

- [ ] **Step 1: Replace drizzle config**

Replace the contents of `server/drizzle.config.ts` with:

```ts
import type { Config } from 'drizzle-kit'

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: './data.db',
  },
} satisfies Config
```

Changes:
- `dialect: 'postgresql'` → `dialect: 'sqlite'`
- `dbCredentials.url` now points to a local file path instead of a PostgreSQL connection string
- Removed `dotenv/config` import (no env var needed)

- [ ] **Step 2: Commit**

```bash
git add server/drizzle.config.ts
git commit -m "refactor: update drizzle config for SQLite dialect"
```

---

## Task 6: Delete old PG migration, generate new SQLite migration

**Files:**
- Delete: `server/drizzle/0000_groovy_redwing.sql`
- Delete: `server/drizzle/meta/0000_snapshot.json`
- Delete: `server/drizzle/meta/_journal.json`
- Create: new SQLite migration (auto-generated)

- [ ] **Step 1: Delete old PG migration files**

```bash
rm -rf server/drizzle/*
```

- [ ] **Step 2: Generate new SQLite migration**

```bash
cd server && npx drizzle-kit generate
```

Expected output: Creates `server/drizzle/0000_*.sql` with SQLite `CREATE TABLE` statements

- [ ] **Step 3: Verify the generated SQL**

Open the generated SQL file and confirm it contains:
- `CREATE TABLE weeks (...)` with `id INTEGER PRIMARY KEY AUTOINCREMENT`
- `CREATE TABLE images (...)` with `week_id INTEGER REFERENCES weeks(id)`
- `CREATE TABLE terms (...)` with `image_id INTEGER REFERENCES images(id) ON DELETE CASCADE`
- `CREATE UNIQUE INDEX weeks_year_week_unique ON weeks(year, week_number)`
- `CREATE INDEX images_week_id_idx ON images(week_id)`
- `CREATE INDEX terms_image_id_idx ON terms(image_id)`

- [ ] **Step 4: Apply the migration to create data.db**

```bash
cd server && npx drizzle-kit migrate
```

Expected: Creates `server/data.db` with all tables

- [ ] **Step 5: Commit**

```bash
git add server/drizzle/
git commit -m "chore: replace PG migration with SQLite migration"
```

---

## Task 7: Delete docker-compose.yml

**Files:**
- Delete: `docker-compose.yml`

- [ ] **Step 1: Remove the file**

```bash
git rm docker-compose.yml
```

- [ ] **Step 2: Commit**

```bash
git commit -m "chore: remove docker-compose (no longer needed with SQLite)"
```

---

## Task 8: Update .env.example and .gitignore

**Files:**
- Modify: `server/.env.example`
- Modify: `.gitignore`

- [ ] **Step 1: Remove DATABASE_URL from .env.example**

Replace the contents of `server/.env.example` with:

```
DASHSCOPE_API_KEY=sk-your-dashscope-api-key
DASHSCOPE_VISION_MODEL=qwen3.6-plus
DASHSCOPE_PROMPT=
PORT=3011
```

- [ ] **Step 2: Add *.db to .gitignore**

Append `*.db` to `.gitignore` (after the existing entries).

- [ ] **Step 3: Commit**

```bash
git add server/.env.example .gitignore
git commit -m "chore: update env and gitignore for SQLite"
```

---

## Task 9: Update CLAUDE.md

**Files:**
- Modify: `CLAUDE.md`

- [ ] **Step 1: Apply all CLAUDE.md changes**

Make the following edits to `CLAUDE.md`:

**Tech Stack section** — change line:
```
- **Database**: PostgreSQL 16 + Drizzle ORM
```
to:
```
- **Database**: SQLite + Drizzle ORM (better-sqlite3)
```

**Commands section** — replace the entire code block:
```bash
# Server (from server/)
npm run dev              # tsx watch src/index.ts — hot-reload on port 3011
npm run db:generate      # drizzle-kit generate — create migration from schema changes
npm run db:migrate       # drizzle-kit migrate — apply migrations
```

(Remove the `# Database (requires Docker)` line and `docker compose up -d` line)

**Environment section** — replace:
```
Server requires a `.env` file (see `server/.env.example`):
- `DATABASE_URL` — PostgreSQL connection string
- `DASHSCOPE_API_KEY` — Alibaba Cloud DashScope API key
- `PORT` — server port (default 3011)
```
with:
```
Server requires a `.env` file (see `server/.env.example`):
- `DASHSCOPE_API_KEY` — Alibaba Cloud DashScope API key
- `PORT` — server port (default 3011)

Database is SQLite (`data.db` in `server/`), auto-created on first run. No external database setup needed.
```

- [ ] **Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md for SQLite"
```

---

## Task 10: Update README.md

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Update the PostgreSQL badge to SQLite**

Change line 9 from:
```
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
```
to:
```
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
```

- [ ] **Step 2: Update 环境要求 section**

Change:
```
- [Node.js](https://nodejs.org) >= 20
- [Docker](https://www.docker.com/get-started) （用于运行 PostgreSQL）
```
to:
```
- [Node.js](https://nodejs.org) >= 20
```

- [ ] **Step 3: Remove Docker step from 安装步骤**

Remove step 2 entirely (the `docker compose up -d` block), and renumber steps 3-5 to 2-4.

In step 2 (formerly step 3), remove the `DATABASE_URL` line from the env example block:
```
DATABASE_URL=postgresql://designote:designote123@localhost:5432/ai_designote
```

- [ ] **Step 4: Update 技术栈 table**

Change:
```
| 数据库 | PostgreSQL 16 + Drizzle ORM |
```
to:
```
| 数据库 | SQLite + Drizzle ORM (better-sqlite3) |
```

- [ ] **Step 5: Update 架构 code block**

Change:
```
  src/db/schema.ts    Drizzle ORM 数据模型 (weeks, images, terms 三张表)
```
to:
```
  src/db/schema.ts    Drizzle ORM 数据模型 (SQLite — weeks, images, terms 三张表)
```

- [ ] **Step 6: Update 环境变量 table**

Remove the `DATABASE_URL` row from the table. Change the remaining rows:

```
| 变量 | 说明 | 默认值 |
|:-----|:-----|:-------|
| `DASHSCOPE_API_KEY` | 阿里云 DashScope API Key | — |
| `DASHSCOPE_VISION_MODEL` | DashScope 视觉模型名称 | `qwen3.6-plus` |
| `DASHSCOPE_PROMPT` | 图像分析提示词，留空则使用内置默认提示词 | 内置提示词 |
| `PORT` | 服务端端口 | `3011` |
```

- [ ] **Step 7: Commit**

```bash
git add README.md
git commit -m "docs: update README for SQLite, remove Docker dependency"
```

---

## Task 11: Smoke test — verify server starts and API works

- [ ] **Step 1: Create .env with real API key**

Create `server/.env` with at minimum:
```
DASHSCOPE_API_KEY=sk-your-dashscope-api-key
PORT=3011
```

(Use a real key or the server will start but analysis calls will fail — that's fine for this test.)

- [ ] **Step 2: Start the server**

```bash
cd server && npm run dev
```

Expected: Server starts without errors on port 3011. No PostgreSQL connection errors.

- [ ] **Step 3: Test week API**

```bash
curl http://localhost:3011/api/weeks/2026/20
```

Expected: JSON response with `year: 2026, weekNumber: 20, images: []`. The `data.db` file should now exist in `server/`.

- [ ] **Step 4: Verify data.db was created**

```bash
ls -la server/data.db
```

Expected: File exists with non-zero size.

- [ ] **Step 5: Stop the server and clean up**

Stop the dev server (Ctrl+C). Remove the test database:

```bash
rm server/data.db
```

- [ ] **Step 6: Final commit (if any remaining changes)**

```bash
git status
```

If clean, no commit needed. If there are changes (e.g., package-lock.json updates), commit them:

```bash
git add -A && git commit -m "chore: final cleanup after SQLite migration"
```
