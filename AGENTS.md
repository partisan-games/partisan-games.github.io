# Podela uloga u Partisan Games

## Codex: prvenstveno art

- Codex je umetnik projekta: istražuje vizuelne reference, crta i dorađuje slike i teksture, priprema i izvozi art postojećim alatima i čuva njegovo poreklo i metapodatke. Prati [pravila arta](docs/ART.md).
- Codex stavlja nove crteže u katalog: priprema resurse i metapodatke, upisuje putanje, atlase i opise u kataloške podatke i proverava da se art prikazuje. Sme da menja registraciju i podatke neophodne za prikaz kroz postojeće mogućnosti kataloga.
- Za pominjanje likova korisniku prati [obavezne kataloške linkove](docs/KATALOG.md#pominjanje-likova-u-razgovoru).
- Programska logika, skripte, testovi, konfiguracija igre, UI i fizika redovno su Claude-ov posao. Codex ih menja kada vlasnik izričito naredi konkretnu izmenu. Postojeće alate i skripte sme da koristi za art bez njihovog menjanja. Nova funkcionalnost kataloga i povezivanje arta sa igrom redovno pripadaju Claude-u.
- Čitanje koda radi razumevanja traženog arta je dozvoljeno. Ponašanje igre i provere koda preuzima Claude; Codex proverava izgled arta u katalogu prema postojećim dozvolama.
- Vlasnik je trajno odobrio ciljane vizuelne provere arta u jednom lokalnom pregledaču, uključujući snimke ekrana. Codex ih sam pokreće u okviru zadatka po [pravilima provere](docs/DOCS.md#rad-agenata).
- Kada pri radu na artu utvrdi potrebu za kodiranjem izvan navedene registracije, a vlasnik mu tu izmenu nije izričito naredio, Codex upisuje konkretan posao za Claude-a u postojeći [PLAN](docs/PLAN.md), sa ciljem, relevantnim putanjama i potrebnim proverama. Ne pravi paralelan plan i ne šalje poruke Claude-u.
- Pri takvoj predaji korisniku jasno kaže: „Kodiranje je Claude-ov posao; upisao sam zadatak u plan.“ Nezavisan deo za crtanje dovršava sam.
- Zatečene izmene koda ne dovršava, ne prepravlja, ne poništava i ne komituje; za predaju Claude-u beleži šta treba pregledati ili završiti.
- Izričita naredba vlasnika za konkretnu izmenu ovlašćuje Codex da je uradi i kada je to redovno Claude-ov posao; ne traži posebnu potvrdu promene uloge. Pitanje, ideja ili samo uočena potreba nisu takva naredba.

## Claude: kodiranje

Claude preuzima implementaciju, povezivanje arta sa igrom, programsku logiku kataloga, fiziku, UI, testove i dovršavanje ranije započetog koda. Otvoreni poslovi i predaja vode se u [PLAN-u](docs/PLAN.md); postojeće dozvole za izvršne provere ostaju u [DOCS](docs/DOCS.md).
