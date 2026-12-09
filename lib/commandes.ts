export type CommandeStatut = "en_attente" | "confirmee" | "livree" | "annulee";
export type LivraisonStatut = "en_preparation" | "expediee" | "en_transit" | "livree" | "annulee";

export const COMMANDE_LABELS: Record<CommandeStatut, string> = {
  en_attente: "En attente",
  confirmee: "Confirmée",
  livree: "Livrée",
  annulee: "Annulée",
};

export const LIVRAISON_LABELS: Record<LivraisonStatut, string> = {
  en_preparation: "En préparation",
  expediee: "Expédiée",
  en_transit: "En transit",
  livree: "Livrée",
  annulee: "Annulée",
};

// Les étapes d'une livraison normale, dans l'ordre
export const LIVRAISON_FLOW: LivraisonStatut[] = ["en_preparation", "expediee", "en_transit", "livree"];

export const TONES: Record<string, string> = {
  en_attente: "bg-amber-50 text-amber-700 ring-amber-600/20",
  confirmee: "bg-sky-50 text-sky-700 ring-sky-600/20",
  en_preparation: "bg-amber-50 text-amber-700 ring-amber-600/20",
  expediee: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  en_transit: "bg-violet-50 text-violet-700 ring-violet-600/20",
  livree: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  annulee: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export type CommandeRow = {
  IdCommande: number;
  IdClient: number;
  Statut: CommandeStatut;
  Total: string | number;
  DateCommande: string;
  Client: string;
  NbArticles: string | number;
  IdLivraison: number | null;
  NumeroSuivi: string | null;
  StatutLivraison: LivraisonStatut | null;
};

export type LigneCommande = {
  IdLigne: number;
  id_produit: number;
  Produit: string;
  Quantite: number;
  PrixUnitaire: string | number;
};

export type LivraisonInfo = {
  IdLivraison: number;
  Adresse: string;
  Livreur: string | null;
  NumeroSuivi: string;
  Statut: LivraisonStatut;
  DatePrevue: string | null;
  Notes: string | null;
};

export type CommandeDetail = {
  IdCommande: number;
  IdClient: number;
  Statut: CommandeStatut;
  Total: string | number;
  DateCommande: string;
  prenom: string;
  nom: string;
  email: string | null;
  telephone: string | null;
  ville: string | null;
  quartier: string | null;
  lignes: LigneCommande[];
  livraison: LivraisonInfo | null;
};

export type LivraisonRow = {
  IdLivraison: number;
  IdCommande: number;
  Adresse: string;
  Livreur: string | null;
  NumeroSuivi: string;
  Statut: LivraisonStatut;
  DatePrevue: string | null;
  DateCreation: string;
  Total: string | number;
  Client: string;
};

export type Etape = {
  IdEtape: number;
  Statut: LivraisonStatut;
  Commentaire: string | null;
  DateEtape: string;
};

export type LivraisonDetail = LivraisonRow & {
  Notes: string | null;
  StatutCommande: CommandeStatut;
  telephone: string | null;
  etapes: Etape[];
};

export function formatDate(value?: string | null, withTime = false): string {
  if (!value) return "—";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return withTime
    ? d.toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}
