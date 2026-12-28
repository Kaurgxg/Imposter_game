import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { notifyRoomChanged } from '@/lib/server/broadcast'
import { handleApi } from '@/lib/server/http'
import { readJsonBody, requireRoomAndPlayer, touchPlayer } from '@/lib/server/identity'
import { runRoomAction } from '@/lib/server/actions'
import { loadGameState } from '@/lib/server/state'
import type { PlayerRow, RoomRow } from '@/lib/server/rows'

export const dynamic = 'force-dynamic'

// POST /api/rooms/[code]/actions  ->  every move a player can make in a room.
// The handler checks who is asking, runs the matching rule, tells other
// players to refresh, and returns the fresh state for the caller.
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  return handleApi(async () => {
    const { code } = await params
    const body = await readJsonBody(request)

    const supabase = createAdminClient()
    const { room, player } = await requireRoomAndPlayer(supabase, request, code)
    await touchPlayer(supabase, player.id)

    const { leftRoom } = await runRoomAction(supabase, room, player, body)
    await notifyRoomChanged(room.id)

    if (leftRoom) return NextResponse.json({ ok: true, leftRoom: true })

    // Reload the room and player because the action may have changed them.
    const { data: freshRoom } = await supabase.from('rooms').select('*').eq('id', room.id).maybeSingle()
    const { data: freshPlayer } = await supabase.from('players').select('*').eq('id', player.id).maybeSingle()
    if (!freshRoom || !freshPlayer) return NextResponse.json({ ok: true, leftRoom: true })

    const state = await loadGameState(supabase, freshRoom as RoomRow, freshPlayer as PlayerRow)
    return NextResponse.json({ ok: true, state })
  })
}
