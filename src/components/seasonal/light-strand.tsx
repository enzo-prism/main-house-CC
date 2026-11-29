import type { CSSProperties } from 'react'

import { BULB_COLORS, layoutStrand, type StrandSpec } from '@/components/seasonal/geometry'

/*
 * A strand of fairy lights draped in shallow swags (geometry computed at
 * render, no effects; prerendered with the page). Bulbs light up one after
 * another when their container plays (.cc-play, or [data-revealed] from the
 * site-wide RevealObserver); see src/seasonal.css.
 */

const r1 = (n: number) => Math.round(n * 10) / 10

type LightStrandProps = {
  spec: StrandSpec
  /** Unique per page: prefixes the glow gradient ids. */
  id: string
  className?: string
  /** Rotates which colour the strand starts on. */
  colorOffset?: number
}

export function LightStrand({ spec, id, className, colorOffset = 0 }: LightStrandProps) {
  const { path, bulbs } = layoutStrand(spec)
  const scale = spec.scale ?? 1
  const step = spec.step ?? 55
  const delay = spec.delay ?? 300

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${spec.width} ${spec.height}`}
      className={className}
      preserveAspectRatio="xMidYMin meet"
    >
      <defs>
        {BULB_COLORS.map((color, index) => (
          <radialGradient key={color} id={`${id}-glow-${index}`}>
            <stop offset="0" stopColor={color} stopOpacity="0.9" />
            <stop offset="0.38" stopColor={color} stopOpacity="0.38" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <g className="cc-wire">
        <path d={path} fill="none" stroke="#10302d" strokeWidth={1.6 * scale} strokeLinecap="round" />
        <path d={path} fill="none" stroke="#f7f2e9" strokeOpacity="0.18" strokeWidth={0.6 * scale} transform={`translate(0 ${-0.7 * scale})`} />
      </g>
      {bulbs.map(([x, y], index) => {
        const colorIndex = (index + colorOffset) % BULB_COLORS.length
        const color = BULB_COLORS[colorIndex]
        return (
          <g
            key={index}
            className="cc-bulb"
            style={{ "--cc-delay": `${delay + index * step}ms` } as CSSProperties}
          >
            <circle className="cc-bulb-glow" cx={r1(x)} cy={r1(y + 8 * scale)} r={r1(15 * scale)} fill={`url(#${id}-glow-${colorIndex})`} />
            <rect x={r1(x - 2 * scale)} y={r1(y - 1 * scale)} width={r1(4 * scale)} height={r1(4.6 * scale)} rx={r1(1 * scale)} fill="#1c3a36" />
            <ellipse className="cc-bulb-glass" cx={r1(x)} cy={r1(y + 8.6 * scale)} rx={r1(4.4 * scale)} ry={r1(6.2 * scale)} fill={color} />
            <ellipse cx={r1(x - 1.4 * scale)} cy={r1(y + 6.6 * scale)} rx={r1(1.1 * scale)} ry={r1(2 * scale)} fill="#fff" opacity="0.55" />
          </g>
        )
      })}
    </svg>
  )
}
