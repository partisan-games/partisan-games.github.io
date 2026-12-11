export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** `value` kept within `min` and `max`, by default the share from 0 to 1. */
export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))

/** The share `value`, kept within 0 and 1, eased in and out: slow at both ends, fastest in the middle. */
export const smoothstep = value => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

/** A random number from 0 to 1 that repeats from its `seed`, so what it places lies the same each game. */
export function seeded(seed) {
  let state = seed
  return () => {
    state = Math.imul(1664525, state) + 1013904223 | 0
    return (state >>> 0) / 4294967296
  }
}

export function randomInRange(min, max) {
  return Math.random() * (max - min) + min
}

export function randomInt(min, max) {
  return Math.floor(randomInRange(min, max + 1))
}

const randFloatSpread = range => (Math.random() - 0.5) * range

export const getRandomCoords = ({
  n, width = window.innerWidth, height = window.innerHeight, fieldSize = 100, margin = 0, offSet = 0
} = {}) => {
  const coords = []
  for (let x = margin; x < width - margin; x += fieldSize)
    for (let y = margin; y < height - margin; y += fieldSize) {
      const xOffset = randFloatSpread(offSet), zOffset = randFloatSpread(offSet)
      coords.push({ x: x + xOffset, y: y + zOffset })
    }

  shuffle(coords)
  return n ? coords.slice(0, n) : coords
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
