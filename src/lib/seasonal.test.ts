import { afterEach, describe, expect, it, vi } from "vitest"

import {
  SEASON_ATTRIBUTE,
  SEASON_CALM_ATTRIBUTE,
  SEASON_OPT_OUT_KEY,
  SEASON_PREVIEW_KEY,
  SEASON_SPARKLE_ATTRIBUTE,
  activeSeason,
  buildSeasonScript,
  christmas2026,
  isSeasonInRange,
  seasonLocalDate,
  sparkleStorageKey,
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
  const documentElement = {
    getAttribute: (name: string) => (attributes.has(name) ? (attributes.get(name) as string) : null),
    setAttribute: (name: string, value: string) => attributes.set(name, value),
  }
  const local = options.local ?? new MemoryStorage()
  const session = options.session ?? new MemoryStorage()
  const window: Record<string, unknown> = {
    location: { search: options.search ?? "", pathname: options.pathname ?? "/" },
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
      { documentElement },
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
