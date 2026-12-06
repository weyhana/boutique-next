"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "register";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/10";

function Icon({ d }: { d: string }) {
  return (
    <svg
      className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
const MAIL = "M4 4h16v16H4z M4 7l8 6 8-6";
const LOCK = "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4";

export default function AuthCard({ initialMode }: { initialMode: Mode }) {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const isLogin = mode === "login";

  function switchTo(next: Mode) {
    setMode(next);
    setError("");
    setPassword("");
    setConfirm("");
    window.history.replaceState(null, "", next === "login" ? "/connexion" : "/inscription");
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password, remember);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
      setBusy(false);
    }
  }

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      await register(email, password, confirm);
      setInfo("Compte créé ! Connecte-toi avec ton email.");
      setPassword("");
      setConfirm("");
      switchTo("login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-bg relative grid min-h-screen place-items-center overflow-hidden p-4">
      <div className="auth-blob auth-blob-1" />
      <div className="auth-blob auth-blob-2" />

      <div className="relative z-10 flex min-h-155 w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/40 animate-pop md:flex-row">
        {/* Panneau sombre : glisse de gauche à droite */}
        <aside
          className={`relative flex flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white transition-transform duration-700 ease-[cubic-bezier(.77,0,.18,1)] md:w-1/2 ${
            isLogin ? "md:translate-x-0" : "md:translate-x-full"
          }`}
        >
          <div className="auth-hero-glow" />
          <div className="relative">
            <p className="text-lg font-extrabold">
              Boutique<span className="text-indigo-400">.</span>
            </p>
          </div>
          <div className="relative">
            <h2 className="text-3xl font-extrabold leading-tight">
              {isLogin ? "Content de te revoir." : "Rejoins la boutique."}
            </h2>
            <p className="mt-3 max-w-xs text-sm text-slate-300">
              {isLogin
                ? "Connecte-toi pour gérer tes clients et tes produits."
                : "Crée ton compte en 30 secondes et accède à ton tableau de bord."}
            </p>
            <button
              type="button"
              onClick={() => switchTo(isLogin ? "register" : "login")}
              className="mt-6 rounded-full border border-white/40 px-6 py-2.5 text-sm font-semibold transition hover:bg-white hover:text-slate-950"
            >
              {isLogin ? "Créer un compte" : "J'ai déjà un compte"}
            </button>
          </div>
        </aside>

        {/* Panneau formulaire : glisse de droite à gauche */}
        <section
          className={`flex flex-col justify-center p-10 transition-transform duration-700 ease-[cubic-bezier(.77,0,.18,1)] md:w-1/2 ${
            isLogin ? "md:translate-x-0" : "md:-translate-x-full"
          }`}
        >
          <h1 className="text-3xl font-extrabold text-slate-900">
            {isLogin ? "Connexion" : "Inscription"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isLogin ? "Entre ton email et ton mot de passe." : "Email, mot de passe, confirmation."}
          </p>

          {info && isLogin && (
            <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{info}</p>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}

          {isLogin ? (
            <form onSubmit={onLogin} className="mt-6 space-y-4">
              <div className="relative">
                <Icon d={MAIL} />
                <input type="email" required autoComplete="email" placeholder="Email" value={email}
                  onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <div className="relative">
                <Icon d={LOCK} />
                <input type="password" required autoComplete="current-password" placeholder="Mot de passe"
                  value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                  className="size-4 accent-slate-900" />
                Se souvenir de moi (7 jours)
              </label>
              <button disabled={busy}
                className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-slate-800 active:scale-[.98] disabled:opacity-60">
                {busy ? "Connexion..." : "Se connecter"}
              </button>
            </form>
          ) : (
            <form onSubmit={onRegister} className="mt-6 space-y-4">
              <div className="relative">
                <Icon d={MAIL} />
                <input type="email" required autoComplete="email" placeholder="Email" value={email}
                  onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <div className="relative">
                <Icon d={LOCK} />
                <input type="password" required minLength={8} autoComplete="new-password"
                  placeholder="Mot de passe (8 caractères min.)" value={password}
                  onChange={(e) => setPassword(e.target.value)} className={inputCls} />
              </div>
              <div className="relative">
                <Icon d={LOCK} />
                <input type="password" required autoComplete="new-password" placeholder="Confirmer le mot de passe"
                  value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
              </div>
              <button disabled={busy}
                className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-slate-800 active:scale-[.98] disabled:opacity-60">
                {busy ? "Création..." : "Créer mon compte"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-500 md:hidden">
            {isLogin ? "Pas de compte ? " : "Déjà inscrit ? "}
            <button type="button" onClick={() => switchTo(isLogin ? "register" : "login")}
              className="font-bold text-slate-900 underline">
              {isLogin ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
