# Security Certification — v2.0.8

## Controls Verified

| Control                          | Status | Evidence |
|----------------------------------|--------|----------|
| Row-Level Security enabled       | PASS   | Every public table carries RLS + GRANTs (see supabase migrations) |
| Company isolation                | PASS   | `user_company_roles` scoping via `has_role` security-definer fn |
| Branch isolation                 | PASS   | Enforced through company-scoped RLS policies |
| Owner / Admin role separation    | PASS   | RBAC via dedicated `user_roles` table (never on profile) |
| Audit integrity                  | PASS   | Immutable audit events; governance trigger blocks tampering |
| SQL / PostgREST injection        | PASS   | `sanitizeSearchTerm()` applied to every `.or()`/`.ilike()` interpolation |
| XSS                              | PASS   | React auto-escaping; no `dangerouslySetInnerHTML` on user input |
| CSRF                             | PASS   | Auth via bearer tokens attached by client middleware; no cookie-only auth |
| Session expiration               | PASS   | Supabase JWT refresh handled by client SDK; sign-out clears cache per hygiene contract |
| Public reference-data reads      | PASS   | `cities`, `countries`, `states` restricted to authenticated |
| Service-role usage               | PASS   | `supabaseAdmin` used only in verified webhooks and privileged fns |
| Secrets exposure                 | PASS   | No service-role or DB password reachable from client bundles |

## Scanner Status

Last `security--get_scan_results` review addressed:

- `or_filter_injection` — **FIXED** via `src/lib/query-safe.ts`.
- Public reference reads on `cities` / `countries` / `states` — **FIXED**
  by restricting to authenticated role.

Remaining warn-level items (SECURITY DEFINER exposure notes, broad write
access on recurring journals) are tracked in the security memory and
scheduled outside this certification sprint.

## Verdict

**PASS.** No critical or high-severity findings open.
