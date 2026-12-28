import type { CSSProperties } from 'react'

const COLORS = ['#FFD46A', '#FF6B5E', '#C9B6F7', '#9BE3C4', '#40257F']

const PIECES = [
  { left: 6, delay: 0.0, duration: 3.6, drift: 40, rotate: 620, size: 10, round: false },
  { left: 14, delay: 0.5, duration: 3.1, drift: -30, rotate: 480, size: 8, round: true },
  { left: 22, delay: 0.2, duration: 4.0, drift: 60, rotate: 720, size: 12, round: false },
  { left: 30, delay: 0.8, duration: 3.4, drift: -50, rotate: 540, size: 9, round: false },
  { left: 38, delay: 0.1, duration: 3.8, drift: 30, rotate: 660, size: 11, round: true },
  { left: 46, delay: 0.6, duration: 3.2, drift: -20, rotate: 500, size: 8, round: false },
  { left: 54, delay: 0.3, duration: 4.1, drift: 50, rotate: 700, size: 12, round: false },
  { left: 62, delay: 0.9, duration: 3.3, drift: -40, rotate: 560, size: 9, round: true },
  { left: 70, delay: 0.0, duration: 3.9, drift: 20, rotate: 640, size: 11, round: false },
  { left: 78, delay: 0.7, duration: 3.5, drift: -60, rotate: 520, size: 8, round: false },
  { left: 86, delay: 0.4, duration: 3.7, drift: 35, rotate: 600, size: 10, round: true },
  { left: 92, delay: 0.15, duration: 4.2, drift: -25, rotate: 680, size: 12, round: false },
] as const

// Lightweight celebration: a dozen paper pieces drifting down the screen.
// Pure CSS, hidden entirely for visitors who prefer reduced motion.
export function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className={`confetti-piece absolute top-0 block ${piece.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={
            {
              left: `${piece.left}%`,
              width: piece.size,
              height: piece.round ? piece.size : piece.size * 1.6,
              backgroundColor: COLORS[index % COLORS.length],
              '--drift-x': `${piece.drift}px`,
              '--spin': `${piece.rotate}deg`,
              '--delay': `${piece.delay}s`,
              '--duration': `${piece.duration}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
