import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Database, Lock, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import type { AdminRole } from "@/services/laymonTypes";

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const { session, loading, isSupabaseMode, signIn, signInLocalDemo } = useAdminAuth();
  const [email, setEmail] = useState("owner@laymon.clo");
  const [password, setPassword] = useState("");
  const [roleHint, setRoleHint] = useState<AdminRole>("owner");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="admin-root flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--admin-accent))] text-xs font-extrabold text-[hsl(var(--admin-accent-fg))]">
            LM
          </div>
          <p className="text-xs text-[hsl(var(--admin-text-secondary))]">
            Verifying LAYMON OS session…
          </p>
        </div>
      </div>
    );
  }

  if (session) {
    return <>{children}</>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await signIn(email, password, roleHint);
    if (res.error) setError(res.error);
    setSubmitting(false);
  };

  return (
    <div className="admin-root flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface))] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--admin-accent))] text-sm font-extrabold text-[hsl(var(--admin-accent-fg))]">
              LM
            </span>
            <div>
              <h1 className="text-base font-bold text-[hsl(var(--admin-text))]">
                LAYMON® Retail OS
              </h1>
              <p className="text-[11px] text-[hsl(var(--admin-text-tertiary))]">
                @laymon.clo • Made in Nepal
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[hsl(var(--admin-surface-2))] px-2.5 py-1 text-[10px] font-medium text-[hsl(var(--admin-text-secondary))]">
            <Database className="h-3 w-3 text-[hsl(var(--admin-accent))]" />
            {isSupabaseMode ? "Supabase Auth" : "Local Preview"}
          </span>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[hsl(var(--admin-text-secondary))]">
          {isSupabaseMode
            ? "Sign in with your verified LAYMON Owner, Admin, or Staff Supabase account to manage orders, inventory, QR proofs, and storefront curation."
            : "Supabase .env keys are not set yet. Sign in below or launch instant Local Studio Preview to test all LAYMON OS systems with live storefront sync."}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-[hsl(var(--admin-text-secondary))]">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@laymon.clo"
              className="admin-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-[hsl(var(--admin-text-secondary))]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="admin-input"
            />
          </div>

          {!isSupabaseMode && (
            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-[hsl(var(--admin-text-secondary))]">
                Preview Role Guard
              </label>
              <select
                value={roleHint}
                onChange={(e) => setRoleHint(e.target.value as AdminRole)}
                className="admin-input"
              >
                <option value="owner">Owner (Full Access)</option>
                <option value="admin">Admin (Operations & CMS)</option>
                <option value="staff">Staff (Orders & Inventory)</option>
              </select>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-[hsl(var(--admin-danger)/0.4)] bg-[hsl(var(--admin-danger-soft))] px-3 py-2 text-xs text-[hsl(var(--admin-danger))]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[hsl(var(--admin-accent))] py-2.5 text-[13px] font-semibold text-[hsl(var(--admin-accent-fg))] transition-colors hover:bg-[hsl(var(--admin-accent-hover))] disabled:opacity-50"
          >
            <Lock className="h-3.5 w-3.5" />
            {submitting ? "Authenticating…" : "Sign In to LAYMON OS"}
          </button>
        </form>

        {!isSupabaseMode && (
          <div className="mt-4 border-t border-[hsl(var(--admin-border))] pt-4">
            <button
              type="button"
              onClick={() => signInLocalDemo("owner")}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[hsl(var(--admin-border))] bg-[hsl(var(--admin-surface-2))] py-2.5 text-xs font-semibold text-[hsl(var(--admin-text))] transition-colors hover:border-[hsl(var(--admin-accent))] hover:text-[hsl(var(--admin-accent))]"
            >
              <ShieldCheck className="h-4 w-4 text-[hsl(var(--admin-success))]" />
              Quick Enter Preview as Owner (owner@laymon.clo)
            </button>
          </div>
        )}

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[hsl(var(--admin-text-tertiary))] hover:text-[hsl(var(--admin-text))]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to LAYMON Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
