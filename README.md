# Canary Cove Main House

The returning-guest microsite for the Canary Cove Main House: five suites, the whole estate as one home base, seasonal nightly rates, and a separate damage deposit.

- Production: <https://mainhouse.canarycove.com> (Vercel project `canary-cove-main-house`)
- Parent site: <https://www.canarycove.com> (repo `enzo-prism/canary-cove-alpha`). Its `/stay/main-house` path 307-redirects here.
- Facts on the page come only from [docs/content-source-of-truth.md](docs/content-source-of-truth.md).

## Design

The page is a chapter of www.canarycove.com and uses the Cove's **"Sand, reef, and canary"** design system. That system is documented in `canary-cove-alpha/docs/design-system.md`. It was ported here rather than reinvented:

- **Tokens and motion CSS.** [src/styles.css](src/styles.css) is the Cove's `app/globals.css`, trimmed of form and video rules and extended with a short "Main House additions" block. Keep the two files in step.
- **Type.** Instrument Serif headlines and SF Pro UI, self-hosted in `public/fonts/` and preloaded in `index.html`.
- **Brand.** The official logo SVGs live in `public/brand/` and are copied from the Cove. Never recolor or re-set them.
- **Chrome.** [src/components/header.tsx](src/components/header.tsx), [desktop-nav.tsx](src/components/desktop-nav.tsx), [mobile-nav.tsx](src/components/mobile-nav.tsx) and [footer.tsx](src/components/footer.tsx) mirror the Cove header and footer:
  - The Stay dropdown holds The Villa, **Main House** (current), and Rates.
  - The Explore dropdown holds Experiences, Dining, Adventures, and Gallery.
  - Reviews, Getting Here, and Contact are plain links, and **Book** is the CTA.
  - Nav data lives in [src/lib/nav.ts](src/lib/nav.ts). It mirrors `canary-cove-alpha/lib/nav-items.ts`.
- **Motion.** The primitives in [src/components/motion/](src/components/motion) are the Cove's: `data-reveal` scroll reveals, `SplitText`, `Parallax`, `ScrollWordReveal`, `CountUp`, `Marquee`, `Magnetic`, `LocalTime`, `ScrollProgress`, and Lenis `SmoothScroll`. Every motion respects `prefers-reduced-motion`.
  - `SplitText` gains one feature over the Cove's version: a `\n` in `text` starts a new line. The hero H1 uses it.
- **`cn()`.** [src/lib/utils.ts](src/lib/utils.ts) is the Cove's `tailwind-merge` config, which treats `text-hero` / `text-display` / `text-section` / `text-title` / `text-lede` / `text-body` as type roles. Without it, a heading that also has a color class (for example `text-foreground`) silently loses its size.

### Page order ([src/App.tsx](src/App.tsx))

| Section | File | Anchor |
| --- | --- | --- |
| Hero. The H1 is "Canary Cove / *Main House*". The arch photo of the house has a scroll-turned badge. The section also holds the glance facts and the on-page index. | `sections/hero.tsx` | |
| The offer: the approved summary line, lit word by word | `sections/offer.tsx` | |
| What you get. The whole estate as one home base, with a numbered ledger. | `sections/offer.tsx` | `#what-you-get` |
| Highlights marquee | `sections/estate.tsx` | |
| Outside: the house from the beach, on the sand, the pool deck, and the view from the upper terrace | `sections/estate.tsx` | `#the-estate` |
| Inside the house: the great room and eight rooms, with a lightbox (arrow keys, and focus returns to the last photo shown) | `sections/interiors.tsx` | `#inside` |
| Why returning guests only (the one reef band), plus Best for | `sections/returning.tsx` | `#returning-guests` |
| Seasonal rates. A month picker drives a live rate readout. Below it sit the season ledger and the damage deposit. | `sections/rates.tsx` | `#pricing` |
| How to book (three steps) | `sections/book.tsx` | `#book` |
| Closing CTA, with a wide photo of the house | `sections/book.tsx` | |

`#pricing` is kept from the previous site so old links still land on rates.

### Imagery rules

**Use only photos of the Main House.** That is the two-storey pale-yellow house with its own long infinity pool and a thatched palapa standing in the water. The Villa is the pink single-storey house with the crocodile pool, and its photos must never appear here.

How each photo was identified is in [docs/photo-provenance.md](docs/photo-provenance.md). The `PHOTOS` registry is in [src/content.ts](src/content.ts).

