import { afterEach, describe, expect, it, vi } from "vitest"

import {
  SEASON_ATTRIBUTE,
  SEASON_CALM_ATTRIBUTE,
  SEASON_DAYPART_ATTRIBUTE,
  SEASON_EVE_ATTRIBUTE,
  SEASON_ICON,
  SEASON_MOTION_KEY,
  SEASON_OPT_OUT_KEY,
  SEASON_PHASE_ATTRIBUTE,
  SEASON_PREVIEW_KEY,
  SEASON_SPARKLE_ATTRIBUTE,
  SEASON_STILL_ATTRIBUTE,
  TIME_ARC_INTERVAL_MS,
  activeSeason,
  buildSeasonScript,
  christmas2026,
  eveStorageKey,
  isSeasonInRange,
  seasonDaypart,
  seasonPhase,
  seasonLocalDate,
  sparkleStorageKey,
  sunsetFor,
} from "@/lib/seasonal"

// Belize keeps UTC-6 all year (no daylight saving), so local midnight is 06:00Z.
const BEFORE_START = new Date("2026-11-27T05:59:59Z") // Nov 26, 23:59:59 in San Pedro
const START = new Date("2026-11-27T06:00:00Z") // Nov 27, 00:00 in San Pedro
const LAST_MOMENT = new Date("2027-01-01T05:59:59Z") // Dec 31, 23:59:59 in San Pedro
const AFTER_END = new Date("2027-01-01T06:00:00Z") // Jan 1, 00:00 in San Pedro

class MemoryStorage {
  private store = new Map<string, string>()
  getItem(key: string) {
    return this.store.has(key) ? (this.store.get(key) as string) : null
  }
  setItem(key: string, value: string) {
    this.store.set(key, String(value))
  }
  removeItem(key: string) {
    this.store.delete(key)
  }
}

type RunOptions = {
  now?: Date
  search?: string
  pathname?: string
  local?: MemoryStorage
  session?: MemoryStorage
  webdriver?: boolean
  saveData?: boolean
  blockedStorage?: boolean
}

