/* Ilmihal kviz – pitanja (Elvir Fijuljanin) */
var KATEGORIJE = {
  vj: 'Vjerovanje', is: 'Islamski šarti', ku: "Kur'an", po: 'Poslanici',
  ab: 'Abdest i čistoća', na: 'Namaz', ra: 'Ramazan i post', si: 'Sira – Muhammed a.s.'
};

var PITANJA = [];
function Q(k, n, p, t, a, b, c, o) {
  PITANJA.push({ k: k, n: n, p: p, t: t, w: [a, b, c], o: o || ('Tačan odgovor: ' + t + '.') });
}

/* ---------- VJEROVANJE (iman, meleki, knjige) ---------- */
Q('vj',1,'Koliko ima imanskih šarta?','6','5','7','4','Šest imanskih šarta: vjerovanje u Allaha, meleke, knjige, poslanike, Sudnji dan i kader.');
Q('vj',1,'Šta znači riječ "iman"?','Vjerovanje','Čistoća','Molitva','Post','Iman znači vjerovanje srcem i potvrdu jezikom.');
Q('vj',2,'Koji je šesti imanski šart?','Vjerovanje u kader (sudbinu)','Vjerovanje u meleke','Vjerovanje u knjige','Vjerovanje u poslanike','Šesti imanski šart je vjerovanje u kader – da sve biva Allahovim određenjem.');
Q('vj',1,'Koji je prvi imanski šart?','Vjerovanje u Allaha','Vjerovanje u meleke','Vjerovanje u Sudnji dan','Vjerovanje u kader','Prvi imanski šart je vjerovanje u Allaha, Jednog i Jedinog.');
Q('vj',1,'Koji je melek donosio objavu poslanicima?','Džibril a.s.','Mikail a.s.','Israfil a.s.','Azrail a.s.','Džibril a.s. je donosio Allahovu objavu poslanicima.');
Q('vj',2,'Koji će melek puhnuti u rog (sur)?','Israfil a.s.','Džibril a.s.','Mikail a.s.','Malik','Israfil a.s. će puhnuti u sur kad dođe Sudnji dan.');
Q('vj',1,'Ko je melek smrti?','Azrail a.s.','Israfil a.s.','Džibril a.s.','Mikail a.s.','Azrail a.s. je melek smrti (Melekul-mevt).');
Q('vj',2,'Koji je melek zadužen za kišu i opskrbu?','Mikail a.s.','Israfil a.s.','Azrail a.s.','Ridvan','Mikail a.s. je zadužen za kišu i opskrbu.');
Q('vj',3,'Kako se zovu meleki koji zapisuju naša djela?','Kiramen katibin','Munker i Nekir','Harut i Marut','Ridvan i Malik','Kiramen katibin su časni pisari koji zapisuju dobra i loša djela.');
Q('vj',2,'Koji meleki ispituju čovjeka u kaburu?','Munker i Nekir','Kiramen katibin','Džibril i Mikail','Israfil i Azrail','Munker i Nekir ispituju umrlog u kaburu.');
Q('vj',2,'Od čega su stvoreni meleki?','Od svjetlosti (nura)','Od vatre','Od zemlje','Od vode','Meleki su stvoreni od svjetlosti – nura.');
Q('vj',1,'Koja je knjiga objavljena Musau a.s.?','Tevrat','Indžil','Zebur',"Kur'an",'Musau a.s. je objavljen Tevrat.');
Q('vj',2,'Koja je knjiga objavljena Davudu a.s.?','Zebur','Tevrat','Indžil','Suhuf','Davudu a.s. je objavljen Zebur.');
Q('vj',1,'Koja je knjiga objavljena Isau a.s.?','Indžil','Zebur','Tevrat',"Kur'an",'Isau a.s. je objavljen Indžil.');
Q('vj',2,'Koliko je velikih Allahovih knjiga?','4','3','5','6',"Četiri velike knjige: Tevrat, Zebur, Indžil i Kur'an.");
Q('vj',3,'Kako se zove dan kada će ljudi biti proživljeni?','Kijametski (Sudnji) dan','Dan Arefata','Dan Bajrama','Dan Ašure','Vjerovanje u Kijametski dan je peti imanski šart.');
Q('vj',3,'Kako se zove most preko Džehennema?','Sirat','Mizan','Arš','Kevser','Sirat je most preko Džehennema.');
Q('vj',3,'Kako se zove vaga na kojoj će se mjeriti djela?','Mizan','Sirat','Kursija','Levhi mahfuz','Mizan je vaga na kojoj će se mjeriti djela.');

/* ---------- ISLAMSKI ŠARTI ---------- */
Q('is',1,'Koliko ima islamskih šarta?','5','6','4','3','Pet islamskih šarta: šehadet, namaz, post, zekat i hadž.');
Q('is',1,'Koji je prvi islamski šart?','Šehadet','Namaz','Post','Zekat','Prvi islamski šart je šehadet – svjedočenje da nema boga osim Allaha i da je Muhammed Njegov poslanik.');
Q('is',2,'Šta znači riječ "islam"?','Predanost Allahu','Snaga','Znanje','Putovanje','Islam znači predanost Allahu i mir.');
Q('is',1,'Koji se islamski šart obavlja jednom u životu, ako postoji mogućnost?','Hadž','Namaz','Post','Šehadet','Hadž je farz jednom u životu onome ko ima mogućnosti.');
Q('is',3,'Kako se zove najmanja količina imetka od koje se daje zekat?','Nisab','Mihrab','Minber','Mekam','Zekat se daje kad imetak dostigne nisab i pređe godina dana.');
Q('is',3,'Koliko se daje zekata na novac?','2,5%','10%','1%','5%','Na novac se daje 2,5% (četrdesetina).');
Q('is',2,'Koji je drugi islamski šart?','Namaz','Zekat','Hadž','Post','Drugi islamski šart je namaz.');
Q('is',2,'Gdje se obavlja hadž?','U Mekki i okolini','U Medini','U Kudsu','U Taifu','Hadž se obavlja u Mekki, na Arefatu, Muzdelifi i Mini.');

