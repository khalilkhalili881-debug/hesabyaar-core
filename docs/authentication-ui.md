# Authentication UI (HesabYaar ERP v1.9.5)

Enterprise Authentication Experience — additive UI enhancements to the sign-in
surface. No changes to certified server auth, database schema, or API contracts.

## Layout

Two-column enterprise layout inspired by Microsoft 365 / SAP Fiori:

- **Brand panel (left, desktop)** — gradient hero with product value props.
- **Form panel (right)** — the primary interactive surface, glass-morphism
  card with dedicated header and back button.

The layout collapses to a single column on tablet and mobile.

## Top bar

- Product mark, name, and version badge (`v1.9.5`).
- Online / Offline status indicator (live from `navigator.onLine`).
- Language selector: English, دری (Dari), پښتو (Pashto). Sets `<html lang>` and
  RTL direction for Dari and Pashto.
- Light / Dark theme toggle wired to the existing `useTheme()` hook.

## Sign-in surface

Three tabs on the sign-in view:

| Tab    | Behavior                                                                 |
| ------ | ------------------------------------------------------------------------ |
| Email  | Password sign-in with show/hide, Caps Lock warning, Remember me, Trust device |
| Mobile | International phone entry (AF/PK/IN/AE) → OTP verification               |
| OTP    | Email OTP flow → verification code entry                                 |

Additional affordances:

- **Continue with Google** (Lovable managed OAuth).
- **Forgot password** link opens the recovery flow.
- **Failed login** messages surfaced inline with icon + destructive alert.
- **Session timeout / too-many-attempts lockout** shown as blocking alert with
  live countdown driven by the policy in `AuthSettings`.

## Footer

Help & Support, Privacy Policy, Terms of Service, copyright, and version.

## Accessibility

- All controls have visible labels or `aria-label`.
- Focus order matches DOM order; no `tabIndex` above 0.
- Icon-only buttons expose `aria-label` (show/hide password, back, language,
  theme).
- Alerts use `role="alert"` via the shared `Alert` primitive.
- Uses `min-h-dvh` for mobile viewport safety.
- RTL support for Pashto and Dari.
