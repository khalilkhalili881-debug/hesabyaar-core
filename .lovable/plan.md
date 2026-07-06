
# Treasury Management Module — Phase 1 + 2

Extends HesabYaar with cash/bank operations, receipts/payments with allocation, transfers, cheques, and currency exchange. Auto-posts to the existing Accounting Engine via posting rules. No approval workflow, no bank reconciliation.

## Database (one migration)

New enums:
- `treasury_account_type`: cash, bank_current, bank_savings, petty_cash
- `treasury_doc_type`: cash_receipt, cash_payment, bank_receipt, bank_payment, cash_transfer, bank_transfer, cash_to_bank, bank_to_cash, fx_exchange
- `treasury_status`: draft, posted, cancelled
- `cheque_direction`: issued, received
- `cheque_status`: pending, deposited, cleared, bounced, cancelled, returned
- `allocation_target`: sales_invoice, purchase_invoice, credit_note, debit_note, advance

New tables (all with `company_id`, `branch_id`, timestamps, `created_by`, RLS via `is_company_member` / `has_company_role`, GRANTs to authenticated + service_role):

- `treasury_accounts` — unified cash + bank accounts. Columns: name, code, account_type, currency_code, gl_account_id (FK chart_of_accounts), bank_name, branch_name, account_number, iban, swift, opening_balance, is_active, notes. Used for cash, petty cash, and bank accounts.
- `treasury_transactions` — header for every money movement. Columns: doc_no, doc_type, doc_date, status, from_account_id, to_account_id (for transfers/fx), partner_id, currency_code, exchange_rate, amount, amount_base, fx_gain_loss, reference, description, journal_entry_id, posted_at, posted_by.
- `payment_allocations` — links a receipt/payment to trade docs. Columns: treasury_txn_id, target_type (allocation_target), target_id, amount, currency_code.
- `cheque_books` — direction, account_id, prefix, start_no, end_no, next_no, status.
- `cheques` — direction, cheque_no, book_id, account_id, partner_id, amount, currency_code, issue_date, due_date, status, treasury_txn_id (created on clear/bounce), bounce_reason, cleared_at.
- `cash_sessions` — cashier open/close: account_id, opened_by, opened_at, opening_amount, closed_at, closing_amount, counted_amount, variance, status.
- `treasury_doc_series` — per-company numbering per doc_type (mirrors `trade_doc_series`).
- `treasury_attachments` — polymorphic file refs (txn/cheque/session).

Reuse existing:
- `exchange_rates` for FX lookup.
- `posting_rules` — seed new codes: `TREASURY_CASH_RECEIPT`, `TREASURY_CASH_PAYMENT`, `TREASURY_BANK_RECEIPT`, `TREASURY_BANK_PAYMENT`, `TREASURY_TRANSFER`, `TREASURY_FX_EXCHANGE`, `TREASURY_CHEQUE_CLEAR`, `TREASURY_CHEQUE_BOUNCE`, `TREASURY_FX_GAIN`, `TREASURY_FX_LOSS` (accounts left null; users assign in Accounting settings).
- `audit_trail` for activity/approval history.

Postgres functions (SECURITY DEFINER, `search_path=public`):
- `next_treasury_doc_no(_company, _type)` — numbering.
- `post_treasury_transaction(_txn_id)` — validates draft, builds balanced JE via posting_rules (multi-currency: converts using txn `exchange_rate`, records FX gain/loss line when allocation currency differs from account currency), calls `post_journal`, updates status.
- `cancel_treasury_transaction(_txn_id, _reason)` — reverses JE via `reverse_journal`, marks cancelled.
- `clear_cheque(_cheque_id, _clear_date)` / `bounce_cheque(_cheque_id, _reason)` — creates the linked bank receipt/payment txn, posts it, updates cheque status.

## Server functions

New folder `src/lib/treasury/`:
- `treasury.functions.ts` — CRUD + `postTreasuryTxn`, `cancelTreasuryTxn`, `allocatePayment` (validates sum ≤ txn amount, upserts `payment_allocations`), `listOutstandingDocs(partnerId)` (returns unpaid invoices for allocation UI).
- `cheques.functions.ts` — CRUD, `depositCheque`, `clearCheque`, `bounceCheque`, `listCheques` with status filters.
- `sessions.functions.ts` — open/close cash session, record count & variance.
- `fx.functions.ts` — `recordExchange` (source amount + rate → dest amount, posts gain/loss line).
- `hooks.ts` — react-query wrappers, follows existing pattern.

