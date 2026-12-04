# Pop Vlado

Uzor: Vlado Zečević, pravoslavni sveštenik koji je 1941. otišao u partizane ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)).

[model.fbx](model.fbx): bradat muškarac sa rancem i ćebetom urolanim na njemu. Ima 6.258 trouglova; fajl je 1,07 MB. Izvorno je planinar u duksu i farmerkama: duks je na teksturi prebojen u maslinastu vojničku bluzu zavrnutih rukava, bez vezica, sa ravnim rubom; farmerke su braon vunene pantalone, a nogavice proširene; cipele su tamna koža, a plava prostirka na rancu sivosmeđe vojničko ćebe. Isečeni su pramenovi kose, kartice nacrtane na crnoj podlozi čiju je providnost Mixamo izgubio, pa su crni štrčali ispod kape. Ranac je Mixamo vezao i za glavu i ruke; [stiffen-back-gear.py](../../../../../scripts/stiffen-back-gear.py) mu je ostavio samo trup (`--back +y --up z --behind .015`). Na glavi nosi Kočinu partizansku kapu.

Lik iz igre preuzet sa RigModels-a (`35TAI5Y8ES7NVE5KOE1DAOX3N`, Winston), koji je vlasnik rigovao u Mixamo-u (2026-12-04), posle pripreme u Blenderu (jedan mesh, 1,8 m, licem napred). Animacije su zajedničke animacije vojnika ([animations](../animations/)); odeću prebojava i kosu seče [prepare-partisan-women.py](../../../../../scripts/prepare-partisan-women.py) (`--only winston`; Mixamo original nije u projektu). [Pregled](preview.png) je iz Blendera, a opis lika je u [PopVlado.js](../../../../../core3d/actor/derived/ww2/PopVlado.js).

Varijacija: maslinasta bluza i braon pantalone (`maslinasta-bluza-3.jpg`, 1024 px; ćebe na rancu `maslinasta-bluza-0.jpg`, 512 px).

U katalogu: Vojnici › Partizani › Pop Vlado; u igri još nije.
