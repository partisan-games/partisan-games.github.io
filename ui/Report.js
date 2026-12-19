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

  .report {
    background-color: #cccccc;
    aspect-ratio: 717 / 632;
    /* as wide as its window, which the rest of the start screen sizes: its own text never widens it; the letters
       grow with it, so a line holds as many words on every screen */
    width: 100%;
    container-type: inline-size;
    position: relative;
    isolation: isolate;
    /* the paper's top edge cut off, so the counter stands near the top (owner) */
    overflow: clip;

    /* the paper in pieces of its picture: a longer or higher paper stretches only its blank middle down, so the counter
       at its top keeps its shape and the text, which starts below the counter by the paper's width, never runs over it */
    &::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -1;
      border-style: solid;
      border-width: calc(250cqw / 7.17) calc(40cqw / 7.17) calc(40cqw / 7.17);
      /* under the pieces of the picture the colours of their own: where two pieces meet at a part of a pixel, the dark
         bands at the sides show no light line through them */
      background: linear-gradient(#cccccc, #cccccc) padding-box, #000;
      border-image: url(/assets/images/ui/document.jpg) 250 40 40 fill stretch;
      /* past the paper's top and its bottom, so neither the dark band above nor the one below it shows (owner); drawn
         out there, not placed, so a paper that scrolls on a phone gets no scroll from it */
      border-image-outset: 10cqw 0 calc(30cqw / 7.17);
    }

    & p {
      /* nearly black ink, as on a typed report of the war (owner) */
      color: #161616;
      font-family: '1942 Report', Courier, monospace;
      font-size: max(16px, 5cqw);
      /* the font has no bold of its own, and a bold the browser makes up smears it (owner) */
      font-weight: normal;
      line-height: 1.2;
      margin: 0;
      /* below the counter, at the same place in every report (owner) */
      padding: 30% 12% 6%;
      text-shadow: none;
    }

    & .report-word {
      display: inline-block;
      white-space: nowrap;
    }

    /* each letter comes at its own time, set before the typing starts: an animation of opacity runs off the page's
       script, so the typing stays smooth while a game loads behind the report (owner) */
    & .report-letter {
      opacity: 0;
      animation: report-type 1ms forwards;
    }

    /* the time and place, bold and underlined as the heading of an order (owner): struck twice a little apart, as a
       typewriter makes bold, since a bold the browser makes up smears the font */
    & .report-title {
      text-shadow: .06em 0 0 #161616;
    }

    /* its line under it, one unbroken line across the spaces too, drawn letter by letter once the heading is typed (owner) */
    & .report-underlined {
      position: relative;

      &::after {
        content: '';
        position: absolute;
        inset: auto 0 0;
        height: .08em;
        background: currentColor;
        opacity: 0;
        animation: report-type 1ms var(--underline-at) forwards;
      }
    }

    /* the typing sound on and off, in the paper's top right corner, out of the way of its text */
    & .report-sound {
      position: absolute;
      /* as far from the paper's top edge as from its right one, inside the dark frame of the picture's side (owner) */
      top: 1.5cqw;
      right: calc(1.5cqw + 35cqw / 7.17);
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

  @keyframes report-type {
    to {
      opacity: 1;
    }
  }

  /* the box around the rest of a start screen leaves its window's layout as it was */
  .report-beside {
    display: contents;
  }

  /* on a phone lying sideways the paper stands on the left, as high as the screen, and the goal, the choices and the
     buttons on the right, so the whole window fits without scrolling, with smaller letters on the paper (owner) */
  @media (max-height: 500px) and (orientation: landscape) {
    .central-screen:has(> .report) {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: center;
      width: min(720px, calc(100vw - var(--edge) * 2));
      /* the columns no farther apart than the window's edges from them (owner) */
      gap: var(--padding);
    }

    /* the goal, the choices and the buttons together beside the paper, in the middle of its height */
    .report-beside {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing);
      min-width: 0;

      > * {
        margin-block: 0;
      }

      /* a title in one line, leaving its room to the pictures under it, and set apart from the goal above (owner) */
      > h2 {
        font-size: 16px;
        margin-top: 4px;
      }
    }

    .report {
      /* the window's height less its padding and frame, so the window does not scroll */
      height: calc(100dvh - var(--edge) * 2 - var(--padding) * 2 - var(--border-width) * 2);
      aspect-ratio: auto;
      overflow-y: auto;

      & p {
        font-size: 14px;
        /* right below the counter, as the small letters leave the paper room (owner) */
        padding-top: calc(20% + 4px);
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

  // the rest of the start screen in one box, which a phone lying sideways stands beside the paper
  const beside = document.createElement('div')
  beside.className = 'report-beside'
  beside.append(...container.childNodes)
  container.append(div, beside)

  const p = document.createElement('p')
  div.appendChild(p)
  return p
}

/** The saved choice of the player to hear no typing of the reports, in every game (owner). */
const mutedKey = 'reportMuted'

/** The most characters of a report: a longer one stretches its paper down and the start screen grows too tall (owner). */
export const maxReportLength = 188

/** The strokes of the line under the heading per letter typed: one key struck fast over and over (owner). */
const underlineStrokes = 2

/** Milliseconds between two letters of the typing. */
const letterTime = 80

export default class Report {
  constructor({ text = 'Destroy all enemy aircraft.', containerId, container = document.getElementById(containerId) } = {}) {
    if (!container) throw new Error('Report requires its start-screen container')
    this.timers = []
    this.text = text
    this.containerId = containerId
    this.p = createHtml(container)
    this.characters = []

    // the first line, the time and place, is the report's heading, underlined once it is typed, as on a typewriter
    let heading = text.includes('\n')
    const headingLetters = []
    for (const segment of text.match(/\s+|\S+/g) || []) {
      if (/^\s+$/.test(segment)) {
        if (heading && segment.includes('\n')) {
          heading = false
          this.characters.push(...headingLetters.map(letter => ({ underline: letter })))
        }
        // a space of the heading, so the line under it runs on unbroken
        if (heading) {
          const space = Object.assign(document.createElement('span'), { textContent: segment })
          this.p.append(space)
          headingLetters.push(space)
          this.characters.push(null)
          continue
        }
        for (const character of segment) {
          this.p.append(character === '\n' ? document.createElement('br') : document.createTextNode(character))
          this.characters.push(null)
        }
        continue
      }

      const word = document.createElement('span')
      word.className = heading ? 'report-word report-title' : 'report-word'
      for (const character of segment) {
        const letter = document.createElement('span')
        letter.textContent = character
        letter.className = 'report-letter'
        word.appendChild(letter)
        this.characters.push(letter)
        if (heading) headingLetters.push(letter)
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

  /**
   * Gives every letter, and every stroke of the line under the heading, its time at once; the browser shows them on
   * time by itself. Only the sound and the end wait for timers, which a loading game may hold up a little.
   * The scene attaches the optional typing track; no media is created outside its audio session.
   */
  init() {
    this.typing = true
    let step = 0
    let underline = null
    for (let i = 0; i < this.characters.length; step++) {
      const character = this.characters[i++]
      const at = step * letterTime
      if (character?.underline) {
        underline ??= { from: at }
        this.underline(character.underline, at)
        // the line under the heading, `underlineStrokes` at a time, its typing heard as fast; then the text at its pace
        for (let stroke = 1; stroke < underlineStrokes && this.characters[i]?.underline; stroke++)
          this.underline(this.characters[i++].underline, at)
        underline.to = at + letterTime
      } else if (character) character.style.animationDelay = `${at}ms`
    }
    this.duration = step * letterTime
    this.after(letterTime, this.follow)
    if (underline) {
      this.after(underline.from, () => {
        this.audio.pitch = underlineStrokes
      })
      this.after(underline.to, () => {
        this.audio.pitch = 1
      })
    }
    this.after(this.duration, () => this.stop())
  }

  underline(element, at) {
    element.classList.add('report-underlined')
    element.style.setProperty('--underline-at', `${at}ms`)
  }

  after(delay, action) {
    this.timers.push(setTimeout(action, delay))
  }

  /** A report shorter than its text, as on a phone, shows its end, where the typing goes. */
  follow = () => {
    const report = this.p.parentNode
    report.scrollTop = report.scrollHeight
  }

  stop() {
    this.typing = false
    this.audio.stop()
    for (const timer of this.timers) clearTimeout(timer)
    this.timers = []
  }
}
