import type { Wish } from './fetchWishes'

const cardBase = 'rounded-lg border-l-[3px] border-l-accent bg-surface p-5 shadow-card'

/** Quote in italic `quote`, the guest's name exactly as typed beneath it; lifts on desktop hover. */
export function WishCard({ wish, className = '' }: { wish: Wish; className?: string }) {
  return (
    <figure
      className={`${cardBase} m-0 transition-[translate,box-shadow] duration-200 ease-out-soft md:hover:-translate-y-1 md:hover:shadow-lift motion-reduce:translate-none! ${className}`}
    >
      <blockquote className="m-0 font-display text-quote font-medium whitespace-pre-line break-words text-ink italic">
        “{wish.wish}”
      </blockquote>
      <figcaption className="label-caps mt-3 break-words text-ink-muted">{wish.name}</figcaption>
    </figure>
  )
}

export function WishSkeleton({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`rounded-lg bg-surface-alt p-5 ${className}`}>
      <div className="animate-pulse space-y-3 motion-reduce:animate-none">
        <div className="h-4 w-11/12 rounded-sm bg-border" />
        <div className="h-4 w-4/5 rounded-sm bg-border" />
        <div className="h-4 w-2/3 rounded-sm bg-border" />
        <div className="mt-5 h-3 w-1/3 rounded-sm bg-border" />
      </div>
    </div>
  )
}
