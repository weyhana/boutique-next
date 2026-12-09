"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { api } from "@/lib/http";
import { useLive } from "@/lib/useLive";
import { LIVRAISON_LABELS, formatDate } from "@/lib/commandes";
import type { LivraisonRow, LivraisonStatut } from "@/lib/commandes";
import StatusBadge, { DeliveryProgress } from "@/components/StatusBadge";

const FILTERS: ("toutes" | LivraisonStatut)[] = ["toutes", "en_preparation", "expediee", "en_transit", "livree", "annulee"];

export default function LivraisonsPage() {
  const [rows, setRows] = useState<LivraisonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"toutes" | LivraisonStatut>("toutes");

  const load = useCallback(async () => {
    try {
      setRows(await api<LivraisonRow[]>("/api/livraisons"));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, []);

  useLive(load);

  const count = (s: LivraisonStatut) => rows.filter((r) => r.Statut === s).length;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (filter === "toutes" || r.Statut === filter) &&
        (!q || `${r.NumeroSuivi} ${r.Client} ${r.Livreur ?? ""} ${r.Adresse} ${r.IdCommande}`.toLowerCase().includes(q))
    );
  }, [rows, search, filter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Livraisons et suivi</h1>
      <p className="mt-1 text-sm text-slate-500">Suis chaque colis de la préparation jusqu'à la remise au client.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {(["en_preparation", "expediee", "en_transit", "livree"] as LivraisonStatut[]).map((s) => (
          <div key={s} className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-black/5 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{LIVRAISON_LABELS[s]}</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{count(s)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher : n° de suivi, client, livreur, adresse"
          className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-slate-900 focus:ring-4 focus:ring-slate-900/10"
        />
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {f === "toutes" ? "Toutes" : LIVRAISON_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white/80 shadow-sm ring-1 ring-black/5 backdrop-blur">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">N° de suivi</th>
              <th className="px-4 py-3">Commande</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Adresse</th>
              <th className="px-4 py-3">Livreur</th>
              <th className="px-4 py-3">Prévue</th>
              <th className="px-4 py-3">Avancement</th>
              <th className="px-4 py-3 text-right">Suivi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">Chargement...</td></tr>
            ) : visible.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">Aucune livraison.</td></tr>
            ) : (
              visible.map((r) => (
                <tr key={r.IdLivraison} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{r.NumeroSuivi}</td>
                  <td className="px-4 py-3">
                    <Link href={`/commandes/${r.IdCommande}`} className="font-semibold text-indigo-600 hover:underline">#{r.IdCommande}</Link>
                  </td>
                  <td className="px-4 py-3">{r.Client}</td>
                  <td className="max-w-48 truncate px-4 py-3 text-slate-500" title={r.Adresse}>{r.Adresse}</td>
                  <td className="px-4 py-3 text-slate-500">{r.Livreur ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(r.DatePrevue)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1.5">
                      <StatusBadge kind="livraison" statut={r.Statut} />
                      <DeliveryProgress statut={r.Statut} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/livraisons/${r.IdLivraison}`} className="text-xs font-semibold text-indigo-600 hover:underline">Suivre →</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
