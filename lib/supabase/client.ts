import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// The browser only uses Supabase for one thing: listening to Realtime
// "something changed" messages on a room's channel. All game data is read
// and written through our own API routes, and every database table is locked
// with Row Level Security, so this public key cannot read any game table.
let browserClient: SupabaseClient | null = null

export function getBrowserSupabaseClient(): SupabaseClient {
  if (browserClient) return browserClient

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !anonKey) throw new Error('Supabase browser credentials are missing from the environment variables.')

  browserClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return browserClient
}

// Every room gets its own Realtime channel name.
export function roomChannelName(roomId: string): string {
  return `room-${roomId}`
}
