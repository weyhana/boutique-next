export function formatFcfa(value: number | string): string {
  const n = Number(value);
  return new Intl.NumberFormat("fr-FR").format(Number.isFinite(n) ? n : 0) + " FCFA";
}

// Vide = même origine : les appels /api/... passent par les rewrites de next.config.ts
// vers Express (cookies envoyés automatiquement, pas de CORS).
export const API_BASE = "";
