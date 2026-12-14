/**
 * Deterministic 32-bit FNV-1a hash. Used only to pick a stable "flavor"
 * variant among equally-valid phrasings for the same computed category —
 * never to decide *which* category applies. Same input string -> same
 * number, always (no Math.random, no Date.now).
 */
export function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5

  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }

  return hash >>> 0
}

/** Deterministically picks one item of `items` using `seed` + `salt`. */
export function pickVariant<T>(items: readonly T[], seed: string, salt: string): T {
  if (items.length === 0) {
    throw new Error('pickVariant: items 배열이 비어 있습니다.')
  }
  const index = fnv1aHash(`${seed}::${salt}`) % items.length
  return items[index]
}
