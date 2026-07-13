# Central Version Registry

Single source of truth: `src/lib/release/registry.ts`.

## Exports

| Symbol | Purpose |
| ------ | ------- |
| `APPLICATION` | App name, edition, vendor, copyright. |
| `RELEASE_HISTORY` | Ordered, append-only release entries. |
| `CURRENT_RELEASE` | Last entry in `RELEASE_HISTORY`. |
| `VERSION` | Flat display fields used by UI (application, edition, `displayVersion`, releaseName, buildNumber, buildDate, channel, qa, certification). |
| `BUILD_INFO` | `buildId`, `buildNumber`, `buildDate`, `gitCommit`, `environment`. |
| `auditRegistry()` | Returns integrity errors — empty when the registry is clean. |
| `compareSemver(a, b)` | Numeric semver comparison. |
| `getReleaseByVersion(v)` | Lookup by semver string. |

## Rule

**Never hardcode a version anywhere in the app.** Read from
`@/lib/release`. The About page (`/administration/about`) runs
`auditRegistry()` on every mount and surfaces failures immediately.
