# Somua S35

[model.glb](model.glb) je francuski Somua S35 sa kupolom koju su mu dali Nemci, STL za štampu u razmeri 1:100 iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/tanks/French%20tanks/SOMUA%20S35) (`somua-s35-1` i `Somua-s35-turret-german-2`). Kupola stoji odvojeno, pa je [skript](../../../../scripts/stl-to-glb.py) dobija sa `@3.55,7.8,24.52`, čepom u rupi na krovu; napravljen je sa `14000` i [delovima](#delovi): gusenica ispod oklopne kecelje, iznad nje i oko prednjeg i zadnjeg točka. Na 10.000 trouglova nestaju rešetke motora i cev postaje uglasta. Trup je u boji *Dunkelgrau*, u kojoj su Nemci od 1941. slali zaplenjene francuske tenkove protiv partizana, gusenice cele u čeliku; iza kecelje, gde se ne vidi, ostaju u boji trupa. Boje su iz [paint-vehicles.py](../../../../scripts/paint-vehicles.py), krst na levom boku trupa iznad kecelje, koja je za njega preniska (na desnom ga nema, vlasnik), iz [markings.json](../../../../data/markings.json), gde je na istom mestu i crvena zvezda tenka koji su partizani 1941. zaplenili u zapadnoj Srbiji ([istorija](../../../../scenes/kraljevo/README.md#užice-jesen-1941)), pa senke u uglovima i Draco.

Ima 11.998 trouglova (od 57.694, sa krstom), materijala 4, bez slike: gotov model je decimiran [skriptom](../../../../scripts/glb-decimate.py) sa `12000 --keep 150 --texels 1 --shading 3 --tolerance .02`, bez razlike na snimcima; na 9.800 opruge na boku postaju uglaste. Fajl je 122 KB. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 2,62 m, sa granatom 3,7 cm, jer bazen nema 4,7 cm. U katalogu: Tenkovi.

## Delovi

```
--part track=box:6.15,0,-40:20,3.25,40 --part track=box:-20,0,-40:-6.15,3.25,40 --part track=box:6.15,7.4,-24:9.95,9.1,24 --part track=box:-9.95,7.4,-24:-6.15,9.1,24 --part track=box:6.15,3.2,-27:9.95,9.05,-16.4 --part track=box:-9.95,3.2,-27:-6.15,9.05,-16.4 --part track=box:6.15,3.2,22.6:9.95,9.05,27 --part track=box:-9.95,3.2,22.6:-6.15,9.05,27
```
