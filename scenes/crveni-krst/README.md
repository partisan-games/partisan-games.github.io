# Breakout from Crveni Krst

**Okvir:** proboj iz nemačkog logora Crveni krst u Nišu, 12. februara 1942 ([činjenice](#crveni-krst-12-februar-1942)). Igrač je logoraš koji se probija do partizana; neprijatelji su Nemci. Lavirint, puška, prva pomoć i borba sa stražom su arkadna sloboda, a partizani na Suvoj planini cilj igre.

**Raspored:** lavirint sa grananjem, slepim prolazima i traženjem izlaza.

- **Putanje** deluju kao smisleni prolazi između objekata i dvorišta, po uzoru na naselja u Witcher 1 (organizacija prostora, ne arhitektura ni stil); oblikuju ih žičane pregrade, neprohodni delovi zidane zgrade i poneki drveni zaklon.
- **Orijentacija.** Jedno otvoreno dvorište i pogled na kule služe orijentaciji.
- **Prepreke.** Žica blokira prolaz, a propušta pogled i metke; zgrada i puni zakloni zaklanjaju i zaustavljaju metke.
- **Reflektori** na kulama otkrivaju logoraša stražarima i na daljinu; metak kroz lampu gasi taj reflektor zauvek, a drugi i dalje kruži (vlasnik).
- **Izgled.** Unutrašnje pregrade nisu istorijski tlocrt, a arhitektura i paleta [modela logora](../../assets/models/building/crveni-krst/README.md) zasnovane su na ovom logoru, ne na nizu generičkih baraka.

**Saborci** hrabro napadaju sve bliske pretnje cevima: prilaze do dometa udarca, a udaljena vatra ih ne prekida. Zaklon služi zaštiti od udaljene paljbe, ne izbegavanju bliske borbe.

**Stražari** pamte poslednje viđeno mesto, traže kroz stvarne prolaze, proveravaju okolinu i odustaju od neuspešne potrage; skrivenog protivnika ne prate po trenutnim koordinatama. Nose samo puške i mitraljeze, bez bacača plamena i bombi, jer plamen izgleda kao eksplozija, i bez oficira, čiji pištolj traži zasebne klipove (vlasnik). To su pravi nemački modeli, ne lowpoly telo, jer ih igrač vidi izbliza (vlasnik, 19. 12. 2026). Zakloni, grupna taktika i složeno planiranje nisu deo njihovog ponašanja.

**Ishod:** pobeda je dolazak do izlaza, čija je kapija otvorena ([provera](Main.js)); nije potrebno ubiti stražare.

**Prizor:** gusta sivoplava snežna magla skriva daljinu, nebo je iste boje, a nijedan stražar ne vidi kroz nju ([alat](../../core3d/visibility.js)).

- U Crvenom krstu sneg ima glatke prelaze utabanih staza, a reflektor ostavlja vidljive detalje tla. Mali postojeći plamen označava izlaz bez zaklanjanja otvorene kapije; oblik snopa, senke zaklona i pravila otkrivanja ostaju vezani za logorsku scenu. [Tlo](campTerrain.js) · [Reflektori](CampEnvironment.js).

<a id="crveni-krst-12-februar-1942"></a>

## Istorija: Crveni krst, 12. februar 1942

[Narodni muzej Niš](https://narodnimuzejnis.rs/RS/o-muzeju/objekti/memorijalni-kompleks-12-februar/) potvrđuje datum proboja i navodi 147 učesnika, od kojih je 105 pobeglo; broj učesnika nije jednako naveden u svim izvorima.

[Ivana Gruden, muzejska publikacija](https://narodnimuzejnis.rs/wp-content/uploads/2017/04/stradanje-slovenaca.pdf#page=29):

- **Logor (str. 29).** Glavni objekat je nekadašnji vojni magacin sa prizemljem, spratom i potkrovljem; dvorište ima apel plac i manji istočni prostor. Ograda je dvostruka, sa približno dva metra razmaka i koturima žice između; unutrašnja je niža. Opisane su dve kule sa mitraljezima i reflektorima, bez potvrđenog rasporeda u četiri ugla. Današnji pomoćni objekti građeni su posle proboja.
- **Vreme (str. 34).** Pominje mraz i sneg u tom periodu; intenzitet sneženja tog dana nije utvrđen.
- **Proboj (str. 39).** Izlazak oko 19.30 i bekstvo preko žice iza zgrade prema Viniku; pominje i jednog poginulog nemačkog stražara. Noć ima oslonac u ovom izvoru; Suva planina ostaje cilj igre, ne potvrđeni neposredni smer bekstva.

[CPI fotografska arhiva](https://holocaust.rs/en/crveni-krst-archive/) prenosi prikaze iz Milovanovićeve knjige iz 1983: dugu zgradu sa pravilnim prozorima, kosim krovom i dimnjacima, drvenu konstrukciju kule i žičanu ogradu. To su vizuelni oslonci, bez potvrde datuma pojedinačnih snimaka; prikaz celog kompleksa deluje kao maketa. [Sačuvane reference i poreklo](../../docs/references/ww2-yu/crveni-krst/README.md).

**Granice rekonstrukcije:** pregledani izvori ne daju izmeren tlocrt za 12. februar, tačne visine kula i ograde, boje fasade iz 1942, vrste drveća ni reljef u razmeri. Za art predložiti mirno dvorišno tlo, prigušene zimske boje i malo gole vegetacije; to je likovna procena. Današnji asfalt, memorijalne ploče, savremenu okolinu i razvijene krošnje ne prenositi automatski u 1942. Drvene barake kao osnovni smeštaj nisu potvrđene ovim nalazima.

## Merenja

- Pre Starta (`npm run load-size`): 7,5 MB na disku, 4,1 MB preko mreže sa gzip-om.
- Kadar na telefonu (mobile-check ili probe sa `--touch`, bez senki): 120.000 trouglova; najveći deo su likovi, 5.100–7.900 po liku sa oružjem.
