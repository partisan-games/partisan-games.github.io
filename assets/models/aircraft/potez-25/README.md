# Potez 25

[model.glb](model.glb) je francuski izviđački dvokrilac Potez 25, koji je jugoslovensko vazduhoplovstvo imalo u oko 200 primeraka iz licencne proizvodnje Ikarusa; posle aprila 1941. NDH ga je koristila protiv partizana ([Wikipedia](https://en.wikipedia.org/wiki/Potez_25), [Wikipedia, vazduhoplovstvo NDH](https://en.wikipedia.org/wiki/Air_Force_of_the_Independent_State_of_Croatia)). Izvor je STL za štampu `potez_xxv.stl` iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1/aircraft).

Likso i Čanak opisuju Kluzov Potez 5007 kao maslinastozelen, u standardnoj boji korišćenoj na sličnim avionima Kraljevine Jugoslavije. Podrazumevana tekstura koristi [projektnu sivomaslinastu](../../../../docs/OBRADA-3D.md#istorijska-boja), a izgled „Osnovna” koristi `#726D47` prema fotografiji Frkine makete. Tačna nijansa aviona 5007 ostaje nepotvrđena. [Hrvatsko ratno zrakoplovstvo u Drugome svjetskom ratu, „Godina 1942.”](https://pdfcoffee.com/hrzuiisvjetskomratu-pdf-free.html) · [Fotografija makete](https://i.postimg.cc/kGzcmySL/IMG-35d68ca1bbf634587bcf25977341d891-V.jpg)

U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, a naoružanje je u [avioni](../../../../pages/avioni.html#avioni). U katalogu je među avionima.

Frkina maketa prikazuje primerak 5017 i služi kao likovni uzor za maslinastu nijansu i položaj šahovnica. [Ilustracija iz Antifašističkog vjesnika](https://www.antifasisticki-vjesnik.org/hr/kalendar/6/4/236/) prikazuje Čajavčev Breguet XIX sa brojem 4521 i služi kao uzor za položaj petokrake na repu.

U [igri Franjo Kluz](../../../../scenes/franjo-kluz/README.md#franjo-kluz) tamnozelena 2D oplata nosi broj 8. Prva misija prikazuje šahovnicu, a kasnije misije petokraku na trupu i trobojku na repu. Te oznake prate priču igre.

[Potez 25 u katalogu](../../../../pages/katalog.html#3d/avioni/potez-25) se otvara u „Maslinastozelenoj” boji sa oznakama NDH. Dostupna je i „Osnovna” boja. Pod „Dodaci” → „Oznake” mogu se menjati kompleti „Oznake NDH” i „Partizanske oznake”. Oba kompleta nose broj 5007 Poteza XXV A2 kojim je Franjo Kluz 23. maja 1942. preleteo na Urije kod Prijedora. Komplet NDH nosi šahovnice na repu i krilima. Partizanski komplet koristi standardnu crvenu petokraku bez obruba na obe strane repa i ispod krila. [Izveštaj o letu nad Dubicom](https://znaci.org/00001/295.pdf#page=47)

[Atlas oplate](kluz-1942/airframe.webp) crtan je u koordinatama postojeće mreže, sa rebrima platnenih krila, spojevima i zakovicama poklopca motora, kabinom i čeličnim zadnjim mitraljezom. [Atlas detalja](kluz-1942/hardware.webp) daje boje i teksturu gumi, prednjem mitraljezu i propeleru. Nijanse tih delova su likovna rekonstrukcija. Mape i UV koordinate detalja priprema [paint-potez-atlas.py](../../../../scripts/paint-potez-atlas.py).

Plohe repa ispod oznaka okrenute su prema spolja da se oznake priljube uz vidljivu površinu. Broj trouglova ostaje 10.808.

Sabijen je [Meshoptimizerom](../../../../scripts/glb-attribute-simplify.mjs) sa pragom `.00025`, sa 13.982 na 13.106 trouglova, bez razlike na snimcima sa boka, odozgo i odozdo. Granica: na 12.478 trouglova (`.00035`) zupci na zadnjoj ivici kormila postaju mekši, a na 10.188 glavčine točkova postaju uglaste. Blenderova decimacija trupa ispod 12.000 lomi senčenje zadnjeg dela trupa.

Sada ima 10.808 trouglova. Drugi prolaz Meshoptimizerom koristio je prag `.001` na obojenim plohama uz zaključana temena svih trouglova koji dodiruju rep ili glavčine. U prostoru GLB-a rep je iza `z = -118`, a glavčine su u opsegu `19 < |x| < 46`, `y < 34` i `77 < z < 117`. Svih 2.495 zaštićenih trouglova preživelo je pojednostavljenje. Gume, elisa i ostali materijali nisu pojednostavljivani u ovom prolazu.
