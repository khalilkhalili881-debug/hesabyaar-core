/**
 * Interface language (v2.2.0). Pashto / Dari / English, switched in one click,
 * remembered on the device (works offline).
 *
 * `t()` translates strings in code. The page translator rewrites visible
 * English text and placeholder/label attributes in place, keeping originals
 * so switching back to English restores them exactly.
 */
import { useEffect } from "react";
import { useLocale } from "@/lib/navigation/user-prefs";
import { DICT, PATTERNS, type Lang } from "./dictionary";

export type { Lang };

export function translate(text: string, lang: Lang): string {
  if (lang === "en") return text;
  const key = text.trim();
  const hit = DICT[lang].get(key);
  if (!hit) {
    // "New Sales Invoice" style compositions.
    const m = /^New (.+)$/.exec(key);
    if (m) {
      const inner = DICT[lang].get(m[1]);
      if (inner) return text.replace(key, lang === "ps" ? `نوی ${inner}` : `${inner} جدید`);
    }
    // Messages with a number or name inside ("Posted INV-12", "3 pending").
    if (/[A-Za-z]{2}/.test(key)) {
      for (const p of PATTERNS) {
        const pm = p.re.exec(key);
        if (!pm) continue;
        const parts = pm.slice(1).map((v) => {
          const t = v.trim();
          return DICT[lang].get(t) ?? DICT[lang].get(t.charAt(0).toUpperCase() + t.slice(1)) ?? v;
        });
        let i = 0;
        const out = p[lang].replace(/\{(\d*)\}/g, (_, n: string) => parts[n ? Number(n) - 1 : i++] ?? "");
        return text.replace(key, out);
      }
    }
    return text;
  }
  return text.replace(key, hit);
}

const ATTRS = ["placeholder", "aria-label", "title"] as const;
const origText = new WeakMap<Text, string>();
const shownText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();

function translateTextNode(node: Text, lang: Lang) {
  const current = node.nodeValue ?? "";
  // React (or anything) replaced our output → new original.
  if (shownText.get(node) !== current) origText.set(node, current);
  const original = origText.get(node) ?? current;
  if (!original.trim()) return;
  const next = translate(original, lang);
  shownText.set(node, next);
  if (next !== current) node.nodeValue = next;
}

function translateElementAttrs(el: Element, lang: Lang) {
  let store = origAttr.get(el);
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v == null) continue;
    if (!store) {
      store = {};
      origAttr.set(el, store);
    }
    const shown = store[`__${a}`];
    if (shown !== v) store[a] = v;
    const next = translate(store[a], lang);
    store[`__${a}`] = next;
    if (next !== v) el.setAttribute(a, next);
  }
}

function walk(root: Node, lang: Lang) {
  if (root.nodeType === Node.TEXT_NODE) return translateTextNode(root as Text, lang);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (el.closest("script,style,[data-no-translate],input,textarea,[contenteditable=true]")) return;
  translateElementAttrs(el, lang);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null = tw.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) {
      const p = n.parentElement;
      if (p && !p.closest("script,style,[data-no-translate],[contenteditable=true]")) translateTextNode(n as Text, lang);
    } else translateElementAttrs(n as Element, lang);
    n = tw.nextNode();
  }
}

/** Mount once at the root: keeps the whole interface in the chosen language. */
export function useLanguageSync() {
  const { locale } = useLocale();
  useEffect(() => {
    const lang = (locale as Lang) || "en";
    walk(document.body, lang);
    const mo = new MutationObserver((records) => {
      mo.disconnect();
      for (const r of records) {
        if (r.type === "characterData") translateTextNode(r.target as Text, lang);
        else if (r.type === "attributes") translateElementAttrs(r.target as Element, lang);
        else r.addedNodes.forEach((n) => walk(n, lang));
      }
      observe();
    });
    const observe = () =>
      mo.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...ATTRS],
      });
    observe();
    return () => mo.disconnect();
  }, [locale]);
}

export function useT() {
  const { locale } = useLocale();
  return (s: string) => translate(s, (locale as Lang) || "en");
}
