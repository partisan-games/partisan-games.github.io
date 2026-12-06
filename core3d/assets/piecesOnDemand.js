import { requestModels } from './models.js'

/**
 * A level's pieces that wait for their models: each `{ at, models, build }`, `at` its `{ x, z }` on the ground and
 * `build()` what puts it in the level, drawn and solid, once its `models` have loaded. A level loads before its Start
 * only the pieces the player sees from where he starts, and the rest after it, as the game runs.
 */

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * Loads the models of the `pieces` within `within` metres of `from` and builds those, unless `scope` has ended
 * meanwhile. Gives back the pieces still to build: the farther ones and those whose load failed, to try again.
 */
export async function buildNear(pieces, { from, within, scope, options }) {
  const near = pieces.filter(({ at }) => distance(at, from) <= within)
  const loads = await Promise.allSettled(near.map(({ models }) => requestModels(models, options)))
  if (scope.disposed) return []
  const built = new Set(near.filter((piece, i) => loads[i].status === 'fulfilled'))
  for (const piece of built) piece.build()
  return pieces.filter(piece => !built.has(piece))
}

/**
 * Loads the models of the `pieces` in the background, `parallel` pieces at a time, the one nearest `from()` first,
 * and builds each as its models arrive. A failed load is tried again `retry` seconds later on the clock of `scope`;
 * once `scope` ends, nothing more is built.
 */
export function buildRest(pieces, { from, scope, retry = 3, parallel = 4, options }) {
  const pending = [...pieces]
  let workers = 0
  const nearest = () => {
    const here = from()
    let best = 0
    pending.forEach(({ at }, i) => {
      if (distance(at, here) < distance(pending[best].at, here)) best = i
    })
    return pending.splice(best, 1)[0]
  }
  const work = async() => {
    workers++
    while (pending.length && !scope.disposed) {
      const piece = nearest()
      try {
        await requestModels(piece.models, options)
      } catch {
        scope.after(retry, () => {
          pending.push(piece)
          if (workers < parallel) work()
        })
        continue
      }
      if (!scope.disposed) piece.build()
    }
    workers--
  }
  for (let i = 0; i < Math.min(parallel, pending.length); i++) work()
}
