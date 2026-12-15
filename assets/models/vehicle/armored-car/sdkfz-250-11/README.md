# Sd.Kfz. 250/11

[model.glb](model.glb) je nemački laki polugusenični transporter Sd.Kfz. 250/11 sa teškim protivtenkovskim puškom-topom 2,8 cm sPzB 41 i mitraljezom MG 34. Sd.Kfz. 250 je u Jugoslaviji potvrđen (250/9 divizije Nordland kod Topolovca 1943), a sama varijanta 250/11 nije. Autor [dlake](https://sketchfab.com/HumanGrunt), [izvorna stranica](https://sketchfab.com/3d-models/sdkfz-25011-with-spzb-41-bec5d2fb59944abd8a5f1bca206f3c21) (CC BY 4.0).

Materijali `body` i `tracks` bili su `BLEND`, a imaju samo izreze, pa su `MASK` sa granicom 0,5. Slike su sa 1024 na 512 px, pa WebP; skrivenih strana nema, jer je kabina otvorena, a materijali su dvostrani. [glb-decimate.py](../../../../../scripts/glb-decimate.py) sa podrazumevanim granicama staje na 17.070 i izgleda isto; sa labavim (`--texels 1 --shading 3 --tolerance .004`) na 9.832 se buši donji prednji lim i krivi gusenica, a na 13.594 zadnja ploča dobija tamnu prugu i glavčine točkova trouglaste, pa ostaje 17.070.

Ima 17.070 trouglova (od 17.346), materijala 3, slika 4 (512 px i manje); fajl 508 KB (od 3,8 MB). Napred je −x. Visok je u igri 2,26 m do vrha antene: dužina i širina daju sličnu razmeru prema pravih 4,56 × 1,95 m ([Wikipedia](https://en.wikipedia.org/wiki/Sd.Kfz._250)), pa je uzeta njihova srednja. U katalogu je zasebna stavka „Sd.Kfz. 250/11” iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima.

Proverom tekućeg GLB-a sve ugrađene slike imaju čitaoca preko materijala i tekstura. Čišćenje nekorišćenih slika zato nije potrebno. [Pregled materijala](../../../../images/sources/vehicles/material-review/README.md).
