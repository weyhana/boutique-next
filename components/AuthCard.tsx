"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "register" | "forgot";

const URLS: Record<Mode, string> = {
  login: "/connexion",
  register: "/inscription",
  forgot: "/mot-de-passe-oublie",
};

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/10";
const btnCls =
  "w-full rounded-xl bg-slate-950 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 active:scale-[.98] disabled:opacity-60";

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

const EYE = "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z";
const EYE_OFF = "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94 M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19 M14.12 14.12a3 3 0 1 1-4.24-4.24 M1 1l22 22";

// Champ mot de passe avec un petit oeil pour afficher / cacher le texte
function PasswordField({
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete: string;
  minLength?: number;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Icon d={LOCK} />
      <input
        type={show ? "text" : "password"}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputCls} pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Cacher le mot de passe" : "Afficher le mot de passe"}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-900"
      >
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d={show ? EYE_OFF : EYE} />
        </svg>
      </button>
    </div>
  );
}

export default function AuthCard({ initialMode }: { initialMode: Mode }) {
  const router = useRouter();
  const { login, register, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";

  function switchTo(next: Mode, keepInfo = false) {
    setMode(next);
    setError("");
    if (!keepInfo) setInfo("");
    setPassword("");
    setConfirm("");
    window.history.replaceState(null, "", URLS[next]);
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

  // Inscription ET mot de passe oublié : même formulaire (email + mot de passe + confirmation)
  async function onNewPassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      if (isRegister) {
        await register(email, password, confirm);
        setInfo("Compte créé ! Connecte-toi avec ton email.");
      } else {
        await resetPassword(email, password, confirm);
        setInfo("Mot de passe modifié ! Connecte-toi avec le nouveau.");
      }
      switchTo("login", true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    } finally {
      setBusy(false);
    }
  }

  const heroTitle = isLogin ? "Content de te revoir." : isRegister ? "Rejoins la boutique." : "Pas de panique.";
  const heroText = isLogin
    ? "Connecte-toi pour gérer tes clients et tes produits."
    : isRegister
      ? "Crée ton compte en 30 secondes et accède à ton tableau de bord."
      : "Renseigne ton email et choisis un nouveau mot de passe.";
  const heroButton = isLogin ? "Créer un compte" : isRegister ? "J'ai déjà un compte" : "Retour à la connexion";
  const heroTarget: Mode = isLogin ? "register" : "login";

  return (
    <div className="auth-bg relative flex h-dvh items-center justify-center overflow-y-auto p-4 md:overflow-hidden">
      <div className="auth-blob auth-blob-1" />
      <div className="auth-blob auth-blob-2" />

      <div className="relative z-10 flex w-full max-w-4xl animate-pop overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/40 md:h-[min(600px,calc(100dvh_-_2rem))]">
        {/* Panneau sombre (caché sur téléphone) : glisse de gauche à droite */}
        <aside
          className={`relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-8 text-white transition-transform duration-700 ease-[cubic-bezier(.77,0,.18,1)] md:flex md:w-1/2 ${
            isRegister ? "md:translate-x-full" : "md:translate-x-0"
          }`}
        >
          <div className="auth-hero-glow" />
          <p className="relative text-lg font-extrabold">Weyhana Shop</p>
          <div className="relative">
            <h2 className="text-3xl font-extrabold leading-tight">{heroTitle}</h2>
            <p className="mt-3 max-w-xs text-sm text-slate-300">{heroText}</p>
            <button
              type="button"
              onClick={() => switchTo(heroTarget)}
              className="mt-6 rounded-full border border-white/40 px-6 py-2.5 text-sm font-semibold transition hover:bg-white hover:text-slate-950"
            >
              {heroButton}
            </button>
          </div>
        </aside>

        {/* Panneau formulaire : glisse de droite à gauche */}
        <section
          className={`flex w-full flex-col justify-center overflow-y-auto p-8 transition-transform duration-700 ease-[cubic-bezier(.77,0,.18,1)] md:w-1/2 ${
            isRegister ? "md:-translate-x-full" : "md:translate-x-0"
          }`}
        >
          <p className="mb-4 text-lg font-extrabold text-slate-900 md:hidden">Weyhana Shop</p>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {isLogin ? "Connexion" : isRegister ? "Inscription" : "Mot de passe oublié"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isLogin
              ? "Entre ton email et ton mot de passe."
              : isRegister
                ? "Email, mot de passe, confirmation."
                : "Email, nouveau mot de passe, confirmation."}
          </p>

          {info && isLogin && (
            <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">{info}</p>
          )}
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}

          {isLogin ? (
            <form onSubmit={onLogin} className="mt-5 space-y-3.5">
              <div className="relative">
                <Icon d={MAIL} />
                <input type="email" required autoComplete="email" placeholder="Email" value={email}
                  onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <PasswordField value={password} onChange={setPassword} placeholder="Mot de passe"
                autoComplete="current-password" />
              <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                    className="size-4 accent-slate-900" />
                  Se souvenir de moi
                </label>
                <button type="button" onClick={() => switchTo("forgot")}
                  className="text-sm font-semibold text-slate-900 underline-offset-2 hover:underline">
                  Mot de passe oublié ?
                </button>
              </div>
              <button disabled={busy} className={btnCls}>
                {busy ? "Connexion..." : "Se connecter"}
              </button>
            </form>
          ) : (
            <form onSubmit={onNewPassword} className="mt-5 space-y-3.5">
              <div className="relative">
                <Icon d={MAIL} />
                <input type="email" required autoComplete="email" placeholder="Email" value={email}
                  onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <PasswordField value={password} onChange={setPassword} minLength={8} autoComplete="new-password"
                placeholder={isRegister ? "Mot de passe (8 caractères min.)" : "Nouveau mot de passe (8 min.)"} />
              <PasswordField value={confirm} onChange={setConfirm} autoComplete="new-password"
                placeholder={isRegister ? "Confirmer le mot de passe" : "Confirmer le nouveau mot de passe"} />
              <button disabled={busy} className={btnCls}>
                {busy
                  ? "Patiente..."
                  : isRegister
                    ? "Créer mon compte"
                    : "Modifier le mot de passe"}
              </button>
            </form>
          )}

          <p className="mt-4 text-center text-sm text-slate-500 md:hidden">
            {isLogin ? "Pas de compte ? " : isRegister ? "Déjà inscrit ? " : ""}
            <button type="button" onClick={() => switchTo(heroTarget)} className="font-bold text-slate-900 underline">
              {isLogin ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}