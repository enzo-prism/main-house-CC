import { useEffect, useState, type ComponentType } from 'react'

import { SEASON_ATTRIBUTE } from '@/lib/seasonal'

type SeasonArt = typeof import('./season-art')
type ArtName = { [K in keyof SeasonArt]: SeasonArt[K] extends ComponentType ? K : never }[keyof SeasonArt]

let pending: Promise<SeasonArt> | null = null
const loadArt = () => (pending ??= import('./season-art'))

/**
 * Renders one piece of the December art after hydration, and only in season:
 * the prerendered markup is always empty here, so hydration matches, and
 * off-season visitors never fetch the art chunk.
 */
export function SeasonSlot({ name }: { name: ArtName }) {
  const [Art, setArt] = useState<ComponentType | null>(null)

  useEffect(() => {
    if (!document.documentElement.hasAttribute(SEASON_ATTRIBUTE)) return
    let live = true
    loadArt()
      .then((art) => {
        if (live) setArt(() => art[name])
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [name])

  return Art ? <Art /> : null
}
