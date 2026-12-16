---
name: commit-prep
description: "Priprema komit u Partisan Games: pregled koda, dokaz da test ispravke pada bez nje kad nije već viđen, lint, testovi i check sa ponavljanjem samo palih fajlova, smoke samo kad se menja igra, i provera novih fajlova; sam komit samo na vlasnikovo izričito „komituj”, nikada samostalno. Koristi kad vlasnik kaže „komituj”, „uradi komit”, „pusti verify pa komituj” ili traži pripremu komita; ne za provere tokom rada."
---

# Priprema komita

Kada se komituje i šta obuhvata, i kada „uradi komit” znači komit bez provera, kažu [pravila komita](../../../docs/DOCS.md#rad-agenata). Ovo je postupak kad vlasnik traži verify ili pripremu komita.

**Komit se nikada ne pravi samostalno (vlasnik).** Priprema komita, verify koji prolazi i ova veština ne daju dozvolu za komit; on se pravi samo kad vlasnik u toj poruci izričito kaže da se komituje („komituj”, „uradi komit”). Priprema se završava korakom 4 i porukom da je komit spreman.

## Postupak

1. **Pregled koda.** Iz `git status` i `git diff --stat` pročitaj diff samo koda, testova i pravila (`.js`, `.mjs`, `.py`, `.html`, `package.json`, skilovi i `docs` sa pravilima), svih izmena, i tuđih. Ne čitaj binarne fajlove, sličice, README modela ni izveštaje koje skripte generišu (`SPREMNOST-MODELA.md`, `modelReadiness.json`, `thumbnails.json`). Očima tražiš samo ono što provere ne hvataju: zaostao privremeni kod, slučajno izmenjen fajl i komentar koji izmena čini netačnim. Nađena regresija blokira komit i popravlja se, ne odlaže se u plan.
2. **Novi fajlovi** po [pravilima komita](../../../docs/DOCS.md#rad-agenata); prepisan postojeći fajl se vraća iz gita pre komita.
3. **Dokaz ispravke**, samo za ispravku čiji test tokom rada nije već viđen kako pada bez nje; test koji je pao pre ispravke je dokaz. Inače:
   - kopiraj izmenjene fajlove u scratchpad, vrati ispravku, pokreni samo taj test i kopiraj fajlove nazad;
   - svaka putanja scratchpada ide pod navodnike (`"$TEMP/x/"*.js`), jer bez njih obrnute kose crte pokvare kopiranje nazad i ostave ispravku vraćenu;
   - ne koristi `git stash` (uzima i tuđe nekomitovane izmene) ni `tar` sa `C:` putanjama (`C:` čita kao host);
   - posle vraćanja proveri da `git diff` opet sadrži ispravku.
4. **Provere** po [trajanju provera](../../../docs/TESTING.md#trajanje-provera): `npm run lint`, `npm test` i `npm run check` jednom, posle pada samo pali fajlovi. `lint` koristi `--fix` i menja kod: te izmene ulaze u komit i pregledaju se. `npm run smoke` se pokreće samo kad su izmenjeni igra ili ono što ona učitava: `scenes/`, `core/`, `core3d/`, `ui/`, `assets/images/`, `config.js`, `games.js`, `index.html` ili `tests/smoke/`; inače se preskače i to se javlja. Kad vlasnik izričito traži `npm run verify`, pokreće se ceo.
5. **Komit**, samo na vlasnikovo izričito „komituj”: `git add -A` i komit kratkom porukom o onome što se menja, sa redom koautora iz uputstva okruženja.
