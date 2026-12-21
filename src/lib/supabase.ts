import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const env = import.meta.env as Record<string, string | undefined>;
const SUPABASE_URL = env["VITE_SUPABASE_URL"]?.trim() ?? "";
const SUPABASE_ANON_KEY = env["VITE_SUPABASE_ANON_KEY"]?.trim() ?? "";

export const LAYMON_MEDIA_BUCKET =
  env["VITE_SUPABASE_MEDIA_BUCKET"]?.trim() || "laymon-media";

export const LAYMON_QR_PROOF_BUCKET =
  env["VITE_SUPABASE_QR_PROOF_BUCKET"]?.trim() || "laymon-qr-proofs";

export const LAYMON_QR_MERCHANT_LABEL =
  env["VITE_LAYMON_QR_LABEL"]?.trim() || "LAYMON NEPAL • FONEPAY / ESEWA";

export const LAYMON_WHATSAPP_NUMBER =
  env["VITE_LAYMON_WHATSAPP_NUMBER"]?.trim() || "+9779800000000";

export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("your-project-ref") &&
    SUPABASE_ANON_KEY.length > 20 &&
    !SUPABASE_ANON_KEY.includes("your-supabase")
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
