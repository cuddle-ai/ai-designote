# Design: Prompt Polish, SQLite Migration & Doc Sync

Date: 2026-05-20

## Overview

Three independent tasks:
1. Polish the DEFAULT_PROMPT for AI image analysis (review, fix issues, keep core intent)
2. Replace PostgreSQL with SQLite (reduce deployment complexity)
3. Update all documentation to reflect the database change

No production data to migrate. No core functionality changes.

---

## 1. DEFAULT_PROMPT Polish

**File:** `server/src/services/vision.ts`

### Changes

```
请基于这张截图的使用场景和界面语境，从专业 UI / 视觉设计角度，提炼 5-10 个最关键的设计关键词。

重点解析以下维度：布局结构、组件形态、字体排版、配色方案、材质质感、层级关系、交互模式。
描述需具体、可直接用于复刻或检索类似设计，避免笼统的评价性表述。

以 JSON 数组返回，不要包含其他内容：
[{"label": "术语名称（Chinese Name）", "description": "3-4行具体描述，使用中文"}]

注意：label 和 description 均使用中文。
```

### Diff from current

- Line 2: "关键解析设计中的" → "重点解析以下维度：" (grammar fix)
- Line 2: "字体" → "字体排版", "颜色" → "配色方案", "材质" → "材质质感", "交互的定义" → "交互模式" (terminology precision)
- Line 3: "避免抽象评价" → "避免笼统的评价性表述" (more specific)
- Line 3: Added positive instruction "描述需具体、可直接用于复刻或检索类似设计"
- Last two lines: **unchanged** per user request

---

## 2. PostgreSQL → SQLite

### Driver

`better-sqlite3` (synchronous, zero-config, single-file DB)

### Files to modify

| File | Change |
|---|---|
| `server/src/db/schema.ts` | `pgTable` → `sqliteTable`, `serial` → `integer().primaryKey({ autoIncrement: true })`, `timestamptz` → `text` |
| `server/src/db/index.ts` | Replace `pg.Pool` + `drizzle-orm/node-postgres` with `better-sqlite3` + `drizzle-orm/better-sqlite3` |
| `server/drizzle.config.ts` | dialect: `postgresql` → `sqlite`, driver setup for better-sqlite3 |
| `server/drizzle/` | Delete old PG migration, generate new SQLite migration |
| `server/package.json` | Remove `pg`, add `better-sqlite3`, `@types/better-sqlite3` |
| `docker-compose.yml` | Delete |
| `server/.env.example` | Remove `DATABASE_URL` |
| `.gitignore` | Add `*.db` |

### Schema mapping

```
weeks:
  id: serial → integer PK autoincrement
  year: integer not null (unchanged)
  weekNumber → week_number: integer not null (unchanged)
  note: text nullable (unchanged)
  noteHeight → note_height: integer default 120 (unchanged)

images:
  id: serial → integer PK autoincrement
  weekId → week_id: integer FK → weeks.id (unchanged)
  dayOfWeek → day_of_week: integer not null (unchanged)
  filePath → file_path: text not null (unchanged)
  position: integer default 0 (unchanged)
  createdAt → created_at: timestamptz → text (default ISO string via SQLite function)

terms:
  id: serial → integer PK autoincrement
  imageId → image_id: integer FK → images.id cascade (unchanged)
  label: text not null (unchanged)
  description: text nullable (unchanged)
  position: integer default 0 (unchanged)
```

### DB connection code

```ts
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

const sqlite = new Database('./data.db')
export const db = drizzle(sqlite, { schema })
```

### Route code

No changes needed — Drizzle query builder API is cross-dialect compatible. All `.select()`, `.insert()`, `.update()`, `.delete()` calls remain the same.

### Migrations

- Delete `server/drizzle/` contents
- Run `npx drizzle-kit generate` to create new SQLite migration
- Migration is applied via `npm run db:migrate` (drizzle-kit CLI)

---

## 3. Documentation Sync

### CLAUDE.md updates

- Tech stack: "PostgreSQL 16 + Drizzle ORM" → "SQLite + Drizzle ORM (better-sqlite3)"
- Commands: Remove `docker compose up -d`, update db commands description
- Architecture: Update data flow description (no Docker dependency)
- Environment: Remove `DATABASE_URL`, note DB file is auto-created

### README.md updates

- Tech stack table: Replace PostgreSQL with SQLite
- Quick start: Remove Docker step, simplify to `npm install` + `npm run db:migrate`
- Architecture diagram: Update database layer
- Environment variables table: Remove DATABASE_URL
- Configuration: Update DB section

### Other files

- `docker-compose.yml`: Delete
- `server/.env.example`: Remove `DATABASE_URL` line
- `.gitignore`: Add `*.db`
