import { createAdminClient } from '@/lib/supabase/admin'
import { roomChannelName } from '@/lib/supabase/client'

// After anything changes in a room we send a tiny "something changed" signal
// on that room's Supabase Realtime channel. The message contains no game
// data: every browser just re-reads its own up-to-date state from our API.
export async function notifyRoomChanged(roomId: string): Promise<void> {
  try {
    const supabase = createAdminClient()
    const channel = supabase.channel(roomChannelName(roomId))
    await channel.send({
      type: 'broadcast',
      event: 'changed',
      payload: { at: Date.now() },
    })
  } catch (error) {
    // A missed signal is never fatal: browsers also refresh every few seconds.
    console.error('[realtime] could not send room update', error)
  }
}
