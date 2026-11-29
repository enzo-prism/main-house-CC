import { useCallback, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'

import { BULB_COLORS, layoutStrand, replay, type StrandSpec } from '@/components/seasonal/geometry'

/*
 * A strand of fairy lights draped in shallow swags (geometry computed at
 * render; loaded via season-art.tsx). Bulbs light up one after another when
 * their container plays (.cc-play, or [data-revealed] from the site-wide
 * RevealObserver); see src/seasonal.css.
 *
 * Lit like real light: each bulb has a hot core, a coloured glass body and a
 * soft additive halo. Halos are pre-rendered radial gradients (no live blur),
 * in their own layer so the daypart can turn them up at dusk and night.
 * With `interactive`, a tap (or a mouse passing over) plucks the strand: a
 * ripple of swing and flash runs out from the nearest bulb.
 */

/** The same glass in shadow: the rim of each bulb body. */
const BULB_RIMS = ["#e2bf6c", "#d9a400", "#e0634a", "#4fc2ad", "#2a9d97"] as const

const r1 = (n: number) => Math.round(n * 10) / 10

type LightStrandProps = {
  spec: StrandSpec
  /** Unique per page: prefixes the gradient ids. */
  id: string
  className?: string
  style?: CSSProperties
  /** Rotates which colour the strand starts on. */
  colorOffset?: number
  /** Tap or hover plucks the strand (a hit area along the bulbs). */
  interactive?: boolean
  /** Width of the tap path in viewBox units: enough for 32 CSS px at the
   *  strand's smallest rendered size. */
  hitWidth?: number
  preserveAspectRatio?: string
}

export function LightStrand({
  spec,
  id,
  className,
  style,
  colorOffset = 0,
  interactive = false,
  hitWidth = 32,
  preserveAspectRatio = "xMidYMin meet",
}: LightStrandProps) {
  const { path, bulbs } = layoutStrand(spec)
  const scale = spec.scale ?? 1
  const step = spec.step ?? 55
  const delay = spec.delay ?? 300
  const svgRef = useRef<SVGSVGElement | null>(null)
  const lastHover = useRef(0)

  const pluck = useCallback(
    (event: ReactPointerEvent<SVGPathElement>) => {
      const svg = svgRef.current
      if (!svg) return
      if (event.type === "pointerenter") {
        if (event.pointerType !== "mouse" || event.timeStamp - lastHover.current < 1400) return
        lastHover.current = event.timeStamp
      }
      const box = svg.getBoundingClientRect()
      const x = ((event.clientX - box.left) / box.width) * spec.width
      const y = ((event.clientY - box.top) / box.height) * spec.height
      let nearest = 0
      let best = Infinity
      bulbs.forEach(([bx, by], index) => {
        const distance = Math.hypot(bx - x, by - y)
        if (distance < best) {
          best = distance
          nearest = index
        }
      })
      svg.querySelectorAll<SVGElement>("[data-i]").forEach((node) => {
        node.style.setProperty("--cc-pd", `${Math.abs(Number(node.dataset.i) - nearest) * 38}ms`)
      })
      replay(svg, "cc-pluck")
    },
    [bulbs, spec.height, spec.width],
  )

  const color = (index: number) => (index + colorOffset) % BULB_COLORS.length
  const at = (index: number) => ({ "--cc-delay": `${delay + index * step}ms`, "--cc-i": index }) as CSSProperties

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${spec.width} ${spec.height}`}
      className={className}
      style={style}
      preserveAspectRatio={preserveAspectRatio}
    >
      <defs>
        {BULB_COLORS.map((tone, index) => (
          <radialGradient key={`g${tone}`} id={`${id}-glow-${index}`}>
            <stop offset="0" stopColor={tone} stopOpacity="0.85" />
            <stop offset="0.3" stopColor={tone} stopOpacity="0.42" />
            <stop offset="0.62" stopColor={tone} stopOpacity="0.12" />
            <stop offset="1" stopColor={tone} stopOpacity="0" />
          </radialGradient>
        ))}
        {BULB_COLORS.map((tone, index) => (
          <radialGradient key={`b${tone}`} id={`${id}-body-${index}`} cx="0.46" cy="0.6" r="0.62">
            <stop offset="0" stopColor="#fffdf2" />
            <stop offset="0.34" stopColor={tone} />
            <stop offset="1" stopColor={BULB_RIMS[index]} />
          </radialGradient>
        ))}
        <radialGradient id={`${id}-flash`}>
          <stop offset="0" stopColor="#fffef6" stopOpacity="1" />
          <stop offset="0.32" stopColor="#fff6cf" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff6cf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cap`} x1="0" x2="1">
          <stop offset="0" stopColor="#3d5a52" />
          <stop offset="0.45" stopColor="#1c3a36" />
          <stop offset="1" stopColor="#0d2421" />
        </linearGradient>
      </defs>

      {/* Halos: the additive glow each bulb throws, turned up at dusk and night. */}
      <g className="cc-halos">
        {bulbs.map(([x, y], index) => (
          <g key={index} className="cc-tw" style={at(index)}>
            <circle className="cc-bulb-glow" cx={r1(x)} cy={r1(y + 8.6 * scale)} r={r1(17 * scale)} fill={`url(#${id}-glow-${color(index)})`} />
          </g>
        ))}
      </g>

      <g className="cc-wire">
        {/* A soft cast shadow of the wire on the surface behind (light from above left). */}
        <path d={path} fill="none" stroke="#081a1d" strokeOpacity="0.28" strokeWidth={2.6 * scale} strokeLinecap="round" transform={`translate(${r1(1.2 * scale)} ${r1(2.6 * scale)})`} />
        <path d={path} fill="none" stroke="#0d2421" strokeWidth={1.7 * scale} strokeLinecap="round" />
        <path d={path} fill="none" stroke="#f7f2e9" strokeOpacity="0.22" strokeWidth={0.6 * scale} transform={`translate(0 ${-0.7 * scale})`} />
      </g>

      {bulbs.map(([x, y], index) => (
        <g key={index} className="cc-bulb" data-i={index} style={at(index)}>
          <rect x={r1(x - 2 * scale)} y={r1(y - 1 * scale)} width={r1(4 * scale)} height={r1(4.6 * scale)} rx={r1(1 * scale)} fill={`url(#${id}-cap)`} />
          <ellipse className="cc-bulb-glass" cx={r1(x)} cy={r1(y + 8.6 * scale)} rx={r1(4.4 * scale)} ry={r1(6.2 * scale)} fill={`url(#${id}-body-${color(index)})`} />
          <ellipse className="cc-bulb-core" cx={r1(x + 0.2 * scale)} cy={r1(y + 9.8 * scale)} rx={r1(1.5 * scale)} ry={r1(2.3 * scale)} fill="#fffdf2" />
          <ellipse cx={r1(x - 1.6 * scale)} cy={r1(y + 6.3 * scale)} rx={r1(0.9 * scale)} ry={r1(1.9 * scale)} fill="#fff" opacity="0.7" />
        </g>
      ))}

      {/* Flashes: the white-hot pulse of a pluck or the Christmas Eve chase. */}
      <g className="cc-flashes">
        {bulbs.map(([x, y], index) => (
          <circle
            key={index}
            className="cc-bulb-flash"
            data-i={index}
            style={at(index)}
            cx={r1(x)}
            cy={r1(y + 8.6 * scale)}
            r={r1(11 * scale)}
            fill={`url(#${id}-flash)`}
          />
        ))}
      </g>

      {interactive ? (
        <path
          className="cc-hit"
          d={path}
          fill="none"
          stroke="transparent"
          strokeWidth={hitWidth}
          transform={`translate(0 ${r1(8 * scale)})`}
          onPointerDown={pluck}
          onPointerEnter={pluck}
        />
      ) : null}
    </svg>
  )
}

