'use client'

import { useEffect, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

// Counts up from zero to the real score. Skipped when the device asks for
// reduced motion, in which case the final value is shown immediately.
export function AnimatedNumber({
  value,
  className,
  prefix = '',
}: {
  value: number
  className?: string
  prefix?: string
}) {
  const reduceMotion = useReducedMotion()
  const [counted, setCounted] = useState(0)

  useEffect(() => {
    if (reduceMotion) return
    const controls = animate(0, value, {
      duration: 0.9,
      delay: 0.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setCounted(Math.round(latest)),
    })
    return () => controls.stop()
  }, [value, reduceMotion])

  const shown = reduceMotion ? value : counted

  return (
    <span className={className}>
      {prefix}
      {shown}
    </span>
  )
}
