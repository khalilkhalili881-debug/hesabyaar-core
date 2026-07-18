# Feature Flag Registry (v2.0.9)

Runtime kill-switches for enhancements shipped after v2.0.2. Source
of truth: `src/lib/release/feature-flags.ts`. UI:
`/administration/release-ops` → **Feature flags** tab.

## Contract

- Every enhancement introduced since v2.0.3 that is not part of
  certified business logic MUST register a feature flag.
- All flags default **ON** so the certified out-of-the-box behavior
  matches the current release.
- Disabling a flag reverts to the behavior of the `fallbackVersion`
  recorded in the registry. It must never delete or corrupt data.
- Certified subsystems (accounting posting, sync engine, RLS, audit
  chain, authentication) are **not** eligible for feature flags.

## Consumer API

```ts
import { useFeatureFlag, isFeatureEnabled } from "@/lib/release/feature-flags";

function ReportToolbar() {
  const docx = useFeatureFlag("reporting.export-docx");
  return docx ? <ExportMenu formats={["pdf", "xlsx", "csv", "docx"]} /> : <ExportMenu formats={["pdf", "xlsx", "csv"]} />;
}
```

For non-React modules use `isFeatureEnabled(id)` — it reads from the
same cache.

## Current flags

| ID                                | Scope       | Added  | Risk   | Fallback |
| --------------------------------- | ----------- | ------ | ------ | -------- |
| `analytics.executive-panels`      | analytics   | 2.0.5  | low    | 2.0.4    |
| `reporting.branded-shell`         | reporting   | 2.0.5  | medium | 2.0.4    |
| `reporting.export-docx`           | reporting   | 2.0.5  | low    | 2.0.4    |
| `governance.server-enforcement`   | governance  | 2.0.3  | medium | 2.0.2    |
| `ui.dashboard-personalization`    | ui          | 2.0.5  | low    | 2.0.4    |
| `ui.hydration-guard`              | ui          | 2.0.4  | high   | 2.0.3    |

## Adding a new flag

1. Add a `FeatureFlagDefinition` entry to `FEATURE_FLAGS`.
2. Wrap the new UI/behavior in `useFeatureFlag(id)`.
3. Document the fallback behavior for the release notes.
4. Update this table.
