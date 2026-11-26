"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { useLoginWithChatGPT } from "@opencoredev/loginwithchatgpt-react";
import {
  clearPersistedSession,
  savePersistedSession,
} from "@/lib/storage-helpers";

interface ChatGPTUserSummary {
  email?: string;
  name?: string;
  plan?: string;
}

interface AuthContextValue {
  status: string;
  isAuthenticated: boolean;
  isLoading: boolean;
  user: ChatGPTUserSummary | null;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const auth = useLoginWithChatGPT();

  useEffect(() => {
    if (auth.isAuthenticated) {
      savePersistedSession({
        authenticated: true,
        email: auth.user?.email,
        name: auth.user?.name,
        plan: auth.user?.plan,
        updatedAt: new Date().toISOString(),
      });
    } else if (auth.status === "unauthenticated" || auth.status === "expired") {
      clearPersistedSession();
    }
  }, [auth.isAuthenticated, auth.status, auth.user]);

  const signOut = useCallback(async () => {
    await auth.logout();
    clearPersistedSession();
  }, [auth]);

  const refreshSession = useCallback(async () => {
    await fetch("/api/chatgpt/session", { cache: "no-store" });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: auth.status,
      isAuthenticated: auth.isAuthenticated,
      isLoading: auth.status === "loading",
      user: auth.user
        ? {
            email: auth.user.email,
            name: auth.user.name,
            plan: auth.user.plan,
          }
        : null,
      signOut,
      refreshSession,
    }),
    [auth.isAuthenticated, auth.status, auth.user, refreshSession, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useChessGPTAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useChessGPTAuth must be used inside Providers.");
  }
  return ctx;
}
