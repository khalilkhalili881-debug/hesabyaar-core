# OTP Security (v1.8.7)

## Policy (defaults)
- Length: 6 digits
- TTL: 300 seconds
- Max attempts per code: 5
- Resend cooldown: 60 seconds
- Max requests per destination per hour: 6

## Guards
- Per-destination sliding window blocks abuse.
- Code stored as salted FNV hash locally (server-side implementations MUST
  use a cryptographic hash — this layer is a scaffold).
- Attempts counter + expiry prevents brute-force.
- Provider selection is deterministic by channel + country + priority.

## Provider registry
`registerOtpProvider({ id, label, channel, countries?, priority, enabled, send })`.
Ships with stub providers that log to the console for development.
