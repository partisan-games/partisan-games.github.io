/** Imported first in a test, makes the page's device a laptop with a touch screen and a mouse before config.js reads it. */
Object.defineProperty(navigator, 'maxTouchPoints', { value: 10, configurable: true })
const matchMedia = window.matchMedia.bind(window)
window.matchMedia = query => query.includes('hover') ? { matches: true, media: query } : matchMedia(query)