/* ---------- KUR'AN ---------- */
Q('ku',1,"Koliko sura ima Kur'an?",'114','110','99','120',"Kur'an ima 114 sura.");
Q('ku',1,"Koja je prva sura u Kur'anu?",'El-Fatiha','El-Bekare','El-Ihlas','En-Nas',"El-Fatiha je prva sura u Kur'anu i uči se u svakom rekatu namaza.");
Q('ku',2,"Koja je posljednja sura u Kur'anu?",'En-Nas','El-Felek','El-Ihlas','El-Fatiha',"En-Nas je 114. i posljednja sura.");
Q('ku',2,"Koja je najduža sura u Kur'anu?",'El-Bekare','Ali Imran','Jasin','En-Nisa','El-Bekare je najduža sura.');
Q('ku',2,"Koja je prva objavljena riječ Kur'ana?","Ikre' (Čitaj)",'Elhamdulillah','Bismillah','Kul (Reci)',"Prve objavljene riječi su: Ikre' – Čitaj!");
Q('ku',2,'U kojoj je pećini počela objava?','Hira','Sevr','Kehf','Uhud','Objava je počela u pećini Hira.');
Q('ku',2,"Kroz koliko godina je objavljivan Kur'an?",'23','10','40','13',"Kur'an je objavljivan postepeno kroz 23 godine.");
Q('ku',3,'Koja sura ne počinje sa Bismillom?','Et-Tevbe','El-Kevser','Jasin','El-Mulk','Sura Et-Tevbe jedina ne počinje sa Bismillom.');
Q('ku',2,"Koliko džuzeva ima Kur'an?",'30','20','40','114',"Kur'an je podijeljen na 30 džuzeva.");
Q('ku',3,"Koja se sura naziva srcem Kur'ana?",'Jasin','El-Mulk','Er-Rahman','El-Kehf',"Sura Jasin se naziva srcem Kur'ana.");
Q('ku',3,"Koja sura vrijedi trećinu Kur'ana?",'El-Ihlas','El-Kevser','El-Asr','En-Nasr',"Sura El-Ihlas vrijedi trećinu Kur'ana.");
Q('ku',2,"U kojem je mjesecu počela objava Kur'ana?",'Ramazanu','Rebiul-evvelu','Zul-hidždžetu','Muharremu',"Objava Kur'ana počela je u mjesecu ramazanu, u Lejletul-kadru.");
Q('ku',1,"Na kojem je jeziku objavljen Kur'an?",'Arapskom','Perzijskom','Turskom','Hebrejskom',"Kur'an je objavljen na arapskom jeziku.");
Q('ku',3,"Koja je najkraća sura u Kur'anu?",'El-Kevser','En-Nas','El-Asr','El-Ihlas','El-Kevser ima samo tri ajeta.');
Q('ku',2,"Kako se zove rečenica u Kur'anu?",'Ajet','Sura','Džuz','Hizb',"Rečenica Kur'ana zove se ajet.");
Q('ku',3,'Kako se zove osoba koja zna cijeli Kurʼan napamet?','Hafiz','Imam','Mujezin','Kadija',"Hafiz je onaj koji je naučio cijeli Kur'an napamet.");

/* ---------- POSLANICI ---------- */
Q('po',1,'Ko je bio prvi čovjek i prvi poslanik?','Adem a.s.','Nuh a.s.','Ibrahim a.s.','Idris a.s.','Adem a.s. je prvi čovjek i prvi poslanik.');
Q('po',1,'Ko je posljednji Allahov poslanik?','Muhammed a.s.','Isa a.s.','Musa a.s.','Ibrahim a.s.','Muhammed a.s. je posljednji poslanik – Hatemul-enbija.');
Q('po',1,'Koji je poslanik napravio lađu?','Nuh a.s.','Musa a.s.','Junus a.s.','Hud a.s.','Nuh a.s. je po Allahovoj naredbi napravio lađu.');
Q('po',2,'Koji je poslanik bio u utrobi ribe?','Junus a.s.','Jusuf a.s.','Ilijas a.s.','Ejjub a.s.','Junus a.s. je bio u utrobi velike ribe i učio dovu.');
Q('po',2,'Ko je sa sinom Ismailom podigao Kabu?','Ibrahim a.s.','Nuh a.s.','Adem a.s.','Musa a.s.','Ibrahim a.s. i Ismail a.s. podigli su temelje Kabe.');
Q('po',3,"Koliko se poslanika spominje imenom u Kur'anu?",'25','10','40','124',"U Kur'anu se imenom spominje 25 poslanika.");
Q('po',3,'Koji je poslanik poznat po strpljivosti u bolesti?','Ejjub a.s.','Junus a.s.','Jakub a.s.','Salih a.s.','Ejjub a.s. je primjer sabura u bolesti.');
Q('po',2,'Koji je poslanik razumio govor životinja i imao veliko carstvo?','Sulejman a.s.','Davud a.s.','Zekerijja a.s.','Lut a.s.','Sulejman a.s. je razumio govor ptica i mrava.');
Q('po',2,'Koji je poslanik bačen u vatru, a vatra mu nije naudila?','Ibrahim a.s.','Musa a.s.','Isa a.s.','Nuh a.s.','Allah je naredio vatri da bude hladna i spas za Ibrahima a.s.');
Q('po',2,'Koji je poslanik kao dječak bačen u bunar od strane braće?','Jusuf a.s.','Jakub a.s.','Ismail a.s.','Harun a.s.','Jusufa a.s. su braća bacila u bunar.');
Q('po',3,'Ko je bio brat Musaa a.s. i njegov pomoćnik?','Harun a.s.','Šuajb a.s.','Ilijas a.s.','Jahja a.s.','Harun a.s. je bio Musaov brat i pomoćnik.');

