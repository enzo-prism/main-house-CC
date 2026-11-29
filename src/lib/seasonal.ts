/* ------------------------------------------------------------------ *
 * Seasonal layer: a small, optional delight on top of the design system,
 * never a re-theme. See README.md "Seasonal layer". Mirrors
 * canary-cove-alpha/lib/seasonal.ts; keep the two in step.
 *
 * The page is prerendered, so the season is decided in the browser by a tiny
 * <head> script (`buildSeasonScript`, injected by vite.config.ts) that sets
 * <html data-cc-season="christmas"> before first paint. Decorations switch
 * on and off on San Pedro's local calendar day without a redeploy, and
 * every seasonal style in src/seasonal.css is keyed off that attribute.
 * Off season, the markup stays display:none and no art is downloaded.
 *
 * This module has no imports so it can be unit-tested directly.
 * ------------------------------------------------------------------ */

export const SEASON_ATTRIBUTE = "data-cc-season"

/** Set alongside the season for Save-Data visitors: art shows, nothing moves. */
export const SEASON_CALM_ATTRIBUTE = "data-cc-season-calm"

/** Set on the first homepage view of a tab session: the hero sparkle plays. */
export const SEASON_SPARKLE_ATTRIBUTE = "data-cc-season-sparkle"

/** `?season=christmas` previews, `?season=off` opts out, `?season=auto` resets. */
export const SEASON_QUERY_PARAM = "season"
/** localStorage: "off" keeps decorations off in this browser. */
export const SEASON_OPT_OUT_KEY = "cc-season"
/** sessionStorage: "1" forces the season on for this tab (previews/QA). */
export const SEASON_PREVIEW_KEY = "cc-season-preview"

export type SeasonName = "christmas"

export type SeasonalTheme = {
  readonly id: string
  readonly name: SeasonName
  /** Inclusive local calendar days (YYYY-MM-DD) in `timeZone`. */
  readonly startsOn: string
  readonly endsOn: string
  readonly timeZone: string
}

/** From the day after Thanksgiving through New Year's Eve, on island time. */
export const christmas2026: SeasonalTheme = {
  id: "christmas-2026",
  name: "christmas",
  startsOn: "2026-11-27",
  endsOn: "2026-12-31",
  timeZone: "America/Belize",
}

/** The season this build knows about, or null to ship no seasonal script. */
export const activeSeason: SeasonalTheme | null = christmas2026

/** sessionStorage key: the homepage hero sparkle has played this session. */
export function sparkleStorageKey(theme: SeasonalTheme): string {
  return `cc-season-sparkle:${theme.id}`
}

/* ── Time arc ─────────────────────────────────────────────────────────────
   The layer changes through December on San Pedro's clock: the phase
   (advent → eve → New Year) follows the local calendar, and the daypart
   (day → dusk → night) follows the local sunset, so the lights glow at the
   hour the visitor is actually looking. */

/** <html data-cc-phase>: advent (Nov 27–Dec 23), eve (Dec 24–25), newyear (Dec 26–31). */
export const SEASON_PHASE_ATTRIBUTE = "data-cc-phase"
/** <html data-cc-daypart>: day, dusk (sunset ± 30 min) or night. */
export const SEASON_DAYPART_ATTRIBUTE = "data-cc-daypart"
/** Set once per tab on the homepage on Dec 24–25: the strand chases once. */
export const SEASON_EVE_ATTRIBUTE = "data-cc-eve"
/** Set while the visitor has paused the looping holiday animations. */
export const SEASON_STILL_ATTRIBUTE = "data-cc-still"
/** localStorage: "paused" keeps the looping holiday animations still. */
export const SEASON_MOTION_KEY = "cc-season-motion"
/** The seasonal favicon, swapped in by the head script while the season is on. */
export const SEASON_ICON = "/seasonal/icon.svg"

export const SEASON_PHASES = ["advent", "eve", "newyear"] as const
export type SeasonPhase = (typeof SEASON_PHASES)[number]
export const SEASON_DAYPARTS = ["day", "dusk", "night"] as const
export type SeasonDaypart = (typeof SEASON_DAYPARTS)[number]

/** First local day of each later phase (inclusive), newest first. */
export const PHASE_STARTS: readonly (readonly [string, SeasonPhase])[] = [
  ["2026-12-26", "newyear"],
  ["2026-12-24", "eve"],
]

