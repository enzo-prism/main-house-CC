import { CtaLink } from '@/components/cta-link'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { RevealObserver } from '@/components/motion/reveal-observer'
import { SeasonSlot } from '@/components/seasonal/season-slot'
import { COVE_URL } from '@/content'

/**
 * The 404 (dist/404.html, which Vercel serves for any path that is not a
 * file): the same chrome as the page, a plain-spoken note and two ways back.
 * In December it holds the seasonal sea-glass globe; off season the slot is
 * hidden (.cc-season-only) and the art never loads.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-[var(--gutter)] py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-32">
          <div className="flow flow-lg">
            <p className="eyebrow">Page not found</p>
            <h1 className="text-display max-w-[13ch] text-balance">
              This page has drifted <span className="italic-accent">out past the reef.</span>
            </h1>
            <p className="text-lede max-w-md">
              The link may be old, or the page may have moved. The Main House is right where you left it.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <CtaLink href="/" variant="solid" size="lg">
                Back to the Main House
              </CtaLink>
              <CtaLink href={`${COVE_URL}/`} variant="outline" size="lg" arrow="none">
                Visit Canary Cove
              </CtaLink>
            </div>
          </div>
          {/* The December touch: a sea-glass globe; tap it and it shakes. */}
          <div aria-hidden="true" className="cc-season-only pointer-events-none mx-auto w-full max-w-[340px] lg:max-w-[380px]">
            <div className="aspect-square w-full">
              <SeasonSlot name="NotFoundGlobe" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <RevealObserver />
    </>
  )
}
