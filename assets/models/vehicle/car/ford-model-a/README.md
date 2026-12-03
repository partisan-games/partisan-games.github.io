# Ford Model A

[model.glb](model.glb) je vlasnikov `hot_rod_constructor_wip_-_fordor.glb` (3. 12. 2026). Slika nema, a istovetnih materijala nije bilo; karoserija, gume i šasija ofarbani su u crno službenih kola [skriptom](../../../../../scripts/paint-vehicles.py); spoljni prsten svake felne dobio je materijal gume, pa su gume šire, a svetli su ostali samo diskovi felni i hrom. Ford Model A Fordor, putnički auto sa četvoro vrata iz 1930-1931, kakve su pre i tokom rata vozili ministri i državni činovnici. Prednji točkovi su u fajlu bili zaokrenuti za 16,5°, pa su ispravljeni:

```
python -B scripts/glb-straight-wheels.py assets/models/vehicle/car/ford-model-a/model.glb pCylinder57 pCylinder110 pCylinder188 pCylinder306 pCylinder481 pCylinder482 pCylinder483 pCylinder484
```

U igri je meren po međuosovinskom rastojanju pravog vozila, 2,63 m, pa je visok 1,87 m.

Ima 6537 trouglova, materijala 10, slika 0; fajl 0,48 MB. U katalogu je zasebna stavka „Ford Model A” iz [bazena](../../../../../core3d/actor/derived/ww2Vehicles.js), a nije u nivoima. Autor [Slava Z.](https://sketchfab.com/slava), [izvorna stranica](https://sketchfab.com/3d-models/hot-rod-constructor-wip-fordor-25b7a90df49b47cfb2b1b6f9c93b49cc).
