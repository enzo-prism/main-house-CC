import type { CSSProperties } from 'react'

import { BULB_COLORS, seeded, starfishDots, starfishPath } from '@/components/seasonal/geometry'

/*
 * "Christmas on the Caye": a night postcard drawn in SVG (pure markup,
 * prerendered with the page). It plays once when the site-wide RevealObserver marks its
 * frame [data-revealed]: stars come out, a shooting star crosses, the palm's
 * lights climb the trunk, bioluminescence washes along the shore twice, the
 * driftwood tree's lights switch on and its starfish topper lands. Every
 * animation finishes inside five seconds; see src/seasonal.css.
 */

const W = 1200
const H = 680
const HORIZON = 400
const r1 = (n: number) => Math.round(n * 10) / 10
const ms = (n: number) => ({ "--cc-delay": `${Math.round(n)}ms` }) as CSSProperties

const random = seeded(2412)
const STARS = Array.from({ length: 58 }, (_, index) => {
  const big = index % 9 === 0
  return {
    x: r1(20 + random() * (W - 40)),
    y: r1(14 + Math.pow(random(), 1.35) * (HORIZON - 110)),
    r: big ? 1.9 : r1(0.6 + random() * 1.2),
    big,
    twinkle: index % 4 === 0,
    delay: Math.round(random() * 1300),
  }
})

// The palm: trunk from the sand up to the crown, leaning right.
const TRUNK = { base: [176, 650], c1: [196, 520], c2: [252, 360], crown: [300, 246] } as const
function trunkPoint(t: number): [number, number] {
  const u = 1 - t
  const [p0, p1, p2, p3] = [TRUNK.base, TRUNK.c1, TRUNK.c2, TRUNK.crown]
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ]
}
const TRUNK_LIGHTS = Array.from({ length: 13 }, (_, index) => {
  const t = 0.08 + (index / 12) * 0.84
  const [x, y] = trunkPoint(t)
  const width = 15 - t * 7
  return { x: r1(x + (index % 2 === 0 ? -width : width)), y: r1(y) }
})
const TRUNK_WIRE = TRUNK_LIGHTS.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join("")
const TRUNK_RINGS = Array.from({ length: 15 }, (_, index) => {
  const t = 0.04 + index * 0.066
  const [x, y] = trunkPoint(t)
  const w = 15 - t * 7
  return `M${r1(x - w)} ${r1(y + 2)}q${r1(w)} ${r1(5 - t * 3)} ${r1(w * 2)} 0`
})

// Fronds as [angle in degrees, length, droop].
const FRONDS: readonly [number, number, number][] = [
  [-160, 150, 0.55], [-128, 140, 0.4], [-96, 118, 0.25], [-62, 132, 0.35],
  [-30, 160, 0.5], [6, 150, 0.62], [36, 120, 0.7], [-185, 118, 0.7], [150, 96, 0.8],
]
function frondPath(angle: number, length: number, droop: number) {
  const [cx, cy] = TRUNK.crown
  const a = (angle * Math.PI) / 180
  const tip = [cx + Math.cos(a) * length, cy + Math.sin(a) * length + droop * length * 0.6]
  const mid = [cx + Math.cos(a) * length * 0.55, cy + Math.sin(a) * length * 0.55 - length * 0.12]
  // Leaflets along the rib: a filled feathered leaf.
  const nx = -Math.sin(a)
  const ny = Math.cos(a)
  const w = length * 0.13
  return `M${cx} ${cy}Q${r1(mid[0] + nx * w)} ${r1(mid[1] + ny * w)} ${r1(tip[0])} ${r1(tip[1])}Q${r1(mid[0] - nx * w * 0.9)} ${r1(mid[1] - ny * w * 0.9)} ${cx} ${cy}Z`
}
function frondRib(angle: number, length: number, droop: number) {
  const [cx, cy] = TRUNK.crown
  const a = (angle * Math.PI) / 180
  const tip = [cx + Math.cos(a) * length, cy + Math.sin(a) * length + droop * length * 0.6]
  const mid = [cx + Math.cos(a) * length * 0.55, cy + Math.sin(a) * length * 0.55 - length * 0.12]
  return `M${cx} ${cy}Q${r1(mid[0])} ${r1(mid[1])} ${r1(tip[0])} ${r1(tip[1])}`
}
// Paper lanterns hung from three fronds: [x, y, string length, colour].
const LANTERNS: readonly [number, number, number, string][] = [
  [196, 268, 34, "#ffcf6b"],
  [384, 262, 46, "#ff9e86"],
  [440, 312, 28, "#ffe8a3"],
]

