/** The one of `candidates` nearest to `body` in the side view, by `x` and `y`, or null when there is none. */
export const nearest = (body, candidates) => {
  const distance = candidate => Math.hypot(candidate.x - body.x, candidate.y - body.y)
  return candidates.reduce((best, candidate) => !best || distance(candidate) < distance(best) ? candidate : best, null)
}
