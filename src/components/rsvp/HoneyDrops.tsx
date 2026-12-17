/** Three pulsing honey drops: the submit button's sending state. */
export function HoneyDrops() {
  return (
    <span className="inline-flex items-center gap-2" aria-hidden="true">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="block h-3 w-2.5 animate-honey-pulse rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-accent motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  )
}
