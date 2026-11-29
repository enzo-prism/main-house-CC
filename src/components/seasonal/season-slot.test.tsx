import { render, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'

import { SEASON_ATTRIBUTE } from '@/lib/seasonal'
import { SeasonSlot } from './season-slot'

afterEach(() => {
  document.documentElement.removeAttribute(SEASON_ATTRIBUTE)
})

describe('SeasonSlot', () => {
  it('prerenders nothing, so hydration never depends on the season', () => {
    expect(renderToString(<SeasonSlot name="BandScene" />)).toBe('')
  })

  it('stays empty off season and never loads the art', async () => {
    const { container } = render(<SeasonSlot name="ArchTopper" />)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(container.innerHTML).toBe('')
  })

  it('loads the art into the slot in season', async () => {
    document.documentElement.setAttribute(SEASON_ATTRIBUTE, 'christmas')
    const { container } = render(<SeasonSlot name="ArchTopper" />)
    await waitFor(() => expect(container.querySelector('.cc-crown')).not.toBeNull())
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })
})
