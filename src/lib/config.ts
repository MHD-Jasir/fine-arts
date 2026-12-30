export const isMockSource = import.meta.env.VITE_DATA_SOURCE !== "api";

export const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);

export const hasSupabaseConfig = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY,
);
