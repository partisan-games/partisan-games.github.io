# Statistike modela

Prikupljene osobine mašina koje igre koriste ili planiraju, kao izvor za njihove vrednosti u kodu. Svaki model dobija svoju brzinu, oklop, vatrenu moć i zdravlje, a domet je za sve ceo ekran ([pravilo](ARHITEKTURA.md#gradivni-blokovi)). Vrednosti se prenose kao odnosi među modelima i prilagođavaju igri; istorijska vernost nije cilj.

**Izvori:** infobox i tabela „Specifications” engleske [Wikipedije](https://en.wikipedia.org/) (stranica je `source` u zapisu modela) i javni podaci igre War Thunder iz [War-Thunder-Datamine](https://github.com/gszabi99/War-Thunder-Datamine), grana `master`. Podaci War Thundera su već prilagođeni balansu te igre. Za tenkove su brzina i masa iz njihove fizike vozila, ne iz polja `maxFwdSpeed`, koje je ograničenje igre. „Izdržljivost” aviona je zbir izdržljivosti njegovih delova u War Thunderu i služi samo za poređenje aviona međusobno. Crta (—) znači da izvor podatak nema; vrednost se tada bira po sličnom modelu.

**Enciklopedija** ([stranice](../pages/enciklopedija.html)) vodi linkovima samo na 3D modele u katalogu; izvori i Markdown linkovi iz podataka tamo su običan tekst, a citati u zagradi, poput „([foto](…))”, izostavljeni su (vlasnik).

## Mašine

Vrednosti, izvor i napomena svakog tenka, vozila, aviona, broda i topa su u njegovom zapisu u [modelStatistics](../data/modelStatistics.json), a [enciklopedija](../pages/enciklopedija.html) ih prikazuje kao tabele. Kad se izvori razlikuju, prva vrednost je sa Wikipedije, druga iz War Thundera (`warThunder` u zapisu). Ti zapisi su odvojeni od [parametara balansa](../core/gameplay/modelPerformance.js); tela iste mašine čitaju isti zapis u svim igrama, a katalog iz njega prikazuje masu, brzinu i naoružanje. Neprepoznatim modelima ne dodeljivati izmišljenu masu; zamenska masa za sudar mora biti označena u napomeni. Ne mešati američke/imperijalne tone sa metričkim.

Polja zapisa: `name`, `description` (u rečenici čija je mašina i kako je stigla na jugoslovensko ratište, ili samo čija, kad izvori ne kažu), `group` (`tank`, `truck`, `car`, `motorcycle`, `carrier` za oklopna kola i transportere, `aircraft`, `ship`, `gun`), masa u kg (`massKg`, ona koju igra koristi, i `unladenMassKg`), najveća brzina na putu u km/h (`speedKmh`, i `terrainSpeedKmh`), snaga motora u KS (`powerHp`, ili `engines` puta ona), najdeblji prednji i bočni oklop u mm (`armorMm`), `armament`, `crew`, za top `caliberMm`, brzina zrna `velocity` u m/s i `rate` u minutu, `structure` i `basis` varijante ili tereta za sudare, a avion `variant`, oružje koje puca napred `forwardGuns` (`gun` iz weaponStatistics, `count`, `place`, `rounds` po cevi i `estimated` kad je broj procenjen), `bombLoad` i izvor naoružanja `armamentSource`, a avion crtan odozgo stvarne mere `size` u metrima (dužina trupa, visina i raspon krila kao `width`) iz `sizeSource`. Gde se War Thunder razlikuje od Vikipedije, njegove vrednosti su u `warThunder`, a `durability` aviona, zbir njegovih delova tamo, služi samo za poređenje aviona. `source` je stranica izvora, a `note` kako je vrednost određena; vrednost koje nema u izvorima procenjuje se po srodnim modelima, a `note` kaže da je procena (vlasnik). Partizanski tenk iz crteža je zamena nalik Pantheru, ne utvrđeno istorijsko vozilo.

[Zajedničko pravilo sudara](../core/gameplay/VehicleCollisions.js) iz konstrukcije i mase izvodi rang vozila; rang i šteta su balans igre, ne istorijske činjenice. Šteta raste sa kvadratom relativne brzine i udelom mase protivnika, a laka prepreka prenosi manje štete. Teško vozilo pri udaru gazi znatno lakše neoklopljeno ili lako vozilo. Preživeli kontakti zaustavljaju vozila, uz jedan obračun štete do razdvajanja. Mrtve olupine nisu nove prepreke. Igra Trst koristi ovo pravilo na putu i zaustavlja kameru pred preživelim vozilom; ostale igre imaju zajedničke podatke, ali im pravilo kontakta nije automatski uključeno.

Bombarderi Ratweek-a imaju [vrednosti igre](../core/gameplay/modelPerformance.js) u odnosu na B-24. Vatrena moć prati broj i kalibar mitraljeza, a brzina bombardovanja nosivost bombi: B-24 nosi 3.600 kg, a B-25 1.360 kg. Laki B-25 brže skreće.

### Mere tela u Visu

Modeli dele iste stvarne mere (`size` sa izvorom `sizeSource` u [modelStatistics](../data/modelStatistics.json)) u nivou i katalogu: `length` je dužina trupa, `width` raspon krila. Prikaz odozgo i pogoci prate te ose. Stvarne razlike u veličinama modela menjaju njihov vidljivi obris i sudarnu površinu; nisu prikrivene zasebnim kutijama sudara.

Neidentifikovani obojeni lovci koriste mere Bf 109 kao projektnu zamenu; crtež nije potvrda konkretne istorijske varijante. Bočni avioni drugih nivoa zadržavaju svoje postojeće mere.

## Pešadijsko naoružanje

Stvarni podaci oružja pešaka su u [weaponStatistics](../data/weaponStatistics.json); novo oružje se dodaje tamo. Lik nosi svoje oružje kao ključ `firearm` uz `uniform` (2D atlas, 3D opis i izgled, izbor oružja u katalogu); gde crtež ili model nije jasan, dobija približno oružje svoje vojske i perioda (italijanski MP 40 i MG 42 kao MAB 38 i Breda 30; SS mitraljezac u Siege of Kraljevo i četnik sa šubarom 1941. nose MG-34), a partizani svako oružje dostupno u Jugoslaviji.

Sve igre pucaju po tabeli kroz [firearmOf](../core/gameplay/Firearm.js):

- **Razmak hitaca** je 60 / brzina paljbe: za pušku praktična, za automat i mitraljez ciklična u rafalu, a pauze između rafala su ponašanje vojnika.
- **Okvir** je broj metaka iz tabele; posle praznog okvira sledi punjenje bez animacije, a municija je neograničena.
- **Domet** je pravi, pomnožen razmerom igre, i lik sa oružjem ga dobija umesto svog. Za MG 34 i MG 42 izvor ne daje efikasan domet, pa igre uzimaju 1000 m, kao ZB vz.26 istog metka.
- **Preciznost.** Hitac računara promaši za mali slučajan ugao (`aimError`, po borbenim podacima o pogađanju na 30, 100 i 200 m); igrač nišani tačno.
- **Šteta** pogotka je broj igre.

Izuzetak su vojnici spreda (Otpisani, padobranci u Drvaru): njihov rafal nanosi štetu u sekundi, a razmak hitaca prati nacrtanu animaciju pucanja, pa ostaje broj igre ([frontEnemyKinds](../core/gameplay/frontEnemyKinds.js)).

Naziv, tip, kalibar i broj metaka su kako piše u [Oružju NOB](IGRE.md#oruzje-nob), prioritetnom izvoru; brzina paljbe, brzina zrna i efikasan domet su iz infoboksa engleske Vikipedije. Vrednosti, izvor i napomena svakog oružja su u njegovom zapisu u [weaponStatistics](../data/weaponStatistics.json), a stranica [naoružanja](../pages/naoruzanje.html) ih prikazuje: pešadijsko uz zapis Oružja NOB čije polje `statistics` imenuje zapis (oružje kog tamo nema na kraju te tabele), avionsko u svojoj tabeli na stranici [aviona](../pages/avioni.html#avionsko-naoruzanje), a [artiljerija](../pages/artiljerija.html) top uz zapis u modelStatistics čije polje `firearm` ga imenuje; vreme punjenja nijedan izvor ne daje, pa je u igri isto za svako oružje.

Polja zapisa: `name`, `type`, `caliber` i `rounds` kako piše u Oružju NOB; iz infoboksa ciklična brzina paljbe u minutu (`rate`, najmanja i najveća), praktična (`practicalRate`), brzina zrna `velocity` u m/s i efikasan domet u metrima (`range`, najmanji i najveći); `description` u rečenici kaže čije je oružje i kako su ga partizani dobili, i uvod je njegovog Info u katalogu (vlasnik). Vrednost koje nema u izvorima se izostavlja; igra kojoj ipak treba uzima `assumedRange`, koji objašnjava `note`, a mitraljez broj metaka rafala `assumedBurst`, oko sekunde paljbe, koji nijedan izvor ne daje (vlasnik); stranica ih ne prikazuje kao podatke izvora. Avionsko oružje (`type` avionski mitraljez ili top) puca fiksno, kako ga pilot ili posada u nosu bombardera ispaljuje, a njegovi meci su u zapisu aviona (vlasnik).

## Zdravlje i šteta

Zdravlje je ukupna izdržljivost cilja na jednoj skali za sve igre i katalog; šteta pripada oružju i pogodak je metak ili eksplozija. Metak prolazi kroz oklop samo u udelu koji cilj navodi: tenk, bunker i oklopni voz ne primaju ništa, a laki oklop mali deo. Vrednosti su na jednom mestu, u [durability](../core/gameplay/durability.js) (zdravlje po vrsti cilja i šteta po vrsti oružja); puška dobija štetu po svom tipu kroz [firearmOf](../core/gameplay/Firearm.js), a metak je umanjuje kroz `bulletDamage`. To su brojevi igre, ne istorijske vrednosti. Eksplozivno zrno (raketa, granata od 20 mm) nanosi punu štetu i kroz oklop. Svuda važe čiste vrednosti, i za igrača, bez olakšica. Vojnik spreda i vozila koja gađaju posmatrača pogađaju samo deo zrna (`hitShare` u [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js)), jer je to preciznost, ne zdravlje.