/** San Pedro, Ambergris Caye (17.9° N, 87.96° W, UTC−6): local sunset in
 *  minutes after midnight, one value per week, newest first. 17:14 on
 *  Nov 27 drifting to 17:26 by New Year's Eve; "about 17:20" all month. */
export const SUNSETS: readonly (readonly [string, number])[] = [
  ["2026-12-28", 17 * 60 + 25],
  ["2026-12-21", 17 * 60 + 22],
  ["2026-12-14", 17 * 60 + 19],
  ["2026-12-07", 17 * 60 + 16],
]
export const FIRST_SUNSET = 17 * 60 + 14
/** Sunrise is about 06:05–06:20 all month; before it, the lights read as night. */
export const SUNRISE = 6 * 60 + 10
/** Dusk runs from 30 minutes before local sunset to 30 minutes after. */
export const DUSK_HALF_WINDOW = 30
/** How often an open tab re-checks the phase and daypart. */
export const TIME_ARC_INTERVAL_MS = 10 * 60 * 1000

/** sessionStorage key: the Christmas Eve moment has played this session. */
export function eveStorageKey(theme: SeasonalTheme): string {
  return `cc-season-eve:${theme.id}`
}

/** HH:MM (24h) for `now` on the theme's local clock, as minutes after midnight. */
export function seasonLocalMinutes(now: Date, timeZone: string): number {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone })
    .format(now)
    .split(":")
    .map(Number)
  return h * 60 + m
}

export function seasonPhase(theme: SeasonalTheme, now: Date): SeasonPhase {
  const today = seasonLocalDate(now, theme.timeZone)
  for (const [start, phase] of PHASE_STARTS) if (today >= start) return phase
  return "advent"
}

/** Local sunset (minutes after midnight) for a YYYY-MM-DD local day. */
export function sunsetFor(localDate: string): number {
  for (const [start, minutes] of SUNSETS) if (localDate >= start) return minutes
  return FIRST_SUNSET
}

export function seasonDaypart(theme: SeasonalTheme, now: Date): SeasonDaypart {
  const minutes = seasonLocalMinutes(now, theme.timeZone)
  const sunset = sunsetFor(seasonLocalDate(now, theme.timeZone))
  if (minutes >= sunset - DUSK_HALF_WINDOW && minutes < sunset + DUSK_HALF_WINDOW) return "dusk"
  if (minutes >= sunset + DUSK_HALF_WINDOW || minutes < SUNRISE) return "night"
  return "day"
}

/** YYYY-MM-DD for `now` on the theme's local calendar. */
export function seasonLocalDate(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).format(now)
}

export function isSeasonInRange(theme: SeasonalTheme, now: Date): boolean {
  const today = seasonLocalDate(now, theme.timeZone)
  return today >= theme.startsOn && today <= theme.endsOn
}

/**
 * Inline <head> script. It runs synchronously before first paint, so the
 * art never flashes in or shifts layout, and it fails closed (no attribute)
 * on any error. Storage access is individually guarded because blocked site
 * data makes even the `localStorage` getter throw.
 *
 * Automated browsers (navigator.webdriver) stay off season unless the tab
 * explicitly previews it, the same way SmoothScroll stays off for
 * automation: the e2e suite's visual baselines and geometry checks describe
 * the year-round site. e2e/seasonal.spec.ts previews the season on purpose.
 *
 * A MutationObserver restores the attribute if React ever resets <html>'s
 * attributes during a client re-render.
 */
