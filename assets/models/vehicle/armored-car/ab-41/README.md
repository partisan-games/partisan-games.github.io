# AB 41

Jedini model je [german-dunkelgrau-retopo.glb](german-dunkelgrau-retopo.glb), Dunkelgrau verzija bez bočne antene; vlasnik je izabrao da ostane samo ona, pa bazen vozila i oba kataloga koriste isti fajl.

Polazni model je vlasnikov `armored_car_ww2.glb`, Autoblinda AB 41 sa topom 20 mm. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/armored-car-ww2-3b55244be1624e5496a092412e5d0f5c). Dunkelgrau teksture su nacrtane generatorom na UV šablonima, uz paletu odobrenog Panharda 178; sitni detalji su likovna rekonstrukcija, bez pripisanog mesta, datuma i jedinice. Krstovi i partizanske zvezde su [dodaci](../../../../../data/markings.json). Nos je −x. Razmera prati srednju meru stvarne dužine i širine, 5,20 × 1,92 m.

Geometrija je smanjena sa 11.213 na 5.266 trouglova. Agresivno otključavanje ivica razvlačilo je spojeve oplate, pa su sačuvane granične ivice delova koji se sastavljaju, a gume imaju stroži prag pojednostavljenja. Zadržani su oblici rešetke i otvora kod svetala. [Zajednički WebP atlas](dunkelgrau-atlas.webp) zadržava izvorne piksele i oštro filtriranje. Delovi sa istim atlasom su spojeni, pa katalog crta karoseriju i detalje u 15 delova umesto 98.

Četiri vozna točka dele jednu zatvorenu mrežu od 192 trougla sa [teksturama felne i gazećeg sloja](road-wheel.webp) prenetim sa postojećeg modela. Svaki točak ima svoju osu i čvor `steer-` iznad sebe, a zadnja osovina skreće suprotno od prednje (`steerFactor: -1`). Bočni rezervni točkovi su deo trupa. Sa pokretnim točkovima ceo model crta se u 19 delova i ima 5.077 trouglova. [Muzejski opis upravljanja AB 41](https://www.lombardiabeniculturali.it/scienza-tecnologia/schede/4v020-00028/)
