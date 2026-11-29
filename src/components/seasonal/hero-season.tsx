import type { CSSProperties } from 'react'

import { SeasonSlot } from '@/components/seasonal/season-slot'

/*
 * Hero pieces of the December seasonal layer, in the Cove's language
 * (canary-cove-alpha components/seasonal/hero-season.tsx) but shaped for the
 * Main House's arched photograph: a garland of fairy lights tied around the
 * inside of the arch, a gold starfish at its crown, bioluminescent sparkles
 * rising off the water, and a "Feliz Navidad" chip above the eyebrow.
 * The slots are hidden by default (.cc-season-only); <html data-cc-season>,
 * set before first paint by the head script, reveals them and the art loads
 * into them (season-art.tsx). See README "Seasonal layer".
 */

/** Fairy lights strung around the inside of the arch. Sits inside the
 *  .media-frame, so the arch itself clips it; lights play on load. */
export function ArchLights() {
  return (
    <div aria-hidden="true" className="cc-season-only cc-play pointer-events-none absolute inset-0 z-10">
      <SeasonSlot name="ArchLights" />
    </div>
  )
}

/** The gold starfish at the crown of the arch, where the garland is tied. */
export function ArchTopper() {
  return (
    <span aria-hidden="true" className="cc-season-only cc-play pointer-events-none absolute left-1/2 top-0 z-20 block w-[11%] max-w-14">
      <SeasonSlot name="ArchTopper" />
    </span>
  )
}

/** Bioluminescent sparkles drifting up off the water in the photograph:
 *  first view of each visit only (data-cc-season-sparkle). */
export function ArchSparkle() {
  return (
    <div aria-hidden="true" className="cc-season-only cc-sparkle pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      <SeasonSlot name="ArchSparkle" />
    </div>
  )
}

/** "Feliz Navidad · Merry Christmas from the Caye" above the hero eyebrow. */
export function HeroSeasonGreeting() {
  return (
    <p className="cc-season-only cc-greeting cc-greeting-light enter-fade" style={{ '--enter-delay': '40ms' } as CSSProperties}>
      <span aria-hidden="true" className="cc-starfish cc-greeting-star h-[22px] w-[22px] shrink-0" />
      <span className="font-display text-[1.15em] italic leading-none tracking-normal">Feliz Navidad</span>
      <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-canary-deep" />
      <span>Merry Christmas from the Caye</span>
    </p>
  )
}
