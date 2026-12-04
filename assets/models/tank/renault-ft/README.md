# Renault FT — tekstura

[Ploče oklopa](../../../images/textures/vehicles/renault-ft-plates.webp) imaju nacrtane zakovice, šarke, proreze, rubove panela i habanje preko [osnovne teksture](../../../images/textures/vehicles/renault-ft-base.webp). Šablon je izveden iz četiri ortografska pogleda na postojeći FBX. [Prikaz](../../../../core3d/actor/derived/tankCondition.js) poravnava atlas u lokalnim koordinatama jer se UV ostrva preklapaju. Zasebni materijali pokretnih gusenica zadržavaju svoju ponovljivu teksturu. [Šablon, poreklo i priprema](plates.json).

[Raniji albedo](../../../images/textures/vehicles/renault-ft.webp) ima 1254 × 1254 px, sa tamnozelenim oklopom na levoj i tamnim čelikom na desnoj polovini. Služi kao izvor za osnovnu teksturu. Dve runtime mape od 512 × 512 zajedno koriste oko 2,67 MiB RGBA sa mip nivoima, prema oko 8,0 MiB ranije. Model i raspored grupa za iscrtavanje ostaju isti.

[Istorijski opis](https://tanks-encyclopedia.com/renault-ft-and-renault-kegresse-in-service-with-the-kingdom-of-yugoslavia/) navodi zadržanu francusku tamnozelenu boju jugoslovenskih FT. Nijansa i istrošenost su umetnička procena; nisu rekonstrukcija konkretnog vozila kod Kraljeva. Tačan model tamo zaplenjenog Renaulta ostaje nepotvrđen prema [kontekstu igre](../../../../docs/KONTEKST.md#siege-of-kraljevo).

[Izvorni FBX](../renault-ft.fbx) ostaje neizmenjen, sa postojećim [poreklom](../readme.txt); njegova prava nisu ponovo utvrđivana. [Runtime FBX](textured.fbx) ima samo prilagođene UV koordinate i neutralan materijal; teksturu učitava postojeći loader kroz [opis tenka](../../../../core3d/actor/derived/Tank.js). Geometrija, transformacija i veličina ostaju iste. Nova skripta prati MIT licencu projektnog koda; generisani albedo nema preuzete fotografske piksele.

Pregled u katalogu i kroz igranje radi vlasnik.

## Oznake nemačkog korisnika

[Vidljivi atlas oklopa](../../../images/textures/vehicles/renault-ft-plates.webp) nosi mali Balkenkreuz na boku za nemački tenk u Rajlovcu. [Istorijski izvori i ograničenja](../../../../docs/references/ww2-yu/oznake-tenkova/README.md) ne određuju konkretan primerak ni njegov taktički broj. Postojeća tamnozelena boja ostaje ista.

Oznaka je na projekcionom atlasu, umesto na osnovnom albedu: postojeći prikaz oklopa prekriva osnovu, a osnovni UV prostor se ponavlja. Isti bočni panel pravilno se projektuje na obe strane kroz postojeći shader. [Izvor bez oznake](plates-unmarked.webp), [providni sloj](markings-layer.png) i [parametri pripreme](markings.json) čuvaju izvoz: alpha-kompozicija izvora i sloja, pa lossless WebP. Posle ponovnog pokretanja `prepare-plates.py` treba ponovo dodati sačuvani sloj oznake; skripta nije menjana. Geometrija, dimenzije, animacija i potrošnja mapa ostaju iste; runtime FBX ima 864 trougla i jedan izvorni materijal pre postojećeg odvajanja pokretnih gusenica.
