import { isHandheld } from '/config.js'

let manifestRequest

async function readManifest() {
  const response = await fetch('/assets/phone.json')
  if (!response.ok) throw new Error('Phone assets are unavailable')
  return response.json()
}

/** A scene keeps its choice of sizes until it is opened again. */
export async function gameAssetContext({
  handheld = isHandheld, width = window.innerWidth, height = window.innerHeight, manifest,
} = {}) {
  if (!handheld) return null
  const entries = await (manifest ?? (manifestRequest ??= readManifest().catch(() => {
    // A later scene may retry after a network failure.
    manifestRequest = undefined
    return null
  }))).catch(() => null)
  // Games lay out the sideways view even while asking an upright player to turn the device.
  return entries ? { width: Math.max(width, height), height: Math.min(width, height), entries } : null
}

/** Source dimensions stay available to callers whose coordinates are in source pixels. */
export function assetVariant(path, gameAssets, size) {
  if (!gameAssets?.entries || !size) return null
  const { width = 0, height = 0, minScale = 1, ratio = 0 } = size
  if (!(width > 0 || height > 0 || ratio > 0)) return null
  const match = /^(\/assets\/[^?#]+)(.*)$/.exec(path)
  if (!match) return null
  const [, key, suffix] = match
  const entry = gameAssets.entries[key]
  const variant = entry?.variants.find(item => item.width >= Math.max(width * minScale, (entry.width ?? 0) * ratio) &&
    item.height >= Math.max(height * minScale, (entry.height ?? 0) * ratio))
  return variant ? { ...variant, url: variant.path + suffix, sourceWidth: entry.width, sourceHeight: entry.height } : null
}

export function assetUrl(path, gameAssets, size) {
  return assetVariant(path, gameAssets, size)?.url ?? path
}
