/**
 * The models of the pools the catalogue leaves out (owner, KT-04): those with no part in the Second World War in
 * Yugoslavia, and the spare models of a plane another of its models stands for. They stay in their pools and among the
 * assets, for a game that may need them.
 */
export const outOfWar = new Set(['tiger-i', 'tiger-i-lowpoly', 'tiger-i-lowpoly-2', 'tiger-i-ausf-h', 'tiger-i-e', 't-26', 'panther', 'panther-a-2', 'u-boot',
  'panzerwerfer-42', 'sdkfz-234-puma', 'goliath', 'hs-129', 'spitfire-lowpoly', 'spitfire-graphix', 'bf-109-lowpoly',
  'b-25-lowpoly', 'me-262', 'su-122', 'i-16',
  'wespe', 'sdkfz-7-2', 'sdkfz-8-flak-18', 'stuig-33b', 't-28', 't-40', 't-60', 't-70', 'jagdpanther'])

/** Whether the catalogue shows a pool's model of an `[id, …]` entry. */
export const inCatalog = ([id]) => !outOfWar.has(id)
