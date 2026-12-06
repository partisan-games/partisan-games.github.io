# Peko · Pixel art

Zasebna varijacija istog modela: precrtani atlas glave, bluze, kape i kožne opreme. Ugrađeni `image_gen` dobio je postojeće UV teksture kao tehnički raspored, a Kočine odobrene atlase samo kao uzor grupisanja piksela. Nisu preuzeti njegovo lice, brkovi ni maskirna šara. Fotografije nisu slane generatoru; istorijski identitet, uniforma i ograničenja boja ostaju prema [sačuvanim uzorima](../../../../../../docs/references/ww2-yu/peko-dapcevic/README.md).

[Stvarni zahtevi i uloge priloga](generation.json), [ponovljiva tehnička priprema, veličine i SHA-256](preparation.json). Izvorni PNG crteži čuvaju se ovde; runtime su lossless WebP mape sa najbližim uzorkovanjem, bez ditheringa. Paleta je ograničena nakon crtanja; precrtavanje nije izvedeno samo smanjivanjem starih tekstura.

Tkanina bluze korigovana je zasebno: [novi zahtev](coat-plain-generation.json) uklanja široke dijagonalne senke koje su ličile na maskirnu šaru. [Novi crtež](coat-plain-generated.png) ograničen je maskom na tkaninu i na tri bliske sivomaslinaste nijanse; kaiš, rukavica, unutrašnja košulja i sve druge mape ostaju nepromenjeni. [Prethodna tekstura](coat-before-plain.webp) čuva masku potrebnu za ponovljivu pripremu.

[Vuneni detalji](coat-wool-generated.png), prema [zasebnom zahtevu](coat-wool-generation.json), dodaju retke grupe piksela uz kragnu, šavove, donji rub i manžetne. Maska propušta samo tri postojeće nijanse tkanine unutar uskih rubnih zona; ostale površine preuzete su neizmenjene iz [jednobojne osnove](coat-plain-before-wool.webp). Priprema beleži paletu, zone i 1.485 promenjenih piksela, bez promena drugih mapa ili geometrije.

Glava je na mreži 128 × 128; bluza je nacrtana na 128 × 128 i smeštena u 256 × 256 radi preciznog uklapanja granica materijala sa starom UV maskom. Kapa je 128 × 128, svaki kožni komad 64 × 64. Kokarda i romb su tehnički smanjeni postojeći odvojeni crteži, uz sačuvanu providnost; pantalone zadržavaju jednu boju. Geometrija, prihvaćeni nos, telo, kostur i klipovi nisu menjani. Prethodna varijacija ostaje dostupna.
