"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import { api } from "@/lib/http";
import { useLive } from "@/lib/useLive";
import { formatFcfa } from "@/lib/format";
import { formatDate } from "@/lib/commandes";
import type { CommandeDetail } from "@/lib/commandes";
import StatusBadge, { DeliveryProgress } from "@/components/StatusBadge";

export default function CommandeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [c, setC] = useState<CommandeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setC(await api<CommandeDetail>(`/api/commandes/${id}`));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useLive(load);

  async function changeStatut(statut: "confirmee" | "annulee") {
    if (statut === "annulee" && !window.confirm("Annuler cette commande ? Les produits seront remis en stock.")) return;
    try {
      await api(`/api/commandes/${id}/statut`, { method: "PUT", json: { statut } });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    }
  }

  if (loading) return <p className="px-4 py-10 text-center text-slate-400">Chargement...</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/commandes" className="text-sm font-semibold text-slate-500 hover:text-slate-900">
        ← Retour aux commandes
      </Link>

      {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      {c && (
        <>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Commande #{c.IdCommande}</h1>
              <StatusBadge kind="commande" statut={c.Statut} />
            </div>
            <div className="flex gap-2">
              {c.Statut === "en_attente" && (
                <button onClick={() => changeStatut("confirmee")} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
                  Confirmer
                </button>
              )}
              {(c.Statut === "en_attente" || c.Statut === "confirmee") && (
                <button onClick={() => changeStatut("annulee")} className="rounded-full border border-rose-300 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50">
                  Annuler la commande
                </button>
              )}
            </div>
          </div>
          <p className="mt-1 text-sm text-slate-500">Passée le {formatDate(c.DateCommande, true)}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <section className="rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Client</h2>
              <p className="mt-2 text-lg font-bold text-slate-900">{c.prenom} {c.nom}</p>
              <p className="text-sm text-slate-500">{c.email ?? "—"}</p>
              <p className="text-sm text-slate-500">{c.telephone ?? "—"}</p>
              <p className="text-sm text-slate-500">{[c.quartier, c.ville].filter(Boolean).join(", ") || "—"}</p>
            </section>

            <section className="rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Livraison</h2>
              {c.livraison ? (
                <>
                  <p className="mt-2 font-mono text-sm font-bold text-slate-900">{c.livraison.NumeroSuivi}</p>
                  <p className="mt-1 text-sm text-slate-600">{c.livraison.Adresse}</p>
                  <p className="text-sm text-slate-500">Livreur : {c.livraison.Livreur ?? "—"}</p>
                  <p className="text-sm text-slate-500">Prévue le {formatDate(c.livraison.DatePrevue)}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <StatusBadge kind="livraison" statut={c.livraison.Statut} />
                    <DeliveryProgress statut={c.livraison.Statut} />
                  </div>
                  <Link href={`/livraisons/${c.livraison.IdLivraison}`} className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline">
                    Voir le suivi →
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-400">Aucune livraison.</p>
              )}
            </section>
          </div>

          <section className="mt-4 overflow-x-auto rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Produits commandés</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2">Produit</th>
                  <th className="py-2">Prix unitaire</th>
                  <th className="py-2">Quantité</th>
                  <th className="py-2 text-right">Sous-total</th>
                </tr>
              </thead>
              <tbody>
                {c.lignes.map((l) => (
                  <tr key={l.IdLigne} className="border-t border-slate-100">
                    <td className="py-2 font-semibold">{l.Produit}</td>
                    <td className="py-2">{formatFcfa(Number(l.PrixUnitaire))}</td>
                    <td className="py-2">{l.Quantite}</td>
                    <td className="py-2 text-right font-semibold">{formatFcfa(Number(l.PrixUnitaire) * l.Quantite)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-right text-xl font-extrabold text-slate-900">Total : {formatFcfa(Number(c.Total))}</p>
          </section>

          {c.livraison?.Notes && (
            <section className="mt-4 rounded-2xl bg-amber-50 p-5 text-sm text-amber-900 ring-1 ring-amber-600/20">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Notes de livraison</p>
              <p className="mt-1 whitespace-pre-wrap">{c.livraison.Notes}</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
