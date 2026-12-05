const RETURN_KEY = "ekhata.auth.return-path";

export function safeReturnPath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")
    || /[\\\u0000-\u0020]/.test(value)) return null;
  const path = value.split(/[?#]/)[0];
  if (path === "/auth" || path === "/auth-callback" || path === "/" || path === "/reset-password") return null;
  return value;
}

export function rememberReturnPath(value: unknown) {
  const path = safeReturnPath(value);
  try {
    if (path) sessionStorage.setItem(RETURN_KEY, path);
    else sessionStorage.removeItem(RETURN_KEY);
  } catch { /* Default dashboard remains usable when storage is unavailable. */ }
}

export function takeReturnPath(): string | null {
  try {
    const path = safeReturnPath(sessionStorage.getItem(RETURN_KEY));
    sessionStorage.removeItem(RETURN_KEY);
    return path;
  } catch { return null; }
}

export function firstSignInDestination(companyCount: number, next: unknown): string {
  return companyCount === 0 ? "/onboarding" : safeReturnPath(next) ?? "/dashboard";
}