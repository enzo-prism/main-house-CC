import { Footer } from '@/components/footer'
import { GoogleAnalytics } from '@/components/google-analytics'
import { Header } from '@/components/header'
import { RevealObserver } from '@/components/motion/reveal-observer'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { BookingSteps, Closing } from '@/sections/book'
import { Estate, OfferMarquee } from '@/sections/estate'
import { Hero } from '@/sections/hero'
import { Interiors } from '@/sections/interiors'
import { Statement, WhatYouGet } from '@/sections/offer'
import { Rates } from '@/sections/rates'
import { ReturningGuests } from '@/sections/returning'
import { SeasonGreetingBand } from '@/components/seasonal/season-band'

export default function App() {
  return (
    <>
      <a
        href="#main-content"
        className="focus-ring fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-ink px-5 py-3 text-sm font-medium text-sand-light transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero />
        <Statement />
        <WhatYouGet />
        <OfferMarquee />
        <Estate />
        <Interiors />
        <SeasonGreetingBand />
        <ReturningGuests />
        <Rates />
        <BookingSteps />
        <Closing />
      </main>
      <Footer />
      <RevealObserver />
      <SmoothScroll />
      <GoogleAnalytics />
    </>
  )
}
