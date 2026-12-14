# Supermarine Spitfire lowpoly

[model.glb](model.glb) je vlasnikov `spitfire_low_poly.glb` (7. 12. 2026), sa slikom smanjenom na 512 px, WebP. Elisa je svoj čvor (`Propeller`) i okreće se. Nos je +z. U igri ima pravi raspon krila, 11,23 m. Lowpoly mora ispod 1.000 trouglova (vlasnik), pa je labavo [decimiran](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) (`glb-decimate.py -- model.glb 950 --keep 0 --texels 10 --shading 10 --tolerance .06`).

Ima 948 trouglova (izvor 1.010, osnovni Spitfire 1.983), materijal 1, slika 1; fajl 41 KB. U katalogu je stavka „Supermarine Spitfire lowpoly” iz [bazena aviona](../../../../data/ww2Aircraft.json), a nije u nivoima. [Izvorna stranica](https://sketchfab.com/3d-models/spitfire-low-poly-c72d542a10424b26ae7372ca6afbe490).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 410 na 150 trouglova; model sada ima 688.
