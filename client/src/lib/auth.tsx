import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, setToken as persistToken } from "./api";

type Role = "admin" | "member";
type User = { id: string; name: string; email: string; role: Role };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { name: string; email: string; password: string; teamName?: string; adminInviteCode?: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .me()
      .then((res) => {
        if (mounted) setUser(res.user);
      })
      .catch(() => {
        // ignore - not logged in
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async login(email, password) {
        const res = await api.login({ email, password });
        persistToken(res.token);
        setUser(res.user);
      },
      async register(input) {
        const res = await api.register(input);
        persistToken(res.token);
        setUser(res.user);
      },
      logout() {
        // Best-effort: server-side endpoint exists for symmetry.
        api
          .logout()
          .catch(() => {})
          .finally(() => {
            persistToken(null);
            setUser(null);
          });
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

