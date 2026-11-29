import type { CSSProperties } from 'react'

import { SeasonSlot } from '@/components/seasonal/season-slot'

/*
 * Hero pieces of the December seasonal layer, in the Cove's language
 * (canary-cove-alpha components/seasonal/hero-season.tsx) but shaped for the
 * Main House's arched photograph: a garland of fairy lights tied around the
 * inside of the arch, a gold starfish at its crown, the light the garland
 * throws after sunset, bioluminescent sparkles over the water with a pause
 * control, and a gold-foil "Feliz Navidad" chip above the eyebrow.
 * The slots are hidden by default (.cc-season-only); <html data-cc-season>,
 * set before first paint by the head script, reveals them and the art loads
 * into them (season-art.tsx). See README "Seasonal layer".
 */

/** Fairy lights strung around the inside of the arch. Sits inside the
 *  .media-frame, so the arch itself clips it; lights play on load and a tap
 *  plucks them (only the wire's hit path takes the pointer). */
export function ArchLights() {
  return (
    <div aria-hidden="true" className="cc-season-only cc-play pointer-events-none absolute inset-0 z-10">
      <SeasonSlot name="ArchLights" />
    </div>
  )
}

/** The light the garland throws: a dusk/night veil over the sky and
 *  coloured pools under the bulbs, blended into the photograph (no z-index,
 *  so they blend with the photo rather than an isolated layer). */
export function ArchGlow() {
  return (
    <div aria-hidden="true" className="cc-season-only pointer-events-none absolute inset-0">
      <div className="cc-veil absolute inset-0" />
      <div className="cc-pools absolute inset-0">
        <SeasonSlot name="ArchPools" />
      </div>
    </div>
  )
}

/** The gold starfish at the crown of the arch, where the garland is tied. */
export function ArchTopper() {
  return (
    <span aria-hidden="true" className="cc-season-only cc-play pointer-events-none absolute left-1/2 top-0 z-20 block w-[11%] min-w-9 max-w-14">
      <SeasonSlot name="ArchTopper" />
    </span>
  )
}

/** Bioluminescent sparkles drifting up off the water in the photograph, in
 *  three depths. They loop, so the arch carries a pause control. */
export function ArchSparkle() {
  return (
    <div aria-hidden="true" className="cc-season-only cc-sparkle pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      <SeasonSlot name="ArchSparkle" />
    </div>
  )
}

/** "Pause holiday animations", at the arch's lower right, just outside the
 *  photograph (it never sits on the image or on the scroll badge). */
export function ArchSeasonControl() {
  return (
    <div className="cc-season-only cc-motion-slot absolute -bottom-5 right-3 z-20 sm:right-5">
      <SeasonSlot name="HeroMotionToggle" />
    </div>
  )
}

/** The greeting above the hero eyebrow: "Feliz Navidad · Merry Christmas
 *  from the Caye" through Christmas Day, a New Year greeting after it. The
 *  script line is gold foil (deepened for the light chip) with one sweep. */
export function HeroSeasonGreeting() {
  return (
    <p className="cc-season-only cc-greeting cc-greeting-light enter-fade" style={{ '--enter-delay': '40ms' } as CSSProperties}>
      <span aria-hidden="true" className="cc-starfish cc-greeting-star h-[22px] w-[22px] shrink-0" />
      <span className="cc-ph cc-ph-christmas">
        <Foil text="Feliz Navidad" />
        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-canary-deep" />
        <span>Merry Christmas from the Caye</span>
      </span>
      <span className="cc-ph cc-ph-newyear">
        <Foil text="Próspero Año Nuevo" />
        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-canary-deep" />
        <span>Happy New Year from the Caye</span>
      </span>
    </p>
  )
}

function Foil({ text }: { text: string }) {
  return (
    <span className="cc-foil font-display text-[1.15em] italic leading-none tracking-normal">
      {text}
      <span aria-hidden="true" className="cc-foil-sweep">
        {text}
      </span>
    </span>
  )
}