/* ---------- ABDEST I ČISTOĆA ---------- */
Q('ab',2,'Koliko farzova ima abdest?','4','6','12','3','Abdest ima četiri farza: oprati lice, ruke s laktovima, potrti glavu (mesh) i oprati noge s članovima.');
Q('ab',1,'Čime se počinje abdest?','Bismillom','Tekbirom','Selamom','Ezanom','Abdest počinjemo izgovarajući Bismillu.');
Q('ab',3,'Koji je prvi farz abdesta?','Oprati lice','Oprati noge','Potrti glavu','Oprati uši','Prvi farz abdesta je oprati lice.');
Q('ab',2,'Šta je tejemmum?','Čišćenje čistom zemljom kad nema vode','Kupanje cijelog tijela','Vrsta namaza','Vrsta posta','Tejemmum se uzima čistom zemljom kad nema vode ili se ne smije upotrijebiti.');
Q('ab',3,'Koliko farzova ima gusul (kupanje)?','3','4','6','2','Gusul ima tri farza: isprati usta, isprati nos i oprati cijelo tijelo.');
Q('ab',2,'Šta od ovoga kvari abdest?','Obavljanje nužde','Čitanje knjige','Hodanje','Pijenje vode','Abdest kvari ono što izlazi iz tijela, npr. obavljanje nužde.');
Q('ab',2,'Koliko se puta pere lice kod abdesta (sunnet)?','Tri puta','Jednom','Pet puta','Sedam puta','Sunnet je svaki dio abdesta oprati tri puta.');
Q('ab',3,'Kako se zove potiranje glave mokrom rukom kod abdesta?','Mesh','Gusul','Istindža','Tejemmum','Mesh je potiranje glave mokrom rukom.');

/* ---------- NAMAZ ---------- */
Q('na',1,'Koliko ima dnevnih farz namaza?','5','3','7','4','Pet dnevnih namaza: sabah, podne, ikindija, akšam i jacija.');
Q('na',1,'Koliko rekata ima sabahski farz?','2','4','3','1','Sabahski farz ima 2 rekata.');
Q('na',1,'Koliko rekata ima akšamski farz?','3','2','4','5','Akšamski farz ima 3 rekata.');
Q('na',2,'Koliko rekata ima podnevski farz?','4','2','3','6','Podnevski farz ima 4 rekata.');
Q('na',2,'Koliko rekata ima jacijski farz?','4','3','2','5','Jacijski farz ima 4 rekata.');
Q('na',1,'Prema kojoj strani se klanja namaz?','Prema Kabi (kibli)','Prema Medini','Prema Kudsu','Prema istoku','Namaz se klanja okrenut prema Kabi – kibli.');
Q('na',3,'Koliko ima namaskih šarta (vanjskih i unutrašnjih)?','12','6','5','10','Namaz ima 12 šarta: 6 vanjskih i 6 unutrašnjih.');
Q('na',2,'Kojim riječima se počinje namaz?','Allahu ekber','Esselamu alejkum','Bismillah','Amin','Namaz počinje početnim tekbirom – Allahu ekber.');
Q('na',2,'Čime se završava namaz?','Selamom','Tekbirom',"Ruku'om",'Sedždom','Namaz se završava predavanjem selama.');
Q('na',1,'Koji dan se klanja džuma-namaz?','Petak','Ponedjeljak','Subota','Nedjelja','Džuma se klanja petkom u podne vrijeme.');
Q('na',2,'Koji se namaz klanja samo u ramazanu?','Teravija','Vitr','Duha','Bajram-namaz','Teravija se klanja u ramazanskim noćima nakon jacije.');
Q('na',3,'Koliko rekata ima vitr-namaz?','3','2','4','1','Vitr-namaz ima tri rekata.');
Q('na',2,'Kako se zove pregibanje u namazu s rukama na koljenima?',"Ruku'",'Sedžda','Kijam',"Ka'de","Ruku' je pregibanje s rukama na koljenima.");
Q('na',1,'Kako se zove spuštanje čela na zemlju u namazu?','Sedžda',"Ruku'",'Kijam','Selam','Sedžda je spuštanje čela na zemlju – najbliže stanje roba Allahu.');
Q('na',1,'Kako se zove poziv na namaz?','Ezan','Ikamet','Tekbir','Salavat','Ezan je poziv na namaz koji uči mujezin.');
Q('na',2,'Ko uči ezan?','Mujezin','Imam','Hafiz','Kadija','Ezan uči mujezin.');

/* ---------- RAMAZAN I POST ---------- */
Q('ra',1,'Kakav je post u ramazanu?','Farz','Sunnet','Mustehab','Mubah','Post u ramazanu je farz za svakog punoljetnog i zdravog muslimana.');
Q('ra',1,'Kako se zove obrok prije zore?','Sehur','Iftar','Akika','Mevlud','Sehur je obrok prije zore.');
Q('ra',1,'Kako se zove obrok kojim se prekida post?','Iftar','Sehur','Kurban','Mevlud','Iftar je obrok kojim se prekida post u akšam.');
Q('ra',2,"U kojoj je noći počela objava Kur'ana?",'Lejletul-kadr','Lejletul-berat','Lejletul-miradž','Lejletur-regaib','Lejletul-kadr je bolja od hiljadu mjeseci.');
Q('ra',2,'Šta se daje siromašnima na kraju ramazana?','Sadekatul-fitr','Kurban','Akika','Mehr','Sadekatul-fitr se daje prije bajram-namaza.');
Q('ra',3,'Koji je ramazan mjesec po redu u hidžretskom kalendaru?','Deveti','Prvi','Dvanaesti','Sedmi','Ramazan je deveti mjesec hidžretske godine.');
Q('ra',2,'Ko smije odgoditi post pa ga napostiti poslije?','Bolesnik i putnik','Zdrav čovjek','Učenik','Radnik','Bolesnik i putnik smiju odgoditi post i napostiti ga kasnije.');
Q('ra',1,'Koji bajram dolazi nakon ramazana?','Ramazanski bajram','Kurban-bajram','Nova godina','Mevlud','Nakon ramazana dolazi Ramazanski bajram.');
Q('ra',3,'Koliko dana traje Kurban-bajram?','4','3','1','7','Kurban-bajram traje četiri dana.');
Q('ra',2,'Čime je sunnet prekinuti post?','Hurmom ili vodom','Kafom','Slatkišem','Hljebom','Sunnet je iftar započeti hurmom ili vodom.');

