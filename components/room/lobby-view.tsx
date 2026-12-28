'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Crown, Play, Settings2, Users } from 'lucide-react'
import { EggMascot } from '@/components/brand/egg-mascot'
import { CopyButton } from './copy-button'
import { LobbySettingsPanel } from './lobby-settings-panel'
import { PlayerAvatar } from './player-avatar'
import { WaitingNote } from './waiting-note'
import { buttonStyles, cardStyles, fieldLabelStyles } from '@/lib/ui'
import { getCategoryLabel } from '@/lib/word-bank'
import type { RoomGame } from '@/hooks/use-room-game'
import { MAX_PLAYERS, MIN_PLAYERS, MODE_LABELS, type GameState } from '@/types/game'
import { cn } from '@/lib/utils'

interface LobbyViewProps {
  state: GameState
  perform: RoomGame['perform']
  pending: boolean
}

export function LobbyView({ state, perform, pending }: LobbyViewProps) {
  const { room, players, me } = state
  const { settings } = room
  const isHost = me.isHost
  const hostName = players.find((player) => player.isHost)?.name ?? 'the host'
  const onlinePlayers = players.filter((player) => player.isOnline).length
  const missingPlayers = Math.max(0, MIN_PLAYERS - onlinePlayers)
  const canStart = onlinePlayers >= MIN_PLAYERS

  const [editing, setEditing] = useState(false)
  // This view only renders in the browser (the room client waits for its saved
  // seat first), so the current origin is always available here.
  const inviteLink = `${window.location.origin}/room/${room.code}`

  // Host first, then everybody else in the order they joined.
  const orderedPlayers = [...players].sort((a, b) => Number(b.isHost) - Number(a.isHost))

  const summary = [
    { label: 'Mode', value: MODE_LABELS[room.mode] },
    { label: 'Rounds', value: String(settings.rounds) },
    ...(room.mode === 'imposter'
      ? [
          {
            label: 'Imposter',
            value: settings.imposterClueMode === 'clue' ? 'Gets a vague clue' : 'Classic — no clue',
          },
          { label: 'Words', value: getCategoryLabel(settings.category) },
        ]
      : []),
    {
      label: 'Voting timer',
      value: settings.voteTimerSeconds === 0 ? 'Off' : `${settings.voteTimerSeconds} seconds`,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Room code card */}
      <section className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink bg-butter p-5 sticker-shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/70">Room code</p>
            <p
              className="mt-1 font-display text-[2.5rem] font-extrabold leading-none tracking-[0.16em] text-ink sm:text-5xl"
              aria-label={`Room code ${room.code.split('').join(' ')}`}
            >
              {room.code}
            </p>
          </div>
          <EggMascot expression="normal" className="-mr-1 -mt-1 h-20 w-auto shrink-0 sm:h-24" />
        </div>

        <p className="mt-3 max-w-sm text-sm font-medium leading-relaxed text-ink/75">
          Everyone joins on their own phone at this site with this code — or share the invite link below.
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <CopyButton value={room.code} label="Copy room code" tone="solid">
            Copy code
          </CopyButton>
          <CopyButton value={inviteLink} label="Copy invite link">
            <span className="inline-flex items-center gap-1.5">Copy invite link</span>
          </CopyButton>
        </div>
      </section>

      {/* Players */}
      <section className={cardStyles}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink">
            <Users className="size-5" aria-hidden="true" />
            Players
          </h2>
          <p className="text-xs font-semibold text-ink-soft">
            {players.length} of {MAX_PLAYERS} in the room · {onlinePlayers} online
          </p>
        </div>

        <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <AnimatePresence initial={false}>
            {orderedPlayers.map((player) => (
              <motion.li
                key={player.id}
                layout
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                className="relative flex min-w-0 items-center gap-2.5 rounded-2xl border-2 border-ink/10 bg-cream/60 p-2.5"
              >
                <span className="relative shrink-0">
                  <PlayerAvatar name={player.name} size="md" muted={!player.isOnline} />
                  {player.isHost && (
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full border-2 border-ink bg-butter">
                      <Crown className="size-3 text-ink" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-ink">{player.name}</span>
                    {player.id === me.id && (
                      <span className="shrink-0 rounded-full bg-ink/10 px-1.5 py-0.5 text-[0.55rem] font-bold uppercase tracking-wider text-ink-soft">
                        you
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-ink-soft">
                    <span
                      aria-hidden="true"
                      className={cn('size-1.5 rounded-full', player.isOnline ? 'bg-mint' : 'bg-ink/25')}
                    />
                    {!player.isOnline ? 'Away' : player.isHost ? 'Host' : 'Online'}
                  </span>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {players.length < MIN_PLAYERS && (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Games need at least {MIN_PLAYERS} players. Share the code above — new players pop in here live.
          </p>
        )}
      </section>

      {/* Settings */}
      <section className={cardStyles}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink">
            <Settings2 className="size-5" aria-hidden="true" />
            Game settings
          </h2>
          {isHost && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'underline underline-offset-4' })}
            >
              Edit
            </button>
          )}
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          {summary.map((item) => (
            <div key={item.label} className="min-w-0">
              <dt className={fieldLabelStyles}>{item.label}</dt>
              <dd className="mt-0.5 truncate font-semibold text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>

        {!isHost && (
          <p className="mt-3 text-xs text-ink-soft">Only the host can change these before the game starts.</p>
        )}

        {isHost && editing && (
          <LobbySettingsPanel
            mode={room.mode}
            settings={settings}
            pending={pending}
            onCancel={() => setEditing(false)}
            onSave={async (nextMode, nextSettings) => {
              const result = await perform({ type: 'update_settings', mode: nextMode, settings: nextSettings })
              if (result) setEditing(false)
            }}
          />
        )}
      </section>

      {/* Start / waiting */}
      {isHost ? (
        <section className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => perform({ type: 'start_game' })}
            disabled={pending || !canStart}
            className={buttonStyles({ size: 'lg', className: 'w-full' })}
          >
            <Play className="size-5" aria-hidden="true" />
            Start the game
          </button>
          {canStart ? (
            <p className="text-center text-xs leading-relaxed text-ink-soft">
              Players marked “Away” are removed when you start, so nobody gets stuck with a silent turn.
            </p>
          ) : (
            <p className="text-center text-sm font-medium text-ink-soft">
              {missingPlayers === 1
                ? 'One more player needed before you can start.'
                : `${missingPlayers} more players needed before you can start.`}
            </p>
          )}
        </section>
      ) : (
        <section className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-ink/20 px-4 py-6 text-center">
          <EggMascot expression="normal" idle="bob" className="h-20 w-auto" />
          <WaitingNote>Waiting for {hostName} to start the game</WaitingNote>
          <p className="max-w-xs text-xs leading-relaxed text-ink-soft">
            Keep this page open — it updates the moment the game begins.
          </p>
        </section>
      )}
    </div>
  )
}
