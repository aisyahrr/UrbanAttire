const GUEST_ORDER_KEY = "urban_guest_order_ids";

export function getGuestOrderIds(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_ORDER_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function addGuestOrderId(id: string) {
  const ids = getGuestOrderIds();
  if (!ids.includes(id)) {
    localStorage.setItem(
      GUEST_ORDER_KEY,
      JSON.stringify([id, ...ids].slice(0, 20))
    );
  }
}
