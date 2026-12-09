"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api, asList } from "@/lib/http";
import { formatFcfa } from "@/lib/format";

type Client = { IdClient: number; nom: string; prenom: string; ville?: string | null; quartier?: string | null };
type Produit = { id_produit: number; nom: string; prix: string | number; stock: number };
type Ligne = { id_produit: number; quantite: number };

const fieldCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-4 focus:ring-slate-900/10";
const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function NouvelleCommandePage() {
  const router = useRouter();
  const pathname = usePathname();
  const [clients, setClients] = useState<Client[]>([]);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [idClient, setIdClient] = useState("");
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [choix, setChoix] = useState("");
  const [qte, setQte] = useState(1);

  const [adresse, setAdresse] = useState("");
  const [livreur, setLivreur] = useState("");
  const [datePrevue, setDatePrevue] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    Promise.all([api("/api/clients"), api("/api/produits")])
      .then(([c, p]) => {
        setClients(asList<Client>(c));
        setProduits(asList<Produit>(p));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Erreur de chargement."))
      .finally(() => setLoading(false));
  }, [pathname]); // à chaque retour sur la page : clients et stocks à jour

  const produitById = useMemo(() => new Map(produits.map((p) => [p.id_produit, p])), [produits]);

  const total = lignes.reduce((sum, l) => sum + Number(produitById.get(l.id_produit)?.prix ?? 0) * l.quantite, 0);

  function onClientChange(value: string) {
    setIdClient(value);
    const c = clients.find((x) => String(x.IdClient) === value);
    // Pré-remplit l'adresse avec le quartier et la ville du client (modifiable)
    if (c && !adresse.trim()) setAdresse([c.quartier, c.ville].filter(Boolean).join(", "));
  }

  function addLigne() {
    setError("");
    const p = produitById.get(Number(choix));
    if (!p) return setError("Choisis un produit.");
    const deja = lignes.find((l) => l.id_produit === p.id_produit)?.quantite ?? 0;
    if (deja + qte > p.stock) return setError(`Stock insuffisant pour « ${p.nom} » (il en reste ${p.stock}).`);
    setLignes((prev) =>
      prev.some((l) => l.id_produit === p.id_produit)
        ? prev.map((l) => (l.id_produit === p.id_produit ? { ...l, quantite: l.quantite + qte } : l))
        : [...prev, { id_produit: p.id_produit, quantite: qte }]
    );
    setChoix("");
    setQte(1);
  }

  function changeQte(id: number, value: number) {
    const p = produitById.get(id);
    const max = p?.stock ?? 1;
    const q = Math.max(1, Math.min(max, Math.floor(value) || 1));
    setLignes((prev) => prev.map((l) => (l.id_produit === id ? { ...l, quantite: q } : l)));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!idClient) return setError("Choisis un client.");
    if (lignes.length === 0) return setError("Ajoute au moins un produit.");
    if (!adresse.trim()) return setError("L'adresse de livraison est obligatoire.");
    setBusy(true);
    try {
      const res = await api<{ IdCommande: number }>("/api/commandes", {
        method: "POST",
        json: {
          IdClient: Number(idClient),
          lignes,
          livraison: { adresse, livreur, datePrevue: datePrevue || null, notes },
        },
      });
      // Remise à zéro : la page reste en mémoire quand on la quitte
      setIdClient("");
      setLignes([]);
      setChoix("");
      setQte(1);
      setAdresse("");
      setLivreur("");
      setDatePrevue("");
      setNotes("");
      setBusy(false);
      router.push(`/commandes/${res.IdCommande}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/commandes" className="text-sm font-semibold text-slate-500 hover:text-slate-900">
        ← Retour aux commandes
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Nouvelle commande</h1>

      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}

      <form onSubmit={submit} className="mt-6 space-y-6">
        <section className="rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <h2 className="font-bold text-slate-900">1. Client</h2>
          <select value={idClient} onChange={(e) => onClientChange(e.target.value)} className={`${fieldCls} mt-3`} disabled={loading}>
            <option value="">{loading ? "Chargement..." : "Choisir un client"}</option>
            {clients.map((c) => (
              <option key={c.IdClient} value={c.IdClient}>
                {c.prenom} {c.nom}
              </option>
            ))}
          </select>
        </section>

        <section className="rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <h2 className="font-bold text-slate-900">2. Produits</h2>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1">
              <label className={labelCls}>Produit</label>
              <select value={choix} onChange={(e) => setChoix(e.target.value)} className={fieldCls} disabled={loading}>
                <option value="">Choisir un produit</option>
                {produits.map((p) => (
                  <option key={p.id_produit} value={p.id_produit} disabled={p.stock <= 0}>
                    {p.nom} — {formatFcfa(Number(p.prix))} ({p.stock > 0 ? `${p.stock} en stock` : "rupture"})
                  </option>
                ))}
              </select>
            </div>
            <div className="w-28">
              <label className={labelCls}>Quantité</label>
              <input type="number" min={1} value={qte} onChange={(e) => setQte(Math.max(1, Number(e.target.value) || 1))} className={fieldCls} />
            </div>
            <button type="button" onClick={addLigne} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-700">
              Ajouter
            </button>
          </div>

          {lignes.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="py-2">Produit</th>
                    <th className="py-2">Prix</th>
                    <th className="py-2">Quantité</th>
                    <th className="py-2 text-right">Sous-total</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {lignes.map((l) => {
                    const p = produitById.get(l.id_produit);
                    return (
                      <tr key={l.id_produit} className="border-t border-slate-100">
                        <td className="py-2 font-semibold">{p?.nom}</td>
                        <td className="py-2">{formatFcfa(Number(p?.prix ?? 0))}</td>
                        <td className="py-2">
                          <input type="number" min={1} max={p?.stock} value={l.quantite}
                            onChange={(e) => changeQte(l.id_produit, Number(e.target.value))}
                            className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-sm" />
                        </td>
                        <td className="py-2 text-right font-semibold">{formatFcfa(Number(p?.prix ?? 0) * l.quantite)}</td>
                        <td className="py-2 text-right">
                          <button type="button" onClick={() => setLignes((prev) => prev.filter((x) => x.id_produit !== l.id_produit))}
                            className="text-xs font-semibold text-rose-600 hover:underline">Retirer</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-right text-lg font-extrabold text-slate-900">Total : {formatFcfa(total)}</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white/80 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <h2 className="font-bold text-slate-900">3. Livraison</h2>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelCls}>Adresse de livraison *</label>
              <input value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="Quartier, ville, repère..." className={fieldCls} />
            </div>
            <div>
              <label className={labelCls}>Livreur</label>
              <input value={livreur} onChange={(e) => setLivreur(e.target.value)} placeholder="Nom du livreur" className={fieldCls} />
            </div>
            <div>
              <label className={labelCls}>Date de livraison prévue</label>
              <input type="date" value={datePrevue} onChange={(e) => setDatePrevue(e.target.value)} className={fieldCls} />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Notes ou consignes spéciales</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                placeholder="Ex : appeler avant d'arriver, fragile, laisser chez le voisin..." className={fieldCls} />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">Le numéro de suivi est généré automatiquement.</p>
        </section>

        <button disabled={busy} className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60">
          {busy ? "Enregistrement..." : "Enregistrer la commande"}
        </button>
      </form>
    </div>
  );
}
