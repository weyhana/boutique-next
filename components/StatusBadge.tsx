import { COMMANDE_LABELS, LIVRAISON_FLOW, LIVRAISON_LABELS, TONES } from "@/lib/commandes";
import type { CommandeStatut, LivraisonStatut } from "@/lib/commandes";

export default function StatusBadge({ kind, statut }: { kind: "commande" | "livraison"; statut: string }) {
  const label =
    kind === "commande"
      ? COMMANDE_LABELS[statut as CommandeStatut]
      : LIVRAISON_LABELS[statut as LivraisonStatut];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        TONES[statut] ?? "bg-slate-50 text-slate-700 ring-slate-600/20"
      }`}
    >
      {label ?? statut}
    </span>
  );
}

// Petite barre de progression : 4 étapes
export function DeliveryProgress({ statut }: { statut: string }) {
  if (statut === "annulee") return <div className="h-1.5 w-28 rounded-full bg-rose-200" />;
  const index = LIVRAISON_FLOW.indexOf(statut as LivraisonStatut);
  return (
    <div className="flex w-28 gap-1" aria-label={`Étape ${index + 1} sur ${LIVRAISON_FLOW.length}`}>
      {LIVRAISON_FLOW.map((s, i) => (
        <div
          key={s}
          className={`h-1.5 flex-1 rounded-full ${i <= index ? (statut === "livree" ? "bg-emerald-500" : "bg-indigo-500") : "bg-slate-200"}`}
        />
      ))}
    </div>
  );
}
