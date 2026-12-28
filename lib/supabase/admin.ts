import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// This client is ONLY used inside Next.js API routes (server side).
// It uses the Supabase service role key, which can read and write every row.
// That is safe here because the key never reaches the browser.
function getSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!url) throw new Error('Supabase URL is missing from the environment variables.')
  return url
}

export function createAdminClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
  if (!serviceKey) throw new Error('Supabase service role key is missing from the environment variables.')

  return createClient(getSupabaseUrl(), serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
