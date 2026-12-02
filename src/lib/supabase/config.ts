export interface SupabasePublicEnv {
  url: string;
  publishableKey: string;
}

export function getSupabasePublicEnv(): SupabasePublicEnv {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (typeof window === "undefined" ? process.env.SUPABASE_URL : undefined);
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    (typeof window === "undefined"
      ? process.env.SUPABASE_PUBLISHABLE_KEY
      : undefined);

  if (!url || !publishableKey) {
    throw new Error(
      "Missing Supabase public configuration. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY)."
    );
  }

  return { url, publishableKey };
}