- **Hero and closing photo:** `IMG_1579`, the house seen from the water. It comes from Cloudinary at 2056px.
- **The other 15 photos** were recovered from the old canarycove.com "Main Villa" gallery (the Main House's former name). They are self-hosted in `public/photos/main-house/` as `-480.webp` and `-800.webp`.
- These photos are only 800px wide. Keep their frames close to 3:2, keep parallax overscale at or below 1.08, and keep tiles around 400 CSS px wide.
- [src/components/cld-image.tsx](src/components/cld-image.tsx) serves both kinds of image. A path that starts with `/` is a self-hosted base path.
- **Do not reuse the www.canarycove.com photo library.** Apart from `IMG_1579`, it is entirely the Villa.
- No boat photos, and no gym or billiards close-ups.

## Seasonal layer (Christmas 2026)

"Christmas on the Caye", matching the layer on www.canarycove.com (`canary-cove-alpha`: `lib/seasonal.ts`, `components/seasonal/`, `app/seasonal.css`; keep them in step). Fairy lights are strung around the inside of the hero arch with a gold starfish at its crown, bioluminescent sparkles drift up off the water, and a "Feliz Navidad · Merry Christmas from the Caye" chip with a gold-foil script line sits above the eyebrow. A greeting band after Inside the house shows the same illustrated night scene as the Cove's homepage (lit palm with lanterns, driftwood tree hung with sea glass and shells, the official canary perched on it). Ornaments hang into the closing photograph, and the footer gets a light strand and a one-line greeting. Copy is greetings only: no offers, dates, rates or availability.

- **Dates.** [src/lib/seasonal.ts](src/lib/seasonal.ts) builds an inline `<head>` script, injected by the `seasonScript` plugin in [vite.config.ts](vite.config.ts). It sets `<html data-cc-season="christmas">` before first paint when San Pedro's date (`America/Belize`) is Nov 27 – Dec 31, 2026 inclusive. Any error leaves the page off season.
- **Preview.** `?season=christmas` previews for the tab, `?season=off` opts out (remembered), `?season=auto` resets. Automated browsers (`navigator.webdriver`) stay off unless previewing; [e2e/seasonal.spec.ts](e2e/seasonal.spec.ts) covers the seasonal state.
- **Cost.** Wrappers, the greeting chip and the band copy are prerendered but `display: none` off season (`.cc-season-only` in [src/seasonal.css](src/seasonal.css)). The art itself (strands, scene, ornaments) is one lazy chunk, `src/components/seasonal/season-art.tsx`, that `<SeasonSlot>` loads after hydration only when the attribute is set. Every slot already has its final size, so nothing shifts.
- **Motion.** Transform, opacity and clip only. One-off animations finish inside five seconds. Reduced-motion and Save-Data visitors (`data-cc-season-calm`) see the final, lit state. Bulbs are lit glass (hot core, coloured body, pre-rendered halo; no live blur).
- **Time arc.** The same script sets `data-cc-phase` (`advent` Nov 27–Dec 23, `eve` Dec 24–25, `newyear` Dec 26–31) and `data-cc-daypart` (`day`, `dusk` = San Pedro sunset ±30 min from the `SUNSETS` table, `night` until 06:10), re-checked every 10 minutes. Previews: `?phase=eve|newyear|advent` and `?daypart=day|dusk|night`, ignored when the season is off. The daypart turns the garland up and brings in light pools and a dusk/night veil inside the arch; Christmas Eve plays one short chase of light up to the crown starfish (once per tab, under 5 s); Dec 26–31 swaps in the New Year greeting and turns the sparkles gold. In season the favicon becomes `public/seasonal/icon.svg`.
- **Loops and taps.** Sparkles over the water (three depths, at most 40 on desktop and 20 on phones, CSS only) and the twinkling garland loop, so the arch carries a "Pause holiday animations" toggle (`aria-pressed`, remembered in localStorage `cc-season-motion`); they also pause off screen. The toggle and the loops are absent under reduced motion and Save-Data. Taps pluck the garland, spin the crown starfish, swing the closing ornaments and make the band's canary hop; hit areas are at least 32px and never sit on a link or control.
- **404.** `404.html` (a second Vite entry, `src/not-found.tsx`, prerendered by `scripts/prerender.mjs`) is what Vercel serves for unknown paths; in season it holds a sea-glass globe.
- **Next season or removal.** Point `activeSeason` at a new theme, or set it to `null` to ship no script. To remove the layer, delete `src/components/seasonal/`, `src/seasonal.css`, `src/lib/seasonal*`, `public/seasonal/`, `e2e/seasonal.spec.ts`, the plugin and the imports in `App.tsx`, `main.tsx`, `footer.tsx`, `sections/hero.tsx`, `sections/book.tsx` and `not-found.tsx`.

## Stack

React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `motion`, Lenis, Radix Popover and Dialog, and `lucide-react`.

The page is **prerendered**:

1. `pnpm build` builds the client.
2. It then builds `src/entry-server.tsx` for SSR.
3. Finally, `scripts/prerender.mjs` writes the rendered markup into `dist/index.html`.

`src/main.tsx` then hydrates that markup. Crawlers, link previews, and first paint get the full page.

Keep render output deterministic so hydration matches:

- Time-dependent UI renders a stable value first and updates after mount. Examples are `LocalTime`, and the rate picker that prerenders December and then moves to the current Belize month.
- `CountUp` prerenders its final value.

## Pinned gtag.js

End-to-end tests fetch `https://www.googletagmanager.com/gtag/js?id=G-JD6CV2CFYS` at test time (`e2e/fetch-pinned-gtag.mjs`) and refuse to run unless the file's sha256 is listed in `e2e/stubs/gtag.pinned.js.sha256`. The script is not committed. Google serves more than one container build. Known snapshots currently include `b5a0541d…`, `3ec457eb…`, `f7fb5db4…`, `b50370db…`, `5837b313…`, `2dc451c1…`, `144c434d…`, and `803df84f…` (the last of those was first seen on GitHub Actions). Google rolled a new build in late November 2026; its variants (`42fe1afe…`, `bb6cac34…`, `a77e7746…`, `33cc9bbf…`, and on GitHub Actions `1c6adb00…`, `ccb407f6…`, `c2f2ade4…`) differ only in the container config blob. Eggbot has also seen prefixes `3c78f4e1…` and `80acdf18…` (full 64-character digests were not captured here; add them the first time fetch prints them).

To add a newly observed hash:

1. Re-run `node e2e/fetch-pinned-gtag.mjs`. The script retries a few times (Google serves mixed builds). If every attempt is unknown it fails closed and prints `Unknown pinned gtag.js sha256: <digest>` with the new hash named in the message. CI caches `e2e/stubs/gtag.pinned.js` under a stable key so adding a hash does not bust a known snapshot.
2. Diff that body against a known snapshot (`e2e/stubs/gtag.pinned.js` after a cache hit, or a previous fetch). Typical deltas are country-code tables or a one-byte flag.
3. If the delta is a container-build variant (not unexpected third-party code), append the full 64-character digest to `e2e/stubs/gtag.pinned.js.sha256`. Do not add an 8-character prefix; the allowlist parser requires `^[0-9a-f]{64}$`.
4. Re-run `pnpm test:e2e`.

## Commands

```bash
pnpm install
pnpm dev       # Vite dev server (client render, no prerender)
pnpm lint
pnpm build     # tsc + client build + SSR build + prerender
pnpm preview   # serve dist/ (the prerendered page)
```

## Deploy

The Vercel project is **not** Git-connected. Pushing `main` does not deploy. After pushing:

```bash
vercel link --yes --project canary-cove-main-house --scope enzo-design-prisms-projects   # once per checkout
vercel deploy --prod --scope enzo-design-prisms-projects
```

`vercel.json` sets `buildCommand: pnpm build` and `outputDirectory: dist`, and keeps the `mainhouse.canarycove.com` alias. After deploying, run `curl -s https://mainhouse.canarycove.com | grep -c 'Canary Cove'`. A prerendered page returns the full markup; an empty `<div id="root"></div>` means the prerender step did not run.

## Verification checklist

1. `pnpm lint` and `pnpm build` both pass. The build log ends with `prerender: wrote … KB of markup`.
2. Check the hero at 1440px and 390px:
   - Desktop shows copy left and the arch photo right.
   - Phones show the eyebrow and H1, then the arch photo, then the lede, CTAs, and facts.
   - The H1 reads as two lines: Canary Cove / *Main House*.
3. Check the header:
   - Hovering or clicking the Stay chevron opens the panel, with Main House marked `aria-current="page"`.
   - Explore lists Experiences, Dining, Adventures, and Gallery.
   - The mobile menu opens full-screen and focuses its close button, and Escape closes it.
4. Check the rates. Clicking a month updates the readout (for example, May shows High Season at $3,000). The ledger shows all three seasons, and the $10,000 deposit appears.
5. No console errors or hydration warnings, and no horizontal overflow at 390px.
6. axe (wcag2a/aa and best-practice) reports 0 violations.
7. Search for stale claims before publishing:

```bash
rg -n "3 king|three king|up to 10|three couples|chef|docks?\b|boats?\b|San Pedro|pickup" -S src index.html
```

Expected hits:

- The nav captions in `src/lib/nav.ts` ("Private chef service", "Water, land, and dock days"). They describe Cove pages, not the Main House offer.
- The comments in `src/content.ts` that list claims to avoid.
