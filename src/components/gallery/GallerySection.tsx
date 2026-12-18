import { motion, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'
import { content, type GalleryPhoto, type SiteContent } from '../../content'
import { toColumns } from '../../lib/gallery'
import { reveal, revealDistance, stagger } from '../../lib/motion'
import { photoPreviews } from '../../photos.generated'
import { Section, SectionTitle } from '../Section'
import { useMediaQuery } from '../wishes/useMediaQuery'
import { Lightbox } from './Lightbox'

/** The blurred preview for photos made by `npm run photos`, e.g. `/photos/gallery-1.webp`. */
function previewOf(photo: GalleryPhoto): string | undefined {
  const name = /^\/photos\/([\w-]+)\.webp$/.exec(photo.src)?.[1]
  return name ? (photoPreviews as Record<string, string>)[name] : undefined
}

/** Two columns of alternating tall and square tiles (three from 768 px); each opens the lightbox. */
export function GallerySection({ site = content }: { site?: Pick<SiteContent, 'gallery'> }) {
  const reduced = useReducedMotion()
  const desktop = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState<number | null>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const opener = useRef(0)
  const photos = site.gallery
  if (!photos.length) return null

  return (
    <Section id="gallery" labelledBy="gallery-title">
      <SectionTitle id="gallery-title" script="Gallery" subtitle="Moments we love" />
      <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-3">
        {toColumns(photos, desktop ? 3 : 2).map((column, c) => (
          <ul key={c} className="m-0 flex list-none flex-col gap-3 p-0">
            {column.map((i) => {
              const photo = photos[i]
              const preview = previewOf(photo)
              return (
                <motion.li
                  key={photo.src}
                  initial={{ opacity: 0, y: reduced ? 0 : revealDistance }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ ...reveal, delay: c * stagger }}
                >
                  <button
                    ref={(el) => {
                      tiles.current[i] = el
                    }}
                    type="button"
                    onClick={() => {
                      opener.current = i
                      setOpen(i)
                    }}
                    aria-label={`Open photo ${i + 1} of ${photos.length}: ${photo.alt}`}
                    className={`block w-full cursor-pointer overflow-hidden rounded-md border-0 bg-surface-alt bg-cover bg-center p-0 ${
                      photo.shape === 'tall' ? 'aspect-[3/4]' : 'aspect-square'
                    }`}
                    style={preview ? { backgroundImage: `url(${preview})` } : undefined}
                  >
                    <img
                      src={photo.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-500 ease-out-soft hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:scale-100"
                    />
                  </button>
                </motion.li>
              )
            })}
          </ul>
        ))}
      </div>
      {open !== null && (
        <Lightbox
          photos={photos}
          index={open}
          onIndex={setOpen}
          onClose={() => {
            setOpen(null)
            tiles.current[opener.current]?.focus()
          }}
        />
      )}
    </Section>
  )
}
