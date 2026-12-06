# Strelac — drugo lice

Novo lice koristi [kolor fotografiju radiotelegrafiste iz 1943](../../../../../docs/references/ww2-yu/nemacka-lica/README.md) kao istraživački uzor. Boja kože i vidljive crte izvedene su iz nje; tačna nijansa šarenice nije potvrđena, pa su oči nacrtane usko i u senci, bez izmišljene jarke boje. Uniforma, čin i oznake fotografisanog vojnika nisu preneti na model.

Po vlasnikovom nalogu generatoru je poslat **samo detaljan tekst, bez fotografije i drugih slika**. [Generisani crtež](face-text-generated.png) obuhvata samo kožu lica i njegove crte, bez kose, kape i uniforme. [Stvarni prompt i metapodaci](text-only-generation.json) čuvaju taj uspešni zahtev. [Prvi pokušaj](generation.json) i [suženi pokušaj sa slikama](face-only-attempt.json) sačuvani su kao odvojeni odbijeni pokušaji i nisu izvor završnog arta. Pravilo tekstualnog zahteva posle odbijanja trajno je u [ART-u](../../../../../docs/ART.md).

## Priprema

[UV isečak glave](head-layout.png) i [isečak samog lica](face-only-input.png) služe za lokalno poravnanje, a nisu slati u uspešnom zahtevu. [Postupak](face-preparation.json) beleži koordinate, vertikalno poravnanje očiju, nosa i usta, lokalno suženje usta, raspored na atlasu i zaštitu kose i okoline. [Poravnat crtež](face-final-patch.webp) nanet je kroz [masku lica](face-mask.png), uz postepen prelaz prema izvornoj koži uz vilicu; ostatak atlasa nije ponovo crtan.

Postojeći atlas ima 2048 × 2048 zbog detalja oznaka, a crte lica ostaju u grubim, jasno vidljivim pixel art grupama. Obrađeni isečak 252 × 176 postavljen je u pravougaonik `(292, 94, 796, 446)`; ista maska i lice primenjeni su na tri zasebna izvornika: [Feldgrau](../../../../models/character/soldier/german-lowpoly/feldgrau/uniform-face-1943.webp), [Maskirna](../../../../models/character/soldier/german-lowpoly/splittertarn/uniform-face-1943.webp) i [Zimska](../../../../models/character/soldier/german-lowpoly/snow/uniform-face-1943.webp). Mape su RGB lossless WebP (`exact=True`, `method=6`). Izvan maske svi pikseli jednaki su odgovarajućoj prethodnoj mapi: kapa, kosa, uniforma, oznake i oprema ostaju isti.

## Katalog i provere

U [registraciji kataloga](../../../../../catalog/stories/characters3d.js) dodato je `Lik → Prvobitno/Mlađi`, uz sva tri postojeća odela. Veza koristi postojeće `lookOptions` i `soldierDress`; feldgrau prvo bira atlas prema licu, pa postojeći izbor jedinice nanosi njene oznake. Maskirno i zimsko odelo ostaju bez dodatnih oznaka kao i ranije. Osnovno lice, sve uniforme, kostur, UV i geometrija ostaju postojeći; modul igre nije menjan.

[Poređenje](comparison.webp) prikazuje staro i novo lice spreda i sa strane u Blenderu 4.5, Cycles CPU, 12 uzoraka, 600 × 600, uz isto rasuto svetlo i prigušene odsjaje radi pregleda boja. ESLint registracije je prošao. Provereni su lossless pikseli, iste mape izvan maske, izvorni model i učitavanje resursa preko lokalnog HTTP servera; pregled u pregledaču i animacije nisu pokretani. Preostale provere su u [pravilu o licima](../../../../../docs/ART.md#3d); vlasnikovo prihvatanje nije upisano.

Model zadržava 732 trougla i jedan materijal, bez dodatnih poziva iscrtavanja. Atlas i njegov trošak u memoriji nisu povećani po izgledu; alternativa dodaje po jednu mapu postojećeg formata za svako odelo, jer odeća i lice dele isti materijal. To je uslov postojeće UV mape, bez novih delova geometrije ili nove logike igre.
