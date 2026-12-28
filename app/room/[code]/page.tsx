import type { Metadata } from 'next'
import { RoomClient } from '@/components/room/room-client'

export const metadata: Metadata = {
  title: 'Game room',
  description: 'Your live lobby and game room for The Imposter.',
}

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <RoomClient code={code.trim().toUpperCase()} />
}
