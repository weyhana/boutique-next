"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import { api } from "@/lib/http";
import { useLive } from "@/lib/useLive";
import { formatFcfa } from "@/lib/format";
import { LIVRAISON_FLOW, LIVRAISON_LABELS, formatDate } from "@/lib/commandes";
import type { LivraisonDetail, LivraisonStatut } from "@/lib/commandes";
import StatusBadge from "@/components/StatusBadge";

const fieldCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/10";
const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function LivraisonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [l, setL] = useState<LivraisonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Formulaire d'informations
  const [adresse, setAdresse] = useState("");
  const [livreur, setLivreur] = useState("");
  const [datePrevue, setDatePrevue] = useState("");
  const [notes, setNotes] = useState("");
  // Formulaire de suivi
  const [nextStatut, setNextStatut] = useState("");
  const [commentaire, setCommentaire] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api<LivraisonDetail>(`/api/livraisons/${id}`);
      setL(d);
      setAdresse(d.Adresse);
      setLivreur(d.Livreur ?? "");
      setDatePrevue(d.DatePrevue ?? "");
      setNotes(d.Notes ?? "");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useLive(load, 0); // recharge à chaque affichage, mais pas en boucle (formulaire en cours de saisie)

  const finished = l ? l.Statut === "livree" || l.Statut === "annulee" : true;
  const currentIndex = l ? LIVRAISON_FLOW.indexOf(l.Statut) : -1;
  const options: LivraisonStatut[] = l && !finished ? LIVRAISON_FLOW.filter((_, i) => i > currentIndex) : [];

  async function saveInfos(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    try {
      await api(`/api/livraisons/${id}`, { method: "PUT", json: { adresse, livreur, datePrevue: datePrevue || null, notes } });
      setInfo("Informations enregistrées.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    }
  }

  async function addEtape(statut: string) {
    setError("");
    setInfo("");
    if (statut === "annulee" && !window.confirm("Annuler cette livraison annule aussi la commande (les produits retournent en stock). Continuer ?")) return;
    try {
      await api(`/api/livraisons/${id}/etapes`, { method: "POST", json: { statut, commentaire } });
      setNextStatut("");
      setCommentaire("");
      setInfo("Suivi mis à jour.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    }
  }

  if (loading) return <p className="px-4 py-10 text-center text-slate-400">Chargement...</p>;

  // Historique réel + étapes à venir (grisées)
  const futureSteps = l && !finished ? LIVRAISON_FLOW.filter((_, i) => i > currentIndex) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/livraisons" className="text-sm font-semibold text-slate-500 hover:text-slate-900">
        ← Retour aux livraisons
      </Link>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
      {info && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{info}</p>}

      {l && (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold tracking-tight text-slate-900">{l.NumeroSuivi}</h1>
            <StatusBadge kind="livraison" statut={l.Statut} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            <Link href={`/commandes/${l.IdCommande}`} className="font-semibold text-indigo-600 hover:underline">Commande #{l.IdCommande}</Link>
            {" "}· {l.Client} · {formatFcfa(Number(l.Total))}
            {l.telephone ? ` · ${l.telephone}` : ""}
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {/* Frise de suivi */}
            <section className="rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
              <h2 className="font-bold text-slate-900">Suivi du colis</h2>
              <ol className="mt-4">
                {l.etapes.map((e, i) => {
                  const last = i === l.etapes.length - 1 && futureSteps.length === 0;
                  const cancelled = e.Statut === "annulee";
                  return (
                    <li key={e.IdEtape} className="relative flex gap-3 pb-5 last:pb-0">
                      {!last && <span className="absolute left-3 top-6 h-full w-px bg-slate-200" />}
                      <span className={`relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${cancelled ? "bg-rose-500" : e.Statut === "livree" ? "bg-emerald-500" : "bg-indigo-500"}`}>
                        {cancelled ? "×" : "✓"}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{LIVRAISON_LABELS[e.Statut]}</p>
                        <p className="text-xs text-slate-400">{formatDate(e.DateEtape, true)}</p>
                        {e.Commentaire && <p className="mt-0.5 text-sm text-slate-600">{e.Commentaire}</p>}
                      </div>
                    </li>
                  );
                })}
                {futureSteps.map((s, i) => (
                  <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < futureSteps.length - 1 && <span className="absolute left-3 top-6 h-full w-px bg-slate-100" />}
                    <span className="relative z-10 mt-0.5 size-6 shrink-0 rounded-full border-2 border-dashed border-slate-300 bg-white" />
                    <p className="text-sm font-semibold text-slate-400">{LIVRAISON_LABELS[s]}</p>
                  </li>
                ))}
              </ol>

              {!finished && (
                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-bold text-slate-900">Mettre à jour le suivi</h3>
                  <select value={nextStatut} onChange={(e) => setNextStatut(e.target.value)} className={fieldCls}>
                    <option value="">Nouvelle étape...</option>
                    {options.map((s) => (
                      <option key={s} value={s}>{LIVRAISON_LABELS[s]}</option>
                    ))}
                  </select>
                  <input value={commentaire} onChange={(e) => setCommentaire(e.target.value)} placeholder="Commentaire (facultatif)" className={fieldCls} />
                  <div className="flex gap-2">
                    <button onClick={() => nextStatut && addEtape(nextStatut)} disabled={!nextStatut}
                      className="flex-1 rounded-xl bg-slate-950 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40">
                      Valider l'étape
                    </button>
                    <button onClick={() => addEtape("annulee")}
                      className="rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-50">
                      Annuler
                    </button>
                  </div>
                </div>
              )}
              {finished && <p className="mt-5 text-xs text-slate-400">Livraison terminée : le suivi ne peut plus changer.</p>}
            </section>

            {/* Informations modifiables */}
            <form onSubmit={saveInfos} className="space-y-4 rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
              <h2 className="font-bold text-slate-900">Informations de livraison</h2>
              <div>
                <label className={labelCls}>Adresse *</label>
                <input value={adresse} onChange={(e) => setAdresse(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className={labelCls}>Livreur</label>
                <input value={livreur} onChange={(e) => setLivreur(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className={labelCls}>Date prévue</label>
                <input type="date" value={datePrevue} onChange={(e) => setDatePrevue(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className={labelCls}>Notes ou consignes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className={fieldCls} />
              </div>
              <button className="w-full rounded-xl bg-slate-950 py-2.5 text-sm font-bold text-white hover:bg-slate-800">
                Enregistrer
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
