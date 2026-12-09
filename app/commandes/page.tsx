"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { api } from "@/lib/http";
import { useLive } from "@/lib/useLive";
import { formatFcfa } from "@/lib/format";
import { COMMANDE_LABELS, formatDate } from "@/lib/commandes";
import type { CommandeRow, CommandeStatut } from "@/lib/commandes";
import StatusBadge from "@/components/StatusBadge";

const FILTERS: ("toutes" | CommandeStatut)[] = ["toutes", "en_attente", "confirmee", "livree", "annulee"];

export default function CommandesPage() {
  const [rows, setRows] = useState<CommandeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"toutes" | CommandeStatut>("toutes");

  const load = useCallback(async () => {
    try {
      setRows(await api<CommandeRow[]>("/api/commandes"));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, []);

  useLive(load); // se met à jour tout seul (nouvelles commandes comprises)

  const stats = useMemo(() => {
    const actives = rows.filter((r) => r.Statut !== "annulee");
    return {
      total: rows.length,
      enCours: rows.filter((r) => r.Statut === "en_attente" || r.Statut === "confirmee").length,
      livrees: rows.filter((r) => r.Statut === "livree").length,
      ca: actives.reduce((sum, r) => sum + Number(r.Total), 0),
    };
  }, [rows]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (filter === "toutes" || r.Statut === filter) &&
        (!q || `${r.IdCommande} ${r.Client} ${r.NumeroSuivi ?? ""}`.toLowerCase().includes(q))
    );
  }, [rows, search, filter]);

  async function changeStatut(r: CommandeRow, statut: "annulee") {
    if (!window.confirm(`Annuler la commande n°${r.IdCommande} ? Les produits seront remis en stock.`)) return;
    try {
      await api(`/api/commandes/${r.IdCommande}/statut`, { method: "PUT", json: { statut } });
      await load();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Erreur.");
    }
  }

  async function remove(r: CommandeRow) {
    if (!window.confirm(`Supprimer définitivement la commande n°${r.IdCommande} et sa livraison ?`)) return;
    try {
      await api(`/api/commandes/${r.IdCommande}`, { method: "DELETE" });
      await load();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Erreur.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Commandes</h1>
          <p className="mt-1 text-sm text-slate-500">Les commandes de tes clients et leur état.</p>
        </div>
        <Link
          href="/commandes/nouvelle"
          className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          + Nouvelle commande
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "Commandes", value: String(stats.total) },
          { label: "En cours", value: String(stats.enCours) },
          { label: "Livrées", value: String(stats.livrees) },
          { label: "Chiffre d'affaires", value: formatFcfa(stats.ca) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-black/5 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher : client, n° de commande, n° de suivi"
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
              {f === "toutes" ? "Toutes" : COMMANDE_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white/80 shadow-sm ring-1 ring-black/5 backdrop-blur">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">N°</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Articles</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Commande</th>
              <th className="px-4 py-3">Livraison</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">Chargement...</td></tr>
            ) : visible.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">Aucune commande.</td></tr>
            ) : (
              visible.map((r) => (
                <tr key={r.IdCommande} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-bold text-slate-900">#{r.IdCommande}</td>
                  <td className="px-4 py-3">{r.Client}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(r.DateCommande)}</td>
                  <td className="px-4 py-3">{r.NbArticles}</td>
                  <td className="px-4 py-3 font-semibold">{formatFcfa(Number(r.Total))}</td>
                  <td className="px-4 py-3"><StatusBadge kind="commande" statut={r.Statut} /></td>
                  <td className="px-4 py-3">
                    {r.StatutLivraison && r.IdLivraison ? (
                      <Link href={`/livraisons/${r.IdLivraison}`} className="inline-block">
                        <StatusBadge kind="livraison" statut={r.StatutLivraison} />
                      </Link>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3 text-xs font-semibold">
                      <Link href={`/commandes/${r.IdCommande}`} className="text-indigo-600 hover:underline">Voir</Link>
                      {(r.Statut === "en_attente" || r.Statut === "confirmee") && (
                        <button onClick={() => changeStatut(r, "annulee")} className="text-amber-600 hover:underline">Annuler</button>
                      )}
                      <button onClick={() => remove(r)} className="text-rose-600 hover:underline">Supprimer</button>
                    </div>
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
