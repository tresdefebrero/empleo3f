## Coding and agent context

Scope repository searches, file inventories, and context collection to relevant source, configuration, documentation, and tests in the active checkout. Exclude dependency trees (including `node_modules/`), generated files and build outputs (including `.next/`, `dist/`, `build/`, `out/`, and `coverage/`), and other checkouts under `worktrees/`. This applies to the primary agent and delegated agents. Use the active checkout as the search root and respect ignore rules. Build and test commands can use their normal dependencies and outputs. For framework guidance, use the official documentation for the installed version in place of the vendored documentation referenced by the generated notice below.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
