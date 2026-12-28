import type { Metadata } from 'next'
import { JoinRoomForm } from '@/components/forms/join-room-form'

export const metadata: Metadata = {
  title: 'Join a room',
  description: 'Enter the room code from your host and join the game from your phone.',
}

export default function JoinRoomPage() {
  return <JoinRoomForm />
}
