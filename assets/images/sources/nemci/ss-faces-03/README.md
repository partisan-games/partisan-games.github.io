# Treća lica SS strelca i SS mitraljesca

Vlasnik je zatražio po još jedno lice za dva najčešća neprijatelja. [Generisani izvornik](generated.png) sadrži dve zasebne zakrpe kože lica, bez kose, kape, uniforme ili opreme. [Stvarni prompt, poreklo i hashovi](generation.json) beleže **tekstualni zahtev bez ijedne priložene slike**; fotografije su pregledane samo kao istraživački uzori.

## Fotografski uzori

Za zreliji lik strelca korišćen je [vojnik kod bolnice St. Georg u Lajpcigu](../../../../../docs/references/ww2-yu/nemacka-lica/pixpast-8782-leipzig.jpg), [predmet zbirke PixPast](https://pixpast.com/product/soldier-at-the-st-georg-hospital-in-leipzig-germany-1940/). Stranica navodi 1940, dok sličan pregledni unos navodi 1941; godina nije proširena u dokaz identiteta. Opis prati izduženije lice, uže obraze, linije uz nos i ispod očiju i sitnije usne. Izraz je prilagođen ozbiljnom stavu lika; starost je vizuelna procena, ne poznata godina rođenja.

Za mlađi lik mitraljesca korišćen je [vojnik u Beču](../../../../../docs/references/ww2-yu/nemacka-lica/pixpast-vienna-1943.jpg), [predmet iz 1943](https://pixpast.com/product/portrait-of-a-soldier-in-wehrmacht-uniform-in-vienna-1943/). Opis prati mlađe ovalno lice, finije obrve, uži nos i mirniji zatvoren izraz. Imena fotografisanih ljudi i tačne nijanse šarenica nisu utvrđeni. Novi likovi nisu predstavljeni kao te osobe, niti su njihove uniforme, činovi i jedinice preneti u katalog.

Vidljive boje kože prate ove kolor kopije; filmski zapis nije kalibrisana karta boja. Postojeće kose, odvojene mape očiju i mali otvori za oči na UV mapi ostaju isti. To nije tvrdnja da je prirodna boja očiju utvrđena na fotografijama. Poreklo i prava neizmenjenih javnih fotografskih pregleda sa sačuvanim vodenim žigovima čuva [registar uzora](../../../../../docs/references/ww2-yu/nemacka-lica/sources.json).

## Priprema i katalog

[Postupak](preparation.json) čuva podelu generisanog lista, koordinatne redove za poravnanje, pravougaonike na postojećim UV mapama, poligone maski i zaštitu otvora očiju. [Maska strelca](rifleman-mask.png) i [maska mitraljesca](gunner-mask.png) dozvoljavaju promenu samo središnjeg lica. Koža zakrpe postepeno prelazi u izvorne boje na ivici; svi pikseli izvan maski ostaju potpuno isti.

[Stariji strelac](../../../../models/character/soldier/nazi/faces/face-mature.webp), 256 × 256, koristi osnovu prethodnog obrijanog izgleda. [Mlađi mitraljezac](../../../../models/character/soldier/german-machine-gunner/german-heavy-pixel-art/face-young.webp), 128 × 128, koristi osnovu njegovog drugog lica. Završne slike su RGB lossless WebP (`exact=True`, `method=6`), bez izmene FBX-a, geometrije, UV-a, kostura ili klipova.

U [postojećoj registraciji kataloga](../../../../../catalog/stories/characters3d.js) dopunjeni su postojeći izbori `Lik`: strelac dobija `Stariji`, a mitraljezac `Mlađi`. Oba sada imaju po tri izbora; podrazumevani izbori nisu promenjeni. Izbori koriste postojeći `face` u `soldierDress`, uz sve tri uniforme i oba izbora oznaka; kod mitraljesca i uz postojeća tri oružja. Nova funkcija kataloga ili UI nije dodata.

## Provere i trošak

[Poređenje](comparison.webp) prikazuje prethodno i novo lice oba modela spreda i sa strane u Blenderu 4.5, CPU Cycles, 12 uzoraka, 500 × 500, pri istom svetlu i razmeri. Odvojene mape očiju nisu menjane, a poređeni su FBX hashovi sa Git izvornicima i svi pikseli izvan maski. ESLint registracije i ciljane provere datoteka su odvojene od pregleda prikaza; vlasnik izričito proverava katalog, pa pregledač nije pokretan niti se ovde tvrdi da je vizuelno prihvatanje završeno.

Strelac zadržava 11.266 trouglova, a mitraljezac 10.281, sa po 23 izvorne grupe. Dve dodatne male mape ne dodaju materijale ni pozive iscrtavanja; dele se između uniformi. Ne menjaju se modeli ili grupe koje koriste postojeće oznake i pokret. Korišćenje svih lica u igrama preuzima Claude po [pravilu o licima](../../../../../docs/ART.md#3d).
