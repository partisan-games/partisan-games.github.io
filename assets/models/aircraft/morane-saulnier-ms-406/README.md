# Morane-Saulnier M.S.406

[model.glb](model.glb) je francuski lovac M.S.406, kakav je NDH dobila 1943. iz francuskih zaliha i kakve su partizani zaplenili u Zalužanima 1944. Izvor je model za štampu BattleCat Miniatures, sklopljen u jednom položaju: trup, krila, repne površine i uvučeni točkovi spojeni su u jedan STL i sabijeni sa 1,53 miliona na 16.000 trouglova ([stl-decimate.py](../../../../scripts/stl-decimate.py)); krupni snimci kabine, nosa i krila tada izgledaju kao izvor, a na 13.500 se ulubljuje krilo i gubi krilni mitraljez, na 11.000 nestaju linije limova i krivi se jarbol antene. Staklo kabine (800) i trokraka elisa (1.500) sabijeni su posebno, a pilot i spušteni točkovi nisu uzeti.

[Skript](../../../../scripts/stl-to-glb.py) ih je spojio sa `999999 Z`, svaki deo u svom materijalu. Elisa je čvor `Propeller_1`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/morane-saulnier-ms-406/model.glb Propeller -22,-1,58.5:22,40,76.5
```

Gornju i donju stranu je razdvojio [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py). Boja je približna, jer nijedan izvor ne daje boju u službi NDH: francuska zelena odozgo, plavosiva odozdo, crna elisa ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Oznake NDH i partizana su na krilima i trupu ([markings.json](../../../../data/markings.json)). Posle toga dolaze senke u uglovima i Draco.

Ima 18.296 trouglova, bez slike; fajl 158 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 10,61 m. Naoružanje mu je 1 × HS.404 kroz glavčinu elise i 2 × MAC 1934 u krilima ([avioni](../../../../pages/avioni.html#avioni)). U katalogu je među avionima.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 18.296 na 14.129 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