export function buildSeasonScript(theme: SeasonalTheme): string {
  const config = JSON.stringify({
    attribute: SEASON_ATTRIBUTE,
    calm: SEASON_CALM_ATTRIBUTE,
    sparkle: SEASON_SPARKLE_ATTRIBUTE,
    sparkleKey: sparkleStorageKey(theme),
    name: theme.name,
    startsOn: theme.startsOn,
    endsOn: theme.endsOn,
    timeZone: theme.timeZone,
    param: SEASON_QUERY_PARAM,
    optOutKey: SEASON_OPT_OUT_KEY,
    previewKey: SEASON_PREVIEW_KEY,
    phaseAttr: SEASON_PHASE_ATTRIBUTE,
    daypartAttr: SEASON_DAYPART_ATTRIBUTE,
    eve: SEASON_EVE_ATTRIBUTE,
    eveKey: eveStorageKey(theme),
    still: SEASON_STILL_ATTRIBUTE,
    motionKey: SEASON_MOTION_KEY,
    phases: SEASON_PHASES,
    dayparts: SEASON_DAYPARTS,
    phaseStarts: PHASE_STARTS,
    sunsets: SUNSETS,
    firstSunset: FIRST_SUNSET,
    sunrise: SUNRISE,
    dusk: DUSK_HALF_WINDOW,
    every: TIME_ARC_INTERVAL_MS,
    icon: SEASON_ICON,
  }).replace(/</g, "\\u003c")

  return `(function(c){try{
var d=document.documentElement;
function area(n){try{return window[n]||null}catch(e){return null}}
function get(s,k){try{return s?s.getItem(k):null}catch(e){return null}}
function put(s,k,v){try{if(s){if(v===null)s.removeItem(k);else s.setItem(k,v)}}catch(e){}}
var ls=area("localStorage"),ss=area("sessionStorage"),q=null,qp=null,qd=null;
try{var u=new URLSearchParams(window.location.search);q=u.get(c.param);qp=u.get("phase");qd=u.get("daypart")}catch(e){}
if(q==="off"){put(ls,c.optOutKey,"off");put(ss,c.previewKey,null)}
else if(q===c.name){put(ls,c.optOutKey,null);put(ss,c.previewKey,"1")}
else if(q==="auto"){put(ls,c.optOutKey,null);put(ss,c.previewKey,null)}
if(q==="off"||get(ls,c.optOutKey)==="off")return;
var preview=q===c.name||get(ss,c.previewKey)==="1";
function day(){var t=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:c.timeZone}).format(new Date());return /^\\d{4}-\\d{2}-\\d{2}$/.test(t)?t:null}
var on=preview;
if(!on){if(navigator.webdriver)return;
var t=day();on=!!t&&t>=c.startsOn&&t<=c.endsOn}
if(!on)return;
d.setAttribute(c.attribute,c.name);
var n=navigator.connection;if(n&&n.saveData)d.setAttribute(c.calm,"");
if(window.location.pathname==="/"&&get(ss,c.sparkleKey)!=="1"){d.setAttribute(c.sparkle,"");put(ss,c.sparkleKey,"1")}
if(get(ls,c.motionKey)==="paused")d.setAttribute(c.still,"");
var keep={};keep[c.attribute]=c.name;
function pick(list,v){for(var i=0;i<list.length;i++)if(list[i]===v)return v;return null}
function arc(){try{var t=day();if(!t)return;
var p=pick(c.phases,qp);if(!p){p="advent";for(var i=0;i<c.phaseStarts.length;i++)if(t>=c.phaseStarts[i][0]){p=c.phaseStarts[i][1];break}}
var dp=pick(c.dayparts,qd);if(!dp){var hm=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:c.timeZone}).format(new Date()).split(":");
var m=+hm[0]*60+ +hm[1],s=c.firstSunset;for(var j=0;j<c.sunsets.length;j++)if(t>=c.sunsets[j][0]){s=c.sunsets[j][1];break}
dp=m>=s-c.dusk&&m<s+c.dusk?"dusk":m>=s+c.dusk||m<c.sunrise?"night":"day"}
keep[c.phaseAttr]=p;keep[c.daypartAttr]=dp;d.setAttribute(c.phaseAttr,p);d.setAttribute(c.daypartAttr,dp);return p}catch(e){}}
var ph=arc();
if(ph==="eve"&&window.location.pathname==="/"&&get(ss,c.eveKey)!=="1"){d.setAttribute(c.eve,"");put(ss,c.eveKey,"1")}
try{if(window.setInterval)window.setInterval(arc,c.every)}catch(e){}
try{var h=document.head,l=document.createElement("link");l.rel="icon";l.type="image/svg+xml";l.href=c.icon;l.setAttribute(c.attribute,"");h.appendChild(l);
document.addEventListener("DOMContentLoaded",function(){try{h.appendChild(l)}catch(e){}})}catch(e){}
try{new MutationObserver(function(){for(var k in keep)if(d.getAttribute(k)!==keep[k])d.setAttribute(k,keep[k])}).observe(d,{attributes:true,attributeFilter:[c.attribute,c.phaseAttr,c.daypartAttr]})}catch(e){}
}catch(e){}})(${config});`
}
