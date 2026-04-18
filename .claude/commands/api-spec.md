# /api-spec

Generate or update the OpenAPI specification for a NestJS module.

**Usage:** `/api-spec <module-name>`

## What this does

1. Read the module's controller and DTOs
2. Add `@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiProperty` decorators where missing
3. Ensure Swagger decorators are complete and accurate
4. Commit the changes

## Standards

- All endpoints must have `@ApiOperation({ summary: '...' })`
- All DTOs must have `@ApiProperty` on every field
- Error responses: always document 400 (validation), 401 (auth), 404 (not found) where applicable
- Geometry fields: document as GeoJSON format with example

## Commit step

After updating decorators:

1. Stage modified files: `git add apps/api/src/modules/<module-name>/`
2. Commit with message:
   ```
   docs(<module-name>): add OpenAPI decorators

   Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
   ```

## Output

After committing, show a table of all documented endpoints:
```
GET    /trips           — List user's trips
POST   /trips           — Create a new trip
GET    /trips/:id       — Get trip by ID
PATCH  /trips/:id       — Update trip
DELETE /trips/:id       — Delete trip
```