/** Runs the real inline head script against a minimal fake browser. */
function runSeasonScript(options: RunOptions = {}) {
  const attributes = new Map<string, string>()
  const links: { rel: string; type: string; href: string }[] = []
  const timers: [unknown, number][] = []
  const documentElement = {
    getAttribute: (name: string) => (attributes.has(name) ? (attributes.get(name) as string) : null),
    setAttribute: (name: string, value: string) => attributes.set(name, value),
  }
  const local = options.local ?? new MemoryStorage()
  const session = options.session ?? new MemoryStorage()
  const window: Record<string, unknown> = {
    location: { search: options.search ?? "", pathname: options.pathname ?? "/" },
    setInterval: (fn: unknown, ms: number) => timers.push([fn, ms]),
  }
  if (options.blockedStorage) {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("SecurityError")
      },
    })
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new Error("SecurityError")
      },
    })
  } else {
    window.localStorage = local
    window.sessionStorage = session
  }
  const navigator = {
    webdriver: options.webdriver ?? false,
    connection: options.saveData ? { saveData: true } : undefined,
  }
  class FakeMutationObserver {
    observe() {}
  }

  vi.useFakeTimers()
  vi.setSystemTime(options.now ?? START)
  try {
    new Function("window", "document", "navigator", "MutationObserver", buildSeasonScript(christmas2026))(
      window,
      {
        documentElement,
        head: { appendChild: (link: { rel: string; type: string; href: string }) => links.push(link) },
        createElement: () => ({ rel: "", type: "", href: "", setAttribute() {} }),
        addEventListener() {},
      },
      navigator,
      FakeMutationObserver,
    )
  } finally {
    vi.useRealTimers()
  }

  return {
    season: attributes.get(SEASON_ATTRIBUTE) ?? null,
    calm: attributes.has(SEASON_CALM_ATTRIBUTE),
    sparkle: attributes.has(SEASON_SPARKLE_ATTRIBUTE),
    phase: attributes.get(SEASON_PHASE_ATTRIBUTE) ?? null,
    daypart: attributes.get(SEASON_DAYPART_ATTRIBUTE) ?? null,
    eve: attributes.has(SEASON_EVE_ATTRIBUTE),
    still: attributes.has(SEASON_STILL_ATTRIBUTE),
    links,
    timers,
    local,
    session,
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe("christmas2026", () => {
  it("is the active season, on Belize time", () => {
    expect(activeSeason).toBe(christmas2026)
    expect(christmas2026.timeZone).toBe("America/Belize")
  })

  it("starts at local midnight on November 27", () => {
    expect(seasonLocalDate(BEFORE_START, christmas2026.timeZone)).toBe("2026-11-26")
    expect(isSeasonInRange(christmas2026, BEFORE_START)).toBe(false)
    expect(isSeasonInRange(christmas2026, START)).toBe(true)
  })

  it("runs through New Year's Eve and is off on January 1", () => {
    expect(isSeasonInRange(christmas2026, LAST_MOMENT)).toBe(true)
    expect(seasonLocalDate(AFTER_END, christmas2026.timeZone)).toBe("2027-01-01")
    expect(isSeasonInRange(christmas2026, AFTER_END)).toBe(false)
  })
})

describe("buildSeasonScript", () => {
  it("switches the season on and off at the local-midnight boundaries", () => {
    expect(runSeasonScript({ now: BEFORE_START }).season).toBeNull()
    expect(runSeasonScript({ now: START }).season).toBe("christmas")
    expect(runSeasonScript({ now: LAST_MOMENT }).season).toBe("christmas")
    expect(runSeasonScript({ now: AFTER_END }).season).toBeNull()
  })

  it("lets visitors opt out, and remembers it", () => {
    const local = new MemoryStorage()
    expect(runSeasonScript({ search: "?season=off", local }).season).toBeNull()
    expect(local.getItem(SEASON_OPT_OUT_KEY)).toBe("off")
    expect(runSeasonScript({ local }).season).toBeNull()
    expect(runSeasonScript({ search: "?season=auto", local }).season).toBe("christmas")
    expect(local.getItem(SEASON_OPT_OUT_KEY)).toBeNull()
  })

  it("previews out of season for the rest of the tab", () => {
    const session = new MemoryStorage()
    expect(runSeasonScript({ now: AFTER_END, search: "?season=christmas", session }).season).toBe("christmas")
    expect(session.getItem(SEASON_PREVIEW_KEY)).toBe("1")
    expect(runSeasonScript({ now: AFTER_END, session }).season).toBe("christmas")
    expect(runSeasonScript({ now: AFTER_END, search: "?season=auto", session }).season).toBeNull()
  })

  it("keeps automated browsers on the year-round site unless they preview", () => {
    expect(runSeasonScript({ webdriver: true }).season).toBeNull()
    expect(runSeasonScript({ webdriver: true, search: "?season=christmas" }).season).toBe("christmas")
  })

  it("plays the hero sparkle once per tab, on the homepage only", () => {
    const session = new MemoryStorage()
    expect(runSeasonScript({ pathname: "/rates", session }).sparkle).toBe(false)
    expect(runSeasonScript({ session }).sparkle).toBe(true)
    expect(session.getItem(sparkleStorageKey(christmas2026))).toBe("1")
    expect(runSeasonScript({ session }).sparkle).toBe(false)
  })

  it("keeps the art but stills the motion for Save-Data visitors", () => {
    const result = runSeasonScript({ saveData: true })
    expect(result.season).toBe("christmas")
    expect(result.calm).toBe(true)
  })

  it("still decides by date when site data is blocked", () => {
    expect(runSeasonScript({ blockedStorage: true }).season).toBe("christmas")
    expect(runSeasonScript({ blockedStorage: true, now: AFTER_END }).season).toBeNull()
  })

  it("escapes the config so it cannot close the script tag", () => {
    expect(buildSeasonScript(christmas2026)).not.toMatch(/<\/script/i)
  })
})

// Local midnights and the dusk window, in San Pedro (UTC−6 all year).
const EVE_EVE = new Date("2026-12-24T05:59:59Z") // Dec 23, 23:59:59
const EVE = new Date("2026-12-24T06:00:00Z") // Dec 24, 00:00
const LAST_OF_EVE = new Date("2026-12-26T05:59:59Z") // Dec 25, 23:59:59
const NEW_YEAR = new Date("2026-12-26T06:00:00Z") // Dec 26, 00:00
const at = (iso: string) => new Date(`${iso}-06:00`)

describe("time arc", () => {
  it("moves from advent to eve at local midnight on December 24", () => {
    expect(seasonPhase(christmas2026, START)).toBe("advent")
    expect(seasonPhase(christmas2026, EVE_EVE)).toBe("advent")
    expect(seasonPhase(christmas2026, EVE)).toBe("eve")
    expect(seasonPhase(christmas2026, LAST_OF_EVE)).toBe("eve")
  })

  it("hands off to New Year at local midnight on December 26, and is off on January 1", () => {
    expect(seasonPhase(christmas2026, NEW_YEAR)).toBe("newyear")
    expect(seasonPhase(christmas2026, LAST_MOMENT)).toBe("newyear")
    expect(runSeasonScript({ now: LAST_MOMENT }).phase).toBe("newyear")
    const off = runSeasonScript({ now: AFTER_END })
    expect(off.season).toBeNull()
    expect(off.phase).toBeNull()
    expect(off.daypart).toBeNull()
  })

  it("the head script sets the same phase at each boundary", () => {
    expect(runSeasonScript({ now: EVE_EVE }).phase).toBe("advent")
    expect(runSeasonScript({ now: EVE }).phase).toBe("eve")
    expect(runSeasonScript({ now: LAST_OF_EVE }).phase).toBe("eve")
    expect(runSeasonScript({ now: NEW_YEAR }).phase).toBe("newyear")
  })

  it("uses San Pedro's December sunset, week by week", () => {
    expect(sunsetFor("2026-11-27")).toBe(17 * 60 + 14)
    expect(sunsetFor("2026-12-14")).toBe(17 * 60 + 19)
    expect(sunsetFor("2026-12-31")).toBe(17 * 60 + 25)
  })

  it("is dusk from 30 minutes before local sunset to 30 minutes after", () => {
    // Dec 14–20: sunset 17:19, so dusk is 16:49 to 17:48:59.
    expect(seasonDaypart(christmas2026, at("2026-12-15T16:48:59"))).toBe("day")
    expect(seasonDaypart(christmas2026, at("2026-12-15T16:49:00"))).toBe("dusk")
    expect(seasonDaypart(christmas2026, at("2026-12-15T17:48:59"))).toBe("dusk")
    expect(seasonDaypart(christmas2026, at("2026-12-15T17:49:00"))).toBe("night")
    expect(runSeasonScript({ now: at("2026-12-15T16:48:59") }).daypart).toBe("day")
    expect(runSeasonScript({ now: at("2026-12-15T16:49:00") }).daypart).toBe("dusk")
    expect(runSeasonScript({ now: at("2026-12-15T17:48:59") }).daypart).toBe("dusk")
    expect(runSeasonScript({ now: at("2026-12-15T17:49:00") }).daypart).toBe("night")
  })

  it("is night until sunrise, then day", () => {
    expect(seasonDaypart(christmas2026, at("2026-12-15T00:00:00"))).toBe("night")
    expect(seasonDaypart(christmas2026, at("2026-12-15T06:09:59"))).toBe("night")
    expect(seasonDaypart(christmas2026, at("2026-12-15T06:10:00"))).toBe("day")
    expect(runSeasonScript({ now: at("2026-12-15T23:30:00") }).daypart).toBe("night")
  })

  it("re-checks the phase and daypart every 10 minutes", () => {
    const { timers } = runSeasonScript()
    expect(timers.map(([, ms]) => ms)).toEqual([TIME_ARC_INTERVAL_MS])
    expect(TIME_ARC_INTERVAL_MS).toBe(600_000)
  })

  it("accepts phase and daypart previews only while the season is on", () => {
    const preview = runSeasonScript({ now: AFTER_END, search: "?season=christmas&phase=eve&daypart=night" })
    expect(preview).toMatchObject({ season: "christmas", phase: "eve", daypart: "night" })
    expect(runSeasonScript({ search: "?phase=newyear&daypart=dusk" })).toMatchObject({ phase: "newyear", daypart: "dusk" })
    expect(runSeasonScript({ search: "?phase=bogus&daypart=noon" })).toMatchObject({ phase: "advent" })
    const off = runSeasonScript({ now: AFTER_END, search: "?phase=eve&daypart=night" })
    expect(off).toMatchObject({ season: null, phase: null, daypart: null, eve: false })
    expect(runSeasonScript({ search: "?season=off&phase=eve" })).toMatchObject({ season: null, phase: null })
  })

  it("plays the Christmas Eve moment once per tab, on the homepage only", () => {
    const session = new MemoryStorage()
    expect(runSeasonScript({ now: EVE, pathname: "/stay", session }).eve).toBe(false)
    expect(runSeasonScript({ now: EVE, session }).eve).toBe(true)
    expect(session.getItem(eveStorageKey(christmas2026))).toBe("1")
    expect(runSeasonScript({ now: EVE, session }).eve).toBe(false)
    expect(runSeasonScript({ now: START }).eve).toBe(false)
  })

  it("remembers a visitor who paused the holiday animations", () => {
    const local = new MemoryStorage()
    expect(runSeasonScript({ local }).still).toBe(false)
    local.setItem(SEASON_MOTION_KEY, "paused")
    expect(runSeasonScript({ local }).still).toBe(true)
    expect(runSeasonScript({ blockedStorage: true }).still).toBe(false)
  })

  it("swaps in the seasonal favicon only while the season is on", () => {
    expect(runSeasonScript().links).toEqual([expect.objectContaining({ rel: "icon", type: "image/svg+xml", href: SEASON_ICON })])
    expect(runSeasonScript({ now: AFTER_END }).links).toEqual([])
  })
})
