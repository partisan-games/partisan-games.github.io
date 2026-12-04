# Pop Vlado

Uzor: Vlado Zečević, pravoslavni sveštenik koji je 1941. otišao u partizane ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)).

[model.fbx](model.fbx): bradat muškarac sa rancem i ćebetom urolanim na njemu. Ima 6.258 trouglova; fajl je 1,07 MB. Izvorno je planinar u duksu i farmerkama: duks je na teksturi prebojen u maslinastu vojničku bluzu zavrnutih rukava, bez vezica, sa ravnim rubom; farmerke su braon vunene pantalone, a nogavice proširene; cipele su tamna koža, a plava prostirka na rancu sivosmeđe vojničko ćebe. Isečeni su pramenovi kose, kartice nacrtane na crnoj podlozi čiju je providnost Mixamo izgubio, pa su crni štrčali ispod kape. Ranac je Mixamo vezao i za glavu i ruke; [stiffen-back-gear.py](../../../../../scripts/stiffen-back-gear.py) mu je ostavio samo trup (`--back +y --up z --behind .015`). Na glavi nosi Kočinu partizansku kapu.

Lik iz igre preuzet sa RigModels-a (`35TAI5Y8ES7NVE5KOE1DAOX3N`, Winston), koji je vlasnik rigovao u Mixamo-u (2026-12-04), posle pripreme u Blenderu (jedan mesh, 1,8 m, licem napred). Animacije su zajedničke animacije vojnika ([animations](../animations/)); odeću prebojava i kosu seče [prepare-partisan-women.py](../../../../../scripts/prepare-partisan-women.py) (`--only winston`; Mixamo original nije u projektu). [Pregled](preview.png) je iz Blendera, a opis lika je u [PopVlado.js](../../../../../core3d/actor/derived/ww2/PopVlado.js).

Varijacija: maslinasta bluza i braon pantalone (`maslinasta-bluza-3.jpg`, 1024 px; ćebe na rancu `maslinasta-bluza-0.jpg`, 512 px).

Pixel art: [lice i šake](winston-face-art.webp), [kosa i brada](winston-hair-art.webp), [bluza i pantalone](maslinasta-bluza-3-art.webp) i [ranac sa ćebetom](maslinasta-bluza-0-art.webp). Lice, tamna puna brada, kragna, dugmad i preklopi džepova nacrtani su prema fotografijama iz 1942; boje odeće su projektna rekonstrukcija. Izvorni model, UV, kostur i animacije ostaju isti; šest popunjenih materijalnih mesta i rezolucije mapa nisu povećani. [Poreklo, stvarni promptovi i priprema](../../../../images/sources/partizani/pop-vlado-pixel-art/generation.json).

Njegova [kapa sa krstom](pop-vlado-cap-art.webp) zadržava postojeći oblik i petokraku, a svetli krst je nacrtan iznad petokrake prema [fotografiji iz Bosne, 1942](https://commons.wikimedia.org/wiki/File:Vlado_Ze%C4%8Devi%C4%87_1942.jpg). Motiv je prenet po stvarnim koordinatama prednje strane kape na postojeći UV, preko odobrene pixel art teksture; mapa je 768 × 768 px. [PartisanCap](../../../../../core3d/actor/derived/ww2/PartisanCap.js) pravi izgled `pop-vlado` sa ovom mapom materijala `_1___Default`, a [PopVlado](../../../../../core3d/actor/derived/ww2/PopVlado.js) ga zadaje svom dodatku. Tako lična mapa pripada samoj kapi i ostaje pri ponovnom stavljanju, nezavisno od izgleda tela; ostali likovi zadržavaju svoje zajedničke kape.

Ista mapa dostupna je zasebno kao [Partizanska kapa › Pop Vlado](../../../../../pages/catalog.html#3d/scenografija/predmeti/partizanska-kapa/pop-vlado), uz postojeće varijacije „Osnovna” i „Sutjeska”.

U katalogu: Vojnici › Partizani › [Pop Vlado · Pixel art](../../../../../pages/catalog.html#3d/vojnici/partizani/pop-vlado/pixel-art), kao dodatni izgled uz izvornu bluzu; u igri još nije. [Pregled modela](preview.png) iznad prikazuje izvorni izgled, pre ovog precrtavanja.
