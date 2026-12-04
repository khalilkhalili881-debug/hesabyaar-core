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

## Offline writes
- Register replayable financial draft writes in the shared outbox and keep stable keys in a browser-safe key registry; this reuses certified server validation without duplicating posting logic.
- Scope device writes to the originating user and verify identity before replay; ambiguous delivery or interrupted sends require review rather than automatic retry because existing create functions are not idempotent.
- Reopen queued drafts through the original editor using the shared draft context, replacing the existing device item rather than creating another entry; never treat a queued draft as a posted financial record.
