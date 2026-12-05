# Panhard 178 · nemačka Dunkelgrau varijacija

[Nova varijacija](../../../../models/vehicle/armored-car/panhard-178/german-dunkelgrau.glb) koristi istu geometriju, UV, dimenzije i postojeće krstove kao [osnovni model](../../../../models/vehicle/armored-car/panhard-178/model.glb). U [katalogu](../../../../../catalog/stories/vehicles3d.js) izbori su `Dunkelgrau` i `Maskirna`, sa `Dunkelgrau` kao prvim i podrazumevanim izgledom po nalogu vlasnika. Adresa: [Panhard 178 · Dunkelgrau](http://localhost:8080/pages/catalog.html#3d/oklopna-vozila/panhard-178/dunkelgrau).

## Uzori i istorijski obim

Vlasnikovi [sačuvani uzori](../../../../../docs/references/ww2-yu/panhard-178/README.md): crno-bela fotografija dva vozila sa nemačkim krstovima i ilustracija/galerija ICM 35374. Fotografija daje uporište za jednobojan izgled i bočne krstove; autor, mesto, datum i jedinica nisu utvrđeni, a crno-beli snimak ne potvrđuje nijansu. ICM prikaz je sekundarni uzor zakovica, otvora i tamnosivog oklopa; nije dokaz konkretnog ratnog vozila.

Boja polazi od projektne baze [RAL 7021 Dunkelgrau](../../../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md): rana nemačka šema, uz malo posvetljenje prema [pravilu efekta razmere](../../../../../docs/ART.md#3d). Osnovni ton novog atlasa je približno `(61,64,66)`. Ne pripisuje se služba određenoj jedinici, na određenom mestu ili u Jugoslaviji; nema izmišljenog broja. Zadržani su postojeći odvojeni krstovi na bokovima trupa i zadnjoj strani kupole. Zadnja oznaka je zadržana projektna rekonstrukcija, ne detalj dokazan dostavljenim bočnim snimkom.

## Novi crtež i priprema

Generator nije dobio staru obojenu teksturu. [Čist šablon oklopa](body-uv-guide.png) napravljen je od granica postojećih UV ostrva preko jednobojne podloge; [šablon točkova](wheels-uv-guide.png) prikazuje samo raspored gume i metalnih delova. Stare slike [oklopa](baseline-0.webp), [točkova](baseline-1.webp) i [oznaka](baseline-2.webp) sačuvane su radi evidencije, ali njihovi pikseli nisu prenošeni u novi crtež.

Dve zasebne generacije ugrađenim `image_gen.imagegen`: [novi oklop](body-generated.png) i [novi točkovi](wheels-generated.png), sa po jednim čistim tehničkim šablonom kao prilogom. [Stvarni promptovi, hashovi i mere](generation.json). Istorijske fotografije nisu slane generatoru. Oklop je nacrtan jednobojno, sa zakovicama, šarkama i otvorima; preostala zelena ili smeđa francuska maskirna šara nije deo nove slike.

[Postupak pripreme](preparation.json): najbliže uzorkovanje na [oklop 512 × 512](body.webp) i [točkove 256 × 256](wheels.webp), usklađivanje osnovnog tona i uklanjanje svetlih tehničkih obrisa gume. Obe slike imaju po 48 boja, bez ditheringa, i čuvaju se kao RGB lossless WebP (`exact=True`, `method=6`). U novu kopiju GLB-a ugrađene su samo te dve nove slike, preko postojećih alata za GLB; uklonjeni su neupotrebljeni bajtovi starih slika. Materijal i slika krstova nisu menjani.

## Provere i trošak

Svaki accessor položaja, normala, UV-a i indeksa upoređen je sa osnovnim modelom; podaci su identični. Čvorovi, materijali, dimenzije i ugrađena slika oznaka takođe su sačuvani. Model ima 5.105 trouglova vozila i 216 postojećih trouglova oznaka, ukupno 5.321, sa tri materijala. Ne dodaju se materijali ili pozivi iscrtavanja; postojeći `mergeStill` ostaje isti.

Nova kopija ima oko 0,53 MB naspram 0,43 MB osnovne; rast je u dve novonacrtane lossless slike, pri istim dimenzijama i broju materijala. Paleta od 48 boja smanjuje fajl u odnosu na punokolorni nacrt. Menja se samo kataloška registracija izbora modela; bazen vozila, logika igre i ponašanje uništenja ostaju postojeći.

Pregledač i Blender render nisu pokretani. HTTP i provera strukture resursa ne dokazuju vizuelni prikaz na modelu; provera promene izgleda, povratka osnovnog, šavova i postojećih faza uništenja ostaje u [AR-37](../../../../../docs/PLAN.md#ar-37).