// The driftwood tree: bleached branches stacked on a central post.
const TREE_X = 790
const TREE_BASE = 612
const BRANCHES = Array.from({ length: 9 }, (_, index) => {
  const y = TREE_BASE - 22 - index * 29
  const half = 126 - index * 13.2
  const tilt = (index % 2 === 0 ? 1 : -1) * (2 + (index % 3))
  return { y, half, tilt }
})
const TREE_TOP = BRANCHES[BRANCHES.length - 1].y - 26
const TREE_LIGHTS = BRANCHES.flatMap(({ y, half, tilt }, row) => {
  const count = Math.max(2, Math.round(half / 30))
  return Array.from({ length: count }, (_, k) => {
    const x = TREE_X - half + 12 + ((half * 2 - 24) * (k + 0.5)) / count
    const dy = ((x - TREE_X) * Math.tan((tilt * Math.PI) / 180))
    return { x: r1(x), y: r1(y + dy + 6), row }
  })
})
type Ornament = { x: number; y: number; kind: "glass" | "shell" | "dollar"; color?: string }
const ORNAMENTS: Ornament[] = [
  { x: TREE_X - 92, y: BRANCHES[0].y + 18, kind: "glass", color: "#8fe3d3" },
  { x: TREE_X + 54, y: BRANCHES[0].y + 20, kind: "dollar" },
  { x: TREE_X - 30, y: BRANCHES[1].y + 18, kind: "shell" },
  { x: TREE_X + 96, y: BRANCHES[1].y + 16, kind: "glass", color: "#5b8fd6" },
  { x: TREE_X - 74, y: BRANCHES[2].y + 18, kind: "glass", color: "#7fc8a0" },
  { x: TREE_X + 34, y: BRANCHES[3].y + 18, kind: "glass", color: "#8fe3d3" },
  { x: TREE_X - 46, y: BRANCHES[4].y + 16, kind: "dollar" },
  { x: TREE_X + 44, y: BRANCHES[5].y + 16, kind: "shell" },
  { x: TREE_X - 18, y: BRANCHES[6].y + 15, kind: "glass", color: "#5b8fd6" },
]

// The dock and palapa on the horizon, right of the tree.
const DOCK_LIGHTS = [1006, 1040, 1074, 1108, 1142, 1176]

// Waterline curve (top edge of the beach) and the wash just off it.
const SHORE = "M-10 566C260 528 560 542 820 560S1110 600 1210 596"
const WASH_A = "M-10 556C262 518 560 532 820 550S1110 590 1210 586"
const WASH_B = "M-10 546C258 510 558 523 818 541S1108 580 1210 576"

function OrnamentShape({ ornament, index }: { ornament: Ornament; index: number }) {
  const { x, y } = ornament
  const style = ms(1900 + index * 90)
  if (ornament.kind === "glass") {
    return (
      <g className="cc-orn" style={style}>
        <line x1={x} y1={y - 16} x2={x} y2={y - 8} stroke="#e9dcc0" strokeWidth="0.8" />
        <rect x={x - 2.6} y={y - 10} width="5.2" height="3.4" rx="0.8" fill="#d8b560" />
        <circle cx={x} cy={y} r="8" fill={ornament.color} fillOpacity="0.82" />
        <circle cx={x - 2.6} cy={y - 2.8} r="2.2" fill="#fff" fillOpacity="0.6" />
      </g>
    )
  }
  if (ornament.kind === "dollar") {
    return (
      <g className="cc-orn" style={style}>
        <line x1={x} y1={y - 16} x2={x} y2={y - 8} stroke="#e9dcc0" strokeWidth="0.8" />
        <circle cx={x} cy={y} r="8.5" fill="#efe4cc" />
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse key={deg} cx={x} cy={y - 3.6} rx="1.3" ry="3" fill="#cdbb98" transform={`rotate(${deg} ${x} ${y})`} />
        ))}
      </g>
    )
  }
  return (
    <g className="cc-orn" style={style}>
      <line x1={x} y1={y - 16} x2={x} y2={y - 9} stroke="#e9dcc0" strokeWidth="0.8" />
      <path
        d={`M${x} ${y + 8}L${x - 9} ${y - 3}Q${x} ${y - 13} ${x + 9} ${y - 3}Z`}
        fill="#f6cdb8"
        stroke="#d99a84"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {[-6, -3, 0, 3, 6].map((dx) => (
        <line key={dx} x1={x} y1={y + 7} x2={x + dx * 1.2} y2={y - 6 + Math.abs(dx) * 0.5} stroke="#d99a84" strokeWidth="0.6" />
      ))}
    </g>
  )
}

