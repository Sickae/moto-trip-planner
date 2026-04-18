# /db-migrate

Generate a new TypeORM database migration for schema changes.

**Usage:** `/db-migrate <migration-name>`

## What this does

1. Identify what entity or schema change requires migration
2. Generate a TypeORM migration file in `apps/api/src/database/migrations/`
3. Name format: `<NNN>_<migration-name>.ts` (incrementing from last migration number)
4. Include both `up()` and `down()` methods
5. Use PostGIS-aware SQL for any geometry columns (e.g., `geography(Point, 4326)`)
6. Commit the migration file

## Migration rules

- Never use `synchronize: true` in production — always use explicit migrations
- All geometry columns use `geography` type with SRID 4326 (WGS84)
- Include spatial indexes (`CREATE INDEX USING GIST`) for all geography columns
- Migration `down()` must fully reverse the `up()` — no partial rollbacks

## Commit step

After writing the migration file:

1. Stage only the migration file: `git add apps/api/src/database/migrations/`
2. Commit with message:
   ```
   chore(db): add migration <migration-name>

   Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
   ```

## After committing, run with

```bash
pnpm --filter api migration:run
```

Revert with:
```bash
pnpm --filter api migration:revert
```