/* ---------- SIRA – ŽIVOT MUHAMMEDA A.S. (100 pitanja) ---------- */
function S(n, p, t, a, b, c, o) { Q('si', n, p, t, a, b, c, o); }
S(1,'U kojem je gradu rođen Muhammed a.s.?','Mekka','Medina','Taif','Kuds','Muhammed a.s. je rođen u Mekki.');
S(2,'Koje je godine rođen Muhammed a.s.?','571.','610.','622.','632.','Rođen je 571. godine.');
S(2,'Kako se zove godina u kojoj je rođen Muhammed a.s.?','Godina slona','Godina tuge','Godina hidžre','Godina mira','Rođen je u Godini slona, kad je Ebreha sa slonovima krenuo na Kabu.');
S(2,'U kojem je mjesecu rođen Muhammed a.s.?','Rebiul-evvel','Ramazan','Muharrem','Šaban','Rođen je u mjesecu rebiul-evvelu.');
S(1,'Kako se zvao otac Muhammeda a.s.?','Abdullah','Abdul-Muttalib','Ebu Talib','Abbas','Otac mu je bio Abdullah ibn Abdul-Muttalib.');
S(1,'Kako se zvala majka Muhammeda a.s.?','Amina','Halima','Hatidža','Fatima','Majka mu je bila Amina bint Vehb.');
S(2,'Kada je umro otac Muhammeda a.s.?','Prije njegovog rođenja','Kada je imao 6 godina','Kada je imao 8 godina','Kada je imao 25 godina','Abdullah je umro prije nego što se Muhammed a.s. rodio.');
S(2,'Kako se zvala dojilja Muhammeda a.s.?','Halima','Ummu Ejmen','Sumejja','Esma','Dojilja mu je bila Halima es-Sa\'dijja.');
S(3,'Iz kojeg je plemena bila Halima?','Benu Sa\'d','Kurejš','Evs','Hazredž','Halima je bila iz plemena Benu Sa\'d.');
S(2,'Koliko je godina imao kada mu je umrla majka?','6','2','10','12','Majka Amina umrla je kad je imao šest godina.');
S(3,'Gdje je umrla njegova majka Amina?','U Ebvi','U Mekki','U Taifu','U Damasku','Amina je umrla u mjestu Ebva, na povratku iz Medine.');
S(2,'Ko se brinuo o njemu nakon smrti majke?','Djed Abdul-Muttalib','Amidža Abbas','Amidža Hamza','Halima','Nakon majčine smrti brinuo se djed Abdul-Muttalib.');
S(1,'Koji se amidža brinuo o njemu nakon smrti djeda?','Ebu Talib','Ebu Leheb','Hamza','Abbas','Nakon djedove smrti brinuo se amidža Ebu Talib.');
S(3,'Koliko je godina imao kada mu je umro djed?','8','3','12','15','Djed Abdul-Muttalib umro je kad je imao osam godina.');
S(1,'Kojem je plemenu pripadao Muhammed a.s.?','Kurejš','Sekif','Benu Sa\'d','Hazredž','Pripadao je plemenu Kurejš.');
S(2,'Kojoj je porodici Kurejša pripadao?','Benu Hašim','Benu Umejje','Benu Mahzum','Benu Tejm','Pripadao je porodici Benu Hašim.');
S(1,'Čime se bavio u djetinjstvu?','Čuvao je ovce','Bio je kovač','Bio je ribar','Bio je zidar','Kao dječak čuvao je ovce.');
S(1,'Kojim su ga nadimkom zvali Mekkanci?','El-Emin (Povjerljivi)','Es-Siddik','El-Faruk','Sejfullah','Zbog poštenja su ga zvali El-Emin.');
S(3,'Koji ga je monah na putu u Šam prepoznao kao budućeg poslanika?','Behira','Varaka','Selman','Bilal','Monah Behira prepoznao je kod dječaka znakove poslanstva.');
S(2,'S kim je kao dječak putovao u Šam?','S amidžom Ebu Talibom','S djedom','S Hamzom','S Ebu Bekrom','Putovao je s amidžom Ebu Talibom u trgovačkoj karavani.');
S(3,'Kako se zove savez za zaštitu potlačenih u Mekki u kojem je učestvovao?','Hilful-fudul','Bej\'atul-Akabe','Hudejbija','Sakifa','Učestvovao je u savezu Hilful-fudul.');
S(2,'Čiju je trgovinu vodio u Šam?','Hatidžinu','Ebu Talibovu','Ebu Sufjanovu','Abbasovu','Vodio je trgovinu Hatidže, a ona je bila zadivljena njegovim poštenjem.');
S(1,'Koliko je godina imao kada se oženio Hatidžom?','25','20','30','40','Oženio se Hatidžom sa 25 godina.');
S(3,'Koliko je godina, prema predajama, imala Hatidža kad se udala za njega?','40','25','30','50','Prema predajama, Hatidža je tada imala 40 godina.');
S(2,'Koji je spor riješio kod obnove Kabe?','Ko će postaviti Crni kamen','Ko će biti vladar','Ko će čuvati ključ Kabe','Ko će dati vodu hadžijama','Riješio je spor oko postavljanja Crnog kamena.');
S(3,'Kako je riješio spor oko Crnog kamena?','Stavio je kamen na ogrtač pa su ga nosili svi prvaci','Bacio je kocku','Sam ga je sakrio','Odložio je odluku za godinu','Svi prvaci su držali ogrtač, a on je kamen postavio na mjesto.');
S(1,'U kojoj se pećini osamljivao?','Hira','Sevr','Uhud','Safa','Osamljivao se u pećini Hira.');
S(3,'Na kojem se brdu nalazi pećina Hira?','Džebel-Nur','Uhud','Arefat','Ebu Kubejs','Hira je na brdu Džebel-Nur.');
S(1,'Koliko je godina imao kad je dobio prvu objavu?','40','25','35','53','Prvu objavu je dobio sa 40 godina.');
S(1,'Koji mu je melek donio prvu objavu?','Džibril a.s.','Mikail a.s.','Israfil a.s.','Azrail a.s.','Prvu objavu donio je Džibril a.s.');
S(2,'Iz koje su sure prvi objavljeni ajeti?','El-Alek','El-Fatiha','El-Muddessir','El-Bekare','Prvi objavljeni ajeti su s početka sure El-Alek.');
S(1,'Ko ga je smirio nakon prve objave?','Hatidža','Aiša','Fatima','Amina','Hatidža ga je smirila i podržala.');
S(3,'Kako se zvao Hatidžin rođak, učeni čovjek, kod kojeg su otišli?','Varaka ibn Nevfel','Zejd ibn Harise','Ubejj ibn Ka\'b','Abdullah ibn Mes\'ud','Varaka ibn Nevfel potvrdio je da je to bila objava.');
S(1,'Ko je prvi primio islam?','Hatidža','Ebu Bekr','Alija','Zejd','Prva je islam primila Hatidža.');
S(2,'Koji je dječak prvi primio islam?','Alija','Zejd','Usame','Hasan','Alija je bio prvi dječak musliman.');
S(2,'Koji je odrasli muškarac prvi primio islam?','Ebu Bekr','Omer','Osman','Hamza','Ebu Bekr je prvi odrasli muškarac koji je primio islam.');
S(3,'Koji je oslobođeni rob među prvima primio islam?','Zejd ibn Harise','Bilal','Selman','Ammar','Zejd ibn Harise je među prvima primio islam.');
S(2,'Koliko je trajalo tajno pozivanje u islam?','Oko 3 godine','10 godina','Mjesec dana','13 godina','Tajno pozivanje trajalo je oko tri godine.');
S(2,'Na kojem je brdu javno pozvao Kurejšije?','Safa','Uhud','Hira','Arefat','Javno je pozvao Kurejšije s brda Safa.');
S(1,'Koji je amidža bio njegov najveći neprijatelj?','Ebu Leheb','Ebu Talib','Abbas','Hamza','Ebu Leheb je bio najveći neprijatelj islama.');
S(3,'Koja sura govori o Ebu Lehebu?','El-Mesed','El-Kafirun','El-Fil','Kurejš','Sura El-Mesed (Tebbet) govori o Ebu Lehebu i njegovoj ženi.');
S(2,'Ko je bila prva šehidkinja u islamu?','Sumejja','Hatidža','Halima','Esma','Sumejja, majka Ammara, prva je šehidkinja.');
S(2,'Ko je mučen pod kamenom, a govorio je "Ehadun, ehad"?','Bilal','Ammar','Habbab','Suhejb','Bilal je pod mučenjem ponavljao "Ehadun, ehad" – Jedan je Allah.');
S(2,'U koju su zemlju muslimani prvi put iselili?','U Abesiniju','U Medinu','U Taif','U Jemen','Prva hidžra bila je u Abesiniju.');
S(3,'Kako se zvao vladar Abesinije koji je zaštitio muslimane?','Nedžaši','Herakle','Kisra','Mukavkis','Nedžaši je pravedno zaštitio muslimane.');
S(1,'Koji je amidža primio islam i nazvan je "Allahov lav"?','Hamza','Abbas','Ebu Talib','Ebu Leheb','Hamza je nazvan Esedullah – Allahov lav.');
S(3,'Koliko je trajao bojkot muslimana u klancu Ebu Taliba?','3 godine','1 godinu','7 godina','6 mjeseci','Bojkot je trajao tri godine.');
S(2,'Kako se zove godina u kojoj su umrli Hatidža i Ebu Talib?','Godina tuge','Godina slona','Godina delegacija','Godina hidžre','To je bila Godina tuge.');
S(2,'U koji je grad otišao pozivati, a stanovnici su ga gađali kamenjem?','Taif','Medina','Džidda','Hajber','U Taifu su ga gađali kamenjem, a on je za njih učio dovu.');
S(2,'Kako se zove noćno putovanje iz Mekke u Kuds?','Isra','Miradž','Hidžra','Hudejbija','Noćno putovanje u Kuds zove se Isra.');
S(2,'Kako se zove uzdizanje Muhammeda a.s. na nebesa?','Miradž','Isra','Hidžra','Bedr','Uzdignuće na nebesa zove se Miradž.');
S(3,'Kako se zove životinja na kojoj je putovao noću u Kuds?','Burak','Kasva','Duldul','Adba','Putovao je na Buraku.');
S(1,'Šta je propisano u noći Miradža?','Pet dnevnih namaza','Post','Zekat','Hadž','U noći Miradža propisano je pet dnevnih namaza.');
S(2,'Kako se zvala Medina prije hidžre?','Jesrib','Taif','Bekka','Hajber','Prije hidžre Medina se zvala Jesrib.');
S(3,'Kako se zovu zakletve Medinjana date Muhammedu a.s. prije hidžre?','Bej\'atul-Akabe','Hudejbija','Hilful-fudul','Bej\'atur-Ridvan','Medinjani su položili prisegu na Akabi.');
S(1,'Ko je bio pratilac Muhammeda a.s. na hidžri?','Ebu Bekr','Omer','Alija','Osman','Na hidžri ga je pratio Ebu Bekr.');
S(2,'Ko je spavao u njegovoj postelji u noći hidžre?','Alija','Ebu Bekr','Zejd','Hamza','Alija je hrabro spavao u njegovoj postelji.');
S(2,'U kojoj su se pećini skrivali na hidžri?','Sevr','Hira','Uhud','Kehf','Tri dana su se skrivali u pećini Sevr.');
S(3,'Koja je kćerka Ebu Bekra nosila hranu u pećinu Sevr?','Esma','Aiša','Fatima','Ummu Kulsum','Esma je nazvana Zatun-nitakajn.');
S(2,'Koji je mesdžid prvi sagrađen pri dolasku u Medinu?','Mesdžid Kuba','Mesdžidun-Nebi','Mesdžidul-Haram','Mesdžidul-Aksa','Prvi sagrađeni mesdžid je Kuba.');
S(1,'Koje je godine bila hidžra?','622.','610.','630.','571.','Hidžra je bila 622. godine.');
S(2,'Šta se računa od hidžre?','Islamski (hidžretski) kalendar','Ramazan','Hadž','Džuma','Od hidžre počinje hidžretski kalendar.');
S(3,'U čijoj je kući odsjeo kad je stigao u Medinu?','Ebu Ejjuba el-Ensarija','Sa\'da ibn Muaza','Abdullaha ibn Ubejja','Usejda ibn Hudajra','Deva je kleknula kod kuće Ebu Ejjuba el-Ensarija.');
S(1,'Kako se zovu Medinjani koji su pomogli muslimanima?','Ensarije','Muhadžiri','Tabiini','Havarijuni','Ensarije su pomagači iz Medine.');
S(1,'Kako se zovu muslimani koji su iselili iz Mekke u Medinu?','Muhadžiri','Ensarije','Tabiini','Bedrije','Muhadžiri su oni koji su učinili hidžru.');
S(1,'Ko je bio prvi mujezin u islamu?','Bilal','Abdullah ibn Mes\'ud','Zejd','Ammar','Bilal je bio prvi mujezin.');
S(2,'Prema čemu je promijenjena kibla iz Kudsa?','Prema Kabi u Mekki','Prema Medini','Prema Taifu','Prema Jemenu','Kibla je okrenuta prema Kabi u Mekki.');
S(1,'Koja je bila prva velika bitka muslimana?','Bedr','Uhud','Hendek','Hunejn','Prva velika bitka bila je na Bedru.');
S(2,'Koje je hidžretske godine bila bitka na Bedru?','2.','3.','5.','8.','Bitka na Bedru bila je 2. godine po hidžri.');
S(2,'U kojem je mjesecu bila bitka na Bedru?','Ramazanu','Ševalu','Muharremu','Zul-ka\'detu','Bedr je bio u ramazanu.');
S(3,'Približno koliko je muslimana bilo na Bedru?','313','1000','3000','70','Muslimana je bilo oko 313.');
S(1,'Kod kojeg je brda bila bitka 3. godine po hidžri?','Uhud','Safa','Arefat','Sevr','Bitka na Uhudu bila je 3. godine po hidžri.');
S(2,'Koji je amidža pao kao šehid na Uhudu?','Hamza','Abbas','Ebu Talib','Džafer','Na Uhudu je šehid postao Hamza.');
S(3,'Zašto su muslimani imali gubitke na Uhudu?','Strijelci su napustili brdo','Nije bilo vode','Pala je kiša','Kasno su stigli','Strijelci su napustili položaj na brdu.');
S(2,'U kojoj je bitki iskopan rov oko Medine?','Hendek','Bedr','Hunejn','Tebuk','U bitki na Hendeku iskopan je rov.');
S(2,'Ko je predložio kopanje rova?','Selman el-Farisi','Ebu Bekr','Omer','Alija','Kopanje rova predložio je Selman el-Farisi.');
S(2,'Kako se zove mirovni ugovor sklopljen 6. godine po hidžri?','Hudejbija','Akabe','Hilful-fudul','Tebuk','Ugovor na Hudejbiji sklopljen je 6. godine po hidžri.');
S(2,'Koje je hidžretske godine oslobođena Mekka?','8.','2.','6.','10.','Mekka je oslobođena 8. godine po hidžri.');
S(1,'Šta je uradio s kipovima oko Kabe pri oslobođenju Mekke?','Uklonio ih je','Ostavio ih je','Prodao ih je','Odnio ih je u Medinu','Uklonio je kipove i očistio Kabu.');
S(1,'Kako je postupio s Mekkancima pri oslobođenju Mekke?','Oprostio im je','Kaznio ih je','Protjerao ih je','Uzeo im je imovinu','Rekao je: "Idite, slobodni ste" i oprostio im.');
S(3,'Kod koje je doline bila bitka nakon oslobođenja Mekke?','Hunejn','Bedr','Uhud','Hendek','Nakon oslobođenja Mekke bila je bitka na Hunejnu.');
S(3,'Koji je bio posljednji vojni pohod Muhammeda a.s.?','Tebuk','Hajber','Hunejn','Muta','Posljednji pohod bio je na Tebuk.');
S(2,'Koliko je puta obavio hadž nakon hidžre?','Jednom','Dvaput','Triput','Nijednom','Obavio je jedan hadž – Oprosni hadž.');
S(1,'Kako se zove njegov posljednji hadž?','Oprosni hadž','Veliki hadž','Hadž pobjede','Prvi hadž','Oprosni hadž (Hadždžetul-veda) bio je 10. godine po hidžri.');
S(2,'Gdje je održao Oprosnu hutbu?','Na Arefatu','U Medini','Na Uhudu','U Taifu','Oprosnu hutbu održao je na Arefatu.');
S(2,'Koje je godine preselio na ahiret?','632.','622.','610.','640.','Preselio je 632. godine.');
S(1,'Koliko je godina imao kada je preselio?','63','60','65','70','Preselio je u 63. godini.');
S(1,'Gdje je ukopan Muhammed a.s.?','U Medini','U Mekki','U Kudsu','U Taifu','Ukopan je u Medini, u Mesdžidun-Nebi.');
S(1,'Ko je bio prvi halifa nakon njega?','Ebu Bekr','Omer','Osman','Alija','Prvi halifa bio je Ebu Bekr.');
S(1,'Koliko je godina trajalo njegovo poslanstvo?','23','13','40','10','Poslanstvo je trajalo 23 godine.');
S(2,'Koliko je godina nakon objave proveo u Mekki?','13','10','23','3','U Mekki je pozivao 13 godina.');
S(2,'Koliko je godina živio u Medini?','10','13','23','5','U Medini je živio 10 godina.');
S(1,'Koja je njegova najmlađa kćerka?','Fatima','Zejneb','Rukajja','Ummu Kulsum','Najmlađa kćerka bila je Fatima.');
S(1,'Ko je bio Fatimin muž?','Alija','Osman','Ebu Bekr','Omer','Fatima je bila udata za Aliju.');
S(2,'Čija su djeca bili Hasan i Husejn?','Fatime i Alije','Zejnebe','Rukajje','Aiše','Hasan i Husejn su djeca Fatime i Alije.');
S(3,'Koji je njegov sin umro kao dijete u Medini?','Ibrahim','Ismail','Ishak','Jusuf','Sin Ibrahim umro je kao malo dijete.');
S(2,'Koja je njegova supruga bila kćerka Ebu Bekra?','Aiša','Hafsa','Sevda','Zejneb','Aiša je bila kćerka Ebu Bekra.');
S(2,'Čija je kćerka bila Hafsa?','Omerova','Ebu Bekrova','Osmanova','Alijina','Hafsa je bila kćerka Omera.');
S(3,'Kako se zvala njegova deva na hidžri?','Kasva','Burak','Duldul','Adba','Deva se zvala Kasva.');
S(3,'Koji je ashab dvaput postao njegov zet?','Osman','Alija','Omer','Ebu Bekr','Osman je nazvan Zinnurejn jer je oženio dvije njegove kćeri.');
S(3,'Po kojem je sinu nazvan Ebul-Kasim?','Kasimu','Ibrahimu','Abdullahu','Tajjibu','Kasim je bio njegov prvi sin.');
S(3,'Kako se zove ugovor kojim je uredio život u Medini?','Medinska povelja','Hudejbija','Akabe','Hilful-fudul','Medinska povelja uredila je odnose svih stanovnika Medine.');
S(3,'Koju su tvrđavu muslimani osvojili 7. godine po hidžri?','Hajber','Tebuk','Hunejn','Taif','Hajber je osvojen 7. godine po hidžri.');
S(2,'Kojim se riječima donosi salavat na Poslanika?','Sallallahu alejhi ve sellem','Subhanallah','Inšallah','Mašallah','Kad spomenemo Poslanika, kažemo: sallallahu alejhi ve sellem.');
S(2,'Kako se zove Poslanikov mesdžid u Medini?','Mesdžidun-Nebi','Mesdžidul-Haram','Mesdžidul-Aksa','Mesdžid Kuba','Poslanikov mesdžid je Mesdžidun-Nebi.');
S(3,'Kako se zovu riječi i djela Poslanika a.s.?','Sunnet (hadis)','Farz','Ajet','Fetva','Riječi, djela i odobrenja Poslanika zovu se sunnet, a predaje o njima hadisi.');

