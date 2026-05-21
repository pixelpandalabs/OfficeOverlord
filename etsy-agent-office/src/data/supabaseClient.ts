import { createClient, type SupabaseClient } from "@supabase/supabase-js";

interface SupabaseEnvironment {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

function readSupabaseEnvironment(): SupabaseEnvironment {
  return (import.meta as ImportMeta & { env?: SupabaseEnvironment }).env ?? {};
}

export function createOptionalSupabaseClient(): SupabaseClient | null {
  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = readSupabaseEnvironment();

  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY) {
    return null;
  }

  return createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY);
}
