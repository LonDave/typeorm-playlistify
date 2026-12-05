# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A step-by-step TypeORM + SQLite course exercise ("PlayListify"). The full specification is in [Esercitazione1.md](Esercitazione1.md) (Italian): a table of 12 steps, each one an entity change plus a named migration (`InitialSchema`, `AddUserStatus`, `AddUserProfileNames`, `NormalizeGenres`, `AddRatings`, `AddSoftDelete`, ...). Always check which step the code is currently on (look at `src/migrations/`) and work on **one step at a time**: change entities → generate/create migration → check `up`/`down` → run it. [MODIFICHE.md](MODIFICHE.md) records the setup deviations from the course template (ESM instead of CommonJS) and why.

Hard rules from the exercise:
- `synchronize: false` always; schema changes go only through migrations.
- Never delete the database file between steps; existing data must survive each migration.
- `NormalizeGenres` (step 4) is a hand-written migration (`migration:create`), not generated.

## Commands

No build, lint or test setup exists. Everything runs through ts-node on the TypeScript sources.

```powershell
npm start                     # init DataSource, report pending migrations
npm run seed                  # src/seed/seed.ts (step 1 seed)
npm run migration:show
npm run migration:run
npm run migration:revert
npm run migration:generate -- src/migrations/<Name>   # diff entities vs DB
npm run migration:create -- src/migrations/<Name>     # empty migration to write by hand
npx tsc --noEmit              # type-check
```

## Architecture and gotchas

- **ESM project** (`"type": "module"`, `module: "nodenext"`). Relative imports must use the `.js` extension (`./user.entity.js`) even though the files are `.ts`; ts-node resolves them via `"ts-node": { "experimentalResolver": true }` in `tsconfig.json`. CLI scripts use `typeorm-ts-node-esm`; `start`/`seed` use `node --loader ts-node/esm`.
- **DataSource** is `AppDataSource` in [src/config/typeorm.conf.ts](src/config/typeorm.conf.ts). Paths are built from `fileURLToPath(import.meta.url)` (no `__dirname` in ESM). Entities and migrations are loaded by glob (`src/entities/*.ts`, `src/migrations/*.ts`), so new files are picked up without registering them.
- **The database is [src/db/PlayListify.sql](src/db/PlayListify.sql)**: despite the extension it is the binary SQLite file (better-sqlite3), not a SQL script. Don't open, rewrite or delete it.
- `strictPropertyInitialization` is off (entity fields need no `!`), but `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` are on. Nullable columns typed `string | null` need an explicit `type: "varchar"` in `@Column`.
- **Names that differ from the spec:** the code uses `Track.inPlayListsOf` (spec: `inPlaylistsOf`) and the join table `tracks_genres_genre` (spec: `track_genres_genre`). The table name is baked into the applied `NormalizeGenres` migration, so keep the code's names consistent with the DB rather than the spec.
- [src/seed/seed.ts](src/seed/seed.ts) still sets `Track.genre`, which was removed in step 4; it only works against the step-1 schema. The spec says to delete the seed before step 4.
- Step 5 (`Rating`) is in progress: [src/entities/rating.entity.ts](src/entities/rating.entity.ts) does not yet match the spec (no PK, `@JoinTable` on a `@ManyToOne`, missing `track`, `score`, `@Unique`/`@Check`).
