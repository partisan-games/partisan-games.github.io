/**
 * Per-frame values in the games, such as thrust and friction, are tuned at this frame rate:
 * the games were made on a machine that ran at 30 frames per second. A game tuned on a faster
 * screen names its own rate (vis: 60).
 */
export const FPS = 30

/** The frames a second a phone or a tablet draws at most, enough for the games and lighter (owner, 2026-12-06). */
export const HANDHELD_FPS = 30

/** How many frames at `fps` a frame of length dt is worth. */
export const frames = (dt, fps = FPS) => dt * fps

export const origins = Object.freeze({
  center: 'CENTAR',
  topLeft: 'GORE_LEVO',
  bottomRight: 'DOLE_DESNO',
})

/** CSS skies a 3D view shows behind its transparent canvas. */
export const skyGradients = {
  light: 'linear-gradient(to bottom, #94c5f8 1%, #a6e6ff 70%, #b1b5ea 100%)',
  deepBlue: 'linear-gradient(180deg, #0B3D91 0%, #000000 100%)',
  dusk: 'linear-gradient(to bottom, #ff8a00 0%, yellow 100%)',
  night: 'linear-gradient(to bottom, #020111 70%, #191621 100%)',
}

/** Seconds between the player's death and the defeat screen, so the player sees what was destroyed. */
export const deathScreenDelay = 1.5
