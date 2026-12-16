# T-34 lowpoly

[Izvorni model](../../../images/sources/vehicles/t-34-lowpoly-detail/model-source.glb) je vlasnikov `t-34_low-poly_tank.glb` (7. 12. 2026), T-34 sa topom od 76 mm: delovi trup, kupola, top i gusenice sa jednom slikom palete od 32 px. `metallicFactor` je bio 0,36, pa je postavljen na 0, a `roughnessFactor` sa 0,54 na 0,9, jer je previše sijao (vlasnik). Dve zelene boje palete zamenjene su sovjetskom 4BO, istom kao na SU-85 (vlasnik), narandžasto svetlo je svetlo metalno sivo, a tamnozeleni točkovi, čija guma nije odvojena, čelik kao gusenice ([standard](../../../../docs/OBRADA-3D.md#istorijska-boja), vlasnik). Zvezde na kupoli ([oznake](../../../../data/markings.json)) imaju 16 trouglova. Prednja strana je +z. U igri je visok 2,45 m, pa je dug 5,85 m bez topa i širok 2,9 m, kao pravi.

Ima 921 trougao (T-34-85 1.515), materijal 1, slika 1; fajl 11 KB. U katalogu je stavka „T-34 lowpoly” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. [Izvorna stranica](https://sketchfab.com/3d-models/t-34-low-poly-tank-fc128adffa18499f85205a6743d1e671).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).

Skrivene strane i naličja [izvornog modela](../../../images/sources/vehicles/t-34-lowpoly-detail/model-source.glb) skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 921 na 877 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.

[Dorađena](detail.glb) je jedini izgled u katalogu. Atlas od 512 × 512 ima nacrtane rešetke motora, poklopce i otvore, šrafove, šarke i nosače, kao i glavčine, gumene obruče i karike gusenica. Model ima 877 trouglova. [Crtež i priprema](../../../images/sources/vehicles/t-34-lowpoly-detail/README.md).