/* ---------- ASOCIJACIJE ---------- */
var ASOCIJACIJE = [
  { k: 'RAMAZAN', ka: ['RAMAZAN','RAMADAN'], s: [
    ['ZORA','OBROK','BUĐENJE','PRIJE SABAHA','SEHUR',['SEHUR','SUHUR']],
    ['AKŠAM','HURMA','TOP','SOFRA','IFTAR',['IFTAR']],
    ['20 REKATA','DŽAMIJA','NOĆ','NAMAZ','TERAVIJA',['TERAVIJA','TERAVIH']],
    ['MUKABELA','HATMA','OBJAVA','LEJLETUL-KADR',"KUR'AN",['KURAN','KORAN']]]},
  { k: 'NAMAZ', ka: ['NAMAZ','SALAT'], s: [
    ['VODA','LICE','RUKE','NOGE','ABDEST',['ABDEST','WUDU']],
    ['KABA','SMJER','MEKKA','PRAVAC','KIBLA',['KIBLA','KIBLE']],
    ['MUJEZIN','MUNARA','POZIV','BILAL','EZAN',['EZAN','EZANI']],
    ['ČELO','SEDŽADA','SPUŠTANJE','ZEMLJA','SEDŽDA',['SEDZDA','SEDZDE']]]},
  { k: 'HADŽ', ka: ['HADZ','HADZDZ'], s: [
    ['CRNI KAMEN','TAVAF','KOCKA','MESDŽIDUL-HARAM','KABA',['KABA']],
    ['BRDO','DAN STAJANJA','DOVA','9. ZUL-HIDŽDŽE','AREFAT',['AREFAT','ARAFAT']],
    ['VODA','IZVOR','HADŽERA','ISMAIL a.s.','ZEMZEM',['ZEMZEM']],
    ['BIJELO','ODJEĆA','NIJET','TELBIJA','IHRAM',['IHRAM']]]},
  { k: 'MUHAMMED a.s.', ka: ['MUHAMMED','MUHAMED','MUHAMMEDAS','MUHAMEDAS','POSLANIK','MUHAMMEDALEJHISSELAM'], s: [
    ['ROĐENJE','KABA','KUREJŠ','OSLOBOĐENJE','MEKKA',['MEKKA','MEKA']],
    ['PEĆINA','OBJAVA','DŽEBEL-NUR',"IKRE'",'HIRA',['HIRA']],
    ['SEVR','EBU BEKR','622.','JESRIB','HIDŽRA',['HIDZRA','HIDZRET']],
    ['SUPRUGA','TRGOVKA','PRVA MUSLIMANKA','FATIMA','HATIDŽA',['HATIDZA','HADIDZA']]]},
  { k: "KUR'AN", ka: ['KURAN','KORAN','KURANIKERIM'], s: [
    ['114','FATIHA','POGLAVLJE','IHLAS','SURA',['SURA','SURE']],
    ['MELEK','OBJAVA','POVJERENIK','HIRA','DŽIBRIL a.s.',['DZIBRIL','DZIBRILAS','DZEBRAIL']],
    ['NAPAMET','PAMĆENJE','HIFZ','HAFIZA','HAFIZ',['HAFIZ','HAFIZI']],
    ['KNJIGA','STRANICE','KORICE','RAHLA','MUSHAF',['MUSHAF','MUSAF']]]},
  { k: 'DŽAMIJA', ka: ['DZAMIJA','MESDZID','DZAMIJE'], s: [
    ['VISOKA','ŠEREFA','MUJEZIN','ALEM','MUNARA',['MUNARA','MINARA','MINARET']],
    ['NIŠA','IMAM','KIBLA','PREDVODI','MIHRAB',['MIHRAB']],
    ['STEPENICE','HUTBA','DŽUMA','PROPOVIJED','MINBER',['MINBER','MIMBER']],
    ['FONTANA','ABDEST','DVORIŠTE','VODA','ŠADRVAN',['SADRVAN','SEDRVAN']]]},
  { k: 'ISLAM', ka: ['ISLAM','ISLAMSKISARTI','SARTI'], s: [
    ['SVJEDOČENJE','LA ILAHE ILLALLAH','RIJEČI','PRVI ŠART','ŠEHADET',['SEHADET']],
    ['IMETAK','SIROMAŠNI','2,5%','NISAB','ZEKAT',['ZEKAT','ZEKJAT']],
    ['GLAD','RAMAZAN','ŽEĐ','SABUR','POST',['POST','SAVM']],
    ['MEKKA','AREFAT','HADŽIJA','IHRAM','HADŽ',['HADZ','HADZDZ']]]},
  { k: 'POSLANICI', ka: ['POSLANICI','POSLANIK','VJEROVJESNICI','PEJGAMBERI'], s: [
    ['LAĐA','POTOP','950 GODINA','ŽIVOTINJE U PAROVIMA','NUH a.s.',['NUH','NUHAS']],
    ['RIBA','MORE','DOVA','NINIVA','JUNUS a.s.',['JUNUS','JUNUSAS']],
    ['VATRA','KABA','ISMAIL','HALILULLAH','IBRAHIM a.s.',['IBRAHIM','IBRAHIMAS']],
    ['TEVRAT','ŠTAP','FARAON','MORE SE RASTAVILO','MUSA a.s.',['MUSA','MUSAAS']]]}
];

