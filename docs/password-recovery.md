# Password Recovery Flow (v1.9.5)

Additive UI flow layered on top of the existing Supabase auth engine and the
local OTP engine (`src/lib/auth/otp.ts`). No server-side changes.

## Entry points

- **Forgot password** link on the sign-in card.
- **`/reset-password`** route reached from the email recovery link.

## Flow (in-app OTP)

1. User taps **Forgot password**.
2. Chooses **Email** or **Mobile** and enters the value.
3. For email, `supabase.auth.resetPasswordForEmail(...)` is issued so the real
   recovery link is delivered; in parallel the local OTP engine stages a
   verification code so the flow can be completed end-to-end during preview.
4. For mobile, the local OTP engine issues an SMS code via the registered
   provider (stub in dev — swap by calling `registerOtpProvider`).
5. User is taken to the OTP screen (see `otp-security.md`).
6. On successful verification the user picks a new password. When a Supabase
   recovery session is present, `supabase.auth.updateUser({ password })` is
   invoked; otherwise the flow ends with a local demo success.

## Flow (email link)

1. User receives Supabase recovery email.
2. Clicks the link → lands on `/reset-password`.
3. `onAuthStateChange('PASSWORD_RECOVERY')` unlocks the form.
4. User submits new password → `supabase.auth.updateUser`.

## Policies

Password minimum length, lockout thresholds, and OTP TTL/resend/attempt limits
are pulled from `loadAuthSettings()` (Administration → Authentication).

## Failure modes surfaced to the user

- Invalid phone or email → inline validation message.
- Rate limit exceeded → destructive alert from the OTP engine.
- OTP expired / too many attempts / invalid code → contextual copy plus a
  disabled resend button with countdown.
- Password too short or mismatched → inline destructive alert.
