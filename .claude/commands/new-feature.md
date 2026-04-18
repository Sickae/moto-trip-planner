# /new-feature

Scaffold a new Moto feature end-to-end.

**Usage:** `/new-feature <feature-name> [--phase <1|2|3|4>]`

## What this does

Given a feature name, you will:

1. **Identify the domain** — which entities and modules are involved
2. **Backend scaffold** — create NestJS module, controller, service, repository, entities, DTOs, and tests under `apps/api/src/modules/<feature>/`
3. **Shared types** — add TypeScript interfaces to `packages/types/src/`
4. **Frontend scaffold** — create React components, Zustand store slice, API hooks under `apps/web/src/features/<feature>/`
5. **Database migration** — generate a TypeORM migration file if new entities are added
6. **Wire up** — register module in `AppModule`, add route to frontend router
7. **Commit** — stage all new files and commit with a descriptive message

## Conventions to follow

- NestJS module must have: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `entities/*.entity.ts`, `dto/create-*.dto.ts`, `dto/update-*.dto.ts`
- Frontend feature folder must have: `components/`, `hooks/`, `store/`, `api/`
- Use `class-validator` decorators on all DTOs
- Entities use TypeORM + PostGIS types for geometry fields
- All spatial queries go through the repository layer, never raw SQL in services

## Commit step

After all files are written:

1. Run `git status` to confirm files
2. Stage relevant files: `git add apps/ packages/`
3. Commit with message format:
   ```
   feat(<feature-name>): scaffold <feature-name> module and components

   - NestJS module: <list key files>
   - Frontend: <list key components>
   - Migration: <migration file if any>

   Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
   ```

## Output

After committing, provide a summary of:
- Files created
- Git commit hash
- Next steps to implement business logic
- Any database migration commands to run