/* ---------- RIJEČI ZA IGRU SLOVA ---------- */
var RIJECI = ('RAMAZAN NAMAZ ABDEST KURAN IMAN ISLAM DŽAMIJA MESDŽID SEDŽDA SEDŽDE ZEKAT HADŽ SABAH PODNE IKINDIJA AKŠAM JACIJA EZAN IMAM MUJEZIN ' +
  'KIBLA KABA MEKKA MEDINA SURA SURE AJET AJETI DOVA DOVE TESPIH SUNNET FARZ SEHUR IFTAR BAJRAM KURBAN MELEK MELEKI POSLANIK HUTBA MINBER MIHRAB MUNARA ' +
  'TEKBIR SELAM ŠEHADET TEVBA SADAKA ZIKR HADIS VAKAT REKAT REKATI TERAVIJA VITR HIDŽRA ALLAH MUSLIMAN MUSLIMANKA VJERA KADER DŽENNET DŽEHENNEM AHIRET ' +
  'DUNJALUK SEVAP GRIJEH HALAL HARAM ILMIHAL MEKTEB HAFIZ ŠEJTAN TEVHID NIJET GUSUL TEJEMMUM DŽUMA KADA NAFILA ISTIGFAR BISMILLA HIDŽAB TEVRAT INDŽIL ' +
  'ZEBUR ŠERIJAT UMMET SAHABA HALIFA MUFTIJA ALIM HATMA MEVLUD SEDŽADA AMIN AMANET IHSAN SABUR ŠUKUR DŽENAZA KABUR AKIKA HADŽIJA HODŽA EFENDIJA MEDRESA ' +
  'MUSHAF ARAFAT AREFAT MINA SAFA MERVA ZEMZEM KADIJA DŽEMAT VAZ ILAHIJA KASIDA EDEB IBADET ŠART ŠARTI ZIJARET SALAVAT MUBAREK BEREKET RAHMET NUR SIRAT ' +
  'MIZAN ARŠ ENSARIJE MUHADŽIR HURMA MESH SALAT ŠEHID SUFARA IHRAM TAVAF ŠADRVAN KAMET IKAMET VAIZ MEVLUDI TAKVA IBRIK DŽUZ HIZB RAHLA AMINA HATIDŽA FATIMA ' +
  'ADEM NUH IBRAHIM MUSA ISA JUNUS JUSUF DAVUD HARUN SALIH HUD LUT ZEKERIJA JAHJA EJJUB ISMAIL ISHAK JAKUB SULEJMAN IDRIS BILAL ALIJA OMER OSMAN HAMZA').split(' ');

