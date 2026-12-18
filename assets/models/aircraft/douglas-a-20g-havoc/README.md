# Douglas A-20G Havoc

[model.glb](model.glb) je američki dvomotorni laki bombarder A-20G Havoc, sa nosom od četiri vidljiva mitraljeza i gornjom kupolom. Izvor je [„A-20G Havoc (USAAF)”](https://sketchfab.com/3d-models/a-20g-havoc-usaaf-f827b8972f5c49608a3675c4e45a732b) autora [42manako](https://sketchfab.com/42manako), CC BY-NC 4.0. U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Maslinasta boja, zvezde i broj 42 naslikani su u slici, pa oznake iz [markings.json](../../../../data/markings.json) ne trebaju. Model je u metrima (raspon 18,37 m prema pravih 18,69 m). Elise sa tri lopatice su čvorovi `propeller-1` (leva) i `propeller-2` (desna), sa ishodištem na osovini. Otvoren bombni prostor nosi tri preklopljena tovara bombi; skrivene strane su skinule unutrašnje, pa se vidi isto. Potpuno providna kada gornje kupole (alfa 0) je skinuta, jer ništa ne crta.

Trouglovi: 70.772 u izvoru, 41.156 posle skrivenih strana, 29.238 posle sabijanja [glb-attribute-simplify.mjs](../../../../scripts/glb-attribute-simplify.mjs). Spolja je model već lowpoly (oko 4.300 trouglova), a većinu nosi unutrašnjost kabine i kupole, koja se vidi kroz staklo. Unutrašnjost je sabijena najvećim pragom skripta (0,01) bez vidljive razlike; trup u drugom prolazu pragom 0,0005, jer već 0,001 menja odsjaj na nosu. Bombe su izuzete: prag 0,008 briše upaljače na vrhovima.

Fajl: 14.069.880 → 571.428 bajtova. Ima 15 materijala (tri stakla) i 12 slika do 512 px, u WebP-u.

Završna mreža ima 21.136 umesto 29.238 trouglova. GLB je smanjen sa 571.428 na 540.288 bajtova. Pojednostavljene su unutrašnjost kabine i kupole. Spoljašnja oplata, staklo, elise i geometrija bombi sačuvani su.
