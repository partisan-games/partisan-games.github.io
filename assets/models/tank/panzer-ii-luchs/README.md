# Panzer II Luchs

[model.glb](model.glb) je Luchs sa Sketchfab-a ([Panzer II Luchs](https://sketchfab.com/3d-models/panzer-ii-luchs-c7695876c9ed430d9ee5cd09839033e7), 42manako, CC BY-NC 4.0), sa slikama, u stvarnoj veličini, napred +x. Na jugoslovenskom ratištu nije potvrđen, pa je u [outOfWar](../../../../catalog/outOfWar.js).

**Izbor delova.** Fajl nosi unutrašnjost i po nekoliko varijanti istih delova (`-optiona` do `-optiond`: nos, alat, far, kuke, prednja ploča, blatobrani, rešetke, dodaci kupole); ostale su varijante `a`, a unutrašnjost i ostale varijante skinute su ([skript](../../../../scripts/glb-without-parts.py)): 20.955 → 15.344 trouglova. Slike, po 1–1,2 MB, smanjene su na 512 px ([skript](../../../../scripts/shrink-glb-textures.py)). [Skrivene strane](../../../../scripts/glb-without-hidden.py): 15.344 → 13.517. Smanjivanje [skriptom](../../../../scripts/glb-decimate.py) uz stroge granice daje samo 2 %, pa je model ostao takav. Zvezdasta antena na trupu levo od kupole skinuta je (vlasnik), a njeno ležište na trupu ostalo je:

```
python -B scripts/glb-without-pieces.py assets/models/tank/panzer-ii-luchs/model.glb -0.1,1.6,0.7:0.8,2.8,1.3
```

**Delovi za igru.** Kupola (sa dodacima i kapkom) i cev (maska, top i mitraljez) su njegovi delovi ([glb-turret.py](../../../../scripts/glb-turret.py)), sa granicama −9,5° do +20°, i na vrhu tačka `muzzle`. Gusenice su zamenile glatke trake sa 92 karike po strani, u čeliku ([glb-belts.py](../../../../scripts/glb-belts.py), [paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Stara gusenica je samo traka sa slikom oko točkova, pa traka ide po njenom spoljnom obrisu (`convex`) i zamenjuje je celu: obavija zupčanik napred i gornji krak se diže ka njemu kao na pravom, a sa strane se ne vide dve gusenice.

[german-dunkelgrau.glb](german-dunkelgrau.glb) je Dunkelgrau varijacija ([skript](../../../../scripts/glb-dunkelgrau-variant.py)): slike trupa, dodataka, rešetki, točkova i kupole su jedan ton sa samo crtežom ploča, bez kamuflaže; gusenice ostaju čelik. Krst sa slike trupa ostaje kao slab crtež. Bazen i katalog prikazuju samo nju; [model.glb](model.glb) je izvor za skripte. Oznake su [dodaci](../../../../data/markings.json): krst i crvena zvezda na bočnoj ploči nadgrađa ispred sanduka, 22 cm, najveći kvadrat ravne ploče tu, izmeren zracima.

Ima 12.839 trouglova, Draco, 465 KB. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 2,22 m, kao pravi, sa statistikom Luchsa.
