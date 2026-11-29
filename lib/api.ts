// Client HTTP de l'API ChineMaxx (backend SQLite auto-hébergé).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");
export const API_ENABLED = Boolean(process.env.NEXT_PUBLIC_API_URL);

const TOKEN_KEY = "chinemaxx:token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* stockage indisponible */
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Erreur ${res.status}`);
  return data as T;
}

// Journalise un panier envoyé sur WhatsApp (silencieux si l'API n'est pas configurée).
export async function logCartSent(payload: {
  lines: { productId: string; name: string; quantity: number; unitPriceUsd: number; subtotalUsd: number }[];
  totalUsd: number;
  message: string;
  customer?: string;
  phone?: string;
}): Promise<void> {
  if (!API_ENABLED || payload.lines.length === 0) return;
  try {
    await fetch(`${API_URL}/api/carts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    /* le panier reste dans le message WhatsApp même si l'API est injoignable */
  }
}

// Identifiants des produits actifs côté API (null si API non configurée / injoignable).
export async function fetchActiveProductIds(): Promise<Set<string> | null> {
  if (!API_ENABLED) return null;
  try {
    const res = await fetch(`${API_URL}/api/catalogue`);
    if (!res.ok) return null;
    const data = (await res.json()) as { products: { id: string }[] };
    return new Set(data.products.map((p) => p.id));
  } catch {
    return null;
  }
}
