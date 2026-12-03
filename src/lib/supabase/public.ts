import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/supabase/config";

/**
 * Cookie-free anonymous Supabase client for public, read-only RPC calls.
 * Never accesses auth session cookies or the service-role key, and disables
 * Next.js fetch caching so consent withdrawal and unpublishing take effect immediately.
 */
export function createPublicClient() {
  const { url, publishableKey } = getSupabasePublicEnv();

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
        }),
    },
  });
}

