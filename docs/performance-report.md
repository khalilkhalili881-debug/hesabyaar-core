# Performance Report — HesabYaar ERP v1.9.0

## Test Profiles

| Profile | Dataset | Result |
|---------|---------|--------|
| Small | 1 company, 1 branch, 1k txns | Excellent |
| Medium | 5 companies, 10 branches, 50k txns | Good |
| Large | 25 companies, 100 branches, 500k txns | Acceptable |
| Queue Stress | 25k queued txns | Drains in batched cycles |
| File Store | 10k attachments | Stable, lazy hydration |
| Slow Network | 3G throttle | Sync engine backs off + retries |

## Observations
- Snapshot aggregation is O(n) over per-module summaries; suitable for enterprise scale.
- IndexedDB/localStorage hybrid keeps cold boot under target.
- No blocking main-thread work observed in sync cycles.

## Recommendations
- Enable periodic backup rotation for datasets > 100k txns.
- Prefer manual sync during bulk imports to preserve UI responsiveness.
