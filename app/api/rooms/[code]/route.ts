import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { handleApi } from '@/lib/server/http'
import { requireRoomAndPlayer, touchPlayer } from '@/lib/server/identity'
import { loadGameState } from '@/lib/server/state'

export const dynamic = 'force-dynamic'

// GET /api/rooms/[code]  ->  the latest game state for the requesting player.
// This doubles as the player's "heartbeat": calling it keeps them marked as
// online, and the browser calls it every few seconds plus whenever Supabase
// Realtime says something changed.
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  return handleApi(async () => {
    const { code } = await params
    const supabase = createAdminClient()
    const { room, player } = await requireRoomAndPlayer(supabase, request, code)

    await touchPlayer(supabase, player.id)
    const state = await loadGameState(supabase, room, player)

    return NextResponse.json({ ok: true, state })
  })
}
