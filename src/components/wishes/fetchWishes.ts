export interface Wish {
  name: string
  wish: string
}

export type WishesOutcome = { kind: 'ok'; wishes: Wish[] } | { kind: 'failed' }

function isWish(value: unknown): value is Wish {
  if (typeof value !== 'object' || value === null) return false
  const { name, wish } = value as Record<string, unknown>
  return typeof name === 'string' && typeof wish === 'string'
}

/** Any failure, including a malformed body, hides the wall rather than showing it broken. */
export async function fetchWishes(signal: AbortSignal): Promise<WishesOutcome> {
  try {
    const response = await fetch('/api/wishes', { signal })
    if (!response.ok) return { kind: 'failed' }
    const data: unknown = await response.json()
    const wishes = (data as { wishes?: unknown })?.wishes
    if (!Array.isArray(wishes) || !wishes.every(isWish)) return { kind: 'failed' }
    return { kind: 'ok', wishes: wishes.map(({ name, wish }) => ({ name, wish })) }
  } catch {
    return { kind: 'failed' }
  }
}
