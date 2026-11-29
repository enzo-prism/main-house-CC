import type { CSSProperties } from 'react'

import { seeded, type StrandSpec } from '@/components/seasonal/geometry'
import { LightStrand } from '@/components/seasonal/light-strand'
import { SeasonScene } from '@/components/seasonal/season-scene'
import { Starfish } from '@/components/seasonal/shapes'

/*
 * The December art, in one lazily loaded chunk. <SeasonSlot> imports this
 * module only when <html data-cc-season> is set, so off-season visits never
 * download it, and the prerendered page (and hydration) never includes it.
 * Every slot it fills is already in the page at its final size (absolutely
 * positioned overlays or a fixed-aspect frame), so loading it shifts nothing.
 * Shaped after canary-cove-alpha components/seasonal/.
 */

// The arch frame is 4:5, so its top is a semicircle of radius 200 centred at
// (200, 200) in a 400 × 500 box. The wire is tied at five points just inside
// that curve (r = 194, at 168°, 130°, 90°, 50° and 12°) and swags between them.
const ARCH: StrandSpec = {
  width: 400,
  height: 500,
  anchors: [
    [10.2, 159.7],
    [75.3, 51.4],
    [200, 6],
    [324.7, 51.4],
    [389.8, 159.7],
  ],
  sags: [24, 26, 26, 24],
  spacing: 21,
  scale: 0.82,
  delay: 900,
  step: 45,
}

/** Fairy lights strung around the inside of the arch. Sits inside the
 *  .media-frame, so the arch itself clips it; lights play on load. */
export function ArchLights() {
  return <LightStrand id="cc-arch" spec={ARCH} className="cc-strand block h-full w-full drop-shadow-[0_2px_4px_rgba(8,26,29,0.4)]" />
}

/** The gold starfish at the crown of the arch, where the garland is tied. */
export function ArchTopper() {
  return (
    <span className="cc-crown block">
      <span className="cc-crown-glow" />
      <Starfish className="relative block h-auto w-full drop-shadow-[0_4px_8px_rgba(8,26,29,0.3)]" tone="gold" />
    </span>
  )
}

const random = seeded(1226)
const SPARKS = Array.from({ length: 22 }, (_, index) => ({
  x: Math.round((6 + random() * 88) * 10) / 10,
  y: Math.round((58 + random() * 36) * 10) / 10,
  size: Math.round((2 + random() * 2.8) * 10) / 10,
  delay: Math.round(600 + random() * 1600),
  duration: Math.round(2200 + random() * 1100),
  rise: Math.round(26 + random() * 40),
  color: ['#a8f2e3', '#6fe6f2', '#fff6c9', '#a8f2e3', '#7cf0d3'][index % 5],
}))

/** Bioluminescent sparkles drifting up off the water in the photograph:
 *  first view of each visit only (data-cc-season-sparkle). */
export function ArchSparkle() {
  return (
    <>
      {SPARKS.map((spark, index) => (
        <i
          key={index}
          style={
            {
              left: `${spark.x}%`,
              top: `${spark.y}%`,
              '--cc-size': `${spark.size}px`,
              '--cc-delay': `${spark.delay}ms`,
              '--cc-duration': `${spark.duration}ms`,
              '--cc-rise': `-${spark.rise}px`,
              '--cc-color': spark.color,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

/** The night postcard, with the canary from the official logo perched on
 *  the driftwood tree (unaltered brand asset, CSS background). */
export function BandScene() {
  return (
    <>
      <SeasonScene className="absolute inset-0 block h-full w-full" />
      <span className="cc-perch" />
    </>
  )
}

const FOOTER_WIDE: StrandSpec = {
  width: 1440,
  height: 70,
  anchors: [
    [-12, -2],
    [300, 2],
    [620, -1],
    [940, 2],
    [1240, -1],
    [1452, 2],
  ],
  sags: [34, 30, 32, 28, 22],
  spacing: 34,
  scale: 0.8,
  delay: 250,
  step: 38,
}

const FOOTER_SMALL: StrandSpec = {
  width: 420,
  height: 44,
  anchors: [
    [-8, -2],
    [140, 2],
    [282, -1],
    [428, 2],
  ],
  sags: [20, 18, 16],
  spacing: 22,
  scale: 0.7,
  delay: 250,
  step: 55,
}

export function FooterLights() {
  return (
    <>
      <div className="hidden sm:block">
        <LightStrand id="cc-footer-wide" spec={FOOTER_WIDE} colorOffset={3} className="block h-auto w-full" />
      </div>
      <div className="sm:hidden">
        <LightStrand id="cc-footer-small" spec={FOOTER_SMALL} colorOffset={3} className="block h-auto w-full" />
      </div>
    </>
  )
}

function SeaGlass() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 46" className="block h-auto w-full">
      <rect x="15" y="0" width="10" height="7" rx="1.5" fill="#d8b560" />
      <rect x="15" y="5.4" width="10" height="1.6" fill="#a8822e" />
      <circle cx="20" cy="25" r="18" fill="#7fd9c8" fillOpacity="0.9" />
      <circle cx="20" cy="25" r="18" fill="none" stroke="#fff" strokeOpacity="0.35" />
      <path d="M8 22c5 4 19 4 24 0" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.4" />
      <ellipse cx="13" cy="17" rx="4" ry="5.6" fill="#fff" fillOpacity="0.55" transform="rotate(30 13 17)" />
    </svg>
  )
}

function SandDollar() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" className="block h-auto w-full">
      <circle cx="20" cy="20" r="18" fill="#f1e7d0" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="#cbb994" strokeWidth="1.2" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="20" cy="11" rx="2.6" ry="6" fill="#cbb994" transform={`rotate(${deg} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="1.8" fill="#b8a47c" />
    </svg>
  )
}

const ITEMS = [
  { key: 'glass', width: 'w-9 sm:w-11', thread: 'h-14 sm:h-20', delay: 700, art: <SeaGlass /> },
  { key: 'star', width: 'w-8 sm:w-10', thread: 'h-24 sm:h-32', delay: 880, art: <Starfish className="block h-auto w-full" /> },
  { key: 'dollar', width: 'w-8 sm:w-10', thread: 'h-10 sm:h-14', delay: 1060, art: <SandDollar /> },
] as const

export function HangingOrnaments() {
  return (
    <>
      {ITEMS.map((item) => (
        <span
          key={item.key}
          className="cc-hang flex flex-col items-center"
          style={{ '--cc-delay': `${item.delay}ms` } as CSSProperties}
        >
          <span className={`block w-px bg-white/70 ${item.thread}`} />
          <span className={`-mt-px block drop-shadow-[0_6px_10px_rgba(8,26,29,0.35)] ${item.width}`}>{item.art}</span>
        </span>
      ))}
    </>
  )
}
