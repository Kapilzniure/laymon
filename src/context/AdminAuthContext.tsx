import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { AdminRole, AdminUserSession } from "@/services/laymonTypes";

const LOCAL_SESSION_KEY = "laymon-admin-session-v1";

interface AdminAuthContextValue {
  session: AdminUserSession | null;
  loading: boolean;
  isSupabaseMode: boolean;
  signIn: (email: string, password: string, roleHint?: AdminRole) => Promise<{ error?: string }>;
  signInLocalDemo: (role?: AdminRole) => void;
  signOut: () => Promise<void>;
  hasRole: (allowed: AdminRole[]) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminUserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const isSupabaseMode = isSupabaseConfigured();

  useEffect(() => {
    const sb = getSupabaseClient();
    if (sb) {
      let mounted = true;
      const syncSupabaseUser = async () => {
        try {
          const { data } = await sb.auth.getUser();
          const user = data.user;
          if (!user) {
            if (mounted) setSession(null);
            return;
          }
          const { data: profile } = await sb
            .from("laymon_profiles")
            .select("full_name, role, status")
            .eq("id", user.id)
            .maybeSingle();

          const role = (profile?.role as AdminRole | undefined) ?? "staff";
          if (profile && profile.status !== "active") {
            if (mounted) setSession(null);
            return;
          }
          if (mounted) {
            setSession({
              id: user.id,
              email: user.email ?? "admin@laymon.clo",
              name:
                profile?.full_name ??
                (typeof user.user_metadata?.["full_name"] === "string"
                  ? user.user_metadata["full_name"]
                  : "LAYMON Admin"),
              role,
              mode: "supabase",
            });
          }
        } finally {
          if (mounted) setLoading(false);
        }
      };

      void syncSupabaseUser();
      const { data: sub } = sb.auth.onAuthStateChange(() => {
        void syncSupabaseUser();
      });
      return () => {
        mounted = false;
        sub.subscription.unsubscribe();
      };
    }

    // Local preview mode session restore
    if (typeof window !== "undefined") {
      try {
        const raw = window.sessionStorage.getItem(LOCAL_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AdminUserSession;
          if (parsed?.email && parsed?.role) {
            setSession(parsed);
          }
        }
      } catch {
        // ignore
      }
    }
    setLoading(false);
    return undefined;
  }, []);

  const signIn = useCallback(
    async (email: string, password: string, roleHint: AdminRole = "owner") => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        return { error: "Enter a valid staff email address." };
      }
      if (password.length < 4) {
        return { error: "Password must be at least 4 characters." };
      }

      const sb = getSupabaseClient();
      if (sb) {
        const { data, error } = await sb.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) return { error: error.message };
        const user = data.user;
        const { data: profile } = await sb
          .from("laymon_profiles")
          .select("full_name, role, status")
          .eq("id", user.id)
          .maybeSingle();

        const role = profile?.role as AdminRole | undefined;
        if (
          !profile ||
          profile.status !== "active" ||
          !role ||
          !["owner", "admin", "manager", "staff", "content"].includes(role)
        ) {
          await sb.auth.signOut();
          return { error: "This account does not have active LAYMON staff privileges." };
        }
        setSession({
          id: user.id,
          email: user.email ?? cleanEmail,
          name: profile.full_name,
          role,
          mode: "supabase",
        });
        return {};
      }

      // Local preview mode login (zero external requests)
      const localUser: AdminUserSession = {
        id: `local-${roleHint}`,
        email: cleanEmail,
        name:
          roleHint === "owner"
            ? "LAYMON Founder"
            : roleHint === "admin"
              ? "Operations Admin"
              : "Studio Staff",
        role: roleHint,
        mode: "local",
      };
      setSession(localUser);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser));
      }
      return {};
    },
    [],
  );

  const signInLocalDemo = useCallback((role: AdminRole = "owner") => {
    const localUser: AdminUserSession = {
      id: `local-${role}`,
      email: role === "owner" ? "owner@laymon.clo" : `${role}@laymon.clo`,
      name:
        role === "owner"
          ? "LAYMON Founder"
          : role === "admin"
            ? "Riya Shakya (Admin)"
            : "Dipesh Karki (Staff)",
      role,
      mode: "local",
    };
    setSession(localUser);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser));
    }
  }, []);

  const signOut = useCallback(async () => {
    const sb = getSupabaseClient();
    if (sb) {
      await sb.auth.signOut();
    }
    setSession(null);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(LOCAL_SESSION_KEY);
    }
  }, []);

  const hasRole = useCallback(
    (allowed: AdminRole[]) => {
      if (!session) return false;
      if (session.role === "owner") return true;
      return allowed.includes(session.role);
    },
    [session],
  );

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      session,
      loading,
      isSupabaseMode,
      signIn,
      signInLocalDemo,
      signOut,
      hasRole,
    }),
    [session, loading, isSupabaseMode, signIn, signInLocalDemo, signOut, hasRole],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
