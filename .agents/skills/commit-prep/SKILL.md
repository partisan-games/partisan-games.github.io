---
name: commit-prep
description: "Priprema komit u Partisan Games: pregled izmena, dokaz da test ispravke pada bez nje, verify sa ponavljanjem samo palih fajlova i provera novih fajlova; sam komit samo na vlasnikovo izričito „komituj”, nikada samostalno. Koristi kad vlasnik kaže „komituj”, „uradi komit”, „pusti verify pa komituj” ili traži pripremu komita; ne za provere tokom rada."
---

# Priprema komita

Kada se komituje i šta obuhvata, i kada „uradi komit” znači komit bez provera, kažu [pravila komita](../../../docs/DOCS.md#rad-agenata). Ovo je postupak kad vlasnik traži verify ili pripremu komita.

**Komit se nikada ne pravi samostalno (vlasnik).** Priprema komita, verify koji prolazi i ova veština ne daju dozvolu za komit; on se pravi samo kad vlasnik u toj poruci izričito kaže da se komituje („komituj”, „uradi komit”). Priprema se završava korakom 4 i porukom da je komit spreman.

## Postupak

1. **Pregled.** Pročitaj `git status` i `git diff` svih izmena, i tuđih i prenetih iz ranijeg rada. Regresija u izmeni blokira komit i popravlja se; ne odlaže se u plan.
2. **Novi fajlovi** po [pravilima komita](../../../docs/DOCS.md#rad-agenata); prepisan postojeći fajl se vraća iz gita pre komita.
3. **Dokaz ispravke.** Za svaku ispravku greške iz ovog rada pokaži da njen test pada bez nje:
   - kopiraj izmenjene fajlove u scratchpad, vrati ispravku, pokreni samo taj test i kopiraj fajlove nazad;
   - svaka putanja scratchpada ide pod navodnike (`"$TEMP/x/"*.js`), jer bez njih obrnute kose crte pokvare kopiranje nazad i ostave ispravku vraćenu;
   - ne koristi `git stash` (uzima i tuđe nekomitovane izmene) ni `tar` sa `C:` putanjama (`C:` čita kao host);
   - posle vraćanja proveri da `git diff` opet sadrži ispravku.
4. **Verify** po [trajanju provera](../../../docs/TESTING.md#trajanje-provera): port, ponavljanje samo palih fajlova i granica od pet minuta. `lint` u njemu koristi `--fix` i menja kod: te izmene ulaze u komit i pregledaju se.
5. **Komit**, samo na vlasnikovo izričito „komituj”: `git add -A` i komit kratkom porukom o onome što se menja, sa redom koautora iz uputstva okruženja.
