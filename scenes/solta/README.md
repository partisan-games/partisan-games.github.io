# Assault on Šolta (Čamac)

**Okvir:** desant na Šoltu u maju 1944 ([sastav iz izvora](#šolta-911-maj-1944)). Etape: noćno isplovljavanje sa Visa, desant na Šoltu, povratak na Vis pod napadom S-čamaca. Partizani su vidljivi u čamcu u sve tri etape, iskrcavaju se na Šolti i svi se vraćaju na Vis.

**Igra:** plovidba sa pogledom odozgo i horizontalnim praćenjem. Početni položaj čamca u kadru je njegova krajnja desna pozicija: potisak ga ne pomera udesno, bez potiska polako ode ulevo, a novi potisak ga vraća do početnog položaja; kamera ne prikazuje prostor pre početka trase ([Scroll Back](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers)). Kraj trase pokreće završnu animaciju kao sletanje na Visu: borba prestaje, čamac se poravnava i miruje dok se partizani iskrcavaju. Pristanište je zamišljeno.

**Protivnici:** nemački mitraljeski položaj na obali, koji počinje rafal čim uđe u kadar, MFP kod Šolte i S-čamac tipa S 30 sa dva topa na povratnom pravcu, bez torpeda, a nemački lovac napada samo pri povratku. Pri izlasku iz luke Vis nema broda: čamac potone posle pet mitraljeskih metaka, a svaki nemački brod ga pogodi rafalom pre nego što ga igrač potopi, pa je po jedan brod u etapi uravnotežen izbor ([težina](../../docs/IGRE.md#sastav-igara)). Uništena posada ostaje oborena, sa plamenom iznad nje; neprijateljski čamac postepeno tone i dok pluta sprečava prolaz. Minobacač 81 mm je potvrđen kandidat, ne nalog.

**Art:** postojeći `camac.png` je prihvaćena osnova, bez tvrdnje o istorijskom modelu. [S-čamac](../../assets/images/game-ready/brodovi/schnellboot-s30.webp) i [mitraljesko gnezdo](../../assets/images/game-ready/polozaji/mitraljesko-gnezdo-odozgo.webp) su prikazi tipa odozgo, sa cevima koje igra crta i okreće, bez oznaka konkretnog broda ili modela. Bočne desantne slike ne koriste se za gornji pogled.

**Kandidati za druge etape:** pomorski događaji iz [kategorije bitaka NOVJ](https://sh.wikipedia.org/wiki/Kategorija:Bitke_Narodnooslobodila%C4%8Dke_vojske_Jugoslavije); ovo su ulazi u istraživanje, ne odabrane etape ni potvrda naoružanja našeg čamca.

| Događaj i izvor | Period | Šta istražiti za igru |
|---|---|---|
| [Desant na Korčulu](https://sh.wikipedia.org/wiki/Desant_na_Kor%C4%8Dulu) | 22–24. april 1944. | Transport iz pravca Visa i obezbeđenje konvoja; članak upućuje na monografiju Prve dalmatinske brigade, str. 282–285, za sastav transporta. |
| [Desant na Šoltu](https://sh.wikipedia.org/wiki/Desant_na_%C5%A0oltu) | maj 1944. | Dolazak sa Visa, iskrcavanje i povratak; razlikovati savezničke desantne čamce od plovila Mornarice NOVJ. Članak povezuje i nemačke operativne dokumente za 10–11. maj. |
| [Desant na Brač](https://sh.wikipedia.org/wiki/Desant_na_Bra%C4%8D_(juni_1944.)) | jun 1944. | Zajednička desantna akcija i podrška sa mora; zaseban događaj od septembarskog oslobođenja ostrva. Detalji članka nisu potvrđeni primarnim izvorom. |
| [Bitka za Brač](https://sh.wikipedia.org/wiki/Bitka_za_Bra%C4%8D_(1944.)) | 12–17. septembar 1944. | Sumartin, Supetar i sprečavanje evakuacije; članak vodi ka monografijama brigada i ratnom dnevniku Komande Jugoistok. |
| [Borbe za Hvar](https://sh.wikipedia.org/wiki/Borbe_za_Hvar_(1944.)) | septembar 1944. | Razlikovati partizansko zauzimanje ostrva i nemački pokušaj ponovnog zauzimanja; tek zatim birati zadatak plovila. |

Rečne teme u istoj grani uključuju Batinu, Virovitički mostobran i forsiranje Neretve. Sam naziv „forsiranje” ne potvrđuje borbu motornih čamaca: [članak o Neretvi](https://sh.wikipedia.org/wiki/Forsiranje_Neretve) opisuje i prelazak preko porušenog i naknadno podignutog mosta. Virovitički mostobran ostaje ulaz za dalje istraživanje, bez potvrđene misije ili plovila.

**Batina, novembar 1944:** kandidat za misiju prebacivanja boraca i snabdevanja mostobrana. Prvi talasi su prelazili ribarskim i drugim lokalnim čamcima ([činjenice](../syrmian-front/README.md#sremski-front-oktobar-1944--april-1945)); to ne dokazuje brzi motorni čamac sa pramčanim mitraljezom niti duel patrolnih čamaca, pa takav prikaz traži posebnu proveru plovila, posade i naoružanja.

<a id="šolta-911-maj-1944"></a>

## Istorija: Šolta, 9–11. maj 1944

Izabrana operacija nije konačno oslobođenje Šolte u septembru: majski napad završio se povratkom na Vis. Monografija Mirka Novovića i Stevana Petkovića, [Prva dalmatinska brigada na Visu, odeljak o Šolti, strane PDF-a 42–49](https://znaci.org/00001/108_11.pdf#page=42), opisuje sastav, iskrcavanje i povlačenje; [nemački izveštaj od 12. maja, Zbornik XII/4, dokument 56](https://www.znaci.org/00001/4_12_4_56.htm) potvrđuje pojačanja i povlačenje napadača, uz perspektivu i procene protivničke komande. Brojeve gubitaka i protivničke procene ne preuzimati nekritički.

| Element | Potvrđeno i granice primene |
|---|---|
| Nemački položaji na kopnu | 3. i 7. četa 892. puka 264. pešadijske divizije; mitraljezi i minobacači 81 mm (monografija, strane PDF-a 42–43). Izraz „šarac” ne određuje sam po sebi MG 34 ili MG 42. Koristiti opšti mitraljeski položaj, bez neproverene oznake modela. |
| Nemačka artiljerija | Podrška sa Čiova, ne potvrđena baterija na samoj Šolti (isti odeljak). Ne postavljati proizvoljne obalske topove na Šoltu niti mešati septembarski raspored sa majskim. |
| Nemački brzi torpedni čamci | S 30 i S 61 na području Visa u noći 10/11. maja; [HMA, ratni put S 30, zapis za taj datum](https://www.historisches-marinearchiv.de/projekte/s_boote/lebenslauf_boot.php?where_value=23). S 33 se vratio zbog kvara. Ovo potvrđuje protivnika na povratnoj ruti, ne njegovo patroliranje između šoltanskih uvala. Monografija opisuje napad vatrom; tačan sklop palubnog oružja tih plovila tada još nije potvrđen za detaljno crtanje. |
| Sopstvene i savezničke snage | Delovi 26. divizije, Mornarica NOVJ i saveznička podrška. Transport uključuje LCI, LCA, Sea Star, NB-4, NB-8, Marin II, Dupin i leut (monografija, 44. strana PDF-a). Ne predstavljati sve ove različite vrste plovila istom siluetom. |
| Moguća podrška izvlačenju | Ukrcavanje u Senjskoj i Šešuli i povratak prema Visu daju istorijsku osnovu za zadatak; to je okvir za razradu radnje, ne dokaz konkretne akcije našeg čamca. Marin II je potopljen: ne predstavljati njegov uspešan povratak kao istorijsku činjenicu. |

**Palubno oružje za prikaz tipa:** Ingo Bauernfeind, *Schnell- und Torpedoboote: Deutsche und alliierte Einheiten 1939–1945*, Motorbuch Verlag, 2024, [str. 13](https://api.pageplace.de/preview/DT0400.9783613313187_A50355208/preview-9783613313187_A50355208.pdf#page=13), navodi dva topa 20 mm i dve torpedne cevi 533 mm za serije S 30–37 i S 54–61, uz napomenu o naknadnom dodavanju prednjeg topa nekim plovilima.
