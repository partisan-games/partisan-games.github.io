# Potez 25

[model.glb](model.glb) je francuski izviđački dvokrilac Potez 25, koji je jugoslovensko vazduhoplovstvo imalo u oko 200 primeraka iz licencne proizvodnje Ikarusa. Posle aprila 1941. NDH ga je koristila protiv partizana ([Wikipedia](https://en.wikipedia.org/wiki/Potez_25), [Wikipedia, vazduhoplovstvo NDH](https://en.wikipedia.org/wiki/Air_Force_of_the_Independent_State_of_Croatia)). Izvor je STL za štampu `potez_xxv.stl` iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1/aircraft), već sklopljen. [Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `29816 Z`. Skrivene strane su uklonjene (29.788 na 25.546), a decimacija ga je spustila na 14.000 trouglova. Binarnom pretragom su na 10.500 i 7.000 linije krilaca postajale isprekidane.

Dvokraka elisa je poseban čvor `Propeller_1`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/potez-25/model.glb Propeller -40,25,164.2:40,110,171
```

Avion je maslinastozelen, nijansa `#726D47` uzeta je sa fotografije Poteza 25A2, makete Danijela Frke iz 2023. godine ([uzor](https://i.postimg.cc/kGzcmySL/IMG-35d68ca1bbf634587bcf25977341d891-V.jpg), SHA-256 `b472540aef466e9923baad8614a612f5ba5ee30848afdb009b857cb3f2c8d438`). Točkovi imaju crne gumene pneumatike i maslinaste felne, dva fiksna mitraljeza su tamna, propeler je crn, a krajevi sva četiri krila žuti. Materijali `tyre`, `gun`, `propeller` i `wingtip` izdvojeni su na postojećim površinama u [modelu](model.glb) pomoću [paint-potez-materials.py](../../../../scripts/paint-potez-materials.py), bojama iz [paint-vehicles.py](../../../../scripts/paint-vehicles.py). Fotografija je likovni uzor, ne istorijski dokaz boje Poteza.

Fajl ima 207 KB. Nos mu je ka +z. U [bazenu aviona](../../../../core3d/aircraft/derived/ww2Aircraft.js) ima pravi raspon krila, 14,14 m. Naoružanje je u [NAORUZANJE-AVIONA](../../../../docs/NAORUZANJE-AVIONA.md). U katalogu je među avionima.
