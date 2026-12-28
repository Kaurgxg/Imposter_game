import { IntroSplash } from '@/components/brand/intro-splash'
import { SiteHeader } from '@/components/landing/site-header'
import { Hero } from '@/components/landing/hero'
import { ModeShowcase } from '@/components/landing/mode-showcase'
import { HowItWorks } from '@/components/landing/how-it-works'
import { SiteFooter } from '@/components/landing/site-footer'

export default function HomePage() {
  return (
    <>
      <IntroSplash />
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="flex-1">
          <Hero />
          <ModeShowcase />
          <HowItWorks />
        </main>
        <SiteFooter />
      </div>
    </>
  )
}
