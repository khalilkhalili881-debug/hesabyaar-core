# Step C — sign-in and company setup

## Implemented
- Email/password was already enabled and remains enabled; managed Google was already enabled and reconfigured through the integration tool.
- Removed the device OTP generators, code console logging, noncryptographic verification and fake sign-in/password-reset success paths.
- Email sign-in messages and SMS requests now go through Cloud Auth. Code verification succeeds only when Auth returns a real session. Delivery errors stay visible rather than opening a false "code sent" state.
- Email sign-in uses the existing configured template: a sign-in link works; a six-digit code can also be entered if that template includes it. No email-template changes were made.
- Managed Google is still invoked directly from its button. Full-page OAuth returns to `/auth-callback`, a public page that waits for Auth URL initialization and revalidates the user before entering the workspace. No iframe workaround, detached window, or credential duplication was added.
- Same-origin return destinations are sanitized; external, slash/backslash and callback loops are rejected. New users without memberships are sent to setup before a requested report or financial page.
- The company wizard now has two steps, collecting name, legal name, business type, email, phone, address, country, tax ID, currency and fiscal start month. AFN is available. Existing profiles remain separate from company details.
- The saved company is selected before entering the dashboard. Existing server triggers remain responsible for initial owner membership, main branch, fiscal setup and chart of accounts.
- Existing company policies and accounting rules are unchanged. Company creation uses an explicit generated ID and a separate post-commit read: `INSERT ... RETURNING` was denied because membership is created by an AFTER INSERT trigger and did not yet satisfy SELECT policy.

## Verification
- 21 focused tests passed: server-only OTP success, missing provider failure, invalid code/no-session rejection, unsupported WhatsApp rejection, safe returns, first-company routing, persistence of collected company fields, signed-out rejection, AFN and save errors.
- Short signed-in browser check: a separate first-time test account opened `/onboarding` automatically, entered actual test details in both steps, saved the company and reached `/dashboard`; the company name read back in the header. No page exceptions were captured.
- Database read confirmed every collected field and owner membership; the test account's existing automatic profile was present. No real financial transactions were posted.
- Latest automatic preview validation: build OK.

## Activation and limits
- SMS delivery is deliberately left unconnected. The owner must configure it under More → Users → Auth settings → Phone settings. Requests cannot deliver until phone auth and delivery are configured.
- WhatsApp is not a supported Cloud Auth sign-in method here. It is not falsely advertised as working and no custom authentication owner was introduced. Use SMS, email or Google; a WhatsApp messaging connector is not an auth provider.
- Google real-account sign-in in actual iPhone Safari and an installed home-screen app was not exercised. The full-page callback implementation is ready for the owner's phone test after publishing, but successful real-device sign-in is not certified.
- Delivered email and SMS were not tested; unit tests mock Auth responses. Browser setup verification used a real test session, not a real Google authorization.
- Company logo upload and extended profile presentation belong to step D and are not implemented here. Steps E and F remain separate work. Native-speaker approval of Afghanistan accounting terminology is still needed.
- Offline installed launch keeps the prior local-session dashboard path; this change does not introduce certified offline posting.

## Clean stopping point
Step C implementation is complete with SMS activation and real-device OAuth verification outstanding. Step D is next; no partial step D/E/F changes were started.