/** The coloured light a strand throws onto the surface below it: big, soft
 *  pools under every bulb. Rendered in its own blended layer (.cc-pools in
 *  app/seasonal.css) and brought up at dusk and night. */
export function LightPools({ spec, id, colorOffset = 0, className }: Pick<LightStrandProps, "spec" | "id" | "colorOffset" | "className">) {
  const { bulbs } = layoutStrand(spec)
  const scale = spec.scale ?? 1
  const height = spec.height + 50 * scale
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${spec.width} ${r1(height)}`} className={className} preserveAspectRatio="xMidYMin meet">
      <defs>
        {BULB_COLORS.map((tone, index) => (
          <radialGradient key={tone} id={`${id}-pool-${index}`}>
            <stop offset="0" stopColor={tone} stopOpacity="0.5" />
            <stop offset="0.4" stopColor={tone} stopOpacity="0.16" />
            <stop offset="1" stopColor={tone} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {bulbs.map(([x, y], index) => (
        <ellipse
          key={index}
          cx={r1(x)}
          cy={r1(y + 16 * scale)}
          rx={r1(30 * scale)}
          ry={r1(34 * scale)}
          fill={`url(#${id}-pool-${(index + colorOffset) % BULB_COLORS.length})`}
        />
      ))}
    </svg>
  )
}
