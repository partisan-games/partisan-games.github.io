# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.


**Kvarovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 16 | [KRUPANJ-ENEMY-FIRE-SOUND](#krupanj-enemy-fire-sound) | U Krupnju se ne čuje pucanje neprijatelja | Claude | 📋 TODO |

**Arhitektura**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 18 | [INSTANCED-COPIES](#instanced-copies) | Jedno sađenje ponovljenih modela (drveće, šine, ograde, kukuruz) | Claude | 📋 TODO |
| 19 | [HEIGHTFIELD-GROUND](#heightfield-ground) | Jedan teren iz funkcije visine, sa teksturom i mešanjem tla | Claude | 📋 TODO |
| 20 | [ENEMY-ROSTER-2D](#enemy-roster-2d) | Jedno uvođenje i uklanjanje neprijatelja u 2D igrama | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="krupanj-enemy-fire-sound"></a>
## KRUPANJ-ENEMY-FIRE-SOUND · Pucanje neprijatelja u Krupnju

U [Krupnju](http://localhost:8080/#krupanj) popraviti miks neprijateljskog mitraljeza: `core/actor/soldiers/MachineGunnerSprite.js` koristi pojedinačni `rifle.mp3` za svaki od pet metaka, umesto pripremljenog rafala. U odobrenoj ciljanoj proveri svih pet zvučnih događaja zaista je dobilo native reprodukciju; potpuno odsustvo reprodukcije nije potvrđeno. Za izmereni raspored izvora i igrača nominalni RMS pojedinačnog glasa bio je oko -43,3 dBFS, panorama 0,975 (gotovo samo desni kanal), cutoff oko 2134 Hz. Pri ispravci proveriti `VoiceBudget.js`, `SpatialAudio.js` i `audioProfiles.js`, zadržati smislen smer/udaljenost ali obezbediti jasnu čujnost rafala na oba kraja bojišta. Dodati ciljanu proveru veze stvarnog MG34 rafala i zvuka, uz proveru pauze i završetka; ponašanje pucanja ostaje isto. Igra u ovoj dijagnostici nije menjana.

<a id="instanced-copies"></a>
## INSTANCED-COPIES · Jedno sađenje ponovljenih modela

Isti postupak (delovi modela u `InstancedMesh`, mesto svake kopije, granice vidljivosti, senke, po želji boja i podela na kvadrate radi odbacivanja van pogleda) napisan je osam puta: [Tree.js](../core3d/actor/nature/Tree.js) `plantedFirs`, Drvar `ridgeTrees` ([scenery.js](../scenes/drvar/scenery.js)), Dalmacija ([nature.js](../scenes/dalmatia/nature.js), gajevi i `growthPatches`), Rajlovac `corn` ([Main.js](../scenes/rajlovac/Main.js)), Ratweek `createTracks` ([landscape.js](../scenes/ratweek/landscape.js)), Oštrelj `tracks` i `forest` ([world.js](../scenes/ostrelj/world.js)) i ograde Crvenog krsta ([CampEnvironment.js](../scenes/crveni-krst/CampEnvironment.js)).

1. [ ] Zajednički `instancedCopies(model, placements, { colors, tile })` u `core3d/assets/`, sa unit testom (broj instanci, matrice, kvadrati).
2. [ ] Prebaciti korisnike jednog po jednog; `plantedFirs` ostaje kao tanak poziv. Broj poziva crtanja i trouglova pre i posle meri `npm run probe` na svakoj igri (po odobrenju), izgled se ne menja.

<a id="heightfield-ground"></a>
## HEIGHTFIELD-GROUND · Jedan teren iz funkcije visine

Tri stvari se ponavljaju u igrama sa 3D terenom:

- **Mreža terena iz funkcije visine** (mreža tačaka, visina, normale, senka): Drvar ([terrain.js](../scenes/drvar/terrain.js)), Kraljevo ([valley.js](../scenes/kraljevo/valley.js)), Ratweek ([landscape.js](../scenes/ratweek/landscape.js)), Rajlovac ([airfieldMarkings.js](../scenes/rajlovac/airfieldMarkings.js)), Dalmacija ([nature.js](../scenes/dalmatia/nature.js), [terrain.js](../scenes/dalmatia/terrain.js)), Jablanica ([Canyon.js](../scenes/jablanica/Canyon.js)) i Oštrelj ([world.js](../scenes/ostrelj/world.js) `ground`). Kvadrati bez šava, sa normalama iz same funkcije visine, postoje u Oštrelju i Dalmaciji.
- **Tekstura tla** (sRGB, filtri, anizotropija) u osam igara, i **mešanje slojeva tla u shaderu** (`onBeforeCompile`) pet puta: Rajlovac, Oštrelj ([groundMaterial.js](../scenes/ostrelj/groundMaterial.js)), Kraljevo, Dalmacija ([groundMaterial.js](../scenes/dalmatia/groundMaterial.js)) i Jablanica.
- **Šum za mrlje tla**: isti `patch` u Rajlovcu i Kraljevu, i isti šum sa drugim konstantama u Dalmaciji ([noise.js](../scenes/dalmatia/noise.js)) i Napadu Nemaca ([Meadow.js](../scenes/german-advance/Meadow.js)).

1. [ ] `core3d/terrain/heightfield.js`: mreža i kvadrati bez šava iz `height(x, z)`, uz postojeći [heightmap.js](../core3d/terrain/heightmap.js); unit test visina i normala na šavu.
2. [ ] `groundTexture(file, { repeat, anisotropy })` i jedan materijal tla sa slojevima (zemlja, kamen po nagibu), u `core3d/terrain/`.
3. [ ] Šum u `core/utils/noise.js`, čist i zajednički za 2D i 3D.
4. [ ] Prebaciti igre jednu po jednu; slike pre i posle ([visual-bug](../.agents/skills/visual-bug/SKILL.md), po odobrenju) potvrđuju da teren izgleda isto.

<a id="enemy-roster-2d"></a>
## ENEMY-ROSTER-2D · Uvođenje i uklanjanje neprijatelja u 2D igrama

Pet 2D igara same dodaju neprijatelja (telo, prikaz, mete, kontrolere) i same ga uklanjaju iz istih spiskova: Šolta `enlist`/`discharge` ([Main.js](../scenes/solta/Main.js)), Trst `spawn`/`despawn` ([Main.js](../scenes/trieste/Main.js)), Vis ([Waves.js](../scenes/vis/Waves.js)), Neretva ([AirAttack.js](../scenes/neretva/AirAttack.js)) i Franjo Kluz ([Main.js](../scenes/franjo-kluz/Main.js)). Uklanjanje koje zaboravi jedan spisak ostavlja nevidljivu metu ili kontroler koji radi dalje. Isto se ponavlja i pravilo kada avion napušta igru: izleteo van ekrana ili pao pre nekoliko sekundi.

1. [ ] Uvođenje i uklanjanje sa svim spiskovima na jednom mestu (`World` ili `Scene`), sa unit testom da posle uklanjanja ne ostaje ništa.
2. [ ] Mala pomoćna pravila `leftView(point, viewport, margin)` i `fallen(body, seconds)`.
3. [ ] Prebaciti pet igara; testovi tih nivoa prolaze ceo nivo.