export function SeasonScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <defs>
        <linearGradient id="cc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05141b" />
          <stop offset="0.38" stopColor="#0a2830" />
          <stop offset="0.52" stopColor="#12434a" />
          <stop offset="0.588" stopColor="#3d5f5c" />
          <stop offset="0.6" stopColor="#0f4a50" />
          <stop offset="1" stopColor="#071f25" />
        </linearGradient>
        <linearGradient id="cc-afterglow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8957f" stopOpacity="0" />
          <stop offset="0.7" stopColor="#e8957f" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffd56b" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="cc-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#176068" />
          <stop offset="0.45" stopColor="#0d3b42" />
          <stop offset="1" stopColor="#08262c" />
        </linearGradient>
        <linearGradient id="cc-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c7b18c" />
          <stop offset="1" stopColor="#7b6a50" />
        </linearGradient>
        <radialGradient id="cc-moon-glow">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff3cf" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cc-reef-glow">
          <stop offset="0" stopColor="#5ff0de" stopOpacity="0.4" />
          <stop offset="1" stopColor="#5ff0de" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cc-warm-glow">
          <stop offset="0" stopColor="#ffd36b" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#ffb44d" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffb44d" stopOpacity="0" />
        </radialGradient>
        {BULB_COLORS.map((color, index) => (
          <radialGradient key={color} id={`cc-scene-glow-${index}`}>
            <stop offset="0" stopColor={color} stopOpacity="0.95" />
            <stop offset="0.4" stopColor={color} stopOpacity="0.35" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
        <linearGradient id="cc-meteor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.95" />
        </linearGradient>
        <filter id="cc-soft" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <mask id="cc-crescent">
          <rect width={W} height={H} fill="#fff" />
          <circle cx="978" cy="104" r="27" fill="#000" />
        </mask>
      </defs>

      {/* Sky, afterglow, stars, moon, shooting star */}
      <rect width={W} height={H} fill="url(#cc-sky)" />
      <rect y={HORIZON - 130} width={W} height="130" fill="url(#cc-afterglow)" />
      <g className="cc-stars">
        {STARS.map((star, index) =>
          star.big ? (
            <path
              key={index}
              className={star.twinkle ? "cc-star cc-star-twinkle" : "cc-star"}
              style={ms(star.delay)}
              d={`M${star.x} ${r1(star.y - 6)}L${r1(star.x + 1.1)} ${r1(star.y - 1.1)}L${r1(star.x + 6)} ${star.y}L${r1(star.x + 1.1)} ${r1(star.y + 1.1)}L${star.x} ${r1(star.y + 6)}L${r1(star.x - 1.1)} ${r1(star.y + 1.1)}L${r1(star.x - 6)} ${star.y}L${r1(star.x - 1.1)} ${r1(star.y - 1.1)}Z`}
              fill="#fff8dc"
            />
          ) : (
            <circle
              key={index}
              className={star.twinkle ? "cc-star cc-star-twinkle" : "cc-star"}
              style={ms(star.delay)}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill="#fff8dc"
            />
          ),
        )}
      </g>
      <circle cx="960" cy="118" r="78" fill="url(#cc-moon-glow)" />
      <circle cx="960" cy="118" r="30" fill="#fff3cf" mask="url(#cc-crescent)" />
      <g className="cc-meteor" style={ms(1500)}>
        <line x1="150" y1="64" x2="290" y2="104" stroke="url(#cc-meteor)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="290" cy="104" r="2.2" fill="#fff" />
      </g>

      {/* Sea: reef glow, moon path, the dock and palapa on the horizon */}
      <rect y={HORIZON} width={W} height={H - HORIZON} fill="url(#cc-sea)" />
      <line x1="0" y1={HORIZON} x2={W} y2={HORIZON} stroke="#ffd9a3" strokeOpacity="0.35" strokeWidth="1" />
      <ellipse className="cc-reef" cx="620" cy="468" rx="600" ry="26" fill="url(#cc-reef-glow)" />
      <g className="cc-moonpath" fill="#fff3cf">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={r1(960 - (38 - i * 4) / 2 + (i % 2 ? 6 : -4))} y={HORIZON + 10 + i * 17} width={38 - i * 4} height="2.4" rx="1.2" opacity={0.62 - i * 0.07} style={ms(i * 120)} />
        ))}
      </g>
      <g fill="#061a1f">
        <rect x="992" y={HORIZON + 34} width="214" height="4" />
        {[1000, 1046, 1092, 1138, 1184].map((x) => (
          <rect key={x} x={x} y={HORIZON + 36} width="3" height="14" />
        ))}
        <path d={`M1086 ${HORIZON + 10}L1126 ${HORIZON - 14}L1166 ${HORIZON + 10}Z`} />
        <rect x="1098" y={HORIZON + 10} width="3" height="26" />
        <rect x="1152" y={HORIZON + 10} width="3" height="26" />
      </g>
      <g className="cc-dock-lights">
        {DOCK_LIGHTS.map((x, i) => (
          <g key={x} className="cc-bulb" style={ms(1100 + i * 90)}>
            <circle className="cc-bulb-glow" cx={x} cy={HORIZON + 30} r="9" fill="url(#cc-warm-glow)" />
            <circle className="cc-bulb-glass" cx={x} cy={HORIZON + 30} r="1.8" fill="#fff1bf" />
          </g>
        ))}
      </g>

      {/* Beach and the bioluminescent wash */}
      <path d={`${SHORE}L1210 ${H + 10}L-10 ${H + 10}Z`} fill="url(#cc-sand)" />
      <path d={SHORE} fill="none" stroke="#f7f2e9" strokeOpacity="0.35" strokeWidth="1.4" />
      <g className="cc-wash cc-wash-a" style={ms(700)}>
        <path d={WASH_A} fill="none" stroke="#5ff0de" strokeWidth="7" filter="url(#cc-soft)" />
        <path d={WASH_A} fill="none" stroke="#b6fff3" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g className="cc-wash cc-wash-b" style={ms(2300)}>
        <path d={WASH_B} fill="none" stroke="#6fe6f2" strokeWidth="6" filter="url(#cc-soft)" />
        <path d={WASH_B} fill="none" stroke="#c9fbff" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* The palm, its lights and lanterns */}
      <path
        d={`M${TRUNK.base[0] - 16} ${TRUNK.base[1]}C${TRUNK.c1[0] - 14} ${TRUNK.c1[1]} ${TRUNK.c2[0] - 8} ${TRUNK.c2[1]} ${TRUNK.crown[0] - 6} ${TRUNK.crown[1]}L${TRUNK.crown[0] + 6} ${TRUNK.crown[1] + 4}C${TRUNK.c2[0] + 10} ${TRUNK.c2[1] + 4} ${TRUNK.c1[0] + 16} ${TRUNK.c1[1]} ${TRUNK.base[0] + 16} ${TRUNK.base[1]}Z`}
        fill="#2a2218"
      />
      <path d={TRUNK_RINGS.join("")} fill="none" stroke="#4a3b28" strokeWidth="1.6" strokeLinecap="round" />
      <g fill="#0b2823">
        {FRONDS.map(([angle, length, droop]) => (
          <path key={angle} d={frondPath(angle, length, droop)} />
        ))}
      </g>
      <g fill="none" stroke="#1f4a3e" strokeWidth="1.4" strokeLinecap="round">
        {FRONDS.map(([angle, length, droop]) => (
          <path key={angle} d={frondRib(angle, length, droop)} />
        ))}
      </g>
      <circle cx={TRUNK.crown[0]} cy={TRUNK.crown[1]} r="11" fill="#2f2617" />
      <path className="cc-scene-wire" d={TRUNK_WIRE} fill="none" stroke="#132d29" strokeWidth="1.2" />
      {TRUNK_LIGHTS.map(({ x, y }, index) => {
        const colorIndex = (index + 1) % BULB_COLORS.length
        return (
          <g key={index} className="cc-bulb" style={ms(900 + index * 85)}>
            <circle className="cc-bulb-glow" cx={x} cy={y} r="14" fill={`url(#cc-scene-glow-${colorIndex})`} />
            <circle className="cc-bulb-glass" cx={x} cy={y} r="3.2" fill={BULB_COLORS[colorIndex]} />
          </g>
        )
      })}
      {LANTERNS.map(([x, y, length, color], index) => (
        <g key={x} className="cc-lantern" style={{ ...ms(1500 + index * 220), transformOrigin: `${x}px ${y}px` }}>
          <line x1={x} y1={y} x2={x} y2={y + length} stroke="#d7c49e" strokeWidth="0.9" />
          <g className="cc-bulb" style={ms(1500 + index * 220)}>
            <circle className="cc-bulb-glow" cx={x} cy={y + length + 11} r="30" fill="url(#cc-warm-glow)" />
            <rect className="cc-bulb-glass" x={x - 8} y={y + length + 2} width="16" height="19" rx="7" fill={color} />
          </g>
          <rect x={x - 5} y={y + length} width="10" height="3" rx="1" fill="#3b2f1e" />
          <rect x={x - 4} y={y + length + 20} width="8" height="2.6" rx="1" fill="#3b2f1e" />
          <line x1={x} y1={y + length + 4} x2={x} y2={y + length + 19} stroke="#000" strokeOpacity="0.12" strokeWidth="0.8" />
        </g>
      ))}

      {/* The driftwood tree, its lights, shells and sea glass, and the starfish topper */}
      <ellipse cx={TREE_X} cy={TREE_BASE + 6} rx="150" ry="12" fill="#3e3427" opacity="0.45" />
      <path d={`M${TREE_X - 3} ${TREE_BASE + 4}L${TREE_X - 1} ${TREE_TOP + 8}L${TREE_X + 3} ${TREE_TOP + 8}L${TREE_X + 4} ${TREE_BASE + 4}Z`} fill="#9c896b" />
      {BRANCHES.map(({ y, half, tilt }, index) => (
        <g key={y} transform={`rotate(${tilt} ${TREE_X} ${y})`}>
          <line x1={TREE_X - half} y1={y + 2} x2={TREE_X + half} y2={y + 2} stroke="#6f5f47" strokeWidth={8 - index * 0.4} strokeLinecap="round" />
          <line x1={TREE_X - half} y1={y} x2={TREE_X + half} y2={y} stroke="#d8c8a8" strokeWidth={6.4 - index * 0.35} strokeLinecap="round" />
          <line x1={TREE_X - half + 8} y1={y - 1.4} x2={TREE_X + half - 14} y2={y - 1.4} stroke="#f3ead6" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
      {TREE_LIGHTS.map(({ x, y, row }, index) => {
        const colorIndex = index % BULB_COLORS.length
        return (
          <g key={index} className="cc-bulb" style={ms(2000 + row * 120 + (index % 3) * 40)}>
            <circle className="cc-bulb-glow" cx={x} cy={y} r="10" fill={`url(#cc-scene-glow-${colorIndex})`} />
            <circle className="cc-bulb-glass" cx={x} cy={y} r="2.3" fill={BULB_COLORS[colorIndex]} />
          </g>
        )
      })}
      {ORNAMENTS.map((ornament, index) => (
        <OrnamentShape key={index} ornament={ornament} index={index} />
      ))}
      <g className="cc-topper" style={{ ...ms(3100), transformOrigin: `${TREE_X}px ${TREE_TOP}px` }}>
        <circle className="cc-topper-glow" cx={TREE_X} cy={TREE_TOP} r="46" fill="url(#cc-warm-glow)" />
        <path d={starfishPath(TREE_X + 1, TREE_TOP + 1.6, 20, -90)} fill="#c98a1f" />
        <path d={starfishPath(TREE_X, TREE_TOP, 20, -90)} fill="#ffd84a" />
        {starfishDots(TREE_X, TREE_TOP, 20, -90).map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r={index === 0 ? 2 : 1.2} fill="#fff3b0" />
        ))}
      </g>

      {/* Foreground: a starfish and shells on the sand */}
      <path d={starfishPath(470, 640, 17, -70)} fill="#e88f72" />
      {starfishDots(470, 640, 17, -70).map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r="1" fill="#ffd9c9" />
      ))}
      <path d="M1032 640l-10-11q10-10 20 0z" fill="#f2d5c2" stroke="#c99883" strokeWidth="0.8" />
      <ellipse cx="1080" cy="652" rx="8" ry="4.5" fill="#efe4cc" opacity="0.9" />
    </svg>
  )
}
