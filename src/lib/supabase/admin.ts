import { createClient } from "@supabase/supabase-js";

/** Só no servidor. Nunca importar em Client Components. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase admin: URL ou SERVICE_ROLE_KEY ausente no .env.local");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
