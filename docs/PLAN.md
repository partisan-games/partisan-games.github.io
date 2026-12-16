# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [LOWPOLY-GAME-READY](#lowpoly-game-ready) | Low poly modele iz kataloga osposobiti za igru | Claude | 📋 TODO |
| 2 | [BEAUFIGHTER-SURFACES](#beaufighter-surfaces) | Krilca i kormila Beaufightera koga igrač vozi | Claude | 📋 TODO |
| 3 | [LOOKS-ONE-MODEL](#looks-one-model) | Izgledi jednog vozila na jednoj geometriji | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="lowpoly-game-ready"></a>
### LOWPOLY-GAME-READY · Low poly modeli spremni za igru

Svaki model iz kataloga koji je u [spremnosti modela](SPREMNOST-MODELA.md) low poly a nije game-ready dobija delove i stanja iz kolone „Nedostaje”, pa se izveštaj obnavlja (`npm run models`, [KATALOG](KATALOG.md#provere)).

- [ ] Tenkovi: [T-34-76](../pages/catalog.html#3d/tenkovi/t-34-lowpoly) (gusenice), [Panzer I lowpoly](../pages/catalog.html#3d/tenkovi/panzer-i-lowpoly/pixel-art) u oba izgleda (gusenice, stanje napada).
- [ ] Vozila: [Ford A limuzina](../pages/catalog.html#3d/automobili/ford-a-limuzina), [Willys MB lowpoly](../pages/catalog.html#3d/automobili/willys-mb-lowpoly) i [Sanitetski Blitz](../pages/catalog.html#3d/kamioni/sanitetski-blitz) (točkovi, skretanje).
- [ ] Avioni: [P-47D](../pages/catalog.html#3d/avioni/republic-p-47-thunderbolt) i [Fw 190 A-5](../pages/catalog.html#3d/avioni/focke-wulf-fw-190) (elisa).

<a id="looks-one-model"></a>
### LOOKS-ONE-MODEL · Izgledi na jednoj geometriji

Izgled vozila u [bazenu](../data/ww2Vehicles.json) menja samo materijale (`materials`) jednog GLB fajla, pa se geometrija ne kopira po boji. Posao je gotov kad svako vozilo ima jedan GLB po geometriji, a [model-copies.json](../scripts/model-copies.json) je prazan: `npm run check` odbija novu kopiju i traži da se razrešena grupa skine sa spiska.

- [ ] Kopije sa spiska: `art-source/` i `pixel-art/` verzije istog modela, parovi `model.glb` i `german-dunkelgrau.glb` (Panzer IV G i H, Sd.Kfz. 251 Applepie, Horch 108, Krupp-Protze, Steyr RSO) i Hotchkiss H35; svaku dati kao izgled (`materials`) ili obrisati kao višak.

<a id="beaufighter-surfaces"></a>
### BEAUFIGHTER-SURFACES · Krilca i kormila Beaufightera

[Beaufighter](../pages/catalog.html#3d/avioni/bristol-beaufighter) igrač vozi u [Ratweeku](../scenes/ratweek/startScreen.js), pa po pravilu u [KATALOGU](KATALOG.md#provere) traži pokretna krilca, visinsko i pravac kormilo; elisu već ima. Posao je gotov kad ga [spremnost modela](SPREMNOST-MODELA.md) prikaže kao game-ready.
