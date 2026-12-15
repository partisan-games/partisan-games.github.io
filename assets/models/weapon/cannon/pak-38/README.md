# 5 cm PaK 38

[model.glb](model.glb) je nemački protivtenkovski top 5 cm PaK 38 sa raširenim krakovima, od autora [mamont nikita](https://sketchfab.com/mamontnikita62), [izvorna stranica](https://sketchfab.com/3d-models/pak-38-a18db811e8bc422d8aed3cc1a469ddc2), CC-BY-4.0. Cev je duž −z. U katalogu je zasebna stavka „5 cm PaK 38” u artiljeriji, iz [bazena](../../../../../core3d/actor/derived/ww2Guns.js), a nije u nivoima.

Razmera je po cevi sa njuškom, 3,175 m (L/63,5, [de.wikipedia](https://de.wikipedia.org/wiki/5-cm-PaK_38)): od usta do kraja zatvarača je 403,5 jedinica, pa je top visok 1,21 m. Dužina i širina modela tada odstupaju od [Wikipedije](https://en.wikipedia.org/wiki/5_cm_Pak_38) (4,75 m u maršu, 1,85 m) do 5 %, a njena visina od 1,05 m dala bi cev od 2,8 m.

Obrada: slike sa 1024×512 na 512×256, `metallicFactor` 0 na materijalu sa mapom hrapavosti, skrivene strane 27.690 → 26.109, slike u WebP i Draco. Decimacija ([skript](../../../../../scripts/glb-decimate.py), snimci pre i posle odozgo, odozdo, sa strane i izbliza): strogim granicama skript ništa ne skida; delovi cevi i lafeta (`Object_2`, `Object_3`) ostaju celi, jer smanjenje `Object_3` već za 17 % pravi svetlu prugu na dnu kolevke. Lafet sa točkovima i krakovima (`Object_5`, `Object_6`, 11.214) sabijen je labavim granicama (`--texels 1 --shading 3 --tolerance .004`) binarnom pretragom: 5.607, 7.008 i 7.709 nisu prošli (uglast obod gume), 8.410 je isti, pa lafet ima 8.393.

Ima 23.288 trouglova, materijala 2, slika 5; fajl 4,04 MB → 0,48 MB.
