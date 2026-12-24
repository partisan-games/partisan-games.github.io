# Junkers W 34

[model.glb](model.glb) je nemački jednomotorni laki transportni avion Junkers W 34, sa talasastim limom i otvorenom pilotskom kabinom. Izvor je [„Junkers W 34”](https://sketchfab.com/3d-models/junkers-w-34-a2e6bdae2932417b9403866d652fbc15) autora [Dave Love](https://sketchfab.com/Tyler_Dave), CC BY 4.0. U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Model je sivi, bez oznaka u slici, pa su nemačke oznake dodaci. Raspon u fajlu je 19,5 jedinica, a pravi 17,75 m. Elisa (dve lopatice i kapa) izdvojena je iz trupa u čvor `propeller-1`, sa ishodištem na osi kape. Trup i paneli su imali metalnost 0,5, pa su dobili 0 i hrapavost 0,9.

Trouglovi: 88.879 u izvoru, 63.498 posle skrivenih strana, 25.913 posle sabijanja Meshoptimizerom ([glb-attribute-simplify.mjs](../../../../scripts/glb-attribute-simplify.mjs), prag 0,0017). Granica: prag 0,002 (25.204 trougla) razvlači sliku bočnih prozora preko vrha trupa. [glb-decimate.py](../../../../scripts/glb-decimate.py) sa podrazumevanim granicama staje na 54.104.

Fajl: 5.042.232 → 486.636 bajtova. Ima 13 materijala i 13 slika do 512 px, u WebP-u osim jedne manje kao PNG. Sedam malih materijala su instrumenti u kabini.

Završna mreža ima 21.577 umesto 25.913 trouglova. GLB je smanjen sa 486.636 na 464.984 bajtova. Sabijena je unutrašnjost. Oplata, bočni prozori, elisa i osam zasebnih oznaka provereni su u katalogu.
