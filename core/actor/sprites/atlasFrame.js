/** Source cell inside a uniform atlas, excluding its transparent gutter. */
export default function atlasFrame(width, height, column, row, gutter = 0) {
  return [column * (width + 2 * gutter) + gutter, row * (height + 2 * gutter) + gutter, width, height]
}

/** Seconds a timed clip lasts. */
export const clipSeconds = clip => clip.ms.reduce((sum, ms) => sum + ms, 0) / 1000

/** Samples the same timed clip for a canvas view or a billboard texture. */
export function sampleArtClip(clip, seconds, reverse = false) {
  const duration = clip.ms.reduce((sum, ms) => sum + ms, 0)
  const elapsed = Math.max(0, seconds * 1000)
  const time = clip.loop ? elapsed % duration : Math.min(elapsed, duration)
  let end = 0, frame = clip.ms.length - 1
  for (let i = 0; i < clip.ms.length; i++) {
    end += clip.ms[i]
    if (time < end) {
      frame = i
      break
    }
  }
  const index = reverse ? clip.ms.length - 1 - frame : frame
  return { row: clip.row || 0, frame: clip.frameColumns?.[index] ?? index }
}
