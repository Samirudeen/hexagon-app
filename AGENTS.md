<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:project-codebase-map -->

## Codebase Map & Audit Log Protocol (Mandatory)

1. **Read `CODEBASE_MAP.md` first** at the start of any task before running broad repository searches or directory scans. It maps every file, route, database table, and invariant in minimal tokens. Open `CHANGELOG.md` only when historical audit context is needed.
2. **Keep documentation in sync on every change**: whenever you add, rename, delete, or materially change a file, API route, database table, theme token, or architectural behavior, you MUST in the same commit:
   - Update `CODEBASE_MAP.md` (file index table + rolling last-10 Recent Changes; keep the file concise).
   - Append a structured audit entry to `CHANGELOG.md` describing what changed, why, files touched, and how it was verified.
3. **Verify zero drift before finishing**: run `npm run map:check` alongside `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

<!-- END:project-codebase-map -->
