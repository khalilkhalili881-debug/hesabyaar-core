# Mobile Verification (v1.8.7)

## Supported formats
| Country | Dial code | Example |
|---|---|---|
| Afghanistan | +93 | +93 7XX XXX XXX (or 07XXXXXXXX) |
| Pakistan | +92 | +92 3XX XXXXXXX |
| India | +91 | +91 9XXXX XXXXX |
| UAE | +971 | +971 5X XXX XXXX |

## Normalization
`normalizePhone(input, defaultIso2)` returns `{ e164, country, national, valid, reason }`.
Inputs may include spaces, dashes, `+`, or local trunk prefix (`0`).

## Adding a country
Append a `CountryPhoneConfig` to `SUPPORTED_COUNTRIES` in
`src/lib/auth/phone.ts`. No other change required.
