# Renault R35

[model.glb](model.glb) je francuski laki tenk Renault R35, STL za štampu iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/tanks/French%20tanks) (`r35`, `r35_turret`, `r35_track_left`, `r35_track_right`). Jugoslovenska vojska ih je 1941. imala 54, a posle su ih Nemci koristili protiv partizana. Duž je x ose, top gleda ka −x. Trup je u *Dunkelgrau*, kao Somua S35. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 2,13 m, sa granatom 3,7 cm. U katalogu je među tenkovima.

Oznake su dodaci u [markings.json](../../../../data/markings.json), na kupoli jer je bok trupa preuzak: nemački krstovi pri učitavanju, a katalog nudi i partizanske zvezde, ustaničke i četničke ([oznake](../../../../pages/oznake.html)); u Kraljevu nosi partizanske, po [istoriji](../../../../scenes/kraljevo/README.md#siege-of-kraljevo).

Smanjen je [skriptom](../../../../scripts/glb-decimate.py) sa 8.736 na 5.922 trougla, samo u materijalima `track` (5.876 → 3.400, `--texels 1 --shading 3 --tolerance .03`) i `belt` (936 → 598); trup i kupola ostaju celi, jer im svako smanjenje lomi masku topa i kupolu. Na 3.150 trouglova u `track` opruge vešanja gube navoje.
