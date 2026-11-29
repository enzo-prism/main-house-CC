/*
 * Small shared shapes for the December seasonal layer (server-safe, no JS).
 */

import { starfishDots, starfishPath } from '@/components/seasonal/geometry'

type StarfishProps = {
  className?: string
  /** Fill colours: body, shading, texture. */
  tone?: "gold" | "coral"
}

const TONES = {
  gold: ["#ffd84a", "#e7a92c", "#fff3b0"],
  coral: ["#ffae94", "#e07a62", "#ffe2d6"],
} as const

/** A self-contained starfish icon (viewBox 0 0 40 40). */
export function Starfish({ className, tone = "gold" }: StarfishProps) {
  const [body, shade, dot] = TONES[tone]
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" className={className}>
      <path d={starfishPath(20, 21, 18)} fill={shade} transform="translate(0.8 1.2)" />
      <path d={starfishPath(20, 21, 18)} fill={body} />
      {starfishDots(20, 21, 18).map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={index === 0 ? 1.8 : 1.1} fill={dot} opacity="0.9" />
      ))}
    </svg>
  )
}
