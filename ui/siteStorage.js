/**
 * The browser's storage, or this page's memory for what it refuses to keep, as a private window, a full or blocked
 * storage does: the game goes on, and what it saved lasts until the page closes (owner).
 */
export function createSiteStorage(open = () => globalThis.localStorage) {
  const kept = new Map()
  return {
    getItem(key) {
      if (kept.has(key)) return kept.get(key)
      try {
        return open().getItem(key)
      } catch {
        return null
      }
    },
    setItem(key, value) {
      try {
        open().setItem(key, value)
        kept.delete(key)
      } catch {
        kept.set(key, String(value))
      }
    },
  }
}

export default createSiteStorage()
