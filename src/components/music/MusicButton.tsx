import { toggleMusic, useMusicState, type MusicState } from '../../lib/music'

/** Fixed bottom right over every section, once the music has started. Hidden if it failed. */
export function MusicButton({ inert }: { inert?: boolean }) {
  return <MusicButtonView state={useMusicState()} onToggle={toggleMusic} inert={inert} />
}

interface ViewProps {
  state: MusicState
  onToggle: () => void
  inert?: boolean
}

export function MusicButtonView({ state, onToggle, inert }: ViewProps) {
  if (state !== 'playing' && state !== 'muted') return null
  const playing = state === 'playing'

  return (
    <button
      type="button"
      aria-label="Background music"
      aria-pressed={playing}
      onClick={onToggle}
      inert={inert}
      className="fixed right-[max(16px,env(safe-area-inset-right))] bottom-[max(16px,env(safe-area-inset-bottom))] z-30 grid size-12 cursor-pointer place-items-center rounded-full border border-accent bg-surface text-primary shadow-[0_8px_20px_rgba(122,78,29,0.15)]"
    >
      {playing ? (
        <span aria-hidden className="flex h-4 items-end gap-[3px]">
          {[0, 0.2, 0.4].map((delay) => (
            <i
              key={delay}
              className="block h-4 w-[3px] origin-bottom animate-eq rounded-[2px] bg-primary [scale:1_0.3125] motion-reduce:animate-none"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </span>
      ) : (
        <span aria-hidden className="relative block size-[22px]">
          <img src="/brand/seal-mm.svg" alt="" className="size-full" />
          <span className="absolute top-1/2 -right-[3px] -left-[3px] h-[1.5px] -translate-y-1/2 -rotate-45 bg-primary" />
        </span>
      )}
    </button>
  )
}
