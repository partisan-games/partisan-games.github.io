import * as franjoKluz from './franjoKluz.js'
import * as uprising from './uprising.js'
import * as syrmianFront from './syrmianFront.js'
import * as vis from './vis.js'
import * as trieste from './trieste.js'
import * as solta from './solta.js'
import * as krupanj from './krupanj.js'
import { scenery } from './scenery.js'
import * as neretva from './neretva.js'
import * as cetnici from './cetnici.js'
import * as belgrade from './belgrade.js'
import * as characters3d from './characters3d.js'
import * as objects3d from './objects3d.js'
import * as partisans from './partisans.js'
import * as props3d from './props3d.js'
import * as ostrelj from './ostrelj.js'
import * as drvar from './drvar.js'
import * as advance from './advance.js'
import * as vehicles3d from './vehicles3d.js'
import * as renderedSoldiers from './renderedSoldiers.js'
import { withSubgroups } from '../catalog.js'

/**
 * The 2D soldiers and planes of a game, drawn from the `view` all games of that view share: from the side, from the
 * front or from above; a story that says its own view keeps it.
 */
const seen = (view, stories) => stories.map(story => ({ view, ...story }))

/**
 * The kinds of blocks, each with its stories. A story is one block alone on the stage: `create(stage)` puts it there
 * and gives it back; `block` is the module it comes from; `game` is where the world uses it; `stage` is the stage
 * class it needs, the 2D one by default, and `pxPerMeter` how large it draws a block in metres: the natural scale of its view, from `scales.js`. Its `subgroup`
 * names its sort within its group, as tanks among vehicles.
 */
export default withSubgroups([
  { id: 'vojnici', title: 'Vojnici', stories: [
    ...franjoKluz.soldiers, ...uprising.soldiers, ...krupanj.soldiers, ...neretva.soldiers, ...cetnici.soldiers,
    ...belgrade.soldiers, ...partisans.soldiers, ...drvar.soldiers, ...advance.soldiers, ...renderedSoldiers.soldiers,
  ].map(story => ({ ...story, view: story.art.view })) },
  { id: 'vozila', title: 'Vozila', stories: [...syrmianFront.vehicles, ...franjoKluz.vehicles, ...trieste.vehicles, ...characters3d.vehicles, ...advance.vehicles, ...vehicles3d.vehicles] },
  { id: 'avioni', title: 'Avioni', stories: [...seen('side', franjoKluz.aircraft), ...seen('side', uprising.aircraft),
    ...seen('top', vis.aircraft), ...seen('side', drvar.aircraft), ...seen('side', trieste.aircraft)] },
  { id: 'brodovi', title: 'Brodovi', stories: [...solta.boats] },
  { id: 'artiljerija', title: 'Artiljerija', stories: [...franjoKluz.artillery, ...uprising.artillery, ...trieste.artillery, ...solta.artillery] },
  { id: 'scenografija', title: 'Scenografija', stories: scenery },
  { id: 'drugi-svetski-rat-3d', title: '3D Drugi svetski rat', stories: [...characters3d.ww2, ...ostrelj.soldiers] },
  { id: 'letelice-3d', title: '3D letelice', stories: [...objects3d.aircraft, ...drvar.aircraft3d] },
  { id: 'artiljerija-3d', title: '3D artiljerija', stories: [...objects3d.artillery, ...ostrelj.artillery] },
  { id: 'scenografija-3d', title: '3D scenografija', stories: [...props3d.props, ...objects3d.towers] },
])
