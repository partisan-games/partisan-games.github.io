# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-27](#ar-27) | Bolja slika Panzera III: Dunkelgrau, a nova tekstura ako ne bude dovoljno | Claude, Codex | 📋 TODO |
| 2 | [AR-29](#ar-29) | Manje crtanja: atlasi slika Panthera i Shermana lowpoly | Claude | 📋 TODO |
| 3 | [IG-45](#ig-45) | Partizanke u svim nivoima sa partizanima, oko 20–25% boraca | Claude | 📋 TODO |
| 4 | [AR-26](#ar-26) | Oznake na 3D vozilima: krst, broj na kupoli, crvena zvezda | Claude | 🔄 U toku |
| 5 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač je mitraljezac na vozu, do cilja | Vlasnik, Claude | 📋 TODO |
| 6 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 7 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 8 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 9 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="ar-27"></a>
### AR-27 · Slika Panzera III

[Panzer III](../assets/models/tank/panzer-III-detailed/README.md) ima svetlosivu sliku umesto Dunkelgrau, a gusenice su na njoj razmazane pruge (vlasnik, 3. 12. 2026).

- [x] Postojeća slika prebojena u Dunkelgrau, viđenu izdaleka (`from_afar`), [skriptom za farbanje](../scripts/paint-vehicles.py).
- [ ] Ako tenk i dalje izgleda slabo, nova slika od Codexa, po postojećem razvijanju modela. Gusenice ostaju razmazane pruge i u Dunkelgrau slici, jer je njihov deo slike razvučen po razvijanju modela; to popravlja samo nova slika.

<a id="ar-29"></a>
### AR-29 · Manje crtanja tenkova

Svaki materijal dela je jedno crtanje. [Spajanje](../core3d/geometry/mergeParts.js) sada deli i delove sa više materijala, pa Panzer III teški ima 3 crtanja umesto 39, Kübelwagen 3 umesto 13, a GAZ-AAA 4 umesto 18. Ostaju tenkovi sa mnogo slika: M4 Sherman lowpoly ima 12, a Panther 6 materijala, svaki sa svojom slikom.

- [ ] Slike Panthera u jednom atlasu, jedno crtanje umesto šest: svaka njegova slika pokriva se jednom (UV od 0 do 1), pa atlas od 1024 i pet malih slika ne gubi oštrinu, ali [fbx-patch](../scripts/fbx-patch.py) za to mora da nauči da prepiše UV i spoji materijale u FBX-u.
- [ ] Dilema za M4 Sherman lowpoly: njegove slike se ponavljaju po površini (gusenice do osam puta, ploče trupa nekoliko puta), a atlas ne ume da ponavlja deo slike, pa bi trouglove trebalo seći na granicama ponavljanja, što dodaje trouglove i menja geometriju. Bez toga ostaje na 12 crtanja.

<a id="ig-45"></a>
### IG-45 · Partizanke u nivoima

U svakom nivou u kom se bore partizani oko 20–25% boraca su žene (vlasnik, 2. 12. 2026); u 3D nivoima to su [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js).

- [x] Popis 3D nivoa i koliko partizanki ide u svaki (20–25% boraca):
  - [Bihać](../scenes/bihac/Main.js): 10 drugova lutaju ulicama, od njih 2–3 partizanke;
  - [Drvar](../scenes/drvar/Main.js): 7 drugova na položajima, od njih 2;
  - [Jablanica](../scenes/jablanica/Infantry.js): 11 boraca, od njih 2–3;
  - [Kraljevo](../scenes/kraljevo/Main.js): 6 partizana, od njih 1–2;
  - [Oštrelj](../scenes/ostrelj/Main.js): oko 20 boraca u vozu, pratnji i masi na peronu, od njih 4–5;
  - [Spomenici](../scenes/spomeniks/Main.js) imaju samo igrača, a [Crveni krst](../scenes/crveni-krst/Main.js) imenovane logoraše, pa ostaju bez izmene.
- [x] Partizanke uvedene u svaki od tih nivoa, u podrazumevanoj odeći iz kataloga, sa svojim oružjem i opremom.
- [x] Partizanke u 2D nivoima, iz [zajedničkog arta](../core/actor/soldiers/partisanWomenArt.js): na [Neretvi](../scenes/neretva/BridgeCrossing.js) dve od sedam u koloni koja trči, kod [Trsta](../scenes/trieste/Escort.js) jedna od četiri u pratnji tenka, i njena zamena kad padne, a kod [Franje Kluza](../scenes/franjo-kluz/AirfieldGuard.js) jedna od šest straža na svakom aerodromu. [Prikaz vojnika](../core/actor/soldiers/SideSoldierSprite.js) bira hod ili trk prema stvarnoj brzini, a trk ima svoj korak; u katalogu Partizanka (Drvar) i Kerović hodaju i trče na komandu.
- [ ] Dilema za [Ustanak](../scenes/uprising/Main.js): partizana su trojica (posluga, zastavnik i strelac), a strelac prvi zauzima mesto palog posluge i tada dobija crtež muške posluge, pa bi partizanka pred igračem postala muškarac. Partizanka ide tamo tek kad posluga dobije i ženski crtež.
- [ ] Dilema za [Šoltu](../scenes/solta/Passengers.js): partizani u čamcu su crtež odozgo, a partizanke takvog crteža nemaju; treba nov crtež od Codexa.
- [ ] Dilema za Trst: partizanka iz Drvara nosi automat, ali u pratnji puca ritmom puške kao ostali, da težina nivoa ostane ista.

<a id="ar-26"></a>
### AR-26 · Oznake na 3D vozilima

Uz istorijsku boju i [upečene senke](ART.md#3d), vozila dobijaju oznake kao male nalepnice preko modela: nemački krst, broj na kupoli ili crvenu zvezdu, svaka kao jedna mala slika na nekoliko trouglova (vlasnik, 3. 12. 2026). Slika preko celog modela, sa prljavštinom i ogrebotinama, traži posebno razvijanje svakog modela za teksturu, pa ostaje van ove stavke.

- [x] Istorijske oznake po vojsci i periodu, kao male slike, i način da se nalepe na vozilo u fajlu modela, na jednom vozilu za probu ([Panzer III izbliza](../scripts/glb-decals.py)).
- [x] [Panhard 178](../assets/models/vehicle/armored-car/panhard-178/README.md) ima nemačke oznake, jer su zaplenjeni služili Nemcima (vlasnik, 3. 12. 2026).
- [x] GLB oklopna vozila bez oznaka dobila su ih: SU-85, oba T-34-85 i BA-64 crvenu zvezdu, Sherman V i mali Sherman belu; Panzer 38(t), Sd.Kfz. 222 i 231, T-26 i američki Sherman ih već imaju u slici.
- [ ] FBX vozila (Tiger, Panther, teški Panzer III, Renault FT, Ehrhardt, Lancia, Kübelwagen, VW 82E, GAZ, kamioni) nemaju oznake. Dilema: nalepnica u FBX traži nov materijal sa slikom i nove geometrije u binarnom FBX-u, što [fbx-patch](../scripts/fbx-patch.py) još ne ume; jednostavnije je da igra uz model učita mali GLB sa oznakama (`markings.glb` pored modela), ali to menja zajednički učitavač u `core3d`.
- [ ] Dilema: kamioni i automobili (Opel Blitz, ZIS-5, GAZ, Kübelwagen, Ford) u ratu uglavnom nisu nosili krst ili zvezdu, nego tablice i znak jedinice; da li ih ostaviti bez oznaka.
- [ ] Dilema: Hotchkiss H35 je, kao i Panhard, francuski tenk koji su Nemci koristili i u Jugoslaviji; da li i on dobija nemačke krstove.

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

Ideja vlasnika (3. 12. 2026). [Oštrelj](../scenes/ostrelj/Main.js) više nije samo uvod: kad se borci ukrcaju, kamera ne gleda voz kako odlazi, nego počinje nivo. Igrač je mitraljezac na vagonu, a neprijatelji iskaču sa svih strana pruge, kao u [Oslobođenju Beograda](KONTEKST.md#liberation-of-belgrade-otpisani), samo u 3D. Pobeda je kad voz stigne na cilj.

- [ ] Odrediti cilj vožnje, na primer Bihać ili front.
- [ ] Nivo napravljen po dogovorenom.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)); obim dorade dogovara vlasnik.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)); ime i obim dorade su otvoreni.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.
