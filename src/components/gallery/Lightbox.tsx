import { motion } from 'motion/react'
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import type { GalleryPhoto } from '../../content'

const SWIPE_PX = 40

interface LightboxProps {
  photos: GalleryPhoto[]
  index: number
  onIndex: (index: number) => void
  /** Called after the dialog has closed (close button or Escape). */
  onClose: () => void
}

/**
 * Full-screen photo viewer on a native modal `<dialog>`, which keeps focus inside and closes on Escape.
 * Arrow keys and a horizontal swipe move between photos, looping at either end.
 */
export function Lightbox({ photos, index, onIndex, onClose }: LightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const swipeStart = useRef<number | null>(null)
  const photo = photos[index]
  const count = photos.length
  const move = (step: number) => onIndex((index + step + count) % count)

  useEffect(() => {
    const el = dialog.current
    if (el && !el.open) el.showModal()
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = overflow
    }
  }, [])

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(event.key === 'ArrowRight' ? 1 : -1)
    } else if (event.key === 'Tab') {
      // A modal dialog still lets Tab leave for the browser's own toolbar; wrap it inside instead.
      const buttons = [...(dialog.current?.querySelectorAll('button') ?? [])]
      const edge = event.shiftKey ? buttons[0] : buttons.at(-1)
      if (edge && document.activeElement === edge) {
        event.preventDefault()
        ;(event.shiftKey ? buttons.at(-1) : buttons[0])?.focus()
      }
    }
  }

  function onPointerUp(event: PointerEvent) {
    if (swipeStart.current === null) return
    const dx = event.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(dx) >= SWIPE_PX) move(dx < 0 ? 1 : -1)
  }

  const control =
    'absolute z-10 grid size-12 cursor-pointer place-items-center rounded-full border border-on-primary/30 bg-ink/40 p-0 text-2xl leading-none text-on-primary'

  return (
    <dialog
      ref={dialog}
      aria-label="Photo viewer"
      onClose={onClose}
      onKeyDown={onKeyDown}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-[#1e140e] p-0 text-on-primary backdrop:bg-transparent"
    >
      <div
        className="flex size-full touch-none items-center justify-center select-none"
        onPointerDown={(event) => {
          swipeStart.current = event.clientX
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipeStart.current = null
        }}
      >
        <motion.img
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          draggable={false}
          className="max-h-[calc(100dvh-136px)] max-w-[calc(100vw-24px)] rounded-md object-contain md:max-w-[calc(100vw-160px)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        />
      </div>
      <p className="label-caps absolute inset-x-0 bottom-[max(20px,env(safe-area-inset-bottom))] text-center text-on-primary/80">
        {index + 1} / {count}
      </p>
      <button
        type="button"
        autoFocus
        aria-label="Close photo"
        onClick={() => dialog.current?.close()}
        className={`${control} top-[max(12px,env(safe-area-inset-top))] right-[max(12px,env(safe-area-inset-right))]`}
      >
        <span aria-hidden>×</span>
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => move(-1)}
            className={`${control} top-1/2 left-3 -translate-y-1/2`}
          >
            <span aria-hidden>‹</span>
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => move(1)}
            className={`${control} top-1/2 right-3 -translate-y-1/2`}
          >
            <span aria-hidden>›</span>
          </button>
        </>
      )}
    </dialog>
  )
}
