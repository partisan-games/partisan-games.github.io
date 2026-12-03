/**
 * `looks`, by their names, in which a game that asks for a look no longer there gets the look named `fallback`, the
 * default: a look dropped from the catalog falls back to the default in the games too (owner, 2026-12-03).
 */
export default function withDefaultLook(looks, fallback) {
  if (!Object.hasOwn(looks, fallback)) throw new Error(`No default look ${fallback}`)
  return new Proxy(looks, {
    get: (target, name) => typeof name === 'symbol' || name in target ? target[name] : target[fallback],
  })
}
