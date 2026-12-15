# North American B-25 Mitchell, drugi model

[model.glb](model.glb) je vlasnikov `b-25_mitchell.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Drugi model B-25 pored [osnovnog](../north-american-b-25-mitchell/model.glb). Obe elise su bile jedan deo, pa su odvojene u `Propeller_1` i `Propeller_2`, da se svaka okreće oko svog vratila:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/north-american-b-25-mitchell-lowpoly/model.glb Propeller 0.54,-0.2,-0.6:0.57,0.2,0 0.54,-0.2,0:0.57,0.2,0.6
```

Ima 3149 trouglova, materijala 3, slika 3; fajl 0,43 MB. U katalogu je zasebna stavka „B-25 lowpoly” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [philano](https://sketchfab.com/philano), [izvorna stranica](https://sketchfab.com/3d-models/b-25-mitchell-6c7b7889dc6143ef9f9ab162ce6860d2).

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 3.149 na 3.045 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.
