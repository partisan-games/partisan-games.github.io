# Heinkel He 111 B

[model.glb](model.glb) je vlasnikov `heinkel_he-111-b.glb` (7. 12. 2026). Fajl ga zove B, a ima zastakljen nos He 111 P i H, kakvi su bombardovali Beograd u Aprilskom ratu 1941; njegova slika motora nosi ime `He111H-3`. Iz SketchUp-a: linije preko ivica, naličja koja se ne vide i skrivena unutrašnjost su skinuti (6.192 na 2.774 trougla), autorove boje, koje je izvoz upisao kao linearne, vraćene su (`GLB_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)), a model je pomeren sredinom u ishodište. Elise su odvojene u `Propeller_1` i `Propeller_2`, ostalo je spojeno u jedan deo po materijalu:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/heinkel-he-111-b/model.glb Propeller -300,30,-200:-90,230,-180 90,30,-200:300,230,-180
```

Nos je +z. U igri ima pravi raspon krila, 22,6 m; MG FF puca iz vrha nosa.

Podrazumevani izgled sada ima [novu pixel art teksturu](../../../images/sources/aircraft/heinkel-he-111-b/README.md), nacrtanu generatorom na čistom UV vodiču: dve zelene nijanse, jednobojnu svetloplavu donju stranu i plavo staklo. Donji trouglovi koriste postojeći plavi materijal odvojeno od gornje kamuflaže, uz iste pozicije, normale i UV. Krstovi i repne oznake su oštri dodaci iz `data/markings.json`; netaknut primljeni model čuva [marked.glb](art-source/marked.glb), a alternativna [Osnovna](art-source/model.glb) ima staru sliku očišćenu ispod istih dodataka. Broj od 2.774 trougla, čvorovi, UV i elise su sačuvani. Po vlasnikovom izboru proverene su samo 2D teksture i binarni podaci, bez pregledača ili renderovanja modela.

Ima 2774 trougla (izvor 6.192), materijala 7, slike 3; fajl 113 KB. [Decimacija](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) ne prolazi: već na 1.398, sa srednjim granicama (`--texels 1 --shading 3 --tolerance .004`), buši gornju stranu repnog stabilizatora, vidljivo samo odozgo. U katalogu je stavka „He 111 B” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/heinkel-he-111-b-4efc2f0bb477453c911b4522b5255534).
