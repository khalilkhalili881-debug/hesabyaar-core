# Version Policy

HesabYaar ERP follows **Semantic Versioning** — `MAJOR.MINOR.PATCH`.

| Release Type | Increment | When |
| ------------ | --------- | ---- |
| **Major** | `X.0.0` | Breaking business changes, schema-level upgrades, new certification tier. |
| **Minor** | `x.Y.0` | New enterprise module, additive engine, backward-compatible capability. |
| **Patch** | `x.y.Z` | Fixes, UI polish, non-breaking additions inside an existing module. |
| **Documentation** | Patch bump | Docs-only, published as a patch entry with type `documentation`. |
| **Certification** | Minor bump | End-to-end recertification milestones (e.g. Go-Live, Offline-First). |

## Rules

1. **Never reuse a version.** The registry blocks duplicates.
2. **Never hardcode.** UI reads from `@/lib/release`.
3. **Append-only history.** New releases are pushed to `RELEASE_HISTORY`.
4. **Every release ships with:** version, releaseId, name, buildNumber,
   buildDate, type, channel, qa, certification.
