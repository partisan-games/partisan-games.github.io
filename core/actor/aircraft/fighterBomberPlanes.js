import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }

/** The player's planes seen from above, each as big as the real one in `modelStatistics`. */
export const fighterBomberPlanes = ['spitfire', 'hurricane', 'breguet', 'yak', 'il2'].map(id => {
  const { name, size } = modelStatistics[id]
  return { id, name, image: `game-ready/avioni/${id}-top.webp`, size }
})

/** The enemy planes' real sizes, by the name of their picture. */
export const enemyAircraftSizes = Object.fromEntries(['bf109', 'fw190', 'bf110', 'he111']
  .map(id => [id, modelStatistics[id.replace(/(\d)/, '-$1')].size]))

/** Unidentified fighter paint variants deliberately use the Bf109 size reference. */
export const enemyAircraftSize = src => enemyAircraftSizes[src.split('/').pop().replace(/-top\.webp$/, '')] ?? enemyAircraftSizes.bf109

export function fighterBomberPlane(id) {
  const plane = fighterBomberPlanes.find(plane => plane.id === id)
  if (!plane) throw new Error(`Unknown aircraft: ${id}`)
  return plane
}
