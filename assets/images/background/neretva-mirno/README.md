# Mirniji snežni pejzaži Neretve

Dve borbene pozadine i zakloni sa zemljom i snegom uz osnovu za [Battle of the Neretva](../../../../scenes/neretva/README.md), precrtani ugrađenim imagegen alatom iz postojećih projektnih pozadina i zaklona. Sačuvani su široki snežni pojasevi i identitet pogleda prema dolini i mostu; prelazni crtež mosta i putanja prelaska nisu menjani. PNG je crtež, WebP završni lossless izvoz. Katalog prikazuje nove resurse i originale pozadina.

## Zahtevi generatoru

````text
Redraw this Neretva late-winter game background preserving its 1536x1024 composition, river far upper-right and snow footprint. Calm realistic pixel art: broad connected olive-brown field and large pale blue-grey snow sheets reaching bottom edge, distant limestone hills in 3 quiet layers. Preserve broad snow coverage and exposed soil between. Very sparse grass clusters and stones, no photographic speckles or fine texture. 24 colors, 3px pixel clusters, hard shapes, no gradients/dither/blur. Quiet solid cool grey-blue sky without clouds. No people, cover objects, trenches, weapons, vehicles, flags, fire, smoke, text or UI.
````

````text
Edit target1 Neretva Chetnik-stage late-winter game background. Style reference2 is the simplified German-stage background of same game. Redraw target1 with same calm realistic pixel art shapes and palette as reference2, preserving 1536x1024 framing, collapsed steel bridge at far upper-left and river gorge behind, the original land contours and broad irregular snow-sheet footprint reaching bottom edge. Bridge remains small distant structure in same position/angle, not rebuilt or redesigned. Large connected muted olive-brown grassy areas and pale cool snow, exposed soil between, only a handful of selected grass clusters and stones, no scattered tiny marks or fine texture. Distant hills as 3 broad low-contrast bluegrey layers, solid muted sky WITHOUT clouds, calm river. 24 colors, 3px logical pixel grid, hard opaque shapes, no gradients, blur, dithering or noise. No people, vehicles, flags, weapons, separate cover objects, fire, smoke, text or UI.
````

````text
Production game cover sprite atlas, two equal 512x768 cells side by side on fully TRANSPARENT background, total 1024x768, no labels/grid. Input1 existing empty trench cover; input2 existing stone pile cover; input3 target late-winter background palette. Redraw both covers in same restrained realistic pixel-art style and broad muted earthy/cool-snow colors as input3. LEFT CELL: front earth lip of shallow trench, central low semicircular firing notch OPEN and TRANSPARENT above lip; top lip begins around y360/768, soil face ends around y620/768, small thin irregular apron reaches y640/768. Dark soil only visible in face, a few large stone clods, sparse dead grass at outer corners, irregular white-blue snow caught on outer left/right earth shoulders and along base; no snow blocking firing opening. RIGHT CELL: low grey-brown limestone pile with open transparent space above; pile begins y400/768 ends y590/768, thin irregular snowy soil apron to y600/768. Only 5-7 interlocking broad rocks, few snow patches that blend into snowy field; no hard rectangular base. All pixels outside actual soil/stone/snow silhouettes are ALPHA ZERO, NO haze/glow/drop-shadow/black rectangle. Keep central shooting openings entirely empty for separately animated soldiers. 20-color palette, clean2px pixel clusters, very sparse detail, NO photographic texture, speckled noise, gradients, antialiasing. No people, weapons, helmets, objects, text or UI. Full cover width fits inside each cell with modest transparent margins.
````


