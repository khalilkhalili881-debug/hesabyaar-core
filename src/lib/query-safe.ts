/**
 * Sanitize user-supplied search text before interpolating it into a
 * PostgREST `.or()` filter or `.ilike()` pattern.
 *
 * Removes characters that are significant in PostgREST's filter grammar
 * (`,`, `(`, `)`, `.`, `"`, `\`) as well as SQL LIKE wildcards (`%`, `_`, `*`).
 * This prevents a signed-in user from breaking out of the intended search
 * expression to widen or bypass filter conditions.
 */
export function sanitizeSearchTerm(input: string, maxLength = 128): string {
  if (!input) return "";
  return input
    .replace(/[,()."\\%_*]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}
