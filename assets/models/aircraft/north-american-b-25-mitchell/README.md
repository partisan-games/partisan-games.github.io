# North American B-25 Mitchell, rezerva

[model.glb](model.glb) je kopija vlasnikovog `b25.glb`, bombarder. Elise su diskovi, pa ih za okretanje treba zameniti lopaticama. Autor je [manilov.ap](https://sketchfab.com/manilov.ap), [izvorna stranica](https://sketchfab.com/3d-models/b25-605ff21ad2c945989066529650f05c1c), CC BY 4.0.

Ima samo pixel art izgled (vlasnik); slike izvornog izgleda ostaju u modelu samo kao izvor rasporeda pixel art slika ([bomberLooks.js](../../../../core3d/actor/aircraft/bomberLooks.js)). Bez teksture svi delovi sa slikom imaju maslinastozelenu boju krila iz pixel art slike (vlasnik).

Ako treba vratiti pripremu spajanja materijala: `git restore --source=3bbb923f assets/images/sources/aircraft/material-review`, pa pokrenuti `node assets/images/sources/aircraft/material-review/merge-b25.mjs` sa novom izlaznom putanjom.
