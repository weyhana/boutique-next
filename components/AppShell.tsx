"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FullPageLoader from "@/components/FullPageLoader";

const PUBLIC_PATHS = ["/connexion", "/inscription", "/mot-de-passe-oublie"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isPublic = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublic) router.replace("/connexion");
    if (user && isPublic) router.replace("/");
  }, [user, loading, isPublic, router]);

  if (loading) return <FullPageLoader />;

  // Pages de connexion / inscription : pas de navbar ni de footer
  if (isPublic) return user ? <FullPageLoader /> : <>{children}</>;

  // Pages privées : on n'affiche rien tant que l'utilisateur n'est pas confirmé
  if (!user) return <FullPageLoader />;

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