All functions use `requireSupabaseAuth`, `assertCompanyRole` with roles `owner, admin, finance_manager, treasurer, cashier, accountant` (add missing roles to `AppRole` type; DB `app_role` enum already permissive). Write ops require write roles; read ops allow viewer/auditor.

## UI

New routes under `src/routes/_authenticated/treasury/`:
- `index.tsx` — Treasury dashboard: balances per account, today's receipts/payments, pending cheques, recent activity.
- `accounts.tsx` — unified cash + bank account list with type filter; edit dialog.
- `receipts.tsx` + `receipts.new.tsx` + `receipts.$id.tsx` — cash & bank receipts (toggle on new). Allocation panel for customer receipts.
- `payments.tsx` + `.new.tsx` + `.$id.tsx` — cash & bank payments with allocation panel.
- `transfers.tsx` + `.new.tsx` + `.$id.tsx` — cash↔cash, bank↔bank, cash↔bank.
- `fx.tsx` + `.new.tsx` — currency exchange transactions.
- `cheques.tsx` + `.new.tsx` + `.$id.tsx` — issued/received cheque register with status actions (deposit/clear/bounce/cancel).
- `cheque-books.tsx` — book management.
- `sessions.tsx` + `.new.tsx` — cash sessions open/close/count.

Shared components in `src/components/treasury/`:
- `TreasuryTxnEditor.tsx` — one editor for receipts/payments/transfers driven by a doc-type config (mirrors `TradeDocEditor`).
- `AllocationPanel.tsx` — lists partner's outstanding invoices, lets user distribute the amount.
- `ChequeStatusBadge.tsx`, `AccountPicker.tsx`, `CurrencyAmountInput.tsx` (amount + currency + rate).

All list pages reuse existing `DataToolbar` for search / filters / export (CSV via existing `export.ts`); print = `window.print()` on detail pages.

Navigation: add "Treasury" group to `AppShell.tsx` sidebar with links to dashboard, accounts, receipts, payments, transfers, cheques, FX, sessions.

## Accounting integration

Never inserts into `journal_entries` directly from JS. `post_treasury_transaction` PL/pgSQL builds JE lines from active `posting_rules` matching (`company_id`, `code`), then calls existing `post_journal`. Cancel path calls `reverse_journal`. FX gain/loss lines use dedicated posting rule codes so users can map to their GL accounts.

## Permissions

- Read: owner, admin, finance_manager, treasurer, cashier, accountant, auditor, viewer.
- Write draft: owner, admin, finance_manager, treasurer, cashier.
- Post/cancel: owner, admin, finance_manager, treasurer, accountant.
- Cheque clear/bounce: owner, admin, finance_manager, accountant.
- Account CRUD: owner, admin, finance_manager.

Enforced in RLS via `has_company_role` and re-checked in server functions.

## Out of scope (per your choices)

- Bank reconciliation / statement import.
- Approval workflow (single-button post, status history via `audit_trail`).
- Dedicated report pages beyond the dashboard (Cash Book / Bank Book etc. deferred).
- PDF export (print via browser).

## Backward compatibility

- Additive only: no changes to existing tables, enums, RLS, or routes.
- Reuses `exchange_rates`, `posting_rules`, `journal_entries`, `audit_trail`, `business_partners`, trade doc tables.
- New `AppRole` values (`finance_manager`, `treasurer`, `cashier`) added to TS union; DB `app_role` enum extended if missing.

## Deliverables

1. One Supabase migration: enums, tables, GRANTs, RLS policies, functions, posting-rule seeds, series seeds.
2. `src/lib/treasury/*` server functions + hooks.
3. `src/components/treasury/*` shared UI.
4. ~20 route files under `src/routes/_authenticated/treasury/`.
5. `AppShell` nav update.
6. README section in `src/routes/README.md` documenting the module and required posting-rule account assignments.
