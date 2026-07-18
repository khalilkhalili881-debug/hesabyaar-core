/**
 * Fuzzy scoring used by SmartLookup. Cheap, dependency-free.
 * Matches across code, name, alias, mobile, email, sku, barcode.
 */

export interface Searchable {
  id: string;
  label: string;
  sublabel?: string;
  keywords?: (string | null | undefined)[];
}

function norm(s: string) {
  return s.toLowerCase().trim();
}

function scoreOne(hay: string, needle: string): number {
  if (!hay) return 0;
  const h = norm(hay);
  const n = norm(needle);
  if (!n) return 1;
  if (h === n) return 100;
  if (h.startsWith(n)) return 80;
  if (h.includes(n)) return 60;
  // subsequence fuzzy
  let i = 0;
  for (const c of h) {
    if (c === n[i]) i++;
    if (i === n.length) return 30;
  }
  return 0;
}

export function scoreItem<T extends Searchable>(item: T, q: string): number {
  if (!q) return 1;
  const fields = [item.label, item.sublabel ?? "", ...(item.keywords ?? [])]
    .filter(Boolean) as string[];
  let best = 0;
  for (const f of fields) best = Math.max(best, scoreOne(f, q));
  return best;
}

export function filterAndRank<T extends Searchable>(items: T[], q: string): T[] {
  if (!q) return items;
  return items
    .map((it) => ({ it, s: scoreItem(it, q) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.it);
}
