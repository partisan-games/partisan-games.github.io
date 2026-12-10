# Renault FT — tekstura

[Ploče oklopa](../../../images/textures/vehicles/renault-ft-plates.webp) imaju nacrtane zakovice, šarke, proreze, rubove panela i habanje preko [osnovne teksture](../../../images/textures/vehicles/renault-ft-base.webp). Šablon je izveden iz četiri ortografska pogleda na postojeći FBX. [Prikaz](../../../../core3d/actor/derived/tankCondition.js) poravnava atlas u lokalnim koordinatama jer se UV ostrva preklapaju. Zasebni materijali pokretnih gusenica zadržavaju svoju ponovljivu teksturu. [Šablon, poreklo i priprema](plates.json).

[Raniji albedo](../../../images/textures/vehicles/renault-ft.webp) ima 1254 × 1254 px, sa tamnozelenim oklopom na levoj i tamnim čelikom na desnoj polovini. Služi kao izvor za osnovnu teksturu. Dve runtime mape od 512 × 512 zajedno koriste oko 2,67 MiB RGBA sa mip nivoima, prema oko 8,0 MiB ranije. Model i raspored grupa za iscrtavanje ostaju isti.

[Istorijski opis](https://tanks-encyclopedia.com/renault-ft-and-renault-kegresse-in-service-with-the-kingdom-of-yugoslavia/) navodi zadržanu francusku tamnozelenu boju jugoslovenskih FT. Nijansa i istrošenost su umetnička procena; nisu rekonstrukcija konkretnog vozila kod Kraljeva. Tačan model tamo zaplenjenog Renaulta ostaje nepotvrđen prema [kontekstu igre](../../../../scenes/kraljevo/README.md#siege-of-kraljevo).

[Izvorni FBX](../renault-ft.fbx) ostaje neizmenjen, sa postojećim [poreklom](../readme.txt); njegova prava nisu ponovo utvrđivana. [Runtime FBX](textured.fbx) ima samo prilagođene UV koordinate i neutralan materijal; teksturu učitava postojeći loader kroz [opis tenka](../../../../core3d/actor/derived/Tank.js). Geometrija, transformacija i veličina ostaju iste. Nova skripta prati MIT licencu projektnog koda; generisani albedo nema preuzete fotografske piksele.

Pregled u katalogu i kroz igranje radi vlasnik.

## Bez oznaka

Tenk je bez oznaka (vlasnik). Krst na boku je skinut iz [atlasa oklopa](../../../images/textures/vehicles/renault-ft-plates.webp) dopunom iz okolnih piksela; [izvor bez oznake](plates-unmarked.webp) je isti atlas. [Sloj krsta](markings-layer.png) i [njegovi parametri](markings.json) ostaju kao zapis ranijeg izvoza.

## Bez teksture

U katalogu bez teksture trup je u francuskoj tamnozelenoj, posvetljenoj kao iz daljine, gusenice u čeliku gusenica, a točkovi i vešanje, koji uzimaju tamnu čeličnu polovinu slike, za nijansu svetliji ([boje](../../../../core3d/actor/derived/RenaultTracks.js), po [standardu za vozilo viđeno bez slike](../../../../docs/OBRADA-3D.md#model-sa-slikom-viđen-bez-nje)). Vrednost te zelene nije sačuvana ([prodavac boja za maketare](https://www.zinnfigur.com/en/Paints-Tools/Painting-sets/AFV-Tanks/France/Early-WW2-French-Army-Paint-Set.html) samo navodi da je FT nosio tamnozelenu), pa je procena prema tamnozelenim bojama tog doba u [paint-vehicles.py](../../../../scripts/paint-vehicles.py). Materijali su mat kao kod Hotchkissa (hrapavost 0,9, gusenice 0,86 i malo metala), ne Lambertovi iz učitavača. Ploče oklopa idu sa slikom.
