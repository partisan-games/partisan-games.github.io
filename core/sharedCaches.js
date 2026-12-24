/**
 * The caches the games of a page share, as the prepared models and the decoded sounds, told when a game opens and when
 * it has asked for all it needs to start, so that each forgets what no game uses any more. Kept apart from them, so a
 * 2D game imports no 3D code to tell them.
 */
const caches = new Set()

/** `cache` is told of the games: `opening()` before one asks for anything, `opened()` once it has. */
export const shareCache = cache => caches.add(cache)

export const gameOpening = gameAssets => caches.forEach(cache => cache.opening?.(gameAssets))

export const gameOpened = () => caches.forEach(cache => cache.opened?.())

export const gameClosing = () => caches.forEach(cache => cache.closing?.())
