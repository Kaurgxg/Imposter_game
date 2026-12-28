'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { RoomFormLayout } from './room-form-layout'
import { ErrorBanner } from '@/components/ui/error-banner'
import { joinRoomRequest } from '@/lib/game-client'
import { saveSession } from '@/lib/client-session'
import { normalizeRoomCode } from '@/lib/room-code'
import { buttonStyles, cardStyles, fieldLabelStyles, inputStyles } from '@/lib/ui'
import { MAX_NAME_LENGTH, ROOM_CODE_LENGTH } from '@/types/game'

export function JoinRoomForm() {
  const router = useRouter()
  const nameInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Links like /join?code=ABC123 pre-fill the code. The URL can only be read in
  // the browser, so this waits for mount to keep the first render identical on
  // the server and in the browser.
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get('code')
    if (!shared) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode(normalizeRoomCode(shared))
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const tidyName = name.replace(/\s+/g, ' ').trim()
    if (!tidyName) {
      setError('Please enter your name first.')
      nameInputRef.current?.focus()
      return
    }
    if (code.length !== ROOM_CODE_LENGTH) {
      setError(`Room codes are ${ROOM_CODE_LENGTH} letters and numbers. Double-check the code from the host.`)
      return
    }

    setPending(true)
    setError(null)
    try {
      const identity = await joinRoomRequest({ name: tidyName, code })
      saveSession(identity)
      router.push(`/room/${identity.code}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not join that room. Please try again.')
      setPending(false)
    }
  }

  return (
    <RoomFormLayout
      eyebrow="Join a game"
      title="Join the room"
      description="Ask the host for the 6-character room code, then grab your seat before someone takes your name."
      mascot="thinking"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <ErrorBanner message={error} />

        <section className={cardStyles}>
          <label htmlFor="player-name" className={fieldLabelStyles}>
            Your name
          </label>
          <input
            ref={nameInputRef}
            id="player-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={MAX_NAME_LENGTH}
            placeholder="e.g. Meera"
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="next"
            className={`${inputStyles} mt-2`}
            required
          />
        </section>

        <section className={cardStyles}>
          <label htmlFor="room-code" className={fieldLabelStyles}>
            Room code
          </label>
          <input
            id="room-code"
            name="code"
            value={code}
            onChange={(event) => setCode(normalizeRoomCode(event.target.value))}
            placeholder="ABC123"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            enterKeyHint="go"
            aria-describedby="room-code-hint"
            className={`${inputStyles} room-code-text mt-2 text-center font-mono text-2xl font-bold uppercase sm:text-3xl`}
            required
          />
          <p id="room-code-hint" className="mt-2 text-xs text-ink-soft">
            {ROOM_CODE_LENGTH} letters and numbers. Spaces and lowercase are fine — we tidy them up.
          </p>
        </section>

        <button type="submit" disabled={pending} className={buttonStyles({ size: 'lg', className: 'w-full' })}>
          {pending ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              Finding your seat…
            </>
          ) : (
            'Join room'
          )}
        </button>
        <p className="text-center text-xs leading-relaxed text-ink-soft">
          No account needed. The room has to still be in its lobby to let new players in.
        </p>
      </form>
    </RoomFormLayout>
  )
}
