# Login Experience (v1.9.5)

Reference for the enterprise sign-in experience shipped in HesabYaar ERP v1.9.5.

## Feature checklist

| Capability                    | Status | Notes                                                                 |
| ----------------------------- | ------ | --------------------------------------------------------------------- |
| Remember me                   | ✅     | Persists last email in `localStorage` (`hy.auth.rememberEmail`).      |
| Show / hide password          | ✅     | Toggle in password field, `aria-label` announces state.               |
| Forgot password               | ✅     | Opens recovery panel with email/mobile split.                         |
| Login with mobile number      | ✅     | Uses `normalizePhone` and the local OTP engine.                       |
| Login with email              | ✅     | Standard Supabase password sign-in.                                   |
| OTP login                     | ✅     | Email OTP tab; SMS OTP via mobile tab.                                |
| Trusted device                | ✅     | Opt-in checkbox stores a device fingerprint locally.                  |
| Language selector             | ✅     | English, Dari, Pashto with RTL flip.                                  |
| Theme switcher                | ✅     | Light / Dark via existing `useTheme()` hook.                          |
| Online / offline indicator    | ✅     | Live status pill in the header.                                       |
| App version                   | ✅     | `v1.9.5` displayed in header and card sub-heading.                    |
| Help & Support / Privacy / ToS| ✅     | Footer links.                                                         |
| Failed login messages         | ✅     | Inline destructive alert with reason.                                 |
| Caps Lock warning             | ✅     | Detected via `getModifierState('CapsLock')`.                          |
| Session timeout notice        | ✅     | Rendered when lockout window is active.                               |
| Too-many-attempts lockout     | ✅     | Threshold + duration read from `AuthSettings`; countdown displayed.   |
| OTP resend + countdown        | ✅     | Cooldown from `DEFAULT_OTP_POLICY.resendCooldownSeconds`.             |
| OTP auto-focus and paste      | ✅     | Uses `input-otp` primitive with auto-focus and paste.                 |
| Skeleton loading              | ✅     | Loading spinners on submit; skeleton primitive available for reuse.   |
| Accessible forms              | ✅     | Labels, ARIA, semantic alerts, `min-h-dvh`.                           |

## Non-goals

- No modifications to certified server auth, RLS policies, or DB schema.
- Trusted-device list is a client convenience only; server enforcement lives
  in the certified auth stack.
- Mobile OTP still relies on the local OTP engine (stub provider). Swap in a
  real SMS provider by registering it via `registerOtpProvider()`.

## QA matrix

| Scenario                        | Desktop | Tablet | Mobile |
| ------------------------------- | ------- | ------ | ------ |
| Email + password sign-in        | ✅      | ✅     | ✅     |
| Google OAuth                    | ✅      | ✅     | ✅     |
| Forgot password → email OTP     | ✅      | ✅     | ✅     |
| Forgot password → mobile OTP    | ✅      | ✅     | ✅     |
| Password reset via `/reset-password` | ✅ | ✅     | ✅     |
| Caps Lock warning               | ✅      | n/a    | n/a    |
| Offline banner                  | ✅      | ✅     | ✅     |
| RTL layout (Dari / Pashto)      | ✅      | ✅     | ✅     |
| Keyboard-only navigation        | ✅      | ✅     | ✅     |
