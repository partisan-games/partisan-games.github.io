# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [LOWPOLY-GAME-READY](#lowpoly-game-ready) | Low poly modele iz kataloga osposobiti za igru | Claude | 📋 TODO |
| 2 | [BEAUFIGHTER-SURFACES](#beaufighter-surfaces) | Krilca i kormila Beaufightera koga igrač vozi | Claude | 📋 TODO |
| 3 | [PRUNE-SOURCES](#prune-sources) | Iz projekta ukloniti izvore, stare kopije i istoriju; čuvati samo git referencu | Claude | 📋 TODO |
| 4 | [LOOKS-ONE-MODEL](#looks-one-model) | Izgledi jednog vozila na jednoj geometriji | Claude | 📋 TODO |
| 5 | [LARGEST-MODELS](#largest-models) | Smanjiti broj trouglova najvećih modela iz izveštaja spremnosti | Codex | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="lowpoly-game-ready"></a>
### LOWPOLY-GAME-READY · Low poly modeli spremni za igru

Svaki model iz kataloga koji je u [spremnosti modela](SPREMNOST-MODELA.md) low poly a nije game-ready dobija delove i stanja iz kolone „Nedostaje”, pa se izveštaj obnavlja (`npm run models`, [KATALOG](KATALOG.md#provere)).

- [ ] Tenkovi: [T-34-76](../pages/catalog.html#3d/tenkovi/t-34-lowpoly) (gusenice), [Panzer I lowpoly](../pages/catalog.html#3d/tenkovi/panzer-i-lowpoly/pixel-art) u oba izgleda (gusenice, stanje napada).
- [ ] Vozila: [Ford A limuzina](../pages/catalog.html#3d/automobili/ford-a-limuzina), [Willys MB lowpoly](../pages/catalog.html#3d/automobili/willys-mb-lowpoly) i [Sanitetski Blitz](../pages/catalog.html#3d/kamioni/sanitetski-blitz) (točkovi, skretanje).
- [ ] Avioni: [P-47D](../pages/catalog.html#3d/avioni/republic-p-47-thunderbolt) i [Fw 190 A-5](../pages/catalog.html#3d/avioni/focke-wulf-fw-190) (elisa).

<a id="prune-sources"></a>
### PRUNE-SOURCES · Samo ono što se učitava

U projektu ostaje samo ono što igre i katalog učitavaju i skripte koje to prave (vlasnik). Izvori pripreme, `art-source/` i `pixel-art/` kopije, stare verzije modela i istorija u `generation.json` se brišu kad je posao gotov, a README modela ili izvora beleži samo commit iz kog se vraćaju (`git restore --source=<commit> <putanja>`). Ide pre [LOOKS-ONE-MODEL](#looks-one-model), jer briše većinu kopija sa njegovog spiska.

- [ ] Pravilo upisati u [KATALOG](KATALOG.md) i [ART](ART.md) umesto sadašnjeg čuvanja izvora, i u veštine uvoza modela.
- [ ] Skripte pripreme koje čitaju izvor (`prepare.py`, `scripts/glb-*.py`, `scripts/paint-vehicles.py`) uzimaju ga iz git reference ili traže da se prvo vrati.
- [ ] Obrisati izvore i kopije u `assets/images/sources` i `assets/models/**/art-source|pixel-art`, skinuti razrešene grupe sa [model-copies.json](../scripts/model-copies.json) i obnoviti [spremnost modela](SPREMNOST-MODELA.md).
- [ ] `npm run check` odbija novi izvor ili kopiju koju ništa ne učitava.

<a id="looks-one-model"></a>
### LOOKS-ONE-MODEL · Izgledi na jednoj geometriji

Izgled vozila u [bazenu](../data/ww2Vehicles.json) menja samo materijale (`materials`) jednog GLB fajla, pa se geometrija ne kopira po boji. Posao je gotov kad svako vozilo ima jedan GLB po geometriji, a [model-copies.json](../scripts/model-copies.json) je prazan: `npm run check` odbija novu kopiju i traži da se razrešena grupa skine sa spiska.

- [ ] Kopije sa spiska: `art-source/` i `pixel-art/` verzije istog modela, parovi `model.glb` i `german-dunkelgrau.glb` (Panzer IV G i H, Sd.Kfz. 251 Applepie, Horch 108, Krupp-Protze, Steyr RSO) i Hotchkiss H35; ono što ostane posle [PRUNE-SOURCES](#prune-sources) dati kao izgled (`materials`) ili obrisati kao višak.

<a id="beaufighter-surfaces"></a>
### BEAUFIGHTER-SURFACES · Krilca i kormila Beaufightera

[Beaufighter](../pages/catalog.html#3d/avioni/bristol-beaufighter) igrač vozi u [Ratweeku](../scenes/ratweek/startScreen.js), pa po pravilu u [KATALOGU](KATALOG.md#provere) traži pokretna krilca, visinsko i pravac kormilo; elisu već ima. Posao je gotov kad ga [spremnost modela](SPREMNOST-MODELA.md) prikaže kao game-ready.

<a id="largest-models"></a>
### LARGEST-MODELS · Sabijanje najvećih modela

Smanjivati broj trouglova modela sa [spiska spremnosti](SPREMNOST-MODELA.md), redom od najvećeg. Pre svakog prolaza proveriti tekući izveštaj i README modela. Početni redosled obuhvata deset najvećih modela posle već obrađenih Halifaxa i DFS 230.

- [ ] [Horch 108](../pages/catalog.html#3d/automobili/horch-108) — 46.388 trouglova.
- [ ] [Sd.Kfz. 232 (8-Rad)](../pages/catalog.html#3d/oklopna-vozila/sd-kfz-232-8-rad) — 30.452.
- [ ] [Carro armato L6/40](../pages/catalog.html#3d/tenkovi/l6-40) — 28.340.
- [ ] [Focke-Wulf Fw 189 Uhu](../pages/catalog.html#3d/avioni/focke-wulf-fw-189-uhu) — 25.092.
- [ ] [40M Nimród](../pages/catalog.html#3d/tenkovi/nimrod) — 22.574.
- [ ] [Henschel Hs 123 (2)](../pages/catalog.html#3d/avioni/henschel-hs-123-2) — 20.757.
- [ ] [Sherman Firefly](../pages/catalog.html#3d/tenkovi/sherman-firefly) — 19.531.
- [ ] [Carro armato M13/40](../pages/catalog.html#3d/tenkovi/m13-40) — 18.831.
- [ ] [M5A1 Stuart](../pages/catalog.html#3d/tenkovi/m5a1-stuart) — 18.741.
- [ ] [BA-20](../pages/catalog.html#3d/oklopna-vozila/ba-20) — 17.925.

- [ ] Za svaki model izmeriti trouglove po delovima, materijale, pozive iscrtavanja i veličinu fajla. Izabrati postupak prema stvarnom trošku, uz [model-optimize](../.agents/skills/model-optimize/SKILL.md) i [obradu modela](OBRADA-3D.md#smanjenje-trouglova).
- [ ] Na modelima sa zabeleženom granicom prethodne decimacije isprobati odgovarajuću novu tehniku, poput pretriangulacije ravnih ploha ili Meshoptimizerovog pojednostavljivanja sa težinama atributa i zaključanim granicama. Koristiti [iskustvo sa Halifaxom](../assets/models/aircraft/handley-page-halifax/README.md#nove-tehnike), uz zaštitu tanke oplate, unutrašnjosti i pokretnih delova.
- [ ] Uporediti pre i posle u katalogu iz istih uglova i izbliza. Proveriti UV šavove, oznake, senčenje, točkove, gusenice, kupole, cevi, elise i trap prema delovima konkretnog modela, kao i njegova postojeća stanja. Izmene uskladiti sa [LOOKS-ONE-MODEL](#looks-one-model) i [PRUNE-SOURCES](#prune-sources) kada dotiču iste resurse.
- [ ] Prihvatiti smanjenje koje čuva izgled i postojeću spremnost za igru. U README upisati mere pre i posle, postupak i granice pokušaja, uskladiti pripremu i putanje potrošača, pa obnoviti izveštaj spremnosti. Posle prvog prolaza ponovo odrediti prioritete iz tekućeg spiska.
