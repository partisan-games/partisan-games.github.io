// Stop hook: sends Claude's last reply back when it holds a catalogue link that the catalogue does not have.
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
if (input.stop_hook_active || !input.transcript_path) process.exit(0)

const entries = readFileSync(input.transcript_path, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
const isPrompt = e => e.type === 'user' && !e.isMeta && [].concat(e.message?.content).some(c => typeof c === 'string' || c?.type === 'text')
const start = entries.findLastIndex(isPrompt)
const reply = entries.slice(start + 1).filter(e => e.type === 'assistant')
  .flatMap(e => [].concat(e.message?.content)).filter(c => c?.type === 'text').map(c => c.text).join('\n')

const linked = [...reply.matchAll(/localhost:8080\/pages\/catalog\.html#([^\s)\]>"'`]+)/g)].map(m => decodeURI(m[1]))
if (!linked.length) process.exit(0)

const listing = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', '--import', './tests/unit/setup/register.js', 'scripts/catalog-address.js'],
  { cwd: input.cwd || process.cwd(), encoding: 'utf8' })
if (listing.status !== 0) process.exit(0)
const known = new Set([...listing.stdout.matchAll(/catalog\.html#(\S+)/g)].map(m => decodeURI(m[1])))
const wrong = [...new Set(linked)].filter(address => !known.has(address))
if (wrong.length) console.log(JSON.stringify({
  decision: 'block',
  reason: `Ovi katalog linkovi ne postoje: ${wrong.map(a => '#' + a).join(', ')}. Izračunaj ih sa npm run catalog-address -- <deo imena> i ispravi odgovor.`,
}))
