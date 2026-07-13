# Security Model

HesabYaar Administration is designed to prevent common privilege issues.

## Principles

1. **Deny by default.** No new permission is granted without explicit
   role assignment.
2. **Server-side enforcement.** RLS policies are the source of truth;
   the UI reflects them, it does not bypass them.
3. **Separation of duties.** Approvals, posting and reversal require
   distinct roles for sensitive workflows.
4. **Least privilege.** Role templates default to the smallest permission
   set that lets a persona do its job.

## Prevented Attack Classes

- Permission Leaks (client-side gating never replaces RLS).
- Privilege Escalation (roles live in `user_roles`, never in `profiles`).
- Unauthorized Access (all mutations pass through
  `requireSupabaseAuth` on the server).
- Cross-Company / Cross-Branch Access (scoped RLS + active company
  context).
- RLS Violations (every public table has explicit `GRANT` + policies).

## Session Governance

- Sessions are managed by the Cloud auth layer.
- Force Logout, Device History and Login History will be exposed once the
  Users & Security section becomes writable.
