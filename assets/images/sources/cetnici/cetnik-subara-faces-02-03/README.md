# Dva dodatna lica četničkog mitraljesca

Pripremljeni su [Oštrije lice](../../../../models/character/soldier/soviet-partisan/cetnik-faces/face-angular.webp) i [Punije lice](../../../../models/character/soldier/soviet-partisan/cetnik-faces/face-full.webp): dve RGB lossless WebP teksture 1024 × 1024. Menjana je samo izložena koža gornjeg lica i obrve preko [postojećeg pixel art atlasa](../../../../models/character/soldier/soviet-partisan/cetnik-subara-pixel-art.webp). Brada, kosa, uši, vrat, ruke, odeća i oprema ostaju prethodni. Atlas i materijal se zamenjuju jedan za drugi, bez novih materijala ili mreža.

**Izbor u katalogu još nije povezan.** Postojeći `subaraLooks` u [ChetnikSubara](../../../../../core3d/actor/derived/ww2/ChetnikSubara.js) prima samo `true/false` i učitava jednu fiksnu pixel mapu. Uz to priprema posebnu šubaru, kokardu i shader uniforme; zamena generičkim prikazom izgubila bi te delove. Potrebna nova funkcionalnost pripada Claude-u prema [AGENTS](../../../../../AGENTS.md). [Tačni podaci za registraciju](catalogue-registration.json) i posao za povezivanje nalaze se u [AR-33](../../../../../docs/PLAN.md#ar-33). Ne tvrdi se da nova lica već mogu da se biraju.

## Fotografski uzori

- **Oštrije lice:** istaknuti čovek levo, u visokoj šubari, na [fotografiji iz 1942](../../../../../docs/references/ww2-yu/cetnicke-uniforme/italijanski-oficir-i-cetnici-1942.jpg), [Commons](https://commons.wikimedia.org/wiki/File:Italijanski_oficir_u_dru%C5%A1tvu_%C4%8Detnika.jpg). Uzor su izduženo lice, jači prav nos, izraženije jagodice i niže ravnije obrve. Mesto i autor nisu utvrđeni; poreklo je izdanje dokumenata sa suđenja iz 1946, str. 435.
- **Punije lice:** čovek desno u prvom planu, sa ukrštenim redenicima, na [stanici u Nikšiću, 28. januara 1943](../../../../../docs/references/ww2-yu/cetnicke-uniforme/niksic-stanica-1943-01-28.jpg), [Commons](https://commons.wikimedia.org/wiki/File:%C4%8Cetnici_odreda_Baja_Stani%C5%A1i%C4%87a_na_%C5%BEelezni%C4%8Dkoj_stanici_u_Nik%C5%A1i%C4%87u,_prilikom_odlaska_na_Neretvu,_krajem_januara_1943.jpg). Uzor su puniji obrazi, kraći nos i mekše povijene obrve; osmeh je prilagođen mirnom izrazu. Izvor je Arhiv Znaci; autor nije poznat.

[Projektni indeks izvora i licenci](../../../../../docs/references/ww2-yu/cetnicke-uniforme/lica-sources.json). Crno-bele fotografije ne potvrđuju boju kože, kose ili očiju; postojeća paleta sačuvana je radi uklapanja sa modelom, ne kao nova tvrdnja o istorijskoj pigmentaciji. Starost je vizuelna procena, a imena i činovi pojedinaca nisu nagađani.

## Crtanje i priprema

Dva zasebna crteža ugrađenim `image_gen.imagegen`: [oštriji izvornik](angular-generated.png) i [puniji izvornik](full-generated.png). [Stvarni promptovi, ograničenja i SHA-256](generation.json) beleže **tekstualne zahteve bez fotografija i drugih slikovnih priloga**.

Postojeći [izvoz UV koordinata](../../../../../assets/images/sources/partizani/savo-pixel-art/extract-uv.py) očitao je neizmenjeni FBX bez rendera. [Sačuvani trouglovi glave](head-uv.json) omogućavaju poravnanje novog crteža prema stvarnim koordinatama; direktno preslikavanje ravnog lica na ukošeni UV ne koristi se. [Priprema](preparation.json) čuva parametre projekcije, izmerenu paletu i način ublažavanja rubova.

[Maska celog atlasa](atlas-mask.png) ograničava izmenu, a [maska samog lica](face-mask.png) čuva crne očne otvore i poznati UV pregib obraza iz prvobitne pripreme. Koža novih crteža uklopljena je u paletu osnove: medijana RGB aktivnog dela odgovara osnovi, prosečna razlika je ispod jednog nivoa po kanalu. Svi pikseli van maske ostali su identični, uključujući ostalu odeću i kosu. [Poravnata oštrija zakrpa](ostrije-registered.webp), [punija zakrpa](punije-registered.webp), [isečak oštrijeg lica](angular-face.webp) i [isečak punijeg lica](full-face.webp) služe pripremi teksture; nisu pregledi modela.

FBX ima 13.382 izvorna trougla i jedan izvorni materijal; postojeća dodatna šubara ostaje ista. Dve pune mape zajedno zauzimaju približno 554 KiB na disku i koriste postojeći atlas umesto njega. Nisu menjani model, geometrija, rig, animacije, uniforma ili oružje. Pregledač, Blender render i testovi igre nisu pokretani; pregled na modelu i vraćanje prvobitnog izgleda ostaju obavezni pri Claude-ovom povezivanju.
