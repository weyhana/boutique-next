"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { API_BASE } from "@/lib/format";

export type User = { id: number; email: string };

type AuthState = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (email: string, password: string, confirmPassword: string) => Promise<void>;
  resetPassword: (email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function call(path: string, method: string, body?: unknown) {
  const res = await fetch(`${API_BASE}/api/auth/${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message ?? "Une erreur est survenue.");
  return data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Au chargement : le cookie est-il valide ?
  useEffect(() => {
    call("me", "GET")
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const d = await call("login", "POST", { email, password, remember });
    setUser(d.user);
  }, []);

  const register = useCallback(async (email: string, password: string, confirmPassword: string) => {
    await call("register", "POST", { email, password, confirmPassword });
  }, []);

  const resetPassword = useCallback(async (email: string, password: string, confirmPassword: string) => {
    await call("reset-password", "POST", { email, password, confirmPassword });
  }, []);

  const logout = useCallback(async () => {
    await call("logout", "POST").catch(() => {});
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
