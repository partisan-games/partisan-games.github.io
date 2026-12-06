# Potez 25

[model.glb](model.glb) je francuski izviđački dvokrilac Potez 25, koji je jugoslovensko vazduhoplovstvo imalo u oko 200 primeraka iz licencne proizvodnje Ikarusa. Posle aprila 1941. NDH ga je koristila protiv partizana ([Wikipedia](https://en.wikipedia.org/wiki/Potez_25), [Wikipedia, vazduhoplovstvo NDH](https://en.wikipedia.org/wiki/Air_Force_of_the_Independent_State_of_Croatia)). Izvor je STL za štampu `potez_xxv.stl` iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1/aircraft), već sklopljen. [Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `29816 Z`. Skrivene strane su uklonjene (29.788 na 25.546), a decimacija ga je spustila na 14.000 trouglova. Binarnom pretragom su na 10.500 i 7.000 linije krilaca postajale isprekidane.

Dvokraka elisa je poseban čvor `Propeller_1`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/potez-25/model.glb Propeller -40,25,164.2:40,110,171
```

Ceo avion je kaki zelen ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Nijedan nađen izvor ne daje boju jugoslovenskih ni hrvatskih Poteza, pa ostaje kaki zelen dok se izvor ne nađe (vlasnik); verovatan izvor je knjiga *Yugoslav Fighter Colours 1918–1941* (MMP), koja obrađuje i Potez 25 A2. Iz istog razloga nema oznaka. Posle toga dolaze senke u uglovima i Draco.

Fajl ima 114 KB. Nos mu je ka +z. U [bazenu aviona](../../../../core3d/aircraft/derived/ww2Aircraft.js) ima pravi raspon krila, 14,14 m. Naoružanje je u [NAORUZANJE-AVIONA](../../../../docs/NAORUZANJE-AVIONA.md). U katalogu je među avionima.
