/**
 * Enterprise Authentication Foundation — Phone Utilities (v1.8.7)
 * International phone normalization with multi-country readiness.
 * Additive-only. Does not touch certified auth, business logic or API contracts.
 */

export interface CountryPhoneConfig {
  iso2: string;
  name: string;
  dialCode: string; // e.g. "+93"
  nationalLength: number; // digits after trunk prefix
  trunkPrefix?: string; // e.g. "0"
  mobilePrefixes: string[]; // valid leading digits after trunk (e.g. "7")
  example: string;
}

export const SUPPORTED_COUNTRIES: CountryPhoneConfig[] = [
  {
    iso2: "AF",
    name: "Afghanistan",
    dialCode: "+93",
    nationalLength: 9,
    trunkPrefix: "0",
    mobilePrefixes: ["7"],
    example: "+93 7XX XXX XXX",
  },
  {
    iso2: "PK",
    name: "Pakistan",
    dialCode: "+92",
    nationalLength: 10,
    trunkPrefix: "0",
    mobilePrefixes: ["3"],
    example: "+92 3XX XXXXXXX",
  },
  {
    iso2: "IN",
    name: "India",
    dialCode: "+91",
    nationalLength: 10,
    trunkPrefix: "0",
    mobilePrefixes: ["6", "7", "8", "9"],
    example: "+91 9XXXX XXXXX",
  },
  {
    iso2: "AE",
    name: "United Arab Emirates",
    dialCode: "+971",
    nationalLength: 9,
    trunkPrefix: "0",
    mobilePrefixes: ["5"],
    example: "+971 5X XXX XXXX",
  },
];

export interface NormalizedPhone {
  e164: string; // "+937xxxxxxxx"
  country: CountryPhoneConfig;
  national: string; // digits without country code
  valid: boolean;
  reason?: string;
}

/** Strip everything except digits and a single leading '+'. */
function cleanInput(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return plus + trimmed.replace(/[^\d]/g, "");
}

export function detectCountry(input: string): CountryPhoneConfig | null {
  const s = cleanInput(input);
  if (s.startsWith("+")) {
    // Longest dial code wins.
    const sorted = [...SUPPORTED_COUNTRIES].sort(
      (a, b) => b.dialCode.length - a.dialCode.length,
    );
    return sorted.find((c) => s.startsWith(c.dialCode)) ?? null;
  }
  return null;
}

export function normalizePhone(
  input: string,
  defaultCountryIso2 = "AF",
): NormalizedPhone {
  const country =
    detectCountry(input) ??
    SUPPORTED_COUNTRIES.find((c) => c.iso2 === defaultCountryIso2) ??
    SUPPORTED_COUNTRIES[0];
  const cleaned = cleanInput(input);
  let national = "";

  if (cleaned.startsWith(country.dialCode)) {
    national = cleaned.slice(country.dialCode.length);
  } else if (country.trunkPrefix && cleaned.startsWith(country.trunkPrefix)) {
    national = cleaned.slice(country.trunkPrefix.length);
  } else {
    national = cleaned.replace(/^\+/, "");
  }

  const digitsOnly = national.replace(/\D/g, "");
  const validLength = digitsOnly.length === country.nationalLength;
  const validPrefix = country.mobilePrefixes.some((p) => digitsOnly.startsWith(p));
  const valid = validLength && validPrefix;
  const reason = !validLength
    ? `Expected ${country.nationalLength} national digits.`
    : !validPrefix
      ? `Expected mobile prefix ${country.mobilePrefixes.join(" / ")}.`
      : undefined;

  return {
    e164: `${country.dialCode}${digitsOnly}`,
    country,
    national: digitsOnly,
    valid,
    reason,
  };
}

export function formatPhoneDisplay(e164: string): string {
  const country = detectCountry(e164);
  if (!country) return e164;
  const rest = e164.slice(country.dialCode.length);
  const groups = rest.match(/.{1,3}/g) ?? [rest];
  return `${country.dialCode} ${groups.join(" ")}`;
}
