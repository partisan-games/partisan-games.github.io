# Katjuša

[model.glb](model.glb) je sovjetski raketni bacač BM-13 na kamionu ZIS-6, „easy print” STL iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/trucks). Crvena armija ga je vodila u Beogradskoj operaciji 1944 ([izvori](../../../../../docs/references/3d-assets-history.md#kamioni)).

Svi delovi leže na jednoj ploči za štampu, pa su razdvojeni po celinama (`p0`–`p25`, najveće prvo) i složeni [skriptom](../../../../../scripts/stl-to-glb.py) sa `999999 Z 0,0,90`:

```
w1.stl@0,-102.97,-170.53,0,-90,0;w2.stl@222.5,109.75,1.51,0,0,180;w14.stl@-219,-125.5,2.5;
w7r.stl@-249.505,-7.03,-104.995,90,0,0;w7t.stl@-249.505,-7.03,-104.995,90,0,0#tyre;
w8r.stl@-240.75,7.03,129.755,-90,0,0;w8t.stl@-240.75,7.03,129.755,-90,0,0#tyre;
w3r.stl@-167.25,-6.5,-116,90,0,0;w3t.stl@-167.25,-6.5,-116,90,0,0#tyre;
w5r.stl@-167.25,-6.5,-115.995,90,0,0;w5t.stl@-167.25,-6.5,-115.995,90,0,0#tyre;
w4r.stl@-167.25,6.5,136.005,-90,0,0;w4t.stl@-167.25,6.5,136.005,-90,0,0#tyre;
w6r.stl@-167.245,6.5,136.005,-90,0,0;w6t.stl@-167.245,6.5,136.005,-90,0,0#tyre;
p18.stl@-182.99,-99.75,5.9;p20.stl@-184.74,-95,5.9;w16.stl@-203,-98.5,13.4;rails.stl@-192.09,-81.5,44.04,0,7.1,0
```

Kabina sa motorom (`p1`, štampana uspravno) leži napred, zadnja šasija sa dve osovine (`p2`) iza nje, a prednja osovina (`p14`) pod haubom. Točkovi (`p3`–`p8`) stoje na glavčinama osovina; svaki je pre sklapanja podeljen po poluprečniku 2,8 na gumu (`t`) i naplatak (`r`), jer im je tu stepenik. Bočni sanduci (`p18`, `p20`) stoje na šasiji, na njima ležište bacača (`p16`), a šine su nagnute 7° nagore ka prednjem kraju, iznad kabine. Rešetke pod šinama (`p11`, `p12`), dve ploče (`p9`, `p10`) i sitni delovi su izostavljeni.

Svaki deo je pre sklapanja smanjen za sebe (`w`): kabina na 3.500 trouglova, šasija na 1.700, guma na 380, naplatak na 150. Šine su široke pola jedinice i pune rupa, pa se mrve pri svakom smanjenju; zamenjene su prostim gredama istih mera i mesta, osam šina i tri poprečna nosača (`rails.stl`, 132 trougla).

Ceo je u zaštitnoj zelenoj 4BO, a gume su gumene ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)). Oznaka nema. Posle boja su upečene senke u uglovima, pa je model sabijen Dracom.

Ima 9.715 trouglova (od 70.420), materijala 2, bez slike; fajl 110 KB. Napred je +z. U [bazenu vozila](../../../../../core3d/actor/derived/ww2Vehicles.js) je visok 2,52 m, koliko daje prava dužina ZIS-6, 6,06 m, i ne puca, jer bazen ne gađa raketama.
