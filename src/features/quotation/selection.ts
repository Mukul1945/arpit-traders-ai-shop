import { useSyncExternalStore } from "react";

const key = "arpit-traders-quotation-v1";
const eventName = "arpit-quotation-change";
const empty = "[]";
let fallback = empty;
let memoryOnly = false;

export function parseSelection(value: string): string[] {
  try {
    const raw: unknown = JSON.parse(value);
    if (!Array.isArray(raw)) return [];
    return [
      ...new Set(
        raw.filter(
          (slug): slug is string =>
            typeof slug === "string" &&
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&
            slug.length <= 100,
        ),
      ),
    ];
  } catch {
    return [];
  }
}

function snapshot() {
  if (memoryOnly) return fallback;
  try {
    return window.localStorage.getItem(key) ?? empty;
  } catch {
    return fallback;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useQuotationSelection() {
  return parseSelection(useSyncExternalStore(subscribe, snapshot, () => empty));
}

function save(slugs: string[]) {
  fallback = JSON.stringify(slugs);
  try {
    window.localStorage.setItem(key, fallback);
    memoryOnly = false;
  } catch {
    // Browsers that block storage can still use the list during this visit.
    memoryOnly = true;
  }
  window.dispatchEvent(new Event(eventName));
}

export function toggleQuotationItem(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return;
  const current = parseSelection(snapshot());
  save(current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);
}
