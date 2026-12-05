/** Saves `url` as a file named `name`, as the browser saves a download. */
function save(url, name) {
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
}

/** Saves a PNG of the stage's view as it is now, without the windows beside it. */
export function savePicture(stage, name) {
  save(stage.snapshot(), `${name}.png`)
}

let recorder = null
// the last saved video stays in memory until the next one, as the browser may still be reading it
let savedVideo = null

export const isRecording = () => Boolean(recorder)

/** Starts recording the stage's view as WebM, or stops and saves the recording. */
export function toggleVideo(stage, name) {
  if (recorder) {
    recorder.stop()
    recorder = null
    return
  }
  const parts = []
  recorder = new MediaRecorder(stage.canvas.captureStream(30), { mimeType: 'video/webm' })
  recorder.ondataavailable = event => parts.push(event.data)
  recorder.onstop = () => {
    if (savedVideo) URL.revokeObjectURL(savedVideo)
    savedVideo = URL.createObjectURL(new Blob(parts, { type: 'video/webm' }))
    save(savedVideo, `${name}.webm`)
  }
  recorder.start()
}
