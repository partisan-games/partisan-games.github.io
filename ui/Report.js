import Sound from '/core/io/audio/SoundSource.js'
import { readSetting, saveSetting } from './settings.js'
import { uiTexts } from './texts.js'

const css = /* css */`
  @font-face {
    font-family: "1942 Report";
    src: url("/assets/fonts/1942.ttf");
    font-display: swap;
  }

  /* a window with a report takes the same share of every screen as on a laptop, where it reads well, but never so
     much of its height that it would not fit (owner, 2026-11-30) */
  .central-screen:has(> .report) {
    width: clamp(var(--window-min-width), 21vw, 70vh);
    max-width: calc(100vw - var(--edge) * 2);
  }

  /* a report whose text starts a little higher, nearer the counter (owner) */
  .central-screen.raised-report {
    --report-top: 36%;
  }

  .report {
    background-color: #cccccc;
    background-image: url(/assets/images/ui/document.jpg);
    /* the whole paper, its frame too, in its own shape, which a longer text stretches down */
    background-size: 100% 100%;
    aspect-ratio: 717 / 632;
    /* as wide as its window, which the rest of the start screen sizes: its own text never widens it; the letters
       grow with it, so a line holds as many words on every screen */
    width: 100%;
    container-type: inline-size;
    position: relative;

    & p {
      color: #333;
      font-family: '1942 Report', Courier, monospace;
      font-size: max(16px, 5cqw);
      font-weight: bold;
      line-height: 1.2;
      margin: 0;
      /* below the counter at the top of the paper */
      padding: var(--report-top, 40%) 12% 6%;
      text-shadow: none;
    }

    & .report-word {
      display: inline-block;
      white-space: nowrap;
    }

    /* the typing sound on and off, in the paper's top right corner, out of the way of its text */
    & .report-sound {
      position: absolute;
      top: 4%;
      right: 4%;
      background: none;
      border: none;
      padding: 0;
      margin: 2px;
      font-size: max(16px, 5cqw);
      line-height: 1;
      cursor: pointer;
      opacity: .7;
    }
  }

  /* on a phone lying sideways the paper stands on the left, as high as the screen, and the goal, the choices and the
     buttons on the right, so the whole window fits without scrolling, with smaller letters on the paper (owner) */
  @media (max-height: 500px) and (orientation: landscape) {
    .central-screen:has(> .report) {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      /* the paper's height goes to the last row, so the right column stands packed at the top */
      grid-template-rows: repeat(11, auto) 1fr;
      align-items: start;
      width: min(720px, calc(100vw - var(--edge) * 2));
      /* the columns no farther apart than the window's edges from them (owner) */
      gap: 0 var(--padding);

      > :not(.report) {
        grid-column: 2;
        margin-block: 0 var(--spacing);
      }
    }

    .report {
      /* more rows than a start screen has, so the paper spans them all */
      grid-row: 1 / span 12;
      grid-column: 1;
      /* the window's height less its padding and frame, so the window does not scroll */
      height: calc(100dvh - var(--edge) * 2 - var(--padding) * 2 - var(--border-width) * 2);
      aspect-ratio: auto;
      overflow-y: auto;

      & p {
        font-size: 12px;
      }
    }
  }
`

// one stylesheet for the whole page, shared by every start screen report
const style = document.createElement('style')
style.textContent = css

function createHtml(container) {
  const div = document.createElement('div')
  div.className = 'report'

  container.prepend(div)

  const p = document.createElement('p')
  div.appendChild(p)
  return p
}

/** The saved choice of the player to hear no typing of the reports, in every game (owner). */
const mutedKey = 'reportMuted'

/** The most characters of a report: a longer one stretches its paper down and the start screen grows too tall (owner). */
export const maxReportLength = 188

export default class Report {
  constructor({ text = 'Destroy all enemy aircraft.', containerId, container = document.getElementById(containerId) } = {}) {
    if (!container) throw new Error('Report requires its start-screen container')
    this.i = 0
    this.intervalId
    this.text = text
    this.containerId = containerId
    this.p = createHtml(container)
    this.characters = []

    for (const segment of text.match(/\s+|\S+/g) || []) {
      if (/^\s+$/.test(segment)) {
        for (const character of segment) {
          this.p.append(character === '\n' ? document.createElement('br') : document.createTextNode(character))
          this.characters.push(null)
        }
        continue
      }

      const word = document.createElement('span')
      word.className = 'report-word'
      for (const character of segment) {
        const letter = document.createElement('span')
        letter.textContent = character
        letter.style.visibility = 'hidden'
        word.appendChild(letter)
        this.characters.push(letter)
      }
      this.p.appendChild(word)
    }

    if (!style.isConnected) document.head.appendChild(style)

    this.muted = readSetting(mutedKey) === true
    this.audio = new Sound('typing.mp3', { stream: true, profile: 'ui', beforeStart: true, autoplay: !this.muted })
    this.sounds = [this.audio]
    this.soundButton = document.createElement('button')
    this.soundButton.className = 'report-sound'
    this.soundButton.addEventListener('click', this.toggleSound)
    this.p.before(this.soundButton)
    this.showSound()
    this.init()
  }

  showSound() {
    this.soundButton.textContent = this.muted ? '🔇' : '🔊'
    this.soundButton.title = this.muted ? uiTexts.reportSoundOn : uiTexts.reportSoundOff
    this.soundButton.setAttribute('aria-label', this.soundButton.title)
  }

  toggleSound = () => {
    this.muted = !this.muted
    saveSetting(mutedKey, this.muted)
    this.showSound()
    if (this.muted) this.audio.stop()
    else if (this.typing) this.audio.play()
  }

  init() {
    if (this.intervalId) return
    this.typing = true
    this.intervalId = setInterval(this.typeNext, 80)
    // The scene attaches the optional typing track; no media is created outside its audio session.
  }

  typeNext = () => {
    const letter = this.characters[this.i++]
    if (letter) letter.style.visibility = 'visible'
    // a report shorter than its text, as on a phone, follows the typing
    const report = this.p.parentNode
    report.scrollTop = report.scrollHeight
    if (this.i >= this.characters.length) this.stop()
  }

  stop() {
    this.typing = false
    this.audio.stop()
    clearInterval(this.intervalId)
  }
}
