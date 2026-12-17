import { useAnimate, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'

/** Shakes the returned scope (x ±4px, 3 cycles, 300ms) each time `token` increases. */
export function useShake<T extends HTMLElement>(token: number) {
  const [scope, animate] = useAnimate<T>()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!token || reduced || !scope.current) return
    animate(scope.current, { x: [0, -4, 4, -4, 4, -4, 4, 0] }, { duration: 0.3, ease: 'easeInOut' })
  }, [token, reduced, animate, scope])

  return scope
}
