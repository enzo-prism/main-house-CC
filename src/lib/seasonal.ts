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
  }).replace(/</g, "\\u003c")

  return `(function(c){try{
var d=document.documentElement;
function area(n){try{return window[n]||null}catch(e){return null}}
function get(s,k){try{return s?s.getItem(k):null}catch(e){return null}}
function put(s,k,v){try{if(s){if(v===null)s.removeItem(k);else s.setItem(k,v)}}catch(e){}}
var ls=area("localStorage"),ss=area("sessionStorage"),q=null;
try{q=new URLSearchParams(window.location.search).get(c.param)}catch(e){}
if(q==="off"){put(ls,c.optOutKey,"off");put(ss,c.previewKey,null)}
else if(q===c.name){put(ls,c.optOutKey,null);put(ss,c.previewKey,"1")}
else if(q==="auto"){put(ls,c.optOutKey,null);put(ss,c.previewKey,null)}
if(q==="off"||get(ls,c.optOutKey)==="off")return;
var preview=q===c.name||get(ss,c.previewKey)==="1";
var on=preview;
if(!on){if(navigator.webdriver)return;
var t=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:c.timeZone}).format(new Date());
on=/^\\d{4}-\\d{2}-\\d{2}$/.test(t)&&t>=c.startsOn&&t<=c.endsOn}
if(!on)return;
d.setAttribute(c.attribute,c.name);
var n=navigator.connection;if(n&&n.saveData)d.setAttribute(c.calm,"");
if(window.location.pathname==="/"&&get(ss,c.sparkleKey)!=="1"){d.setAttribute(c.sparkle,"");put(ss,c.sparkleKey,"1")}
try{new MutationObserver(function(){if(d.getAttribute(c.attribute)!==c.name)d.setAttribute(c.attribute,c.name)}).observe(d,{attributes:true,attributeFilter:[c.attribute]})}catch(e){}
}catch(e){}})(${config});`
}
