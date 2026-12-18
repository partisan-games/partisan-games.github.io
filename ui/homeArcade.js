import Arcade from './Arcade.js'

/**
 * The cabinets and the pocket of tokens of the home page. The page loads this small module on its own, ahead of the
 * games, so the pocket shows as soon as the page is read; the router takes the same one.
 */
export const arcade = new Arcade()

// the links to the development pages and the trial levels show only on the local server
if (arcade.isLocal) for (const hidden of document.querySelectorAll('[data-dev]')) hidden.removeAttribute('hidden')

let preview

function stopPreview() {
  if (!preview) return
  const { button, video } = preview
  preview = undefined
  button.setAttribute('aria-pressed', 'false')
  video.pause()
  video.removeAttribute('src')
  video.load()
  video.remove()
}

function togglePreview(button) {
  const wasPlaying = preview?.button === button
  stopPreview()
  if (wasPlaying) return

  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.hidden = true
  video.setAttribute('aria-hidden', 'true')
  video.src = button.dataset.preview
  button.before(video)
  button.setAttribute('aria-pressed', 'true')
  preview = { button, video }

  const stopIfCurrent = () => {
    if (preview?.video === video) stopPreview()
  }
  video.addEventListener('ended', stopIfCurrent, { once: true })
  video.play().then(() => {
    if (preview?.video === video) video.hidden = false
  }).catch(stopIfCurrent)
}

for (const button of document.querySelectorAll('.arcade-watch[data-preview]')) {
  button.hidden = false
  button.addEventListener('click', () => togglePreview(button))
}

window.addEventListener('hashchange', stopPreview)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPreview()
})
