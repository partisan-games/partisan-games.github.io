---
name: game-ready-model
description: "Priprema 3D model u Partisan Games za pokrete koje igra pravi: kupola i cev koje se okreću i dižu, točkovi koji se vrte i skreću, gusenice kao traka koja klizi, elise, krilca, kormila i spojne motke lokomotive. Koristi kad vlasnik traži da se delovi modela pomeraju u igri ili katalogu; ne za olakšavanje (model-optimize) ni za boju (model-paint)."
---

# Model spreman za igru

Pravila, tehnike, uzori i provera svakog dela su u [delovima koje igra okreće](../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće); ovde je redosled rada. Nova tehnika ili greška upisuje se tamo, u istom prolazu.

## Redosled

1. **Polazni fajl** bez Draco-a (korak 8 [obaveznih optimizacija](../../../docs/OBRADA-3D.md#obavezne-optimizacije)), bez posade i delova koji ne pripadaju vozilu ([suvišni delovi](../../../docs/OBRADA-3D.md#suvišni-delovi-i-pogrešan-položaj)). Koji komad je koji deo, vidi se na PIL crtežu delova u boji.
2. **Podaci iz izvora**: granice dizanja cevi i broj karika gusenice, po veštini [history-research](../history-research/SKILL.md).
3. **Kupola i cev** ([glb-turret.py](../../../scripts/glb-turret.py)), uvek pre točkova.
4. **Gusenice kao traka** ([glb-belts.py](../../../scripts/glb-belts.py)), kod poluguseničara pre točkova.
5. **Točkovi** ([glb-wheel-reuse.mjs](../../../scripts/glb-wheel-reuse.mjs), pa [glb-wheels.py](../../../scripts/glb-wheels.py)), po uzoru na Sd.Kfz. 234/3; lokomotiva i spojne motke po uzoru na Proleterku.
   Kod tenkova pratiti [pokret točkova unutar gusenica](../../../docs/OBRADA-3D.md#točkovi-unutar-gusenica): pripadnost levoj ili desnoj traci, centar iz kružnog obrisa, nepokretno vešanje i očuvanje postojećih UV mapa. Pre rada uporediti trouglove, zasebna crtanja i veličinu fajla; preskočiti dodavanje pokretnih točkova kada broj trouglova značajno raste (vlasnik). Naslikani točkovi zahtevaju zasebna lica, u budžetu modela; Renault FT je izuzet po nalogu vlasnika.
   Slični točkovi dele isti oblik, detalje i senku (vlasnik): posle pakovanja primeniti [deljenje točkova](../../../scripts/glb-share-tank-wheels.mjs), pa Draco. T-34 lowpoly ima samo dva oblika, manji i veći; igra ponavljanja crta instanciranjem, uz nezavisan pokret. Proveriti oba boka, matrice oštećenja, postojeće izglede i Reset.
6. **Avion:** elise ([glb-pieces-apart.py](../../../scripts/glb-pieces-apart.py), [glb-group-nodes.py](../../../scripts/glb-group-nodes.py)), pa krilca, stabilizator i kormilo ([glb-control-surfaces.py](../../../scripts/glb-control-surfaces.py)).
7. **Senke ispočetka** sa svim pokretnim delovima u `--moving`, pa slike na najviše 512 px ([shrink-glb-textures.py](../../../scripts/shrink-glb-textures.py), i za svaku varijaciju), WebP i Draco.

Svaki deo se proverava kako piše uz njega u [delovima koje igra okreće](../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće): brojem gde se dâ (imena i `extras` čvorova, ose, unit test pokreta), a okom po veštini [visual-bug](../visual-bug/SKILL.md).
