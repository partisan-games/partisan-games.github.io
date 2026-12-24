# Bočno rastinje i mirnije tlo Krupnja

Mokra trava i zemlja, dva uspravna listopadna drveta i žbun za bočni prikaz [Krupnja](../../../../scenes/krupanj/README.md), dostupni i u katalogu. Drveće je precrtano ugrađenim imagegen alatom uz postojeći `nature/drvece/shumarak-01.png` kao uzor prirodnih proporcija; zelenilo početkom septembra i boje predstavljaju likovno tumačenje. Tlo je generisano po tekstualnom zahtevu. PNG je crtež, WebP završni lossless izvoz. Postojeća frontalna kućica je odgovarajući bočni art.

## Zahtevi generatoru

````text
One production pixel-art terrain atlas, 1024x512 landscape, two adjacent square 512x512 texture tiles with NO separator or labels. LEFT tile: quiet damp grassy clearing viewed straight DOWN, broad connected muted medium green (#728260, #6a7b59) shapes and just 5-7 small grouped grass tufts; mostly calm continuous green, no individual blades all over, no speckles, dots or high-contrast outlines. RIGHT tile: damp trampled earth straight DOWN, muted olive-brown (#776b52, #6c614c), a few large soft-edged but pixel-stepped mud patches with sparse flat stones, no pebbles everywhere. Both tile seamlessly on all four edges, same value and contrast. Realistic restrained serious WW2 pixel-art style, not cute or photorealistic. 12 colors total, flat solid colors with no gradients, no vignette, no mottled fine texture, no grid, no text, no objects, no trees or shadows. Crisp uniform 4px pixel clusters, no antialiasing or dither. Source art for a rainy night game; paint readable midtones, nighttime lighting is applied separately.
````

````text
One transparent sprite atlas for a SIDE-VIEW WW2 pixel-art game, 1536x1024, three equal vertical cells 512x1024, no grid or labels. Camera is HORIZONTAL FROM THE SIDE, exactly like a side-scrolling game, NOT overhead or isometric. Left cell: mature oak tree, broad irregular GREEN canopy above a visible brown trunk and branching limbs, entire tree within x30..482 y70..960, roots meet horizontal ground at y960. Middle cell: slightly narrower hornbeam tree, green leafy canopy, visible branching brown trunk, within x542..994 y110..960. Right cell: low green hazel shrub within x1054..1506 y620..960, several visible short stems at base. Early September western Serbia, living muted green leaves, NO autumn yellow. Match the supplied existing tree grouping's natural adult proportions but redraw much simpler, like a quiet realistic pixel-art game background: 16 earthy olive-green/brown colors, connected broad leaf/shadow clusters, only selected leaf edges, crisp uniform 4px pixel clusters. Upper-left lighting. No photographic fine foliage texture, no speckles, no gradients, glow, dithering or antialiasing. Transparent outside silhouettes, hard opaque edges, no ground strip, sky, people, vehicles, text or cast shadows. These are upright trees seen from the side, with clearly visible TRUNKS underneath the canopy.
````


