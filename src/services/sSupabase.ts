import { createClient, SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

function esUrlValida(url: string): boolean {
  if (!url || url.includes("tu-proyecto.supabase.co")) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function esLlavePublicaValida(key: string): boolean {
  if (!key || key.includes("tu_llave_publica")) return false;
  // Acepta tanto llaves nuevas sb_publishable_... como JWT eyJ...
  return key.length >= 20;
}

let clienteSingleton: SupabaseClient | null = null;

export function estaSupabaseConfigurado(): boolean {
  return esUrlValida(SUPABASE_URL) && esLlavePublicaValida(SUPABASE_ANON_KEY);
}

export function obtenerClienteSupabase(): SupabaseClient | null {
  if (!estaSupabaseConfigurado()) return null;

  if (!clienteSingleton) {
    clienteSingleton = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return clienteSingleton;
}
