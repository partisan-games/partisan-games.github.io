/**
 * The sounds of the station and the forest, none of them placed in the world, so they play in the opening picture too:
 * wind through the firs all the way, birds until the fight, and the late fighter's steps on the gravel.
 */
export const stationSounds = {
  wind: 'wind.mp3', birds: 'birds-forest.mp3',
  steps: Array.from({ length: 12 }, (_, i) => `footstep-gravel-${String(i + 1).padStart(2, '0')}.mp3`),
}
