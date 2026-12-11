# eKhata plan
- [x] A) New-document pages open the form (invoices, orders, payments, receipts, etc.); Back/Close on every page; company logo + name in top bar.
- [x] B) Shared offline draft saving extended to journals, payments/receipts/transfers/FX, allocations, cheques, stock movements and recurring schedules; journal auto-sync verified. Limits and payment UI account-data blocker: docs/offline-entry-saving-step-b.md.
- [x] C implementation) Removed local OTP bypasses, enabled server-verified email/SMS paths, added public Google callback, automatic company setup with all existing company fields and confirmed persistence. See docs/sign-in-company-setup-step-c.md.
- [x] C profiles) Existing personal profiles retained; automatic test-user profile creation verified.
- [ ] C activation) Owner must connect SMS delivery; Google on real iPhone Safari/home-screen app and delivered email/SMS sign-in remain unverified. WhatsApp sign-in is unsupported by Cloud Auth, so no fake provider is offered.
- [x] D) Company profile completed in existing company settings with shared setup fields, private logo upload, header/document/export identity; saved details and logo verified after reload, PDF name/image verified, 12 focused tests passed. See docs/company-profile-step-d.md.
- [x] S) Security: 7 critical findings and 29 related warnings fixed (allowlisted saves, guarded recurring journals and numbering, CSV export, three access rules). 15 warnings about who may approve/view what remain for the owner to decide.
- [x] E) Translations: 1,888 Pashto/Dari entries cover every interface text the extractor finds; older Dari entries switched to Afghanistan terms. Not yet checked on screen or reviewed by a native speaker.
- [x] Payment offline auto-sync verified in the test company: a 0.01 cash payment saved offline reached the server once as a draft after reconnecting, then was deleted through the app. The test cash account "ZZTEST Cash" stays in the test company.
- [x] F calculations) Report calculations corrected in the database and reconciled with sample entries (rolled back): posted-only and period filters, base-currency conversion, balance sheet balances, aging from matched payments, cash flow and cash/bank position directions. P&L shows returns/discounts; balance sheet shows a balance check.
- [x] F runtime text) Messages with a number or name inside are translated (60 Pashto/Dari patterns, tested).
- [x] F remaining) Customer/supplier aging, partner statement, overdue alerts and the sales/purchase outstanding figure use invoice totals minus posted matched payments; remaining report pages share one heading and Excel/CSV/PDF/Print bar; split sentences translated. Not tested with real unpaid invoices (none exist in the test company).

- [x] S follow-up) Print view brand styles sanitized (cells were already escaped); device audit log can no longer be cleared from the app.
