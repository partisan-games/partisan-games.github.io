export default {
  volume: .4
}

/** Where the files are; code adds the path inside each folder. */
export const assets = {
  images: '/assets/images/',
  textures: '/assets/images/textures/',
  models: '/assets/models/',
  terrain: '/assets/terrain/',
  sounds: '/assets/sounds/',
}

export const isDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1'

export const isTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 0

export const hasMouse = window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches

/** A phone or a tablet: a touch screen without a mouse, which games draw lighter (owner, 2026-12-06). */
export const isHandheld = isTouchScreen && !hasMouse
