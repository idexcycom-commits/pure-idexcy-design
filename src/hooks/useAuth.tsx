import { createContext, useContext, useEffect, useState, ReactNode } from "react";

const STORAGE_KEY = "idexcy_auth";

export type AuthUser = {
  id?: string | number;
  name?: string;
  email: string;
  is_admin?: boolean | number | string;
  [key: string]: any;
};

type StoredAuth = { user: AuthUser; token: string };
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

// The site Worker forwards same-origin /api/* requests to the d1-server service binding.
// Keeping requests same-origin avoids exposing a second API origin and avoids browser CORS issues.
async function authRequest<T>(action: "login" | "register" | "verify-email", payload: Record<string, string>): Promise<T> {
  const response = await fetch(`/api/${action}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === false || data?.ok === false) {
    throw new Error(data?.message || data?.error || `Authentication request failed (${response.status})`);
  }
  return data as T;
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredAuth>;
        if (parsed.user && typeof parsed.token === "string" && parsed.token.length > 0) {
          setUser(parsed.user);
          setToken(parsed.token);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = (nextUser: AuthUser, nextToken: string) => {
    if (!nextToken) throw new Error("The server did not return an authentication token. Please sign in again.");
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: nextUser, token: nextToken }));
  };

  const signIn = async (email: string, password: string) => {
    const data = await authRequest<{ user?: AuthUser; token?: string }>("login", { email: email.trim(), password });
    if (!data.user || !data.token) throw new Error("The server returned an incomplete sign-in response.");
    persist(data.user, data.token);
  };

  const signUp = async (name: string, email: string, password: string) => {
    await authRequest<{ requiresVerification?: boolean }>("register", {
      name: name.trim(), email: email.trim(), password,
    });
    return { needsVerification: true };
  };

  const verifyEmail = async (email: string, code: string) => {
    const data = await authRequest<{ user?: AuthUser; token?: string }>("verify-email", {
      email: email.trim(), code: code.trim(),
    });
    if (!data.user || !data.token) throw new Error("Email was verified, but the server did not return a sign-in token.");
    persist(data.user, data.token);
  };

  const signOut = async () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return <Ctx.Provider value={{ user, token, loading, signIn, signUp, verifyEmail, signOut }}>{children}</Ctx.Provider>;
};

export const useAuth = () => useContext(Ctx);
