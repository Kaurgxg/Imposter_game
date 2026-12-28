import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { handleApi } from '@/lib/server/http'
import { readJsonBody } from '@/lib/server/identity'
import { createRoom } from '@/lib/server/rooms'

export const dynamic = 'force-dynamic'

// POST /api/rooms  ->  create a new room and become its host
export async function POST(request: Request) {
  return handleApi(async () => {
    const body = await readJsonBody(request)
    const supabase = createAdminClient()
    const identity = await createRoom(supabase, body)
    return NextResponse.json({ ok: true, ...identity }, { status: 201 })
  })
}
