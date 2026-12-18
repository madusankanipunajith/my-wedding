import { describe, expect, it } from 'vitest'
import type { GalleryPhoto } from '../content.js'
import { toColumns } from './gallery.js'

const photos: GalleryPhoto[] = Array.from({ length: 6 }, (_, i) => ({
  src: `/photos/gallery-${i + 1}.webp`,
  alt: `Photo ${i + 1}`,
  shape: i % 2 ? 'square' : 'tall',
}))

describe('toColumns', () => {
  it('alternates tall and square down each of two columns', () => {
    const columns = toColumns(photos, 2)
    expect(columns).toEqual([
      [0, 3, 4],
      [1, 2, 5],
    ])
    expect(columns.map((c) => c.map((i) => photos[i].shape))).toEqual([
      ['tall', 'square', 'tall'],
      ['square', 'tall', 'square'],
    ])
  })

  it('fills all three columns with four photos', () => {
    expect(toColumns(photos.slice(0, 4), 3).every((column) => column.length > 0)).toBe(true)
  })

  it('keeps every photo exactly once', () => {
    expect(toColumns(photos, 3).flat().sort()).toEqual([0, 1, 2, 3, 4, 5])
  })
})
