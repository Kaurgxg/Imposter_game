import { cn } from '@/lib/utils'

export type EggExpression = 'normal' | 'suspicious' | 'thinking' | 'excited'

interface EggMascotProps {
  expression?: EggExpression
  /** Adds a gentle idle animation. "none" keeps the egg still. */
  idle?: 'bob' | 'wiggle' | 'none'
  blink?: boolean
  label?: string
  className?: string
}

const INK = '#2B1A52'
const EGG_LIGHT = '#FFFDF8'
const EGG_SHADE = '#F5E8D5'
const LAVENDER = '#C9B6F7'
const CORAL = '#FF6B5E'
const BUTTER = '#FFD46A'

// Our original egg mascot. One reusable SVG component that changes its face
// for different moments in the game: calm in the lobby, shifty during the
// imposter round, thoughtful while voting, and thrilled on the podium.
export function EggMascot({
  expression = 'normal',
  idle = 'bob',
  blink = true,
  label,
  className,
}: EggMascotProps) {
  const idleClass = idle === 'wiggle' ? 'animate-egg-wiggle' : idle === 'bob' ? 'animate-egg-bob' : undefined

  return (
    <svg
      viewBox="0 0 120 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0 select-none overflow-visible', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id="egg-shell" x1="60" y1="7" x2="60" y2="136" gradientUnits="userSpaceOnUse">
          <stop stopColor={EGG_LIGHT} />
          <stop offset="1" stopColor={EGG_SHADE} />
        </linearGradient>
      </defs>

      {/* soft shadow on the floor */}
      <ellipse cx="60" cy="143" rx="33" ry="4.5" fill={INK} opacity="0.12" />

      <g className={idleClass} style={{ transformOrigin: '60px 140px' }}>
        {/* egg body */}
        <path
          d="M60 7C84 7 103 42 104 84C105 116 86 136 60 136C34 136 15 116 16 84C17 42 36 7 60 7Z"
          fill="url(#egg-shell)"
          stroke={INK}
          strokeWidth="5.5"
          strokeLinejoin="round"
        />

        {/* freckles */}
        <ellipse cx="36" cy="121" rx="5" ry="6.5" fill={LAVENDER} opacity="0.9" transform="rotate(-18 36 121)" />
        <ellipse cx="88" cy="114" rx="4" ry="5" fill={LAVENDER} opacity="0.9" transform="rotate(20 88 114)" />
        <ellipse cx="86" cy="38" rx="3.4" ry="4.4" fill={LAVENDER} opacity="0.75" transform="rotate(24 86 38)" />

        {expression === 'normal' && (
          <g>
            <ellipse cx="33" cy="101" rx="7" ry="4.5" fill={CORAL} opacity="0.4" />
            <ellipse cx="87" cy="101" rx="7" ry="4.5" fill={CORAL} opacity="0.4" />
            <g className={blink ? 'animate-egg-blink' : undefined}>
              <ellipse cx="45" cy="82" rx="6.4" ry="8.6" fill={INK} />
              <ellipse cx="75" cy="82" rx="6.4" ry="8.6" fill={INK} />
              <circle cx="47.4" cy="79" r="2.2" fill={EGG_LIGHT} />
              <circle cx="77.4" cy="79" r="2.2" fill={EGG_LIGHT} />
            </g>
            <path d="M51 103Q60 112 69 103" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {expression === 'suspicious' && (
          <g>
            <ellipse cx="33" cy="101" rx="7" ry="4.5" fill={CORAL} opacity="0.3" />
            <ellipse cx="87" cy="101" rx="7" ry="4.5" fill={CORAL} opacity="0.3" />
            {/* narrowed eyes: just the lower half peeks out from under a flat lid */}
            <path d="M37 84A8 8 0 0 0 53 84Z" fill={INK} />
            <path d="M67 84A8 8 0 0 0 83 84Z" fill={INK} />
            <path d="M36 83.5H54" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <path d="M66 83.5H84" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            {/* one flat brow, one arched high */}
            <path d="M37 71L53 74" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M67 71Q76 65 85 69" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M54 105Q60 107 66 104" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
          </g>
        )}

        {expression === 'thinking' && (
          <g>
            <ellipse cx="34" cy="102" rx="6.5" ry="4.2" fill={CORAL} opacity="0.3" />
            <ellipse cx="86" cy="102" rx="6.5" ry="4.2" fill={CORAL} opacity="0.3" />
            <g className={blink ? 'animate-egg-blink' : undefined}>
              <ellipse cx="47" cy="81" rx="6" ry="8" fill={INK} />
              <ellipse cx="77" cy="81" rx="6" ry="8" fill={INK} />
              <circle cx="49.5" cy="77.5" r="2.1" fill={EGG_LIGHT} />
              <circle cx="79.5" cy="77.5" r="2.1" fill={EGG_LIGHT} />
            </g>
            <path d="M36 68Q46 62 55 67" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M66 72L85 69" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
            <circle cx="60" cy="107" r="3.6" fill={INK} />
            {/* thought bubbles */}
            <circle cx="98" cy="34" r="3.6" fill={LAVENDER} stroke={INK} strokeWidth="2.4" />
            <circle cx="105" cy="22" r="4.8" fill={LAVENDER} stroke={INK} strokeWidth="2.4" />
            <circle cx="112" cy="9" r="6" fill={LAVENDER} stroke={INK} strokeWidth="2.4" />
          </g>
        )}

        {expression === 'excited' && (
          <g>
            <ellipse cx="33" cy="102" rx="7" ry="4.6" fill={CORAL} opacity="0.55" />
            <ellipse cx="87" cy="102" rx="7" ry="4.6" fill={CORAL} opacity="0.55" />
            <path d="M36 85Q45 73 54 85" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M66 85Q75 73 84 85" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M48 97Q60 104 72 97Q72 117 60 117Q48 117 48 97Z" fill={INK} />
            <path d="M54 109Q60 105 66 109Q63 115 60 115Q57 115 54 109Z" fill={CORAL} />
            {/* sparkles */}
            <path
              d="M22 30Q24 40 34 42Q24 44 22 54Q20 44 10 42Q20 40 22 30Z"
              fill={BUTTER}
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M100 48Q101.6 55 109 57Q101.6 59 100 66Q98.4 59 91 57Q98.4 55 100 48Z"
              fill={BUTTER}
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>
    </svg>
  )
}
