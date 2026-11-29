/*
 * Geometry and shared constants for the December seasonal layer. Kept apart
 * from the components so React Fast Refresh sees component-only modules.
 */

const r1 = (n: number) => Math.round(n * 10) / 10

type Point = readonly [number, number]

export type StrandSpec = {
  width: number
  height: number
  /** Where the wire is tied: x/y in viewBox units. */
  anchors: readonly Point[]
  /** How far each swag dips below its chord, one per gap between anchors. */
  sags: readonly number[]
  /** Arc length between bulbs. */
  spacing: number
  /** Bulb size multiplier (1 = desktop hero). */
  scale?: number
  /** Ms before the first bulb lights. */
  delay?: number
  /** Ms between bulbs. */
  step?: number
}

// Warm white, canary, villa coral, sea glass, lagoon.
export const BULB_COLORS = ["#fff1bf", "#ffe41a", "#ff9e86", "#a8f2e3", "#5fd4c9"] as const

function quad(p0: Point, c: Point, p1: Point, t: number): Point {
  const u = 1 - t
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]
}

/** Quadratic swags through the anchors, plus evenly spaced bulb positions. */
export function layoutStrand(spec: StrandSpec) {
  const segments: { p0: Point; c: Point; p1: Point }[] = []
  for (let i = 0; i < spec.anchors.length - 1; i += 1) {
    const p0 = spec.anchors[i]
    const p1 = spec.anchors[i + 1]
    // A quadratic's midpoint sits halfway to its control point, so double the sag.
    const c: Point = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + spec.sags[i] * 2]
    segments.push({ p0, c, p1 })
  }

  const path = segments
    .map(({ p0, c, p1 }, index) => `${index === 0 ? `M${r1(p0[0])} ${r1(p0[1])}` : ""}Q${r1(c[0])} ${r1(c[1])} ${r1(p1[0])} ${r1(p1[1])}`)
    .join("")

  const bulbs: Point[] = []
  for (const { p0, c, p1 } of segments) {
    // Sample densely, then drop a bulb every `spacing` units of arc length.
    let carry = spec.spacing / 2
    let previous = p0
    for (let s = 1; s <= 200; s += 1) {
      const point = quad(p0, c, p1, s / 200)
      carry -= Math.hypot(point[0] - previous[0], point[1] - previous[1])
      previous = point
      if (carry <= 0 && s < 196) {
        bulbs.push(point)
        carry += spec.spacing
      }
    }
  }

  return { path, bulbs }
}

/** A five-armed starfish with soft, rounded arms. */
export function starfishPath(cx: number, cy: number, radius: number, rotation = -90): string {
  const inner = radius * 0.43
  const points: string[] = []
  for (let arm = 0; arm < 5; arm += 1) {
    const tip = ((rotation + arm * 72) * Math.PI) / 180
    const before = ((rotation + arm * 72 - 36) * Math.PI) / 180
    const after = ((rotation + arm * 72 + 36) * Math.PI) / 180
    const spread = 0.17
    const a = [cx + Math.cos(before) * inner, cy + Math.sin(before) * inner]
    const c1 = [cx + Math.cos(tip - spread) * radius * 1.02, cy + Math.sin(tip - spread) * radius * 1.02]
    const t = [cx + Math.cos(tip) * radius * 1.06, cy + Math.sin(tip) * radius * 1.06]
    const c2 = [cx + Math.cos(tip + spread) * radius * 1.02, cy + Math.sin(tip + spread) * radius * 1.02]
    const b = [cx + Math.cos(after) * inner, cy + Math.sin(after) * inner]
    if (arm === 0) points.push(`M${r1(a[0])} ${r1(a[1])}`)
    points.push(`Q${r1(c1[0])} ${r1(c1[1])} ${r1(t[0])} ${r1(t[1])}`)
    points.push(`Q${r1(c2[0])} ${r1(c2[1])} ${r1(b[0])} ${r1(b[1])}`)
  }
  return `${points.join("")}Z`
}

/** Starfish dots along each arm, for texture. */
export function starfishDots(cx: number, cy: number, radius: number, rotation = -90): [number, number][] {
  const dots: [number, number][] = [[cx, cy]]
  for (let arm = 0; arm < 5; arm += 1) {
    const tip = ((rotation + arm * 72) * Math.PI) / 180
    for (const f of [0.38, 0.62, 0.84]) {
      dots.push([r1(cx + Math.cos(tip) * radius * f), r1(cy + Math.sin(tip) * radius * f)])
    }
  }
  return dots
}

/** Deterministic pseudo-random numbers, so prerendered markup hydrates unchanged. */
export function seeded(seed: number) {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

/** Restarts a CSS one-off on `root` by toggling `className` (forces a reflow). */
export function replay(root: Element, className: string) {
  root.classList.remove(className)
  void root.getBoundingClientRect()
  root.classList.add(className)
}
