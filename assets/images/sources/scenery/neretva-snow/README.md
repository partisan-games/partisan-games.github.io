# Sneg na pozadinama Neretve

Tri postojeće aktivne pozadine Neretve od 1536 × 1024 imaju sneg na udaljenim planinama i vidljive nepravilne površine snega u prvom planu: pogled ka nemačkim položajima, prelazak mosta i pogled ka četničkim položajima. Vlasnik je nakon prvog zahteva izričito tražio vidljiv sneg i napred. Završna dorada, njeni izvori i hashovi su u [foreground](foreground/README.md). Jablanica nije deo ovih slika.

Sneg je nacrtan ugrađenim `image_gen` alatom, posebno za svaki postojeći kadar. [prompts.json](prompts.json) sadrži stvarne zahteve, a [generation.json](generation.json) podatke o poreklu i putanje originalnih izlaza. Sirovi rezultati su u `generated/`; šest prethodnih PNG/WebP fajlova sačuvano je u `before/`, sa hashovima u [before.json](before.json).

Vlasnikov vizuelni uzor je fotografija [Četnici i Nemci na Neretvi](https://commons.wikimedia.org/wiki/File:%C4%8Cetnici_i_Nemci_na_Neretvi.jpg). Ona je smernica za raspored snega; ovaj crtež nije merenje istorijskog snežnog pokrivača niti potvrda istorijskih boja.

## Ponovljiva priprema

Za konačne slike iz korena projekta pokrenuti `python -B assets/images/sources/scenery/neretva-snow/foreground/prepare.py`. Potrebni su Pillow i numpy. Postupak proverava ulazne hashove i zaustavlja se ako je neko nezavisno izmenio završne fajlove. Roditeljski `prepare.py` priprema sačuvani međukorak sa planinskim snegom; njegovi hashovi namerno štite noviju doradu od prepisivanja.

Iz generisanih slika izdvajaju se samo nove svetlije hladne snežne površine u unapred ograničenim oblastima planina. Snežni dodatak dobija modalnu mrežu 2 × 2 i najviše 16 nijansi izvedenih iz generisane slike. Maske `nemci-mask.png`, `cetnici-mask.png` i `most-mask.png` pokazuju tačne izmenjene piksele. To je tehnička priprema generisanog crteža, ne programsko crtanje snega.

Svi PNG pikseli izvan maski ostaju identični ulazu pojedinog koraka. Planinski korak čuva prethodno tlo, a završni korak dodaje sneg i na njega, prateći obrise padina i bliže obale. Most, njegova staza i kuće zadržavaju prethodni crtež. Dimenzije i putanje resursa ostaju iste; programski kod scene nije menjan.

PNG ostaje izvor, a WebP koristi isti postupak isporuke kao postojeći `scripts/webp-backgrounds.py`: kvalitet 90, metod 6. Priprema je ovde ograničena samo na tri tražene pozadine, uključujući dve čije se putanje u sceni sastavljaju dinamički. WebP je sa gubicima, pa tvrdnja o identičnim zaštićenim pikselima važi za izvorni PNG. Završni hashovi, veličine i izmerene površine su u [foreground/preparation.json](foreground/preparation.json); roditeljski [preparation.json](preparation.json) opisuje ulazni planinski korak.

## Vizuelna provera

Sva tri aktivna kadra pregledana su u lokalnom pregledaču, u 1280 × 720 i 1024 × 768. Za proveru čitljivosti nekoliko protivnika namenski je postavljeno u pozu nišanjenja; za most je pozvana postojeća promena etape. To proverava izgled, ne tok ili težinu cele partije. Prijavljenih JavaScript grešaka nema. Snimci i skripta pregleda su u `test-results/neretva-snow/`. Unit testovi nisu pokretani za ovu izmenu slika.
