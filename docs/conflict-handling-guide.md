# Conflict Handling Guide — HesabYaar ERP v1.8.4

Operational guide for administrators and power users of the Conflict
Resolution Center.

## When conflicts appear

The Enterprise Sync Engine opens a conflict whenever it cannot reconcile a
local offline record with the server. Typical triggers:

- Two teammates edited the same customer while one of them was offline.
- A tablet at a branch created an invoice that another device already
  synchronised.
- A partner record was deleted on the server while a local device kept
  editing it.
- The same offline transaction was retried after a partial success.

Conflicts are always visible in **Administration → Conflict Resolution
Center**. The Synchronization Center summary card also shows the count.

## The review workflow

1. **Open** the conflict card. The status transitions from `open` to
   `reviewing` on first interaction.
2. **Compare** the local and server payloads. Changed fields are
   highlighted; unchanged fields are shown for context.
3. **Inspect** the merge preview. If the record is financial, the merge
   button is disabled by design.
4. **Choose a resolution**:
   - **Keep Local** — accepts the local edit as authoritative.
   - **Keep Server** — discards local changes.
   - **Apply Merge** — commits the deterministic non-conflicting merge.
   - **Manual Review** — records the decision without applying either side
     (useful when a follow-up out-of-band action is required).
   - **Administrator** — escalates and records the administrator identity.
5. **Add a note** documenting the reason. Notes appear in the history.
6. **Confirm.** The sync engine picks up the decision on the next run.

Rejecting a conflict marks it as `rejected` and leaves the underlying data
untouched. Rejected conflicts stay in the audit history for compliance
purposes.

## Financial data checklist

For invoices, payments, receipts, journal entries and inventory movements:

- Verify totals on both sides match the underlying business event.
- Never apply an automatic merge without a printed reason.
- Prefer Administrator resolution for anything above the local approval
  threshold.
- Ensure the paired accounting entry (if already posted on the server) is
  reversed via the certified accounting workflow before choosing Keep Local.

## Multi-branch scenarios

- Each branch resolves its own conflicts under the same tenant. Branch id is
  preserved on the conflict record.
- HQ can escalate branch conflicts by using the Administrator resolution.
- Conflicts opened offline remain visible when the branch reconnects.

## Recovering from a bad resolution

The engine treats resolutions as advisory. If a resolution proves wrong:

1. Reopen the resolved conflict from the history filter (`resolved` /
   `all`).
2. Use the Administration → Sync Center to **Retry failed** so the sync
   engine re-emits the divergence.
3. Choose a different resolution or record a Manual Review with an
   explanation.

## Governance

- Only users with access to the Administration Center see the Conflict
  Center menu entry.
- All actions are audited locally via the Sync Log and, when synchronised,
  the server audit trail.
- Company and branch isolation is enforced end-to-end.

## Troubleshooting

| Symptom                                     | Likely cause                                | Action                                   |
|--------------------------------------------|----------------------------------------------|-------------------------------------------|
| Conflict count keeps growing                | Auto-sync running while resolutions pending  | Pause auto-sync from the Sync Center     |
| Merge button greyed out                     | Financial record type                        | Choose Keep / Manual / Administrator      |
| Duplicate transaction conflict              | Client retried after partial success         | Keep server, delete local, verify totals  |
| Delete/Update conflict                      | One side removed the record                  | Confirm with owner before Keep Local      |
| Resolved conflict reappears                 | Sync run detected new divergence             | Compare timestamps, re-resolve            |
