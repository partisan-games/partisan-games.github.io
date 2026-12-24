import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import pool from '/data/ww2Aircraft.json' with { type: 'json' }

/** A gun on each wing, or on each side of the nose, its muzzles mirrored across the plane. */
export const pair = (gun, rounds, { ahead, up, side }) => ({ gun, rounds, at: [-1, 1].map(way => ({ ahead, up, side: way * side })) })

/** A single gun, as one in the hub of the propeller. */
export const single = (gun, rounds, muzzle) => ({ gun, rounds, at: [muzzle] })

/**
 * The Spitfire Mk Vc of No. 352 (Yugoslav) Squadron: a Hispano cannon in each wing, where the model has its barrel,
 * two Brownings outboard of it, at its leading edge (`ahead`, `up`), and a bomb under each wing.
 */
export const spitfireVc = (cannon, { ahead, up }) => ({ bombs: 2, guns: [pair('hispano', 120, cannon),
  pair('browning303', 350, { ahead, up, side: cannon.side + .65 }), pair('browning303', 350, { ahead, up, side: cannon.side + 1.2 })] })

/**
 * A plane as a game loads it, measured in three.js: `size` is the height of the whole model that makes its wingspan the
 * real one, `noseDeg` turns its nose to -z, as the game flies it, and
 * `noseWheel` says it stands on a nose wheel, not a tail wheel.
 * Its `guns` and `bombs` are those of the variant its `physical` record names ([armament](../../../docs/ARHITEKTURA.md)),
 * each muzzle where the model has the barrel, or where the gun was on the real plane, in the model's metres.
 */
function plane({ name, file, size, noseDeg = 0, noseWheel = false, physical, drawnPropeller, guns = [], bombs = 0, markings, liveries, history, catalogId }) {
  const body = { file, size, angle: noseDeg * Math.PI / 180, ...catalogId && { catalogId }, ...markings !== undefined && { markings } }
  const looks = liveries?.map(({ name, ...paint }) => ({ name, value: { model: { ...body, ...paint } } }))
  const stats = modelStatistics[physical]
  const info = history ? { ...stats, description: [stats?.description, history].filter(Boolean).join(' ') } : stats
  return { name, models: [body], description: { model: body, noseWheel, guns, bombs,
    ...physical && { physical: info }, ...drawnPropeller && { drawnPropeller } }, ...looks && { looks } }
}

/**
 * The warplanes of the Second World War the project has models of, besides the ones of their own modules
 * ([data](../../../data/ww2Aircraft.json)): a pool for games, each flown as a fighter is.
 */
export const aircraft = Object.fromEntries(Object.entries(pool).map(([id, record]) => [id, plane(record)]))
