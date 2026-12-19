# Partisan Games: notes for agents

Small 2D and 3D browser games in plain ES modules, no build step. `index.html` maps `three` to `/libs/three/` and every import is root-relative (`/core/...`). `libs/` is vendored: do not edit it. Where knowledge lives: [docs/DOCS.md](../docs/DOCS.md); architecture: [docs/ARHITEKTURA.md](../docs/ARHITEKTURA.md). Checks and test setup: [docs/TESTING.md](../docs/TESTING.md).

## Game lifecycle facts that caused most bugs

- Switching games changes `location.hash` without a page reload (`scenes/main.js`, `scenes/SceneManager.js`). Whatever a scene or its objects add to `document`, `window`, `body` or the shared `#canvas-3d` canvas must be removed in `end()`, or it lives on in the next game.
- `init()` is async. A newer start can end a scene while its `init` still runs; `SceneManager` ends it again when `init` finishes. Async click handlers in scenes must check `this.ui.ended` after each `await` and guard against a second click.
- The game loop keeps running after victory or defeat: `finish()` only stops game time. Scenes check end conditions every frame, so `Scene.defeat`/`victory` keep the first result and `UI.showMessage` stays silent while any central screen (`ui.screen`: start, pause, end) is shown. Scenes call `this.defeat`/`this.victory`, and `this.lose` when the player is killed or wrecked, so the game runs on `deathScreenDelay` and the wreck is seen before the defeat; `ui.showDefeatScreen`/`showVictoryScreen` only draw the screen and are for `Scene`.
- Central screens are shown on events (`UI.showScreen`/`hideScreen`); the loop only redraws `sceneUI`. Delayed game actions use `after()` of `this.session.gameplay` (stops at the result) or `this.session.presentation` (plays on after it), or of a 3D actor's own `clock`, so they wait in a pause and die with the game; ESLint forbids browser timers and wall-clock time in game code.
- Per-frame values need `dt`; a value per frame changes with the screen's refresh rate.
- Anything a module adds to `document`, `window` or `head` must be removable: keep the handler in a field (not an inline arrow) so `end()` can remove it, and add page-wide styles once. `tests/smoke/leaks.spec.js` catches what grows across game switches.
- Three.js `AnimationMixer` reports `finished` and `loop` for every action, including the one fading out; listeners must check `e.action`.

## Working rules

- Before building anything, search the project for what already does it, such as a value the catalogue already shows or a function that already counts it, and use that instead of writing a second way (owner).
- Lessons and rules go into the project's docs and skills in this repository, never into an agent's private memory (owner).
- Files are deleted to the Recycle Bin with `powershell -NoProfile -File .claude/recycle.ps1 <path>...`, the one delete the project's permissions allow; any other delete command is refused.
- A reported look bug is first investigated in the code (owner); the browser and catalog shots come after, once the owner approves them, and a cause is reported only as found in the code or seen in shots, never guessed ([visual-bug skill](../.agents/skills/visual-bug/SKILL.md)).
- Styles, the audio mix, keys, asset paths, the frame-rate unit (30 fps; vis 60) and the texts a game shows the player each have one source: `ui/styles.js`, `core/io/audio/audioProfiles.js`, `core/io/keys.js`, `config.assets`, `core/constants.js`, `scenes/texts.js`. Read from there instead of writing the value again; `/pages/texts.html` lists the texts.
- New and renamed identifiers are in English; existing Serbian names (mostly in game code) stay until a change renames them. Rename instead of adding an alias.
- `core/`, `core3d/` and `ui/` are shared by all games: a change there needs a unit test. `npm run verify` precedes a commit when the owner asks for it ([DOCS](../docs/DOCS.md#rad-agenata), [commit-prep](../.agents/skills/commit-prep/SKILL.md)) and includes `npm run smoke`; outside it smoke runs only on the owner's approval.
- Tests are a cost, not only a safety net: each one is code to maintain, time to run and machine load, and it fails on intended changes. Add or keep a test only when its benefit outweighs that cost: it checks behavior a player or another module relies on, not markup, class lists or exact text recorded at one moment. A test that mostly needs updating after intended changes and rarely catches a real bug gets removed.
- A bug fix needs a test that fails without the fix; it is proven in commit preparation or with the owner's approval, as the [commit-prep skill](../.agents/skills/commit-prep/SKILL.md) does it.
- A gameplay change (speeds, timings, goals, damage, placement) is finished only with the tests that cover it updated in the same pass: find them with `grep` on the changed names and run the whole level's tests, not a chosen few (owner).
- Every mention of a model or game in a reply carries its link on the owner's server ([how](../docs/KATALOG.md#pominjanje-likova-u-razgovoru)), again each time, never "the links sent earlier": the owner keeps no list. Give a link only once the work is ready for the owner's check, never while it is in progress (owner).
- When the owner approves a browser ([DOCS](../docs/DOCS.md#rad-agenata)), inspect a running game or story with `npm run probe -- <scene | catalog/address> [steps]` (keys, mouse, clicks, `eval:` on `window.sceneManager.instance.scene`, `shot`), instead of writing a throwaway Playwright script; it stops its own server.
