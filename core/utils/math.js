/** `value` kept within `min` and `max`, by default the share from 0 to 1. */
export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))

/** The share `value`, kept within 0 and 1, eased in and out: slow at both ends, fastest in the middle. */
export const smoothstep = value => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

const distance = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y)

export function findFarthestPoints(pozicije) {
  let maxDistance = 0
  let najdaljeTacke = []

  for (let i = 0; i < pozicije.length; i++)
    for (let j = i + 1; j < pozicije.length; j++) {
      const dist = distance(pozicije[i], pozicije[j])
      if (dist > maxDistance) {
        maxDistance = dist
        najdaljeTacke = [pozicije[i], pozicije[j]]
      }
    }

  return najdaljeTacke.sort((a, b) => a.x - b.x)
}
