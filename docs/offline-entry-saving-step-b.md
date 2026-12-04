# eKhata step B — offline financial entry saving

## Delivered
- Existing outbox now supports journal drafts, recurring schedule creation/changes, treasury draft payments/receipts/transfers/currency exchanges, payment allocations, cheques and stock movements, alongside existing sales/purchase documents.
- Offline-created drafts appear in the appropriate register. Journal, trade, treasury, stock, recurring creation and cheque drafts reopen in their original editor, replacing the device item rather than creating another draft.
- Trade and treasury detail editors populate from restored query data, not only network responses.
- Reconnect, manual sync and periodic recovery use the existing authenticated server functions. Certified accounting/posting functions and schema were not changed.
- Device work is scoped to its originating user; server identity is revalidated before replay. Web Locks serialize replay across tabs when supported.
- Storage failures are surfaced rather than falsely acknowledged. Rejected writes remain visible. Ambiguous responses and interrupted sends require explicit review instead of blind retries; review controls allow retry after checking the server or removal of a confirmed server-saved device copy.

## Verification
- Focused queue tests passed: offline persistence/replay for all registered write kinds, draft replacement, user isolation, rejection retention, ambiguous-response duplicate protection, storage quota failure and snapshot stability.
- Signed-in browser: journal saved offline, reopened and edited in the original form without duplication, automatically synced on reconnect, and read back through the server journal detail page. Debit/credit were both 0.01, status draft. Test draft was soft-deleted through the app and database confirmed removed; no posting occurred. No page exceptions.
- Payment page opened normally but the current company's treasury account list was empty, so the payment UI save check could not complete; queue replay is covered by focused tests. No fake treasury accounts were added.

## Limits
- This is draft saving, not offline certified posting or balance recalculation. Journal approvals/posting, treasury posting/cancellation, stock availability and final financial reports remain server-authoritative.
- Cached views are limited to previously opened data. Published app-shell cold-start offline behavior was not retested on a physical phone.
- Existing historical outbox entries without an originating owner are not silently claimed or replayed as the next signed-in user.
- Exactly-once server creation is not claimed: current create functions lack idempotency keys. Interrupted delivery is held for review.
- Steps C–F were not started in this checkpoint. Credits ran out; continuing needs available credits.
