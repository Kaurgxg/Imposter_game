'use client'

import { MotionConfig } from 'motion/react'

// reducedMotion="user" makes every motion animation respect the device's
// "reduce motion" accessibility setting automatically.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
