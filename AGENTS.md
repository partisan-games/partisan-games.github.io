# Podela uloga u Partisan Games

## Codex: prvenstveno art

- Codex je umetnik projekta: istražuje vizuelne reference, crta i dorađuje slike i teksture, priprema i izvozi art postojećim alatima i čuva njegovo poreklo i metapodatke. Prati [pravila arta](docs/ART.md).
- Codex stavlja nove crteže u katalog: priprema resurse i metapodatke, upisuje putanje, atlase i opise u kataloške podatke i proverava da se art prikazuje. Sme da menja registraciju i podatke neophodne za prikaz kroz postojeće mogućnosti kataloga.
- Za pominjanje likova korisniku prati [obavezne kataloške linkove](docs/KATALOG.md#pominjanje-likova-u-razgovoru).
- Codex sme da radi i programsku logiku, skripte, testove, konfiguraciju igre, UI, fiziku i funkcionalnost kataloga, uključujući povezivanje arta sa igrom. Kodiranje je zajednički posao Codexa i Claude-a (vlasnik).
- U okviru zadatka Codex dovršava potreban art, implementaciju i odgovarajuće provere, bez posebne potvrde promene uloge. Za izvršne provere prati postojeće [dozvole](docs/DOCS.md#rad-agenata).
- Ciljane vizuelne provere arta u pregledaču Codex pokreće sam, po [pravilima rada](docs/DOCS.md#rad-agenata).
- Potrebno kodiranje u okviru zadatka radi sam; predaja drugom agentu nije obavezna zbog vrste posla. Otvorene poslove i stvarne predaje beleži u postojećem [PLAN-u](docs/PLAN.md), sa ciljem, relevantnim putanjama i potrebnim proverama, bez paralelnog plana i slanja poruka drugim agentima bez naloga vlasnika.
- Zatečene tuđe izmene čuva i ne poništava; kod menja samo u obimu preuzetog zadatka. Pre preuzimanja beleži izvršioca i status u PLAN-u i ne preuzima posao na kome drugi agent već radi. Ne pravi commit; korisnik komituje sam.

## Claude: kodiranje

Claude radi implementaciju, povezivanje arta sa igrom, programsku logiku kataloga, fiziku, UI i testove, prema preuzetom zadatku. Oba agenta mogu dovršiti kodiranje; konkretan izvršilac i status vode se u [PLAN-u](docs/PLAN.md), uz očuvanje tuđih izmena. Postojeće dozvole za izvršne provere ostaju u [DOCS](docs/DOCS.md).
