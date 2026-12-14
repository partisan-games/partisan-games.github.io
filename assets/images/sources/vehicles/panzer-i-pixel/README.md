# Panzer I lowpoly · Pixel art

Novi [crtež](generated.png) ugrađenog `image_gen.imagegen` polazi od [čistog UV vodiča](uv-guide.png). Postojeći [Panhardov atlas](../panhard-178-german/body.webp) služi kao uzor palete i čitljivosti, ne kao UV mapa. Stara bojena tekstura modela i odbačeni art nisu slati generatoru. [Stvarni prompt, parametri i hashovi](generation.json).

[Priprema](prepare.py), pokretanje iz korena: `python -B assets/images/sources/vehicles/panzer-i-pixel/prepare.py`. Izvor je [neizmenjeni model](geometry-source.glb). Program poravnava novonacrtane točkove sa izvornim UV centrima, uz istu razmeru u oba pravca unutar svakog diska, pa svakoj ćeliji pravilne mreže daje najčešću boju i ograničava paletu bez ditheringa.

Konačni [oklop](armor.webp) ima 256 × 256 piksela i 32 boje. Postojeći obrasci malih poklopaca imaju [32 × 32](hatch-0.webp) i [32 × 32](hatch-1.webp), sa po deset boja iz iste palete. Sve mape su RGB lossless WebP. Svetli tonovi trapa su prigušeni da obojene glavčine i metalne karike ne izgledaju belo. Nasleđeni krstovi pakuju se postojećim [simbolom](../../../markings/cross.webp), na istim UV mestima, bez novih trouglova; to nije istorijska potvrda oznaka NDH.

GLB menja samo slike, filtriranje i naziv izgleda. Svi čvorovi, mesh-evi, accessori i bajtovi geometrijskih bafera provereni su kao identični izvorniku. Model i dalje ima 2.538 trouglova, pet materijala i tri slike, uz oko 62 KB umesto 77 KB. Nova decimacija nije potrebna. U odobrenoj probi kataloga pregledani su prednji, bočni i zadnji pogled, povratak izvorne varijacije, kretanje, pogoci, aktivno uništenje i hladna olupina; vlasnikovo likovno prihvatanje nije pretpostavljeno.

## Gusenice

Potvrđena putanja i raspored trapa iz „Osnovne” određuju [masku](track-uv-mask.png), koja obuhvata bočni deo i uske trake prednjih i zadnjih gazišta, uz izuzeta prazna polja. [Ulaz sa tim rasporedom](tracks-input.webp) i njegova uvećana slika služe kao referenca za [nov crtež](tracks-generated.png): karike imaju čitljive spojeve i nekoliko mirnih tonova čelika, bez fotografskog šuma. [Prompt, uloge slika i ograničenja](tracks-redraw.json).

Priprema svodi nov crtež na pravilnu mrežu i postojeću paletu, bez ditheringa, pa ga postavlja samo kroz potvrđenu masku. Provereno je da su svi pikseli izvan maske i obe slike poklopaca identični prethodnom izgledu; geometrija i UV se ne menjaju. Novi izgled je upoređen sa „Osnovnom” iz istog prednjeg i bočnog ugla i u kretanju.
