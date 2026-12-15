# Heinkel He 111 B · nova pixel art tekstura

Vlasnikov zahtev: nacrtati novu teksturu za [He 111 B u katalogu](http://localhost:8080/pages/catalog.html#3d/avioni/heinkel-he-111-b), po postupku prihvaćenom za Ju 87 lowpoly 2. Nova slika je podrazumevana; izvorna fotografija nije korišćena kao podloga generatora.

## Crtež i raspored

`generated.png` je nov crtež ugrađenog `image_gen.imagegen`, na čistom `uv-guide.png`. Stvarni prompt je u `prompt.txt`; `generation.json` beleži ulaz i izlaz. `make-guide.py` pravi vodič iz numeričkih UV podataka u `surface-polygons.json`, koje `export-uv.py` izdvaja Blenderom bez renderovanja. Ostrva imaju neobičnu, delimično preklopljenu projekciju iz izvorne fotografije: nisu prepakivana. Gornje i donje površine koje dele iste piksele ne mogu dobiti potpuno nezavisne šeme bez promene UV-a.

`prepare.py` bira najčešću boju svake ćelije 4 × 4 u normalizovanom crtežu od 1024 px. Logička mreža je 256 × 256, uz 32 zelene/tamne i 12 plavih nijansi u paleti i dve rezervisane boje identifikacije. Bočna mapa ostaje 512 × 512 sa oštrim uvećanjem. Paleta se računa samo iz korišćenih ostrva; plavo staklo ne sme postati zeleno. Male mape tehničkog crteža i metala svedene su na 8 × 8 i 16 × 16 jer stvarna UV ostrva koriste gotovo jednobojne delove. Sve slike su lossless WebP.

Materijali sa UV koordinatama jednake vrednosti nemaju površinu za novi crtež. Njihove ravne boje usklađene su sa novom teksturom: zelena oplata, svetloplava donja boja i plavo staklo. Sačuvani su izvorna alfa i režim providnosti stakla.

## Istorijski uzor i oznake

Zatečeni naziv modela ostaje He 111 B; zastakljen nos i ime stare teksture upućuju na kasniji P/H oblik, kako već beleži README modela. Novi art je stilska rekonstrukcija evropske rane ratne šeme, bez pripisivanja određenoj jedinici, mestu ili datumu u Jugoslaviji.

[Flug Revue, prikaz propisa za He 111 P/H iz 1938](https://www.flugrevue.de/klassiker/aus-den-dienstvorschriften-der-deutschen-luftwaffe-tarnfarben-fuer-die-heinkel-he-111-p-und-h/) opisuje RLM 70/71/65; [Italeri 1436, šema H-2 iz septembra 1940, str. 7](https://cdn.simba-dickie-group.de/downloads/510001436/510001436_Heinkel_He_111_H.pdf#page=7) je sekundarni vizuelni uzor rasporeda, ne dokaz jedinice ovog modela. Ekranske RGB nijanse su likovno prilagođene razmeri.

Krstovi i repne oznake odvojeni su u postojeći sistem `data/markings.json`: dva boka trupa, oba gornja krila i obe strane repa koje je izvorna slika već pokrivala preko ogledanih UV-a. Položaji i normale izračunati su baricentrično iz stvarnih površina. Pravougaoni obuhvati oznaka približavaju izvorne dimenzije; krilna oznaka iz kose fotografije pojednostavljena je na obuhvat dodatka. `cross.webp` je postojeći native pixel art, a `luftwaffe-fin.webp` čista crno-svetla geometrijska oznaka iz postojećeg obrasca u `scripts/marking-pictures.py`, bez crvene trake ili belog diska. Alfa je binarna; nema novih vojski ili izmišljenih kodova. Slabo čitljivi postojeći delovi identifikacije sačuvani su kao ograničena maska silueta.

Netaknut primljeni model čuva `assets/models/aircraft/heinkel-he-111-b/art-source/marked.glb`. Alternativna **Osnovna** u `art-source/model.glb` ima staru mapu očišćenu samo ispod odvojenih oznaka, da ih katalog ne prikazuje dvaput. Maska je `original-marking-mask.png`; okolna boja popunjena je iz granica oznake. Ostali pikseli stare slike ostali su isti.

## Trošak i provera

Model nije povezan sa nivoima. Zadržan je ranije olakšan model od 2.774 trougla i sedam materijala; jednobojna donja strana daje jedanaest osnovnih poziva za iscrtavanje, a šest odvojenih oznaka dodaje šest poziva. Geometrija se ne optimizuje ponovo u zadatku za teksturu. Tačna završna veličina GLB-a je u `preparation.json`; ona ne uključuje dodatno učitane oznake.

Ponovljiva priprema: `python -B assets/images/sources/aircraft/heinkel-he-111-b/prepare.py`. `preparation.json` beleži hashove mapa i binarnih delova osnovne pripreme. Čvorovi, kostur i animacije ostaju isti; pozicije, normale, UV koordinate i ukupan broj trouglova provereni su i posle razdvajanja materijala. Pregledane su same 2D mape i provereni njihovi podaci. Vlasnik je izabrao pripremu **bez pregledača**: model iz uglova, UV šavovi pod svetlom, položaj dodataka na prikazu, prebacivanje varijacija i faze oštećenja nisu vizuelno provereni. Testovi nisu pokretani.

### Jednobojna donja strana

Bočni krstovi imaju `acrossMaterials: true` u `data/markings.json`: postojeći projektor oznake obuhvata obe grupe materijala istog tela. Tako jedna oznaka ostaje cela na granici plave i maskirne boje, uz iste položaje, dimenzije i jednu geometriju dodatka po oznaci. Regresioni test u `tests/unit/markings.test.js` opisuje prelaz preko dva susedna materijala; nije pokrenut tokom rada.

Po vlasnikovom zahtevu donja strana je ujednačena u svetloplavu `(137, 163, 171)`, sa granicom spuštenom prema dnu trupa. `underside.mjs` postojećih 604 trougla glavne oplate čija normala ima komponentu nadole veću od 0,65 dodeljuje postojećem materijalu `material`; zaobljeni bokovi zadržavaju kamuflažu. Na sredini trupa najviši centar plave plohe spušten je sa oko −25 na −53 jedinice izvornog modela. Zastakljeni nos je izuzet; gornje teksture, elise i staklo ostaju isti. Nema novih temena, promene oblika ili UV-a: razdvojeni su samo spiskovi trouglova prema materijalu. Dekodirani atributi glavne oplate čuvaju se bez gubitka i dele između obe grupe; ostali Draco delovi ostaju nepromenjeni. Ovo povećava fajl i dodaje jedan poziv za iscrtavanje, a uklanja šaru sa donjih ploha i pored njihovog zajedničkog UV prostora sa gornjom stranom. `underside.json` beleži numeričke provere.
