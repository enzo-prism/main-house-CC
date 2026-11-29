import { useRef, useState, useEffect, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"

import { layoutStrand, replay, seeded, starfishPath, type StrandSpec } from "@/components/seasonal/geometry"
import { LightPools, LightStrand } from "@/components/seasonal/light-strand"
import { SeasonScene } from "@/components/seasonal/season-scene"
import { Starfish } from "@/components/seasonal/shapes"
import { SEASON_MOTION_KEY, SEASON_STILL_ATTRIBUTE } from "@/lib/seasonal"

/*
 * The December art, in one lazily loaded client chunk. <SeasonSlot> imports
 * this module only when <html data-cc-season> is set, so off-season visits
 * never download it and it is not in the prerendered HTML. Every
 * slot it fills is already on the page at its final size (absolutely
 * positioned overlays or a fixed-aspect frame), so loading it shifts nothing.
 * Shaped after canary-cove-alpha components/seasonal/season-art.tsx; see
 * README.md "Seasonal layer" and src/seasonal.css.
 */

/** Tap (or a mouse passing over) replays a one-off on the target element. */
function useTap(className: string) {
  const last = useRef(0)
  return (event: ReactPointerEvent<HTMLElement>) => {
    if (event.type === "pointerenter" && (event.pointerType !== "mouse" || event.timeStamp - last.current < 1400)) return
    last.current = event.timeStamp
    replay(event.currentTarget, className)
  }
}

/* ── The arch ──────────────────────────────────────────────────────────────
   The arch frame is 4:5, so its top is a semicircle of radius 200 centred at
   (200, 200) in a 400 × 500 box. The wire is tied at five points just inside
   that curve (r = 194, at 168°, 130°, 90°, 50° and 12°) and swags between
   them. The strand sits inside the .media-frame, so the arch clips it, and
   scales with the frame (nothing interactive shares the photograph). */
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
/** The arch is never narrower than ~320px, where 40 units are 32 CSS px. */
const ARCH_HIT = 40

const pct = (value: number, of: number) => `${Math.round((value / of) * 10000) / 100}%`

/** Christmas Eve: gold glints shaken loose from the garland as the chase runs. */
function EveGlints({ spec }: { spec: StrandSpec }) {
  const { bulbs } = layoutStrand(spec)
  const scale = spec.scale ?? 1
  const picks = bulbs.filter((_, index) => index % 3 === 1).slice(0, 12)
  return (
    <>
      {picks.map(([x, y], index) => (
        <i
          key={index}
          className="cc-eve-glint"
          style={
            {
              left: pct(x, spec.width),
              top: pct(y + 12 * scale, spec.height),
              "--cc-delay": `${2500 + index * 110}ms`,
              "--cc-fall": `${70 + ((index * 37) % 60)}px`,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

/** Fairy lights strung around the inside of the arch. They light one after
 *  another, twinkle, and settle to a glow that the San Pedro daypart turns
 *  up at dusk and night. Tap to pluck. */
export function ArchLights() {
  return (
    <div className="cc-hero-lights absolute inset-0">
      <LightStrand id="cc-arch" spec={ARCH} interactive hitWidth={ARCH_HIT} className="cc-strand cc-hero-strand block h-full w-full" />
      <EveGlints spec={ARCH} />
    </div>
  )
}

/** The coloured light the garland throws onto the photograph: dusk and
 *  night only (.cc-pools in src/seasonal.css). */
export function ArchPools() {
  return <LightPools id="cc-arch-pools" spec={ARCH} className="block h-auto w-full" />
}

/** The gold starfish at the crown of the arch, where the garland is tied.
 *  Tap it and it spins. */
export function ArchTopper() {
  const tap = useTap("cc-spin")
  return (
    <span className="cc-crown cc-tap block" onPointerDown={tap} onPointerEnter={tap}>
      <span className="cc-crown-glow" />
      <Starfish className="relative block h-auto w-full" tone="gold" />
    </span>
  )
}

/* ── Sparkles ──────────────────────────────────────────────────────────────
   Bioluminescent sparkles drifting up off the water, in three depths:
   far (tiny, slow, faint), mid (bright glints that turn as they rise) and
   near (large, soft bokeh from a pre-rendered radial sprite, faster, with a
   slight drift). 40 on desktop, 20 on phones (.cc-m marks the phone set).
   CSS only; they loop, so the hero carries a pause control. */
type Layer = "far" | "mid" | "near"
type Range = [number, number]
const LAYERS: Record<Layer, { count: number; phone: number; size: Range; duration: Range; rise: Range; opacity: Range }> = {
  far: { count: 15, phone: 7, size: [2.4, 3.6], duration: [11000, 15000], rise: [90, 160], opacity: [0.55, 0.8] },
  mid: { count: 15, phone: 7, size: [12, 18], duration: [7000, 10000], rise: [120, 220], opacity: [0.85, 1] },
  near: { count: 10, phone: 6, size: [18, 30], duration: [5200, 7200], rise: [150, 260], opacity: [0.45, 0.7] },
}
const SPARK_COLORS = ["#a8f2e3", "#6fe6f2", "#fff1bf", "#ff9e86", "#7cf0d3", "#ffd84a"]

export type SparkArea = { x: Range; y: Range; bias?: Range }

function sparkleField(seed: number, area: SparkArea) {
  const random = seeded(seed)
  const pick = (range: Range) => range[0] + random() * (range[1] - range[0])
  const r1 = (n: number) => Math.round(n * 10) / 10
  return (Object.keys(LAYERS) as Layer[]).flatMap((layer) => {
    const spec = LAYERS[layer]
    return Array.from({ length: spec.count }, (_, index) => {
      const duration = Math.round(pick(spec.duration))
      return {
        layer,
        phone: index < spec.phone,
        // With a bias, two in three land inside it (over the water).
        x: r1(layer !== "far" && area.bias && index % 3 !== 0 ? pick(area.bias) : pick(area.x)),
        y: r1(pick(area.y)),
        size: r1(pick(spec.size)),
        duration,
        // Negative delays: the field is already alive when it fades in.
        delay: -Math.round(random() * duration),
        rise: -Math.round(pick(spec.rise)),
        drift: Math.round((random() - 0.5) * (layer === "near" ? 44 : 22)),
        spin: Math.round((random() - 0.5) * 220),
        opacity: Math.round(pick(spec.opacity) * 100) / 100,
        color: SPARK_COLORS[Math.floor(random() * SPARK_COLORS.length)],
      }
    })
  })
}

export function SparkleField({ seed = 1225, area }: { seed?: number; area: SparkArea }) {
  const sparks = sparkleField(seed, area)
  return (
    <div className="cc-field absolute inset-0">
      {sparks.map((spark, index) => (
        <i
          key={index}
          className={`cc-p cc-p-${spark.layer}${spark.phone ? " cc-m" : ""}`}
          style={
            {
              left: `${spark.x}%`,
              top: `${spark.y}%`,
              "--cc-size": `${spark.size}px`,
              "--cc-duration": `${spark.duration}ms`,
              "--cc-delay": `${spark.delay}ms`,
              "--cc-rise": `${spark.rise}px`,
              "--cc-drift": `${spark.drift}px`,
              "--cc-spin": `${spark.spin}deg`,
              "--cc-o": spark.opacity,
              "--cc-color": spark.color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/** Sparkles over the water in the arched photograph. */
export function ArchSparkle() {
  return <SparkleField area={{ x: [4, 96], y: [36, 98] }} />
}

/* ── Pause control ─────────────────────────────────────────────────────────
   Looping ambience (sparkles, twinkling bulbs) needs a visible way to stop
   it (WCAG 2.2.2). A small glass button with a gold sparkle sits at the
   arch's lower right, outside the photograph; the choice is remembered. It also
   pauses the loops while the hero is off screen. Hidden, with nothing
   looping, under reduced motion and Save-Data (src/seasonal.css). */
export function HeroMotionToggle() {
  const ref = useRef<HTMLButtonElement | null>(null)
  // The art only renders in the browser (after hydration), so the head
  // script's remembered choice is already on <html>.
  const [paused, setPaused] = useState(() => document.documentElement.hasAttribute(SEASON_STILL_ATTRIBUTE))

  useEffect(() => {
    const scope = ref.current?.closest("section")
    if (!scope) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) scope.removeAttribute("data-cc-offscreen")
      else scope.setAttribute("data-cc-offscreen", "")
    })
    observer.observe(scope)
    return () => observer.disconnect()
  }, [])

  const toggle = () => {
    const next = !paused
    setPaused(next)
    document.documentElement.toggleAttribute(SEASON_STILL_ATTRIBUTE, next)
    try {
      if (next) window.localStorage.setItem(SEASON_MOTION_KEY, "paused")
      else window.localStorage.removeItem(SEASON_MOTION_KEY)
    } catch {
      /* The choice still holds for this page without storage. */
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={paused}
      aria-label="Pause holiday animations"
      title={paused ? "Play holiday animations" : "Pause holiday animations"}
      onClick={toggle}
      className="cc-motion focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-ink/70 text-white backdrop-blur-sm transition-colors hover:bg-ink"
    >
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="h-[18px] w-[18px]">
        <path
          d="M12 2.5c.5 4.6 2.4 7 7.2 9.5-4.8 2.5-6.7 4.9-7.2 9.5-.5-4.6-2.4-7-7.2-9.5 4.8-2.5 6.7-4.9 7.2-9.5Z"
          fill={paused ? "none" : "#ffd84a"}
          stroke="#ffd84a"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {paused ? null : <circle cx="18.6" cy="5.4" r="1.3" fill="#fff1bf" />}
      </svg>
    </button>
  )
}

/** The night postcard, with the canary from the official logo perched on
 *  the driftwood tree (unaltered brand asset, CSS background). Tap the
 *  canary and it hops. */
export function BandScene() {
  const tap = useTap("cc-hop")
  return (
    <>
      <SeasonScene className="absolute inset-0 block h-full w-full" />
      <span className="cc-perch cc-tap" onPointerDown={tap} onPointerEnter={tap} />
    </>
  )
}

const FOOTER_WIDE: StrandSpec = {
  width: 1440,
  height: 70,
  anchors: [[-12, -2], [300, 2], [620, -1], [940, 2], [1240, -1], [1452, 2]],
  sags: [34, 30, 32, 28, 22],
  spacing: 34,
  scale: 0.8,
  delay: 250,
  step: 38,
}

const FOOTER_SMALL: StrandSpec = {
  width: 420,
  height: 44,
  anchors: [[-8, -2], [140, 2], [282, -1], [428, 2]],
  sags: [20, 18, 16],
  spacing: 22,
  scale: 0.7,
  delay: 250,
  step: 55,
}

/** Lights strung along the top edge of the footer. */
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

/* The closing photograph: a sea-glass bauble, a starfish and a sand dollar hang
   into it on threads, swing twice and settle. Lit from
   the upper left like the photography: a specular glint, a rim of reflected
   sky and a soft shadow below. Tap one and it swings again. */
function SeaGlass() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 50" className="block h-auto w-full" overflow="visible">
      <defs>
        <radialGradient id="cc-glass-body" cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#d9fbf3" />
          <stop offset="0.45" stopColor="#7fd9c8" />
          <stop offset="1" stopColor="#2f9c8f" />
        </radialGradient>
        <linearGradient id="cc-glass-cap" x1="0" x2="1">
          <stop offset="0" stopColor="#f4dc95" />
          <stop offset="0.5" stopColor="#d8b560" />
          <stop offset="1" stopColor="#9c7a2c" />
        </linearGradient>
        <radialGradient id="cc-glass-shadow">
          <stop offset="0" stopColor="#081a1d" stopOpacity="0.32" />
          <stop offset="1" stopColor="#081a1d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="23" cy="46" rx="15" ry="4" fill="url(#cc-glass-shadow)" />
      <rect x="15" y="0" width="10" height="7" rx="1.5" fill="url(#cc-glass-cap)" />
      <rect x="15" y="5.4" width="10" height="1.6" fill="#8a6a22" />
      <circle cx="20" cy="25" r="18" fill="url(#cc-glass-body)" fillOpacity="0.95" />
      <path d="M33 33a18 18 0 0 1-22 7" fill="none" stroke="#e8fffa" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 22c5 4 19 4 24 0" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
      <ellipse cx="13" cy="17" rx="3.6" ry="5.4" fill="#fff" fillOpacity="0.7" transform="rotate(30 13 17)" />
      <circle cx="17.5" cy="12.2" r="1.1" fill="#fff" />
    </svg>
  )
}

function SandDollar() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 44" className="block h-auto w-full" overflow="visible">
      <defs>
        <radialGradient id="cc-dollar-body" cx="0.36" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.6" stopColor="#efe2c6" />
          <stop offset="1" stopColor="#cdb78d" />
        </radialGradient>
        <radialGradient id="cc-dollar-shadow">
          <stop offset="0" stopColor="#081a1d" stopOpacity="0.3" />
          <stop offset="1" stopColor="#081a1d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="22.5" cy="40" rx="15" ry="3.6" fill="url(#cc-dollar-shadow)" />
      <circle cx="20" cy="20" r="18" fill="url(#cc-dollar-body)" />
      <circle cx="20" cy="20" r="17.4" fill="none" stroke="#b89d6c" strokeOpacity="0.7" strokeWidth="1.1" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="20" cy="11" rx="2.6" ry="6" fill="#c9b48a" transform={`rotate(${deg} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="1.8" fill="#b8a47c" />
      <ellipse cx="12.5" cy="11" rx="2" ry="3.6" fill="#fff" opacity="0.6" transform="rotate(35 12.5 11)" />
    </svg>
  )
}

const ITEMS = [
  { key: "glass", width: "w-9 sm:w-11", thread: "h-14 sm:h-20", delay: 1100, art: <SeaGlass /> },
  { key: "star", width: "w-8 sm:w-10", thread: "h-24 sm:h-32", delay: 1280, art: <Starfish className="block h-auto w-full" /> },
  { key: "dollar", width: "w-8 sm:w-10", thread: "h-10 sm:h-14", delay: 1460, art: <SandDollar /> },
] as const

function Ornament({ item }: { item: (typeof ITEMS)[number] }) {
  const tap = useTap("cc-swing")
  return (
    <span className="cc-hang flex flex-col items-center" style={{ "--cc-delay": `${item.delay}ms` } as CSSProperties}>
      <span className="cc-sway flex flex-col items-center" onPointerDown={tap} onPointerEnter={tap}>
        <span className={`block w-px bg-white/70 ${item.thread}`} />
        <span className={`cc-tap -mt-px block ${item.width}`}>{item.art}</span>
      </span>
    </span>
  )
}

export function HangingOrnaments() {
  return (
    <>
      {ITEMS.map((item) => (
        <Ornament key={item.key} item={item} />
      ))}
    </>
  )
}

/* ── 404: a sea-glass globe ────────────────────────────────────────────────
   A glass globe on a driftwood base, holding a little lit palm on a sand
   island at night; sparkles settle inside it. Tap it and it shakes, and the
   sparkles swirl up and settle again (one-off, under two seconds). */
const GLOBE_SPARKS = (() => {
  const random = seeded(404)
  return Array.from({ length: 16 }, () => ({
    x: Math.round(60 + random() * 120),
    y: Math.round(150 + random() * 30),
    r: Math.round((1.2 + random() * 1.8) * 10) / 10,
    lift: -Math.round(50 + random() * 80),
    drift: Math.round((random() - 0.5) * 50),
    delay: Math.round(random() * 400),
    color: SPARK_COLORS[Math.floor(random() * SPARK_COLORS.length)],
  }))
})()
const GLOBE_BULBS = [[106, 150], [110, 132], [116, 116], [124, 102], [134, 90], [146, 84]] as const
const GLOBE_STARS = [[62, 58], [168, 50], [148, 36], [86, 40], [186, 86], [54, 96], [100, 62]] as const

export function NotFoundGlobe() {
  const tap = useTap("cc-shake")
  return (
    <div className="cc-globe cc-tap relative mx-auto aspect-square w-full" onPointerDown={tap} onPointerEnter={tap}>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 240 240" className="block h-full w-full" overflow="visible">
        <defs>
          <radialGradient id="cc-globe-glass" cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#eafffb" stopOpacity="0.4" />
            <stop offset="0.5" stopColor="#7fd9c8" stopOpacity="0.08" />
            <stop offset="1" stopColor="#5fd4c9" stopOpacity="0.38" />
          </radialGradient>
          <linearGradient id="cc-globe-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#14364a" />
            <stop offset="0.65" stopColor="#0d2c36" />
            <stop offset="1" stopColor="#0a2228" />
          </linearGradient>
          <linearGradient id="cc-globe-base" x1="0" x2="1">
            <stop offset="0" stopColor="#7d5230" />
            <stop offset="0.35" stopColor="#b9814f" />
            <stop offset="1" stopColor="#4e3019" />
          </linearGradient>
          <linearGradient id="cc-globe-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e2bd" />
            <stop offset="1" stopColor="#c9ad7c" />
          </linearGradient>
          <radialGradient id="cc-globe-glow">
            <stop offset="0" stopColor="#ffe7a0" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffe7a0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cc-globe-shadow">
            <stop offset="0" stopColor="#081a1d" stopOpacity="0.32" />
            <stop offset="1" stopColor="#081a1d" stopOpacity="0" />
          </radialGradient>
          <clipPath id="cc-globe-clip">
            <circle cx="120" cy="112" r="86" />
          </clipPath>
        </defs>
        <ellipse cx="126" cy="226" rx="96" ry="10" fill="url(#cc-globe-shadow)" />
        <g className="cc-globe-body">
          <g clipPath="url(#cc-globe-clip)">
            <rect x="30" y="20" width="180" height="190" fill="url(#cc-globe-water)" />
            {GLOBE_STARS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="#fff6d8" opacity="0.85" />
            ))}
            <ellipse cx="120" cy="190" rx="110" ry="30" fill="#5fd4c9" opacity="0.12" />
            <path d="M44 176c30-22 122-22 152 0v40H44z" fill="url(#cc-globe-sand)" />
            <path d="M58 170c26-14 98-14 124 0" fill="none" stroke="#fff5dc" strokeOpacity="0.55" strokeWidth="1.4" />
            <path d="M108 172c-4-30 6-62 32-88" fill="none" stroke="#6e482a" strokeWidth="6" strokeLinecap="round" />
            <path d="M107 168c-3-28 6-58 30-82" fill="none" stroke="#9b6c42" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            {[-160, -128, -96, -62, -30, 6].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 140 84)`}>
                <path d="M140 84q22-12 44 2q-22-2-44-2z" fill="#2e8a57" />
                <path d="M140 84q22-12 44 2" fill="none" stroke="#56b97c" strokeWidth="1.2" />
              </g>
            ))}
            {GLOBE_BULBS.map(([x, y], index) => (
              <g key={index}>
                <circle cx={x} cy={y} r="10" fill="url(#cc-globe-glow)" />
                <circle cx={x} cy={y} r="2.1" fill={["#fff1bf", "#ffe41a", "#ff9e86", "#a8f2e3", "#5fd4c9"][index % 5]} />
                <circle cx={x} cy={y} r="0.8" fill="#fffdf2" />
              </g>
            ))}
            <path d={starfishPath(160, 176, 9)} fill="#d4654b" transform="translate(0.6 1)" />
            <path d={starfishPath(160, 176, 9)} fill="#ffa286" />
            <g className="cc-globe-sparks">
              {GLOBE_SPARKS.map((spark, index) => (
                <circle
                  key={index}
                  cx={spark.x}
                  cy={spark.y}
                  r={spark.r}
                  fill={spark.color}
                  style={{ "--cc-lift": `${spark.lift}px`, "--cc-drift": `${spark.drift}px`, "--cc-delay": `${spark.delay}ms` } as CSSProperties}
                />
              ))}
            </g>
          </g>
          <circle cx="120" cy="112" r="86" fill="url(#cc-globe-glass)" />
          <circle cx="120" cy="112" r="85.2" fill="none" stroke="#e8fffa" strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M60 70a72 72 0 0 1 46-38" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
          <path d="M70 92a58 58 0 0 1 8-14" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
          <path d="M186 150a72 72 0 0 1-32 36" fill="none" stroke="#bff5ea" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
          <path d="M56 194h128l-10 26H66z" fill="url(#cc-globe-base)" />
          <path d="M56 194h128" stroke="#e0b07a" strokeWidth="2" />
          <path d="M70 206h100" stroke="#5c3a1d" strokeOpacity="0.5" strokeWidth="1" />
        </g>
      </svg>
    </div>
  )
}
