# Tiger I E

[model.glb](model.glb) je Tiger I Ausf. E srednje serije, STL za štampu u razmeri 1:100 iz Telegram arhive `1-100_Tiger_i_mid` (`1-100 Tiger i mid-track-1` i `1-100 Tiger i mid turret-track-1`, sa rezervnim člancima gusenice), lakša mogućnost uz teški [FBX Tiger](../tiger-i/) (vlasnik), koji ostaje. Kupola stoji uspravno, pa je [skript](../../../../scripts/stl-to-glb.py) samo spušta čepom u rupu na krovu, nađenu zracima odozgo; gusenice i točkovi su isečeni kutijom ispod blatobrana:

```
blender -b --factory-startup -P scripts/stl-to-glb.py -- "hull.stl;turret.stl@7,10.4,15.975" model.glb 20000 --part track=box:-18.1,0,-44.5:-10.4,10.8,21.3 --part track=box:10.4,0,-44.5:18.1,10.8,21.3
```

Na 16.000 trouglova kupola gubi oblik komandirske kupole, a na 12.000 i cev; posebno sabijanje gusenica (`--materials track`) na 7.000 i 4.000 kvari točkove. [Skrivene strane](../../../../scripts/glb-without-hidden.py) su skinule 467 trouglova. Trup je u boji *Dunkelgrau* (vlasnik), gusenice i točkovi u boji `TRACK`, iz [paint-vehicles.py](../../../../scripts/paint-vehicles.py); krstovi su na ravnom prednjem delu bokova kupole ([glb-decals.py](../../../../scripts/glb-decals.py)), jer je bočna ploča trupa između blatobrana i sajle visoka samo 17 cm, pa senke u uglovima i Draco.

Ima 19.796 trouglova (od 74.008, sa krstovima), materijala 3, bez slike; fajl 209 KB. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 2,98 m, sa podacima Tigera I; kao i ostali Tigrovi, nije u katalogu ([outOfWar](../../../../catalog/outOfWar.js)).
