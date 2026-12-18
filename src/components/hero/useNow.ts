import { useEffect, useState } from 'react'

/**
 * The current time in ms, refreshed on each whole second while `shouldTick(now)` holds.
 * Each tick is re-aligned to the next whole second, so the display never drifts.
 */
export function useNow(shouldTick: (now: number) => boolean): number {
  const [now, setNow] = useState(Date.now)
  const ticking = shouldTick(now)

  useEffect(() => {
    if (!ticking) return
    let timer: ReturnType<typeof setTimeout>
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, 1000 - (Date.now() % 1000))
    }
    schedule()
    return () => clearTimeout(timer)
  }, [ticking])

  return now
}
