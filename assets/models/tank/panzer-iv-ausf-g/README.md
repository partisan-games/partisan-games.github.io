# Panzer IV Ausf. G

[model.glb](model.glb) je vlasnikov `pz.kpfw.iv_ausf.g.glb` (8. 12. 2026). Nemački srednji tenk Pz.Kpfw. IV Ausf. G sa dugim topom 7,5 cm i kočnicom na ustima, u trobojnoj kamuflaži. Slike su smanjene na 512 px i spojene istovetne (18 materijala → 4), pa su u WebP-u. Top je ka +x (`right`). Model je dug 2,5 jedinica; meren je po srednjoj razmeri dužine sa topom (7,02 m) i širine (2,88 m) pravog ([izvor](https://en.wikipedia.org/wiki/Panzer_IV)), pa je visok 2,93 m. Komandir u kupoli je skinut (vlasnik).

Skrivene strane su uklonjene bez promene izgleda (14.952 → 13.358). Stroga decimacija ne skida nijedan trougao; labava (`--texels 1 --shading 3 --tolerance .004`) je loša na 7.904, 10.631 i 11.995 trouglova: točkovi postaju uglasti, a slika gusenica se razvlači odozdo, pa je model ostao ceo.

Izvajane gusenice zamenjene su glatkim trakama sa 99 karika po strani ([glb-belts.py](../../../../scripts/glb-belts.py)), koje prate originalnu gusenicu: obavijaju zadnji i pogonski točak, a gornji deo je ravan po povratnim valjcima. Granica po dužini (`along`) drži zadnju i prednju ploču van obrisa, jer se bez nje traka dizala do blatobrana.

[german-dunkelgrau.glb](german-dunkelgrau.glb) je Dunkelgrau varijacija ([skript](../../../../scripts/glb-dunkelgrau-variant.py)): slike trupa i ploča broja kupole su jedan ton sa samo crtežom ploča, bez kamuflaže, čije su tri boje pre toga svedene na istu svetlinu, i bez autorovog zatamnjenja slika (0,7); gusenice ostaju čelik. Bazen i katalog prikazuju samo nju; [model.glb](model.glb) je izvor za skripte.

Oznake su [dodaci](../../../../data/markings.json), na mestima i u veličini kakve je slika imala, izračunatim iz UV-a: krst na bokovima nadgrađa i na zadnjoj ploči, i žuti broj 333 na bočnim pločama kupole i pozadi (`number-333`, [marking-pictures.py](../../../../scripts/marking-pictures.py), bez obruba, koji ga je odvajao od kamuflaže); partizani nose crvene zvezde umesto krstova. U [model.glb](model.glb) su krstovi i broj obrisani iz slika i popunjeni okolinom, a lica pod oznakama, nacrtana naopako, okrenuta su ka spolja ([skript](../../../../scripts/glb-flip-under-markings.mjs)).

Ima 13.358 trouglova (izvor 14.952), materijala 4, slika 4 (do 512 px); fajl 216 KB (izvor 8,5 MB), a siva varijanta 256 KB. U katalogu je zasebna stavka „Panzer IV G” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [DimLis](https://sketchfab.com/DimLis), [izvorna stranica](https://sketchfab.com/3d-models/pzkpfwiv-ausfg-b6582bce417d45ac8a89e082f22c494e).
