# Pramenovi dima

Nacrtan ciklus jednog nepravilnog pramena dima, generisan ugrađenim imagegen alatom po tekstualnom zahtevu i pripremljen u četiri sive boje sa providnom pozadinom. Katalog prikazuje klip, a [prikaz bojišta](../../../../../scenes/syrmian-front/BattleBackground.js) koristi ga za žarišta Ustanka i Sremskog fronta. Vetar i pomeranje pripadaju prikazu igre, a ovaj atlas daje nacrtane faze.

## Zahtevi generatoru

````text
One production sprite sheet for a serious realistic pixel-art WW2 game: animation of a SINGLE ragged smoke puff evolving and dissipating, eight distinct frames, 4 columns x2 rows, each256x256, whole1024x512. Actual transparent background throughout unused pixels; no cell borders, text, labels or grid. Frame order left-to-right top-to-bottom. Same centered anchor128,128 in each cell: small dense puff at first, irregular rising and spreading layered wisps in middle, thinner lighter separated wisps at end. Every silhouette comfortably inside cell with at least24px clear margins. Shape is ragged stretched smoke, NOT round balls, stacked circles, cartoon cloud or tall chimney column. Only four opaque muted cool grey colors (#555653,#73756e,#93968b,#b2b5a9), broad flat hard-edged pixel clusters, upper-left light. No gradients, glow, soft shadows, alpha haze, antialiasing or dithering. Alpha0 outside solid smoke clusters, alpha255 inside. No orange, flames, sparks, buildings or people. Engine handles drift and size: all eight frames stay centered, no sideways travel across cells. Quiet restrained contrast so smoke does not overpower small soldiers/tanks.
````


