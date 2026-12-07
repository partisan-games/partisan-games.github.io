/**
 * The models of the pools the catalogue leaves out (owner, KT-04): those with no part in the Second World War in
 * Yugoslavia, and the spare models of a plane another of its models stands for. They stay in their pools and among the
 * assets, for a game that may need them.
 */
export const outOfWar = new Set(['tiger-i', 'tiger-i-lowpoly', 'tiger-i-lowpoly-2', 'us-sherman', 'sherman-v', 'sherman-lowpoly', 't-26', 'panther', 'su-85', 'u-boot',
  'panzerwerfer-42', 'sdkfz-234-puma', 'goliath', 'hs-129', 'spitfire-lowpoly', 'spitfire-graphix', 'bf-109-lowpoly',
  'b-25-lowpoly'])

/** Whether the catalogue shows a pool's model of an `[id, …]` entry. */
export const inCatalog = ([id]) => !outOfWar.has(id)
