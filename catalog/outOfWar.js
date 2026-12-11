/**
 * The models of the pools with no part in the Second World War in Yugoslavia: the catalogue shows them, as it shows
 * every model we have made ready (owner), but they are not worked on further.
 */
export const outOfWar = new Set(['tiger-i', 'tiger-i-lowpoly', 'tiger-i-lowpoly-2', 'tiger-i-ausf-h', 'tiger-i-e', 't-26', 'panther', 'panther-a-2', 'u-boot',
  'panzerwerfer-42', 'sdkfz-234-puma', 'goliath', 'hs-129', 'me-262', 'su-122', 'i-16',
  'wespe', 'sdkfz-7-2', 'sdkfz-8-flak-18', 'stuig-33b', 't-28', 't-40', 't-60', 't-70', 'jagdpanther',
  'panzer-ii-luchs'])

/** The spare models of a plane another of its models stands for, which the catalogue leaves out (owner). */
export const spares = new Set(['spitfire-lowpoly', 'spitfire-graphix', 'bf-109-lowpoly', 'b-25-lowpoly'])

/** Whether the catalogue shows a pool's model of an `[id, …]` entry. */
export const inCatalog = ([id]) => !spares.has(id)