/* ---------- DOVE ZA POBJEDNIKA ---------- */
var DOVE = [
  { a: 'Rabbena atina fid-dunja haseneten ve fil-ahireti haseneten ve kina azaben-nar.', p: 'Gospodaru naš, podari nam dobro i na ovom i na budućem svijetu i sačuvaj nas kazne vatre.', i: "El-Bekare, 201" },
  { a: 'Rabbi zidni ilma.', p: 'Gospodaru moj, povećaj mi znanje!', i: "Ta-Ha, 114" },
  { a: 'Rabbišrah li sadri ve jessir li emri.', p: 'Gospodaru moj, prostranim učini prsa moja i olakšaj mi zadatak moj.', i: "Ta-Ha, 25–26" },
  { a: 'Rabbena hebli min ledunke rahmeten ve hejji lena min emrina rešeda.', p: 'Gospodaru naš, daruj nam od Sebe milost i daj nam da budemo na pravom putu.', i: "El-Kehf, 10" },
  { a: 'Rabbi evzi\'ni en eškure ni\'meteke-lleti en\'amte alejje.', p: 'Gospodaru moj, nadahni me da Ti budem zahvalan na blagodatima Tvojim kojima si me obasuo.', i: "En-Neml, 19" },
  { a: 'Rabbena tekabbel minna, inneke entes-Semi\'ul-Alim.', p: 'Gospodaru naš, primi od nas, Ti, uistinu, sve čuješ i znaš.', i: "El-Bekare, 127" }
];
