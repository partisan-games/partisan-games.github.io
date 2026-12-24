# Franjo Kluz

**Okvir:** Franjo Kluz je 23. maja 1942. preleteo iz vazduhoplovstva NDH partizanima kod Prijedora ([činjenice](#kozara-majjul-1942)); igra nije simulacija. Protivnici su nemačka pešadija, kamioni, tenk, oklopni voz, laka PVO i Bf 109; oklopni voz kod Kozare nije potvrđen, ali ostaje.

**Igra:** horizontalna pucačina u Potezu 25, koji leti samo napred i napada mitraljezom i bombama.

- **Sletanje** završava misiju; promašena pista gubi misiju, a sletanje je namerno lako.
- **Dužina.** Misija traje oko dva minuta: posle prvog dela dolaze novi rasporedi istih vrsta neprijatelja (skladište, pojas PVO, kolone, poslednja linija pred pistom), bez doslovnog ponavljanja (vlasnik).
- **Municija** je ograničena za ceo let, bez goriva; metaka ima četiri puta više nego što ih avion sam nosi, a bombi 16, koliko je Potez 25 nosio na nosačima ispod krila ([izvor](https://1000aircraftphotos.com/Contributions/BregeriePierre/9409.htm)).
- **Šteta.** Oklop izdrži više metaka, a bomba uništava svaki cilj; oboren lovac pada goreći i na tlu uništava sve u krugu bombe.
- **Lovci** prolaze iznad ili ispod aviona; sudar sa živim neprijateljem ruši oba, a olupina samo teško ošteti Potez. Na telefonu neprijateljski avioni prolaze iza Poteza bez sudara, jer uži prikaz ostavlja manje vremena za izmicanje. Osmatrač sam gađa lovce iza aviona, ali u maskiranom letu tek one koji su otvorili vatru ili posle uzbune, da ne oda avion; igrač puca iz prednjeg mitraljeza.
- **Redosled.** Misije idu redom bez ekrana izbora, sledeća ne troši žeton, a nova igra počinje prvom ([Potez](../../core/gameplay/bodies/aircraft/Potez.js), [scena](Main.js), [misije](missions.js)).

**Misije:**
1. **Prelazak:** Potez u oznakama NDH (šahovnica umesto zvezde i trobojke) probija se do partizanskog aerodroma. Protivnici vide svoj avion i do pola puta ne pucaju prvi; ako ih napadne, uzvraćaju svi koji to vide, a kad je oko njih mirno, opet ćute. Na pola puta diže se uzbuna i svi otvaraju vatru. Posle sletanja partizani mu menjaju oznake.
2. **Napad na kolone:** partizanski Potez poleće sa tog aerodroma, napada kolone pod vatrom sa zemlje i sleće na kraju puta.
3. **Vazdušni napad:** omaž napadu na aerodrom u Lušci Palanci 6. jula 1942. Potez stoji na pisti uz sirenu i mora da poleti pre nego što ga Ju 87 bombarduju; neoboren napadač se vraća, a sletanje je pobeda tek kad su svi oboreni. Ruševina pored piste nema sudar.

**Art:** obe oznake dele isti model u piksel stilu posade; posada i pokretni delovi su odvojeni, a glave posade porede se sa drugim vojnicima u veličini igre.

**Atmosfera:** prigušeno plavo nebo prelazi u svetliji sivkast horizont, u paleti šume i terena. Oblaci koriste izvoz postojećeg pikselnog crteža iz Trsta, prozračniji su i sporiji, pa avion i protivnici ostaju važniji od pozadine. Parallax zadržava razmeru sveta i smer kamere u sve tri misije; menjaju se samo svetlo i dekorativni slojevi, bez novog nacrta i pravila leta.

<a id="kozara-majjul-1942"></a>

## Istorija: Kozara, maj–jul 1942

- **Prelazak:** 23. maja 1942. Franjo Kluz (Potez 25) i Rudi Čajavec sa mehaničarom Milutinom Jazbecom (Breguet 19) preleću iz vazduhoplovstva NDH u Banjaluci partizanima u tek oslobođeni Prijedor; Kluz sleće na aerodrom Urije ([Franjo Kluz](https://en.wikipedia.org/wiki/Franjo_Kluz), [Grad Prijedor](https://gradprijedor.com/drustvo/sjecanje-na-podvig-franje-kluze-i-rudija-cajavca)).
- **Borba:** prva partizanska vazduhoplovna baza je u maju 1942. u Međuvođu, sredinom juna premeštena u Lušci Palanku; prvi borbeni letovi su 4. juna 1942. iz Prijedora i Međuvođa kod Kozare. Nemačka avijacija 6. jula uništava Potez na zemlji ([znaci.org](https://www.znaci.org/00001/115_12.pdf)). Čajavec gine ubrzo; datum se u izvorima razlikuje (4. jun ili 2. jul 1942).
- **Kluz:** rođen u Jošiku kod Bosanske Dubice; kasnije pilot 1. lovačke eskadrile, oboren 14. septembra 1944. kod Omiša, narodni heroj ([Franjo Kluz](https://en.wikipedia.org/wiki/Franjo_Kluz)).

**Protivnici u ofanzivi na Kozaru (10. jun – sredina jula 1942):** oko 15.000 Nemaca i oko 22.000 vojnika NDH (domobrani i ustaše), uz mađarske rečne monitore ili topovnjače na Savi (izvori navode 5 ili 6) i podršku artiljerije i avijacije ([Kozara Offensive](https://en.wikipedia.org/wiki/Kozara_Offensive)). Neprijatelj je na Kozari imao četiri eskadrile: NDH Breguet 19 iz Banje Luke i Dubice, patrole Rogožarski R-100 i Ca.311 koji 24. juna bombarduje Lušci Palanku ([Leković, str. 54–59](https://znaci.org/00001/295.pdf)); Potez 6. jula uništava nemački „foke vulf” (podtip nenaveden), a Kluz leti na Potezu 25, Čajavec na Breguetu 19 sa jednim mitraljezom u zadnjem sedištu, bombe se bacaju rukom ([Lazarević, str. 41–47](https://znaci.org/00001/239_2.pdf); [istraživanje avijacije](../../docs/references/ww2-yu/avijacija/README.md#tipovi-iz-knjiga-sa-znaciorg)). Vozila opšti izvor ne navodi.

**Slike aviona:** [POT-001: Potkozarje](../../docs/references/ww2-yu/potkozarje/README.md) i [AV-001: Antifašistički vjesnik](../../docs/references/ww2-yu/antifasisticki-vjesnik/README.md).

## Merenja

- Pre Starta (`npm run load-size`): 7,0 MB na disku, 6,5 MB preko mreže sa gzip-om. Slike se sabijanjem ne smanjuju.
