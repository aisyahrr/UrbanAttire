const RECENT_SEARCH_KEY = "urban_recent_searches";
const MAX_RECENT_SEARCHES = 8;

export function getRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveRecentSearches(items: string[]) {
  try {
    localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function addRecentSearch(term: string): string[] {
  const trimmed = term.trim();
  if (!trimmed) return getRecentSearches();

  const existing = getRecentSearches();
  const filtered = existing.filter(
    (item) => item.toLowerCase() !== trimmed.toLowerCase()
  );
  const updated = [trimmed, ...filtered].slice(0, MAX_RECENT_SEARCHES);
  saveRecentSearches(updated);
  return updated;
}

export function removeRecentSearch(term: string): string[] {
  const updated = getRecentSearches().filter((item) => item !== term);
  saveRecentSearches(updated);
  return updated;
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_SEARCH_KEY);
  } catch {
    // ignore storage errors
  }
}
