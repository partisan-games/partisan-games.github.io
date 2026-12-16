# Panzer 35(t)

[model.glb](model.glb) je [Crude model of LT vz. 35 Olive](https://sketchfab.com/3d-models/crude-model-of-lt-vz-35-olive-3c72116bf49b4dac8f006f7dddcb44d8) (aarny, CC-BY-4.0), grub SketchUp model čehoslovačkog lakog tenka LT vz. 35. SketchUp linije su uklonjene ([skript](../../../../scripts/glb-without-lines.py)), kao i čehoslovački trobojni krugovi sa bokova kupole; oznake vojske su [dodaci](../../../../data/markings.json) na bočnim pločama nadgrađa.

Kupola sa topom i spregnutim mitraljezom se okreće, a cevi se dižu od −10° do +25° ([tanks-encyclopedia](https://tanks-encyclopedia.com/ww2/czech/Skoda_CKD_LT-Vz-35.php)) ([skript](../../../../scripts/glb-turret.py)). Gusenice su trake sa 107 karika ([historyofwar](https://www.historyofwar.org/articles/weapons_panzerkampfwagen_35t.html), jedini nađeni izvor) ([skript](../../../../scripts/glb-belts.py)). Trup, kupola, cevi, točkovi i jedna unutrašnja površina sa slikom kamuflaže obojeni su u Dunkelgrau, a osmatrački blokovi u staklo ([skript bojenja](../../../../scripts/paint-vehicles.py)); delovima bez slike obrisane su UV koordinate, da bi se spojili. Skrivene strane su uklonjene (21.136 → 11.715 trouglova); smanjivanje ravnog SketchUp modela ne skida ništa. Senke u uglovima su ispečene, a fajl je komprimovan Dracom, 71 KB.

Na našem ratištu tip su 1944. vodili Bugari (Niška, kosovska i kumanovska operacija). Njihovi tenkovi stigli su 1940. iz nemačkih zaliha; pouzdan izvor o bugarskoj boji nije nađen, pa je model u Dunkelgrau. Meren je po visini 2,20 m bez antene ([Wikipedia](https://en.wikipedia.org/wiki/Panzer_35(t))), pa je sa antenom 2,42 m. Napred je −z. U [bazenu vozila](../../../../data/ww2Vehicles.json) i katalogu: Tenkovi.

## Popravka gusenica

Prvobitna podela pri visini 30 odvojila je gornje grane od pokretnih traka. [Priprema gusenica](../../../../scripts/glb-panzer-35t-tracks.py) uzima zajednički obris donjih i gornjih grana, spušta gornju ivicu zbog zazora ispod blatobrana i izvozi po jednu zatvorenu traku sa 107 karika. Stari odvojeni delovi se uklanjaju pri ugradnji. Rezultat je pregledan u katalogu spreda, sa oba boka i u vožnji.

Polazni obris je dostupan u reviziji `a2c05bad`. Iz polaznog modela bez Draco kompresije skript u Blenderu izvozi izdvojene trake. Za taj GLB redosled je `glb-bake-occlusion.py --moving=track-left,track-right`, `glb-draco.mjs`, pa `glb-panzer-35t-tracks.py --apply donor.glb before.glb output.glb`. Model ima 11.563 trougla i 69.936 bajtova.
