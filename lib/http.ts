import { API_BASE } from "@/lib/format";

type Options = Omit<RequestInit, "body"> & { json?: unknown };

// Appel à l'API : envoie le JSON, lit la réponse, lève une Error avec le message du serveur.
export async function api<T = unknown>(path: string, options: Options = {}): Promise<T> {
  const { json, headers, ...rest } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    cache: "no-store",
    headers: json !== undefined ? { "Content-Type": "application/json", ...headers } : headers,
    body: json !== undefined ? JSON.stringify(json) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/connexion"; // session expirée
  }
  if (!res.ok) throw new Error((data as { message?: string }).message ?? "Une erreur est survenue.");
  return data as T;
}

// Accepte un tableau, ou un objet { data: [...] } / { rows: [...] }
export function asList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    for (const k of ["data", "rows", "items"]) if (Array.isArray(o[k])) return o[k] as T[];
  }
  return [];
}
