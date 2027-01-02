# Agent Guidelines

Package-specific rules for `@miorin/dsh-interaction-ui`, supplementing the enclosing workspace `AGENTS.md`,
`AGENTS.local.md`, and `packages/AGENTS.md`.

- [DESIGN.md](DESIGN.md) defines the interaction and responsibility boundaries;
  [README.md](README.md) covers integration and verification.
- The public entry is `src/index.ts`, which TypeScript builds into `dist/`.
  Callers provide React, and plugins localize the text.
- Run `pnpm install --frozen-lockfile`, `pnpm run check`, and `pnpm pack --dry-run --json`,
  and verify the builds of affected plugins.
- Tests live in `test/` and must never submit a decision to a real request.
