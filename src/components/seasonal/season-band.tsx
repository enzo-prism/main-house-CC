import type { CSSProperties } from 'react'

import { SeasonSlot } from '@/components/seasonal/season-slot'

/*
 * The page's December chapter and the footer's touches, matching
 * canary-cove-alpha components/seasonal/season-band.tsx. Hidden by default
 * (.cc-season-only). Copy is a greeting only: no offers, dates, rates or
 * availability.
 */

export function SeasonGreetingBand() {
  return (
    // The wrapper keeps the hidden band out of `main > section` off season.
    <div className="cc-season-only">
      <section aria-labelledby="cc-season-title" className="py-20 sm:py-28 lg:py-32">
        <div className="mx-auto w-full max-w-[1320px] px-[var(--gutter)]">
          <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
            <div className="flow flow-lg">
              <p data-reveal="fade" className="eyebrow">
                <span className="cc-ph cc-ph-christmas">Feliz Navidad</span>
                <span className="cc-ph cc-ph-newyear">Próspero Año Nuevo</span>
              </p>
              <h2 id="cc-season-title" data-reveal="up" className="text-section max-w-[11ch]">
                <span className="cc-ph cc-ph-christmas">
                  Merry Christmas from <span className="italic-accent">the Caye.</span>
                </span>
                <span className="cc-ph cc-ph-newyear">
                  Happy New Year from <span className="italic-accent">the Caye.</span>
                </span>
              </h2>
              <p data-reveal="up" className="text-lede max-w-md" style={{ '--reveal-delay': '120ms' } as CSSProperties}>
                Warm wishes from all of us at Canary Cove to every group that has made the Main House home: starlit
                evenings, salt air and the people you love.
              </p>
              <p
                data-reveal="fade"
                className="flex items-center gap-3 font-display text-[clamp(1.35rem,2vw,1.7rem)] italic leading-none text-lagoon"
                style={{ '--reveal-delay': '220ms' } as CSSProperties}
              >
                <span aria-hidden="true" className="cc-starfish h-7 w-7 shrink-0" />
                Feliz Navidad y próspero Año Nuevo
              </p>
            </div>
            <div
              data-reveal="fade"
              className="cc-scene media-frame relative aspect-[4/3] w-full shadow-[var(--shadow-soft)] sm:aspect-[30/17]"
            >
              <div aria-hidden="true" className="absolute inset-0">
                <SeasonSlot name="BandScene" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

/** Lights strung along the top edge of the footer; they light when the
 *  footer scrolls into view. */
export function FooterSeasonLights() {
  return (
    <div aria-hidden="true" className="cc-season-only pointer-events-none absolute inset-x-0 top-0 z-[1]">
      <div data-reveal="fade">
        <SeasonSlot name="FooterLights" />
      </div>
    </div>
  )
}

export function FooterSeasonGreeting() {
  return (
    <p className="cc-season-only relative z-10 mx-auto flex max-w-[1440px] items-center gap-3 border-t border-white/12 px-[var(--gutter)] pt-6 text-[13px] text-reef-foreground/75">
      <span aria-hidden="true" className="cc-starfish h-5 w-5 shrink-0" />
      <span className="cc-ph cc-ph-christmas">
        <span>
          <span className="font-display text-[1.2em] italic text-canary">Feliz Navidad</span> and Merry Christmas from
          all of us at Canary Cove.
        </span>
      </span>
      <span className="cc-ph cc-ph-newyear">
        <span>
          <span className="font-display text-[1.2em] italic text-canary">Próspero Año Nuevo</span> and Happy New Year
          from all of us at Canary Cove.
        </span>
      </span>
    </p>
  )
}

/** A sea-glass bauble, a starfish and a sand dollar hanging into the top of
 *  the closing photograph; they drop in once it is revealed and swing again
 *  when tapped (only the ornaments themselves take the pointer). */
export function ClosingOrnaments() {
  return (
    <div
      aria-hidden="true"
      className="cc-season-only pointer-events-none absolute left-1/2 top-0 z-10 flex -translate-x-1/2 items-start gap-6 sm:gap-9"
    >
      <SeasonSlot name="HangingOrnaments" />
    </div>
  )
}
