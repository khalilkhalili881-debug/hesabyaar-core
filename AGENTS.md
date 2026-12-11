<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Presentation architecture
- Keep shared theme roles in `src/styles.css` and consume semantic tokens through shared UI components; this keeps light/dark styling consistent without changing certified business logic.
- Render official identity artwork through the shared BrandLogo component and CDN asset pointers; theme-aware contrast keeps unchanged artwork legible in both modes.
- Preserve legacy storage keys, event names, release IDs, and service URLs during rebranding; these identifiers retain existing data and integrations independently of visible names.
- Each content route owns pageHead metadata with a distinct title and description; the shared pure helper ensures consistent social tags without browser or server dependencies.
- Company identity comes from the active company profile; private logo downloads are cached as data URLs and shared by the header, documents and both export APIs to prevent cross-company branding.
- Reuse CompanyDetailsFields for onboarding and profile editing; existing base currency and fiscal start remain read-only in profile updates because changing them requires accounting migration.

## Offline writes
- Register replayable financial draft writes in the shared outbox and keep stable keys in a browser-safe key registry; this reuses certified server validation without duplicating posting logic.
- Scope device writes to the originating user and verify identity before replay; ambiguous delivery or interrupted sends require review rather than automatic retry because existing create functions are not idempotent.
- Reopen queued drafts through the original editor using the shared draft context, replacing the existing device item rather than creating another entry; never treat a queued draft as a posted financial record.

## Authentication and company setup
- Delegate OTP delivery and credential verification to Cloud Auth; browser-generated codes and local success cannot establish a session.
- Return managed OAuth to the public callback and resolve a sanitized intended path only after session initialization; first-time users without company memberships go to company setup.
- Reuse the existing company-insert transaction trigger for initial membership and accounting setup; duplicate client seeding risks incomplete companies.

## Server write safety
- Generic save functions accept only columns listed per table in `src/lib/security/writable-columns.ts` (`pickWritable`); deny-lists let callers set fields no form exposes.
- Trade document saves never take status, approval, posting or ownership fields from the caller; those move only through their dedicated server actions.
- SECURITY DEFINER functions that write for a company check the caller's membership or role inside the function and are not executable by anon; a role check in the calling server function alone does not bind the record to that company.
- Text cells in CSV exports pass through `neutralizeCsvCell`; spreadsheet apps execute cells that start with a formula character.

## Reports
- Unpaid invoice amounts come from invoice totals minus posted matched payments (`fin_aging` or `src/lib/crm/open-balance.ts`), never from the stored invoice balance columns; nothing maintains those columns.
- Report pages with their own tables use `ReportHeader`/`ReportExportButtons` (or `ReportPage`) for the title and exports; one export path keeps company name and logo on every print and PDF.
