import type { GalleryPhoto } from '../content.js'

/**
 * Masonry: each photo, in order, goes to the currently shortest column, so every column fills and
 * tall and square tiles alternate down each one. Returns photo indices per column.
 */
export function toColumns(photos: GalleryPhoto[], count: number): number[][] {
  const columns = Array.from({ length: count }, () => ({ height: 0, items: [] as number[] }))
  photos.forEach((photo, i) => {
    const shortest = columns.reduce((a, b) => (b.height < a.height - 1e-9 ? b : a))
    shortest.items.push(i)
    shortest.height += photo.shape === 'tall' ? 4 / 3 : 1
  })
  return columns.map((column) => column.items)
}
