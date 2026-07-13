# Build Management

Build metadata is derived from the central registry and the runtime
environment.

| Field | Source |
| ----- | ------ |
| `buildId` | `${buildNumber}-${releaseId}` |
| `buildNumber` | Registry entry (monotonic across releases). |
| `buildDate` | Registry entry, ISO date. |
| `gitCommit` | `process.env.GIT_COMMIT` when injected by CI, else `n/a`. |
| `environment` | Derived from `import.meta.env.MODE` — `production`, `staging`, or `development`. |

## Injecting the git SHA

CI can pass the commit through the Vite build:

```bash
GIT_COMMIT=$(git rev-parse --short HEAD) bun run build
```

Read-back happens at module load in `src/lib/release/registry.ts` and is
surfaced on `/administration/about`.
