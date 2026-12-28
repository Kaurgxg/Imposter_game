import { NextResponse } from 'next/server'
import { GameError } from './errors'

// Every API route wraps its work in this helper. GameErrors become tidy JSON
// messages the UI can show; anything else is logged and hidden from players.
export async function handleApi(handler: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await handler()
  } catch (error) {
    if (error instanceof GameError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: error.status })
    }
    console.error('[api] unexpected error', error)
    return NextResponse.json(
      { ok: false, error: 'Something went wrong on our side. Please try again.' },
      { status: 500 },
    )
  }
}
