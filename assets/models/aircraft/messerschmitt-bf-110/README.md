# Messerschmitt Bf 110

[model.glb](model.glb) je vlasnikov `bf-110.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Nemački dvomotorni lovac, nad Jugoslavijom od Aprilskog rata. Ceo avion je bio jedan deo, pa su elise sa kapama odvojene u `Propeller_1` i `Propeller_2`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/messerschmitt-bf-110/model.glb Propeller -0.57,-0.23,0.7:-0.14,0.14,0.78 0.14,-0.23,0.7:0.57,0.14,0.78
```

Ima 16382 trouglova, materijala 1, slika 1; fajl 1,75 MB. U katalogu je zasebna stavka „Bf 110” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [philano](https://sketchfab.com/philano), [izvorna stranica](https://sketchfab.com/3d-models/bf-110-f1ad7c8ee0d949fa83f3dab5b7f7ced3).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 1.680 na 760 trouglova; model sada ima 15.126.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 15.126 na 13.781 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
