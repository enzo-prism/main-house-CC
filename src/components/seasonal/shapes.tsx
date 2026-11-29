import { useId } from 'react'

/*
 * Small shared shapes for the December seasonal layer (pure markup: safe in
 * the prerender and in the lazy art chunk).
 */

import { starfishDots, starfishPath } from '@/components/seasonal/geometry'

type StarfishProps = {
  className?: string
  /** Fill colours: light, body, shadow, rim, texture. */
  tone?: "gold" | "coral"
}

const TONES = {
  gold: ["#fff1a6", "#ffd23f", "#d89520", "#fff7cf", "#fff3b0"],
  coral: ["#ffd2c2", "#ffa286", "#d4654b", "#ffe8de", "#ffe2d6"],
} as const

/** A self-contained starfish (viewBox 0 0 40 40), lit from the upper left:
 *  a foil gradient body, a soft cast shadow below right, a rim light along
 *  the lit edge and a specular glint. */
export function Starfish({ className, tone = "gold" }: StarfishProps) {
  const [light, body, shade, rim, dot] = TONES[tone]
  const id = `cc-sf${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const shape = starfishPath(20, 21, 18)
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" className={className} overflow="visible">
      <defs>
        <linearGradient id={`${id}-b`} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <stop offset="0" stopColor={light} />
          <stop offset="0.45" stopColor={body} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <radialGradient id={`${id}-s`}>
          <stop offset="0" stopColor="#081a1d" stopOpacity="0.34" />
          <stop offset="1" stopColor="#081a1d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="22.5" cy="25" rx="19" ry="17" fill={`url(#${id}-s)`} />
      <path d={shape} fill={shade} transform="translate(0.7 1.1)" />
      <path d={shape} fill={`url(#${id}-b)`} />
      <path d={shape} fill="none" stroke={rim} strokeOpacity="0.55" strokeWidth="0.8" strokeDasharray="34 200" strokeDashoffset="-148" />
      {starfishDots(20, 21, 18).map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={index === 0 ? 1.8 : 1.1} fill={dot} opacity="0.85" />
      ))}
      <ellipse cx="15.6" cy="11.6" rx="1.4" ry="3.2" fill="#fff" opacity="0.65" transform="rotate(-14 15.6 11.6)" />
    </svg>
  )
}
