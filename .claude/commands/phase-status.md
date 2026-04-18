# /phase-status

Report the current implementation status of the Moto project by phase.

## What this does

1. Read `CLAUDE.md` for phase definitions
2. Scan `apps/web/src` and `apps/api/src` to detect implemented features
3. Check `docs/` for any updated planning notes
4. Produce a concise status table showing what is done, in progress, and not started per phase

## Output format

```
## Phase 1 — MVP Foundation
- [x] Map view (MapLibre)
- [x] Basic trip creation
- [ ] Moto-optimized routing (Valhalla integration)
- [ ] Elevation profile
- [ ] GPX import/export

## Phase 2 — Intelligence
- [ ] Fuel range calculator
...

## What to build next
<recommendation based on current state>
```

Always recommend the next highest-priority item to build, scoped to the current active phase.

## No commit needed

This command is read-only — no files are modified, no commit is made.
