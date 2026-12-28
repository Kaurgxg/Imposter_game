import type { Metadata } from 'next'
import { CreateRoomForm } from '@/components/forms/create-room-form'

export const metadata: Metadata = {
  title: 'Create a room',
  description: 'Set the mode, rounds and rules, then invite your colleagues to the lobby.',
}

export default function CreateRoomPage() {
  return <CreateRoomForm />
}
