import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Recharge des données : à l'affichage de la page, à chaque retour sur la page
// (Next.js garde les pages en mémoire quand on les quitte), au retour sur l'onglet,
// et toutes les `ms` millisecondes (0 = pas de rechargement automatique).
export function useLive(load: () => void | Promise<void>, ms = 8000) {
  const pathname = usePathname();

  useEffect(() => {
    load();
    if (ms === 0) return;

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, ms);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load, ms, pathname]);
}
