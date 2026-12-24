---
name: model-paint
description: "Ulepšava već uvezen 3D model u Partisan Games bojom materijala, bez teksture: istorijska boja vojske po delovima, nijanse detalja, senke u uglovima, kamuflaža i oznake vojske, i izgled u katalogu bez slike. Koristi kad vlasnik traži da model bez slika ili viđen bez nje lepše izgleda; ne za uvoz novog modela (game-asset-import), optimizaciju (model-optimize) ni crtanje tekstura (game-actor-art-3d)."
---

# Bojenje modela bez teksture

Pravila, tehnike i primeri su u [boji vozila i oznakama vojske](../../../docs/OBRADA-3D.md#boja-vozila-i-oznake-vojske); ovde je redosled rada. Nova tehnika ili greška upisuje se tamo, u istom prolazu.

## Pre svega: materijali

Pročitaj materijale u GLB-u: boju, metalnost i hrapavost, i slike koje nose, posebno `metallicRoughnessTexture`, čiji zeleni kanal množi hrapavost, pa i broj 0,9 ostaje sjajan kad je slika tamna (srednja vrednost oko 0,27 dala je Storch-u izgled plastike, a 0 ogledalo Willys-u). Sve što nađeš ispravi po [modelu koji je bled ili presjajan](../../../docs/OBRADA-3D.md#model-je-bled-ili-presjajan) pre bojenja.

## Model bez slika

1. **Polazni fajl:** postojeći model, bez Draco-a (`glb-draco.mjs --undo`), a boja vojske iz [istorijske boje](../../../docs/OBRADA-3D.md#istorijska-boja), po veštini [history-research](../history-research/SKILL.md) kad je nema.
2. **Delovi i boje** po [redosledu za model bez slika](../../../docs/OBRADA-3D.md#redosled-za-model-bez-slika) i [standardu delova](../../../docs/OBRADA-3D.md#istorijska-boja); avion iz mnogo jednobojnih materijala spaja [glb-merge-flat-materials.mjs](../../../scripts/glb-merge-flat-materials.mjs) (korak 2 [obaveznih optimizacija](../../../docs/OBRADA-3D.md#obavezne-optimizacije)).
3. **Nijanse detalja** ([suptilni detalji](../../../docs/OBRADA-3D.md#suptilni-detalji)).
4. **Senke u uglovima** ([senke i uzor izgleda](../../../docs/OBRADA-3D.md#senke-u-uglovima)), pa **kamuflaža** i **oznake vojske** ([oznake](../../../docs/OBRADA-3D.md#oznake-vojske)).
5. **Slika iz oblika**, kad vlasnik traži teksturu za model bez slike: [ispečena iz oblika](../../../docs/OBRADA-3D.md#boja-vozila-i-oznake-vojske) (habanje, prljavština, zavari, šrafovi), nikad samo obrisi ploča; pre ugradnje pogledana [glb-preview.py](../../../scripts/glb-preview.py) sa svih strana, i izbliza ono što se menja (gume i spreda i pozadi), uz samu izvučenu sliku: snimak izdaleka ne pokazuje šaru nacrtanu na pola gazišta.
6. **Draco** i poređenje.

## Model sa slikom, viđen bez nje

Gume, gazišta, boja ispod slike, `extras.bare`, metalnost i oznake po [modelu sa slikom, viđenom bez nje](../../../docs/OBRADA-3D.md#model-sa-slikom-viđen-bez-nje). Model koji bez slike ostaje jednobojan dobija [senke u uglovima](../../../docs/OBRADA-3D.md#senke-u-uglovima).

Izgled se proverava u katalogu bez teksture i sa njom, sa obe strane, odozdo kod aviona i kosim snimkom svake oznake, po veštini [visual-bug](../visual-bug/SKILL.md).
