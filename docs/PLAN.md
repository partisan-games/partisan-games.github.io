# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 46 | [BRZO-UCITAVANJE](#brzo-ucitavanje) | Skrati čekanje od naslovne do izbora i od izbora do igranja u svim WW2 igrama | 📋 TODO |
| 47 | [POZADINA-UVODA](#pozadina-uvoda) | Iza uvodnog prozora svake igre stoji prvi kadar igre | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="brzo-ucitavanje"></a>
## BRZO-UCITAVANJE · Od naslovne do prvog kadra kojim igrač upravlja

**Obim.** Svih 19 WW2 igara iz [games.js](../games.js), prvenstveno na telefonu. Obuhvati ulazak sa naslovne, direktnu adresu i izbor ili Start, uz postojeći brzi „Play Again”. Zajednički tok uvodi se igru po igru. Katalog, Moon Landing, ostale igre van WW2, vidno polje i rezolucija van su obima.

**Polazište.** `a68a4948` i tekuće radno stablo. Klik na karticu već pokreće pripremu dok traje novčić. Uvod čeka `init()` i `imagesLoaded()`, koji u 3D prevodi šejdere. Start čeka `prepare(choice)` pre naplate. Kraljevo pre izbora čeka Ammo, modele i početnu okolinu, a posle izbora sastavlja tenkove, topove i borce. Na telefonu već dodaje prikaz borca u scenu po vidljivosti, a model i dalje pravi unapred. [Ruter](../scenes/main.js#L143), [SceneManager](../scenes/SceneManager.js#L108), [Scene3D](../core/Scene3D.js#L113), [Scene.play](../core/Scene.js#L175), [Kraljevo](../scenes/kraljevo/Main.js#L128).

1. [ ] **Utvrdi šta zadržava oba koraka.** U Kraljevu prati ulazak sa naslovne uz prazan keš, izbor tenka čim se pojavi i prvi kadar u kom komanda igrača deluje. Odvoj čekanje na fajlove od lokalne pripreme modela, Ammo tela, šejdera i prvog crtanja. U ostalim igrama prati `init`, `imagesLoaded`, `introduce`, `prepare` i prvi `start`. Završeno kad su za svaku igru imenovane zavisnosti menija, prvog igrivog kadra i kasnijih deonica, uz ponovljivu početnu proveru za tokove koji se menjaju. [Postojeće komande](TESTING.md#komande), [Testovi animacije novčića](../tests/smoke/coin-loading.spec.js).

2. [ ] **Uvedi raniji izbor u Kraljevu.** U ruteru, `SceneManager` i `Scene.play` omogući da postojeći izbor postane upotrebljiv čim su spremni tekst, dve slike tenkova i kontrole izbora. Ponovo upotrebi pripremu pokrenutu animacijom novčića i zadrži završetak animacije kao uslov za prikaz. Izdvoji zavisnosti menija od modula scene ako sam import zadržava izbor. Dok igrač bira, pokreni pripremu početnog terena, fizike i resursa zajedničkih obema opcijama. Rani klik odmah prihvati i prikaži čekanje samo dok se sprema neophodno za taj izbor; izgled tog čekanja odobrava vlasnik ([UI.md](UI.md#odobravanje-ui-elemenata)). Završeno kad test sa namerno zadržanim resursom potvrdi rani izbor, jedan Start i jednu naplatu tek po uspešnoj pripremi, kao i otkazivanje pri povratku ili promeni adrese. Pokrij direktnu adresu i postojeći put za ponovnu partiju. [Naplata](../core/Scene.js#L175), [Vlasništvo sesije](../core/runtime/GameSession.js).

3. [ ] **Skrati Kraljevo posle izbora tenka.** Prvo pripremi šejdere početnog kadra pre Starta: na računaru prve slike posle Starta stoje oko 1,3 s, a priprema izbora oko 0,5 s. Zajedničku pripremu pokreni pre izbora. Pre prve vožnje pripremi oba tenka, saborce uz njih i prepreke koje igrač, saveznici ili projektili mogu odmah dosegnuti. Zadrži fiziku, kontrole i borbene upite potrebne za početak. Udaljene nemačke linije zadrži u borbenoj simulaciji gde od početka utiču na borbu, a njihove 3D prikaze napravi pre nego što postanu vidljivi. Kuće prema trgu, dim i vatru u gradu pripremi pri prilasku. Model nemačkog tenkovskog pojačanja izdvoji iz početnog čekanja i zatraži ga dovoljno pre postojećeg vremena dolaska. Ostale delove okoline učitavaj postojećim putem po potrebi. Završeno kad oba izbora daju ispravne kontrole i početnu borbu, a provera pokaže koji se zahtev ili izrada više ne čeka. Proveri brz okret kamere, prilazak nemačkim linijama i trgu, kao i dolazak pojačanja uz usporen zahtev. [Priprema borbe](../scenes/kraljevo/Main.js#L183), [Prikaz borca](../scenes/kraljevo/Main.js#L265), [Delovi po potrebi](../core3d/assets/piecesOnDemand.js).

4. [ ] **Proširi na preostale 3D igre.** Najpre `dalmatia`, `drvar`, `rajlovac` i `ratweek`, gde izbor određuje vozilo, oružje ili avion. Zajednički početak spremaj dok se bira, a resurse koji zavise samo od izbora traži za odabranu opciju. Zatim `bihac`, `crveni-krst`, `jablanica`, `kozara` i `ostrelj`. Zadrži postojeći redosled uvoda i preskoka staničnog filma. Učitaj kasnije delove prema blizini i prvoj stvarnoj upotrebi. Završeno kad je za svaku igru potvrđeno koji posao odlazi iz čekanja na meni ili prvi kadar i da stiže na vreme. Za igru koja već ispunjava ugovor dovoljna je ista provera. [Izbor vozila](../scenes/dalmatia/Main.js#L241), [Izbor aviona](../scenes/ratweek/Main.js#L241), [Stanični film](../scenes/ostrelj/Main.js#L190).

5. [ ] **Proširi na 2D igre.** U `uprising`, `syrmian-front`, `vis` i `trieste` sačuvaj izbor režima ili vozila i redosled izbora za dvoje. U `krupanj`, `franjo-kluz`, `neretva`, `solta` i `belgrade` izdvoji prvu pozadinu, nužne atlase, kontrole i početni teren. Slike, pripremljene slojeve i protivnike kasnijih deonica spremaj tokom prethodne deonice. Iskoristi postojeće mobilne varijante i keš. Završeno kad svaka igra ima ispravan prvi kadar i prelazi u kasniju deonicu sa spremnim resursima, uz sve postojeće režime početka. [Scene2D](../core/Scene2D.js), [Izbor u Trstu](../scenes/trieste/Main.js#L173), [Mobilne varijante](OPTIMIZACIJA.md#učitavanje).

6. [ ] **Potvrdi ceo tok.** Za svih 19 igara prođi od naslovne do prve komande. Za različite tokove pokrij brz i kasan izbor, igru za dvoje, nastavak već plaćene igre, spor ili neuspešan zahtev, izlazak usred učitavanja i „Play Again”. Uporedi pre i posle pod istim uslovima. Raniji meni treba da skrati ili zadrži ukupno čekanje od kartice do upravljanja, a posao odložen iza Starta mora da stigne do prve upotrebe bez zastoja prvih kadrova. Proveri postojeći budžet učitavanja za put do prvog upravljanja. [Budžet](OPTIMIZACIJA.md#ciljevi), [Testovi ponovne partije](../tests/smoke/play-again.spec.js).

<a id="pozadina-uvoda"></a>
## POZADINA-UVODA · Iza uvodnog prozora prvi kadar igre

**Obim.** Sve igre sa uvodnim prozorom. 2D igre već iza uvoda crtaju svoj prvi kadar ([Scene.introduce](../core/Scene.js#L162)), pa samo prolaze proveru. U 3D igrama kamera pre Starta treba da stoji tamo gde će biti na početku igre. Uvodni film (Oštrelj) i kretanje kamere u samoj igri van su obima.

**Polazište.** Kraljevo već postavlja kameru uvoda po pravilu kamere vozila ([chaseView](../core3d/physics/Vehicle.js)), sa merama prvog tenka iz izbora. Ostale igre sa izborom (`dalmatia`, `drvar`, `ratweek`, `rajlovac`) igrača prave tek posle izbora, pa je kamera uvoda ručno postavljena ili podrazumevana.

1. [ ] **Snimi uvod i prvi kadar svake igre.** Za svaku igru sa uvodom napravi dva snimka, uvod bez prozora i prvi kadar posle Starta ili prvog izbora, na računaru i na telefonu. Završeno kad je za svaku igru zapisano da li se kadrovi poklapaju i, ako ne, odakle dolazi kamera uvoda. [Probe](TESTING.md#komande).
2. [ ] **Zajednički početni kadar.** Neka 3D scena daje poziciju i pogled kamere sa početka igre pre nego što igrač postoji, iz istog izvora iz kog ga posle uzima igrač (kamera vozila, kamera aviona, kamera iz prvog lica). `Scene3D` ga postavlja pre uvoda. Završeno kad test pokaže da se kamera uvoda i kamera prvog kadra poklapaju za vozilo i bar još jednu vrstu kamere.
3. [ ] **Prevedi igre na zajednički kadar.** Kraljevo, pa `dalmatia`, `drvar`, `ratweek`, `rajlovac` i ostale 3D igre koje korak 1 označi. Ručno postavljenu kameru uvoda ukloni. Završeno kad parovi snimaka iz koraka 1 za svaku igru pokazuju isti kadar, osim samog igrača i trake HUD-a.

