import { createClient } from '@supabase/supabase-js'

// Avval ish vaqti sozlamasi, keyin Vite yoki mavjud Netlify Next.js public env.
const rt = (typeof window !== 'undefined' && window.__WW_CONFIG__) || {}
export const SUPABASE_URL = (
  rt.url ||
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  ''
).trim().replace(/\/$/, '')
const url = SUPABASE_URL
const anonKey = (
  rt.anonKey ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''
).trim()

export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  console.warn(
    "[WristWatch.uz] Supabase sozlanmagan: config.js ichiga url va anonKey yozing (yoki build uchun VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)."
  )
}

// Agar kalitlar yo'q bo'lsa ham sayt "oq ekran" bo'lib qolmasligi uchun vaqtinchalik qiymat ishlatiladi.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key'
)
