# eKhata plan
- [x] A) New-document pages open the form (invoices, orders, payments, receipts, etc.); Back/Close on every page; company logo + name in top bar.
- [x] B) Shared offline draft saving extended to journals, payments/receipts/transfers/FX, allocations, cheques, stock movements and recurring schedules; journal auto-sync verified. Limits and payment UI account-data blocker: docs/offline-entry-saving-step-b.md.
- [x] C implementation) Removed local OTP bypasses, enabled server-verified email/SMS paths, added public Google callback, automatic company setup with all existing company fields and confirmed persistence. See docs/sign-in-company-setup-step-c.md.
- [x] C profiles) Existing personal profiles retained; automatic test-user profile creation verified.
- [ ] C activation) Owner must connect SMS delivery; Google on real iPhone Safari/home-screen app and delivered email/SMS sign-in remain unverified. WhatsApp sign-in is unsupported by Cloud Auth, so no fake provider is offered.
- [ ] D) Next implementation step: complete company profile with logo upload, used on invoices, reports, print, PDF.
- [ ] E) Full Pashto/Dari/English translation review; requires a separate completed step and native-speaker review for final accuracy.
- [ ] F) Report accuracy and layout review; requires a separate completed step with source-to-report reconciliation.
