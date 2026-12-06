# Četvrto lice SS strelca

[Završna tekstura](../../../../models/character/soldier/nazi/faces/face-young.webp), 256 × 256 RGB, lossless WebP: mlađe obrijano lice na postojećem modelu. U [registraciji kataloga](../../../../../catalog/stories/characters3d.js) dodat je `Lik → Mlađi`, uz postojeće tri uniforme i oznake; podrazumevani izbor ostaje isti.

Uzor je [sačuvana fotografija radio-operatera](../../../../../docs/references/ww2-yu/nemacka-lica/pixpast-funker-1943.jpg), prema [zbirci Ian Spring / PixPast, 1943](https://pixpast.com/product/portrait-of-a-german-wehrmacht-funker-in-artillery-unit-uniform-1943/). Mesto, ime i fotograf nisu utvrđeni. Mlađi odrasli muškarac, svetla koža, uže ovalno lice, prav uži nos, srednje ravne obrve i tanke usne; uzrast 25–30 je vizuelna procena. Tačna boja dužice nije potvrđena. Fotografija nije dokaz službe tog čoveka u SS-u ili Jugoslaviji; uniforma, čin i oznake nisu preuzeti. Kosa i odvojene oči ostaju iz prethodnog arta.

[Generisani izvornik](generated.png) dobijen je ugrađenim `image_gen.imagegen`, samo tekstualnim opisom: **bez fotografije i drugih slikovnih priloga**. [Stvarni prompt i poreklo](generation.json) sadrže i SHA-256 izvornika, fotografije, osnove, FBX-a i završne slike.

[Priprema](preparation.json) beleži tačno poravnanje nosnih, očnih i usnenih tačaka, najbliže uzorkovanje i usklađivanje prigušenih boja. [Zakrpa](patch.webp) upisana je preko [maske](mask.png) u pravougaonik `(64,52)–(192,184)` osnove [Obrijan](../../../../models/character/soldier/nazi/faces/clean-shaven.webp). Svi pikseli izvan maske i zaštićeni otvori očiju ostali su identični. Geometrija, UV, kosa, šlem, uniforma, kostur i animacije nisu menjani.

Model zadržava 11.266 trouglova i 23 izvorne grupe materijala; jedna dodatna mapa od približno 68 KiB zamenjuje postojeću mapu glave i ne dodaje materijale ili pozive iscrtavanja. Pregledač i Blender render nisu pokretani; izgled i izbor u katalogu proverava vlasnik. Upotreba novog lica u igrama ostaje Claude-u u [pravilu o licima](../../../../../docs/ART.md#3d).
