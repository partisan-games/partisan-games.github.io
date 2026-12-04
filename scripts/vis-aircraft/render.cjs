// node render.cjs in.svg out.png width — renders one drawing on white, in a single headless browser
const { chromium } = require('playwright')
const { readFileSync } = require('node:fs')

;(async() => {
  const [file, out, width] = process.argv.slice(2)
  const browser = await chromium.launch({ args: ['--renderer-process-limit=1'] })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: +width, height: 800 } })
    let svg = readFileSync(file, 'utf8').replace(/^[\s\S]*?<svg/, '<svg')
    const root = svg.match(/<svg\b[^>]*>/)[0]
    if (!/viewBox/.test(root)) {
      const size = name => parseFloat(root.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`))[1])
      svg = svg.replace('<svg', `<svg viewBox="0 0 ${size('width')} ${size('height')}"`)
    }
    await page.setContent(`<div id="render-root" style="display:inline-block;background:#fff;width:${width}px">${svg}</div><style>body{margin:0}#render-root svg{width:100%;height:auto;display:block}</style>`)
    await page.locator('#render-root').screenshot({ path: out })
  } finally {
    await browser.close()
  }
})()
