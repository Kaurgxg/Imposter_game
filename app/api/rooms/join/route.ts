import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { notifyRoomChanged } from '@/lib/server/broadcast'
import { handleApi } from '@/lib/server/http'
import { findRoomByCode, readJsonBody } from '@/lib/server/identity'
import { normalizeRoomCode } from '@/lib/room-code'
import { joinRoom } from '@/lib/server/rooms'

export const dynamic = 'force-dynamic'

// POST /api/rooms/join  ->  join a room that is still in its lobby
export async function POST(request: Request) {
  return handleApi(async () => {
    const body = await readJsonBody(request)
    const supabase = createAdminClient()
    const identity = await joinRoom(supabase, body)

    // Tell everyone already in the lobby that somebody new arrived.
    const room = await findRoomByCode(supabase, normalizeRoomCode(identity.code))
    if (room) await notifyRoomChanged(room.id)

    return NextResponse.json({ ok: true, ...identity }, { status: 201 })
  })
}
