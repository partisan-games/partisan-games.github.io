# Srem: novi crno-beli crteži

Tri zasebno generisana crteža od 16. decembra 2026, prema izričitom zahtevu vlasnika za izgled [Beograda](../beograd-1944-crno-belo.webp), povezana sa Sremskim frontom bez filtera preko pozadine. Nisu konverzije prethodnih slika u boji. Prethodni originali i mirnije verzije ostaju u katalogu za poređenje; novi izbor je „Crno-bela (novi crtež)”.

| Izvornik | Mesto i period | Linija tla |
|---|---|---|
| `jesen-1944.png` | Sremska ravnica, oktobar 1944. | 900 / 1024 |
| `batina.png` | Dunav, lesni odsek i selo, novembar 1944. | 930 / 1024 |
| `prolece-1945.png` | Srem sa prolećnim voćnjacima, april 1945. | 930 / 1024 |

Svi izvornici su 1536 × 1024. Svetla zemlja i otvorene površine iza vozila ostavljaju vidljive male tenkove i tamne granate; tamni detalji grupisani su na prozorima, krovnim gredama i ruševinama. Detaljan realističan crtež prati beogradski uzor, umesto pređašnje grube pixel art scenografije. Prikazi su umetnička rekonstrukcija prema [istorijskom okviru igre](../../../../scenes/syrmian-front/README.md), ne dokumentarne fotografije određenog sela.

Razmera je proverena prema stvarnoj širini bojišta od 74,8 m: 1536 px daje približno 20,53 px/m. Prizemnice imaju približno 90–125 px od tla do krova, a vrata približno 40–51 px (oko 2–2,5 m), umesto ogromnih kuća u krupnom prvom planu. Izmereni okviri vrata, hashovi i linije tla su u `registration.json`. U kadrovima 1280 × 720 i 1024 × 768 kuće su proverene zajedno sa tenkovima; promenjene su i pozicije dima, olupina i palih boraca da prate novo tlo. Ova ispravka zamenjuje pogrešnu razmeru prethodnog crteža, bez dodatne kataloške varijacije.

Batina ima transparentno nebo, koristi postojeće pokretne oblake i svetlo neutralno nebo; samo postojeći atlas oblaka dobija monohromatski prikaz da nema ljubičasti odsjaj. Nema ugrađenih ljudi, vozila, oružja, zastava, dima i vatre. Scenografija i žarišta postavljeni su kroz `battlefields` prema novim crtežima.

Tačni zahtevi generatoru su u `prompts.json`. Reference su beogradska crno-bela pozadina i prethodni pejzaži u `../srem-mirno/` radi geografije; novi jesenji crtež je dodatni stilski uzor za Batinu i proleće. PNG izvornici ostaju sačuvani, WebP pravi `python scripts/webp-backgrounds.py` (quality 90, method 6). Igra čuva proporcije i zajedničku liniju tla.
