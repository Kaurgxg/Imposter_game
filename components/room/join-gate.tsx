'use client'

import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { LoaderCircle } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { Logo } from '@/components/brand/logo'
import { ErrorBanner } from '@/components/ui/error-banner'
import { joinRoomRequest } from '@/lib/game-client'
import { saveSession, type PlayerSession } from '@/lib/client-session'
import { isValidRoomCodeFormat } from '@/lib/room-code'
import { buttonStyles, cardStyles, fieldLabelStyles, inputStyles } from '@/lib/ui'
import { MAX_NAME_LENGTH } from '@/types/game'

interface JoinGateProps {
  code: string
  notice: string | null
  onJoined: (session: PlayerSession) => void
}

// Shown when somebody opens a shared /room/CODE link without a saved seat
// for that room yet: they just pick a name and they are in the lobby.
export function JoinGate({ code, notice, onJoined }: JoinGateProps) {
  const nameInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const validCode = isValidRoomCodeFormat(code)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const tidyName = name.replace(/\s+/g, ' ').trim()
    if (!tidyName) {
      setError('Please enter your name first.')
      nameInputRef.current?.focus()
      return
    }

    setPending(true)
    setError(null)
    try {
      const identity = await joinRoomRequest({ name: tidyName, code })
      const session: PlayerSession = { code: identity.code, playerId: identity.playerId, token: identity.token }
      saveSession(session)
      onJoined(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not join that room. Please try again.')
      setPending(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-5 py-6 sm:py-10">
      <Logo size="md" />

      {!validCode ? (
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <EggMascot expression="thinking" className="h-32 w-auto" />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">That invite link looks off</h1>
          <p className="text-ink-soft">
            Room codes are 6 letters and numbers. Check the link with your host, or join with a code instead.
          </p>
          <Link href="/join" className={buttonStyles({ size: 'md' })}>
            Enter a room code
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex w-full flex-col items-center gap-5">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral-deep">You&apos;re invited to room</p>
            <p className="mt-1.5 font-display text-4xl font-extrabold tracking-[0.16em] text-ink sm:text-5xl">{code}</p>
          </div>

          <EggMascot expression="normal" idle="bob" className="h-28 w-auto sm:h-32" label="The Imposter egg mascot waving hello" />

          {notice && (
            <p role="status" className="w-full rounded-2xl border-2 border-butter bg-butter/40 px-4 py-3 text-center text-sm font-medium text-ink">
              {notice}
            </p>
          )}
          <ErrorBanner message={error} className="w-full" />

          <form onSubmit={handleSubmit} className={`${cardStyles} w-full`} noValidate>
            <label htmlFor="gate-name" className={fieldLabelStyles}>
              Pick a name
            </label>
            <input
              ref={nameInputRef}
              id="gate-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={MAX_NAME_LENGTH}
              placeholder="e.g. Meera"
              autoComplete="off"
              autoCapitalize="words"
              enterKeyHint="go"
              className={`${inputStyles} mt-2`}
              required
            />
            <button type="submit" disabled={pending} className={buttonStyles({ size: 'lg', className: 'mt-4 w-full' })}>
              {pending ? (
                <>
                  <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                  Taking your seat…
                </>
              ) : (
                'Join this room'
              )}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-ink-soft">
              Names are unique inside a room. You can join while the game is still in the lobby.
            </p>
          </form>

          <Link href="/" className="text-sm font-semibold text-ink-soft underline-offset-4 hover:text-ink hover:underline">
            Back to the home page
          </Link>
        </div>
      )}
    </div>
  )
}
