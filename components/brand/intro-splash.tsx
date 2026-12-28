'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EggMascot } from './egg-mascot'
import { Logo } from './logo'

const INTRO_SEEN_KEY = 'the-imposter:intro-seen'

// A short 2–3 second introduction: the logo lands, the egg wiggles, pops up
// and bounces off screen while the splash fades into the landing page.
// It plays once per browser tab and never for visitors who ask for reduced motion.
export function IntroSplash() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let alreadySeen = false
    try {
      alreadySeen = sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
    } catch {
      // Private browsing modes can block storage; the intro simply plays again.
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (alreadySeen || reduceMotion) return

    // sessionStorage is browser-only, so the decision has to wait until after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true)
    // Small delay before remembering that the intro played. React's development
    // mode runs effects twice in a row (mount, clean-up, mount again), so the
    // second run must still see the flag as "not seen" and keep the animation going.
    const markSeen = window.setTimeout(() => {
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, '1')
      } catch {
        // ignore
      }
    }, 600)
    const timer = window.setTimeout(() => setVisible(false), 2300)

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(markSeen)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          aria-hidden="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 overflow-hidden bg-cream px-6"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Logo size="xl" />
          </motion.div>

          {/* Egg enters, wiggles, pops into the air and bounces away to the right */}
          <motion.div
            className="relative mt-2"
            initial={{ opacity: 0, y: 30, scale: 0.7, rotate: 0 }}
            animate={{
              opacity: [0, 1, 1, 1, 1, 1, 0],
              scale: [0.7, 1, 1, 0.94, 1.12, 1, 0.85],
              y: [30, 0, 0, 0, -58, 0, -18],
              x: ['0vw', '0vw', '0vw', '0vw', '0vw', '4vw', '52vw'],
              rotate: [0, 0, -9, 8, -8, 16, 42],
            }}
            transition={{
              delay: 0.25,
              duration: 1.75,
              times: [0, 0.15, 0.3, 0.42, 0.56, 0.74, 1],
              ease: 'easeInOut',
            }}
          >
            <EggMascot expression="normal" idle="none" className="h-36 w-auto sm:h-44" />
          </motion.div>

          <motion.p
            className="max-w-xs text-center font-display text-base font-semibold text-ink-soft sm:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, times: [0, 0.2, 0.7, 1], delay: 0.5 }}
          >
            Psst… someone here is bluffing.
          </motion.p>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute right-4 top-4 rounded-full px-3 py-2 text-sm font-semibold text-ink-soft underline-offset-4 hover:underline"
          >
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
