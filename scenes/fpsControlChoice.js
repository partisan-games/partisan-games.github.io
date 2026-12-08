import { hasMouse, isTouchScreen } from '/config.js'
import { texts } from '/scenes/texts.js'

export default function fpsControlChoice() {
  if (!isTouchScreen || !hasMouse || typeof document.body.requestPointerLock !== 'function') return null
  return { ...texts.fpsControls, default: 'mouse' }
}
