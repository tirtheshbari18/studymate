export type AppDataMode = "demo" | "supabase";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anon && url.startsWith("http"));
}

export function getDataMode(): AppDataMode {
  const override = (process.env.TEC_DATA_MODE || process.env.KCE_DATA_MODE)?.trim().toLowerCase();
  if (override === "demo") return "demo";
  if (override === "supabase" && isSupabaseConfigured()) return "supabase";
  return isSupabaseConfigured() ? "supabase" : "demo";
}
