export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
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
