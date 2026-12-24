/** Saves `url` as a file named `name`, as the browser saves a download. */
function save(url, name) {
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
}

/**
 * Saves a PNG of the stage's view as it is now, only its middle between the windows beside it, from `left` to `right`
 * on the page, where the block stands (owner); the whole view if they leave no room between them.
 */
export function savePicture(stage, name, { left, right }) {
  const view = stage.snapshot(), place = stage.canvas.getBoundingClientRect()
  const scale = view.width / place.width
  const from = Math.max(0, Math.round((left - place.left) * scale))
  const to = Math.min(view.width, Math.round((right - place.left) * scale))
  if (to <= from) return save(view.toDataURL('image/png'), `${name}.png`)
  const picture = Object.assign(document.createElement('canvas'), { width: to - from, height: view.height })
  picture.getContext('2d').drawImage(view, from, 0, to - from, view.height, 0, 0, to - from, view.height)
  save(picture.toDataURL('image/png'), `${name}.png`)
}

let recorder = null
// the last saved video stays in memory until the next one, as the browser may still be reading it
let savedVideo = null

export const isRecording = () => Boolean(recorder)

// MP4 with H.264 first, as X (Twitter) takes no WebM; WebM where the browser records no MP4 (owner)
const videoFormats = [
  { mimeType: 'video/mp4;codecs=avc1.42E01E', extension: 'mp4' },
  { mimeType: 'video/mp4', extension: 'mp4' },
  { mimeType: 'video/webm', extension: 'webm' },
]

/** The first video format the browser records, by `isSupported` (MediaRecorder.isTypeSupported). */
export const videoFormat = isSupported => videoFormats.find(format => isSupported(format.mimeType)) ?? videoFormats.at(-1)

/** Starts recording the stage's view, as MP4 where the browser can, or stops and saves the recording. */
export function toggleVideo(stage, name) {
  if (recorder) {
    recorder.stop()
    recorder = null
    return
  }
  const parts = [], { mimeType, extension } = videoFormat(type => MediaRecorder.isTypeSupported(type))
  recorder = new MediaRecorder(stage.canvas.captureStream(30), { mimeType })
  recorder.ondataavailable = event => parts.push(event.data)
  recorder.onstop = () => {
    if (savedVideo) URL.revokeObjectURL(savedVideo)
    savedVideo = URL.createObjectURL(new Blob(parts, { type: mimeType }))
    save(savedVideo, `${name}.${extension}`)
  }
  recorder.start()
}
