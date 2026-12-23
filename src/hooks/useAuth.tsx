import { createContext, useContext, useEffect, useState, ReactNode } from "react";

const STORAGE_KEY = "idexcy_auth";

export type AuthUser = {
  id?: string | number;
  name?: string;
  email: string;
  [key: string]: any;
};

type StoredAuth = { user: AuthUser; token?: string };
type AuthCtx = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<{ needsVerification: boolean }>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({
  user: null, token: null, loading: true,
  signIn: async () => {},
  signUp: async () => ({ needsVerification: true }),
  verifyEmail: async () => {},
  signOut: async () => {},
});

const callAuthApi = async ({ action, ...payload }: Record<string, string>) => {
  const res = await fetch(`/api/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
  return data;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StoredAuth = JSON.parse(raw);
        setUser(parsed.user ?? null);
        setToken(parsed.token ?? null);
      }
    } catch { /* ignore invalid local storage */ }
    setLoading(false);
  }, []);

  const persist = (u: AuthUser, t?: string) => {
    setUser(u);
    setToken(t ?? null);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: u, token: t }));
  };

  const signIn = async (email: string, password: string) => {
    const data = await callAuthApi({ action: "login", email, password });
    const u: AuthUser = data.user ?? { email, ...(data.name ? { name: data.name } : {}) };
    persist(u, data.token);
  };

  const signUp = async (name: string, email: string, password: string) => {
    const data = await callAuthApi({ action: "register", name, email, password });
    if (data?.verified === true && data?.token) {
      persist(data.user ?? { name, email }, data.token);
      return { needsVerification: false };
    }
    return { needsVerification: true };
  };

  const verifyEmail = async (email: string, code: string) => {
    const data = await callAuthApi({ action: "verify-email", email, code });
    persist(data.user ?? { email }, data.token);
  };

  const signOut = async () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return <Ctx.Provider value={{ user, token, loading, signIn, signUp, verifyEmail, signOut }}>{children}</Ctx.Provider>;
};

export const useAuth = () => useContext(Ctx);
