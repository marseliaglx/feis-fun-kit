"use strict";
/* Feis Fun Kit — the other five games + home menu.
   Entirely client-side, memory only: no accounts, no server, no storage,
   no tracking, no personal data. The only input anywhere is the
   competitor number in Bless Your Number (digits only, never stored).
   Content pairs are [English, Polish]. */

const L = pair => pair[lang === "pl" ? 1 : 0];
function seededRand(seed){
  let a = seed >>> 0;
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let x = Math.imul(a ^ a >>> 15, 1 | a);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}
const seedFrom = s => { let h = 2166136261; for(const c of String(s)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

const GT = {
  en:{ tagline:"Waiting for results just got a lot more fun.",
    pick:"Pick a game. No sign-up, just play.",
    allGames:"All games", back:"← All games",
    share:"Share", copy:"Copy", save:"Save card", copied:"Copied!",
    again:"Play again", newCard:"New card", next:"Next",
    foot:"Safe by design: no accounts, no chat, nothing collected. Just games." },
  pl:{ tagline:"Czekanie na wyniki właśnie stało się o wiele fajniejsze.",
    pick:"Wybierz grę. Bez zapisywania się, po prostu graj.",
    allGames:"Wszystkie gry", back:"← Wszystkie gry",
    share:"Udostępnij", copy:"Kopiuj", save:"Zapisz kartę", copied:"Skopiowane!",
    again:"Zagraj jeszcze raz", newCard:"Nowa karta", next:"Dalej",
    foot:"Bezpieczne z założenia: żadnych kont ani czatu, nic nie zbieramy. Tylko gry." }
};
const gt = () => GT[lang];

const MENU = [
  { id:"robot", emoji:"🤖", title:["Recall Me Maybe","Recall Me Maybe"],
    blurb:["The card game vs three robot dancers. First to 5!","Gra karciana przeciwko trzem robotom-tancerzom. Wygrywa, kto pierwszy zdobędzie 5 punktów!"] },
  { id:"bless", emoji:"✨", title:["Bless Your Number","Pobłogosław numer"],
    blurb:["Type your competitor number. The Feis Fairy does the rest.","Wpisz swój numer startowy. Resztą zajmie się Wróżka Feisu."] },
  { id:"wyr", emoji:"🤔", title:["Would You Rather","Co by było gdyby"],
    blurb:["Ten impossible feis choices. Which side are you on?","Dziesięć niemożliwych wyborów feisowych. Po której jesteś stronie?"] },
  { id:"bingo", emoji:"🎯", title:["Feis Bingo","Feis Bingo"],
    blurb:["Tap what you spot in the hall. Get a line, shout bingo!","Dotykaj tego, co wypatrzysz na hali. Ułóż linię i krzyknij bingo!"] },
  { id:"daily", emoji:"🃏", title:["Daily Card Prompt","Karta na dziś"],
    blurb:["Today's prompt, your funniest answer. One a day!","Dzisiejsze hasło i Twoja najśmieszniejsza odpowiedź. Jedna dziennie!"] },
  { id:"mum", emoji:"💐", title:["Which Feis Mum Are You?","Jaką mamą feisową jesteś?"],
    blurb:["Six questions. One very accurate result.","Sześć pytań. Jeden bardzo trafny wynik."] }
];

/* ---------- Bless Your Number: number only, no name, no category ---------- */
const BLESSINGS = [
  ["Number {n}, the Feis Fairy has sprinkled a little courage over your shoes. If your tummy feels fluttery, that just means you care, and caring is a lovely thing. Breathe in the music, lift your chin, and let your feet tell the story they have practised so many times. Whatever happens, you belong on that stage.",
   "Numerze {n}, Wróżka Feisu posypała Twoje buty odrobiną odwagi. Jeśli w brzuchu masz motylki, to znaczy, że Ci zależy, a to piękna rzecz. Oddychaj razem z muzyką, podnieś głowę i pozwól stopom opowiedzieć historię, którą tyle razy ćwiczyły. Cokolwiek się wydarzy, Twoje miejsce jest na tej scenie."],
  ["Dear number {n}, your steps are already inside you, tucked safely in your feet. You do not have to be perfect, you only have to dance with your whole heart. Smile like the music is your friend, because it is. Someone who loves you is already so proud.",
   "Drogi numerze {n}, Twoje kroki już są w Tobie, bezpiecznie schowane w stopach. Nie musisz tańczyć idealnie, wystarczy, że zatańczysz całym sercem. Uśmiechaj się tak, jakby muzyka była Twoją przyjaciółką, bo nią jest. Ktoś, kto Cię kocha, już jest z Ciebie bardzo dumny."],
  ["Number {n} has been blessed with a calm mind and a brave, happy heart. When the music starts, listen for the first beat and let it carry you. If a step wobbles, keep smiling and keep going, dancers do that all the time. One wobbly moment never tells the whole story.",
   "Numer {n} otrzymał błogosławieństwo spokojnej głowy oraz odważnego, szczęśliwego serca. Gdy zacznie się muzyka, wsłuchaj się w pierwszy takt i pozwól, by Cię poniósł. Jeśli jakiś krok się zachwieje, uśmiechaj się dalej i tańcz dalej, tancerze tak robią cały czas. Jedna chwila zawahania nigdy nie opowiada całej historii."],
  ["The Feis Fairy has polished number {n} with sparkle and kindness. Before you dance, look around at your dance friends and remember you are all in this together. Cheer for them, and let their cheers fill you up too. Kind dancers shine the brightest of all.",
   "Wróżka Feisu wypolerowała numer {n} błyskiem i życzliwością. Zanim zatańczysz, rozejrzyj się na tanecznych przyjaciół i pamiętaj, że jesteście w tym razem. Kibicuj im i pozwól, by ich kibicowanie też dodało Ci sił. Życzliwi tancerze błyszczą najjaśniej ze wszystkich."],
  ["Number {n}, those heavy shoes may feel big, but your courage is bigger. Every click you make is a little drumbeat saying, I am here, I can do this. Stand tall, shoulders down, heart open. The stage is lucky to have you today.",
   "Numerze {n}, te ciężkie buty mogą wydawać się wielkie, ale Twoja odwaga jest większa. Każdy Twój klik to mały rytm bębna mówiący: jestem tutaj, dam radę. Stań prosto, opuść ramiona, otwórz serce. Scena ma dziś szczęście, że na niej jesteś."],
  ["A soft cloud of calm now floats around number {n}. Waiting for results can feel very long, so fill the wait with snacks, giggles and being proud of dancing at all. You were brave enough to get up there, and that matters. Rest now, brave dancer, you have earned it.",
   "Miękka chmurka spokoju unosi się teraz wokół numeru {n}. Czekanie na wyniki potrafi dłużyć się bardzo, więc wypełnij je przekąskami, śmiechem i dumą z samego występu. Wystarczyło odwagi, by wyjść na scenę, i to się liczy. Odpocznij teraz, zasługujesz na to."],
  ["Number {n}, the Fairy has tucked a tiny star into your wig for luck. Not luck that promises anything, just the warm kind that reminds you to believe in yourself. Dance for the joy of the music, for the friend beside you, for the little dancer you used to be. That joy is the real sparkle.",
   "Numerze {n}, Wróżka schowała w Twojej peruce małą gwiazdkę na szczęście. Nie takie szczęście, które coś obiecuje, tylko to ciepłe, które przypomina, by wierzyć w siebie. Tańcz dla radości z muzyki, dla przyjaciela obok, dla małej tancerki lub małego tancerza, którym kiedyś byłaś lub byłeś. Ta radość to prawdziwy błysk."],
  ["Blessed be number {n}, with steady feet and a smile that reaches your eyes. The adjudicator is just a person who loves dancing, so dance like you are sharing something you love. Your best is always enough for today. And today, your best is going to be beautiful to watch.",
   "Niech numer {n} ma pewne stopy i uśmiech sięgający oczu. Sędzia to po prostu osoba, która kocha taniec, więc tańcz tak, jakbyś dzielił się czymś, co kochasz. Twoje „najlepiej jak potrafię” zawsze wystarcza na dziś. A dziś będzie pięknie na to patrzeć."],
  ["Number {n}, if nerves arrive, thank them politely and dance anyway. Nerves mean your heart is awake and ready. Think of your favourite step, the one that makes you grin, and let that feeling lead. You have practised, you have prepared, and now you get to enjoy it.",
   "Numerze {n}, jeśli pojawi się trema, podziękuj jej grzecznie i tańcz mimo wszystko. Trema znaczy, że serce jest obudzone i gotowe. Pomyśl o ulubionym kroku, tym, który wywołuje uśmiech, i pozwól temu uczuciu prowadzić. Ćwiczenie i przygotowania masz za sobą, teraz czas się tym cieszyć."],
  ["The Feis Fairy wraps number {n} in a hug made of courage and glitter. Backstage, be the dancer who smiles at someone new, because a friendly face can save a whole day. Then step out and shine in your own way. There is only one dancer exactly like you, and that is your superpower.",
   "Wróżka Feisu otula numer {n} uściskiem z odwagi i brokatu. Za kulisami bądź osobą, która uśmiecha się do kogoś nowego, bo przyjazna twarz potrafi uratować cały dzień. Potem wyjdź i błyszcz po swojemu. Jest tylko jeden taki tancerz jak Ty i to jest Twoja supermoc."],
  ["Number {n} is blessed with music in the feet and sunshine in the heart. When you hear your tune, imagine it is a path of light and you are skipping along it. Turn, leap, click, smile. Every dance is a small celebration, and you are invited.",
   "Numer {n} ma muzykę w stopach i słońce w sercu. Gdy usłyszysz swoją melodię, wyobraź sobie, że to ścieżka światła, po której podskakujesz. Obrót, skok, klik, uśmiech. Każdy taniec to małe święto, a Ty jesteś na nie zaproszona lub zaproszony."],
  ["Dear number {n}, remember how far you have come since your very first class. All those practices, all that trying again, brought you here. Be proud of the dancer you are becoming. Today is one more happy page in your story.",
   "Drogi numerze {n}, przypomnij sobie, jak długą drogę przeszłaś lub przeszedłeś od pierwszych zajęć. Wszystkie te treningi i wszystkie próby od nowa doprowadziły Cię tutaj. Bądź dumna lub dumny z tancerki albo tancerza, którym się stajesz. Dziś to kolejna szczęśliwa strona Twojej historii."],
  ["Number {n}, may your laces stay tied, your socks stay up and your smile stay easy. May you remember every step, and forgive yourself kindly if one goes wandering. Dancers are not robots, and that is wonderful. A real, joyful dance beats a perfect one every time.",
   "Numerze {n}, niech sznurówki trzymają się mocno, skarpetki nie zjeżdżają, a uśmiech przychodzi łatwo. Niech każdy krok wraca do Ciebie, a jeśli jeden zabłądzi, wybacz sobie życzliwie. Tancerze nie są robotami i to jest wspaniałe. Prawdziwy, radosny taniec zawsze wygrywa z idealnym."],
  ["The Fairy has sprinkled patience over number {n} for the long results wait. While you wait, celebrate your friends, hug your family and enjoy being part of this sparkly day. Results are only one small part of a feis. The dancing, the friends and the chips are the rest, and they are already yours.",
   "Wróżka posypała numer {n} cierpliwością na długie czekanie na wyniki. W tym czasie ciesz się z przyjaciółmi, przytul rodzinę i raduj się tym błyszczącym dniem. Wyniki to tylko mała część feisu. Taniec, przyjaciele i frytki to reszta, a one już są Twoje."],
  ["Number {n}, stand like you mean it and smile like you love it, because you do. Your teacher believes in you, your family believes in you, and now the Fairy is adding a little extra belief on top. Take a deep breath and go and show them your dance. We are all cheering, quietly and loudly at once.",
   "Numerze {n}, stań pewnie i uśmiechaj się tak, jakbyś to kochała lub kochał, bo tak jest. Nauczycielka w Ciebie wierzy, rodzina w Ciebie wierzy, a Wróżka dokłada jeszcze trochę wiary na wierzch. Weź głęboki oddech i pokaż im swój taniec. Wszyscy kibicujemy, po cichu i głośno jednocześnie."],
  ["A blessing for number {n}: brave before the music, joyful during it, and proud afterwards, whatever the results sheet says. You danced, and dancing takes courage that not everyone has. Keep that proud feeling safe in your heart. It belongs to you and nobody can take it away.",
   "Błogosławieństwo dla numeru {n}: odwaga przed muzyką, radość w jej trakcie i duma potem, cokolwiek powie karta wyników. Zatańczyłaś lub zatańczyłeś, a taniec wymaga odwagi, której nie każdy ma. Trzymaj to uczucie dumy bezpiecznie w sercu. Należy do Ciebie i nikt Ci go nie odbierze."],
  ["Number {n}, imagine your courage as a warm light in your chest. With every breath it glows a little brighter, from your heart right down to your toes. When your number is called, carry that light onto the stage. Let everyone see how much you love to dance.",
   "Numerze {n}, wyobraź sobie swoją odwagę jako ciepłe światło w piersi. Z każdym oddechem świeci trochę jaśniej, od serca aż po palce stóp. Gdy wywołają Twój numer, zanieś to światło na scenę. Niech wszyscy zobaczą, jak bardzo kochasz tańczyć."],
  ["The Feis Fairy has blessed number {n} with kind thoughts. Be kind to the dancer beside you, kind to your friends waiting for results, and extra kind to yourself. Kindness makes the whole hall warmer. And a warm heart dances beautifully.",
   "Wróżka Feisu pobłogosławiła numer {n} życzliwymi myślami. Bądź życzliwa lub życzliwy dla tancerza obok, dla przyjaciół czekających na wyniki i szczególnie dla siebie. Życzliwość ogrzewa całą halę. A ciepłe serce tańczy pięknie."],
  ["Number {n}, your wig is magnificent, your costume sparkles, but the best thing you are wearing is your brave face. Put it on with your smile and dance like the music was written just for you. If you forget a tiny bit, invent a happy bit and carry on. The Fairy will never tell.",
   "Numerze {n}, peruka jest wspaniała, strój błyszczy, ale najlepszą rzeczą, którą masz na sobie, jest odważna mina. Załóż ją razem z uśmiechem i tańcz tak, jakby muzykę napisano specjalnie dla Ciebie. Jeśli zapomnisz małego fragmentu, wymyśl szczęśliwy fragment i tańcz dalej. Wróżka nikomu nie powie."],
  ["Dear number {n}, today you get to do the thing you love, in front of people who love it too. That is a pretty magical day already. Dance big, dance happy, and finish with a smile that says, I did that. Then go and find your people for a hug.",
   "Drogi numerze {n}, dziś możesz robić to, co kochasz, przed ludźmi, którzy też to kochają. To już jest całkiem magiczny dzień. Tańcz z rozmachem, tańcz radośnie i zakończ uśmiechem mówiącym: zrobiłam to albo zrobiłem to. Potem znajdź swoich ludzi i przytul się mocno."],
  ["Number {n} has been given an extra sprinkle of belief. Believe in your practice, believe in your feet, believe in the dancer you are becoming. Some dances feel easy and some feel wobbly, and both kinds help you grow. Every single one counts.",
   "Numer {n} dostał dodatkową porcję wiary. Wierz w swoje treningi, wierz w swoje stopy, wierz w tancerkę lub tancerza, którym się stajesz. Niektóre tańce są łatwe, inne chwiejne, a oba rodzaje pomagają rosnąć. Każdy się liczy."],
  ["The Fairy whispers to number {n}: slow down, breathe, you have time. The music will wait for your first step, and your feet know the way. Look up, smile out, and enjoy being seen. This is your moment and it is a good one.",
   "Wróżka szepcze do numeru {n}: zwolnij, oddychaj, masz czas. Muzyka poczeka na pierwszy krok, a stopy znają drogę. Podnieś wzrok, uśmiechnij się szeroko i ciesz się tym, że wszyscy patrzą. To Twoja chwila i jest dobra."],
  ["Number {n}, may you dance like nobody is marking you and everybody is cheering for you. Because in the ways that matter, they are. Your family, your friends and your teacher are proud before you even start. Let that love make your jumps a little higher.",
   "Numerze {n}, tańcz tak, jakby nikt Cię nie oceniał, a wszyscy Ci kibicowali. Bo w tym, co najważniejsze, tak właśnie jest. Rodzina, przyjaciele i nauczycielka są dumni, zanim jeszcze zaczniesz. Niech ta miłość podniesie Twoje skoki trochę wyżej."],
  ["A blessing of giggles for number {n}. Feis days are long and serious faces are everywhere, so your smile is a gift to the whole hall. Share it backstage, share it on stage, keep some for yourself. Happy dancers make happy dances.",
   "Błogosławieństwo chichotu dla numeru {n}. Dni feisowe są długie i wszędzie pełno poważnych min, więc Twój uśmiech jest prezentem dla całej hali. Dziel się nim za kulisami, dziel się nim na scenie i zostaw trochę dla siebie. Szczęśliwi tancerze tworzą szczęśliwe tańce."],
  ["Number {n}, the Fairy has tied your laces with courage and your heart with hope. Hope is a good thing to carry, as long as you remember your worth was never hanging on one result. You are loved, you are learning, you are shining. Now go and dance like it.",
   "Numerze {n}, Wróżka zawiązała Twoje sznurówki odwagą, a serce nadzieją. Nadzieję dobrze jest nosić przy sobie, o ile pamiętasz, że Twoja wartość nigdy nie wisiała na jednym wyniku. Jesteś kochana lub kochany, uczysz się i błyszczysz. A teraz tańcz tak, jakbyś o tym wiedziała lub wiedział."],
  ["Dear number {n}, if today feels big, make it small: one breath, one step, one smile at a time. Big days are just lots of little moments holding hands. You can do the next little moment. And then the next one after that.",
   "Drogi numerze {n}, jeśli dziś wydaje się wielkie, zrób je małe: jeden oddech, jeden krok, jeden uśmiech naraz. Wielkie dni to po prostu dużo małych chwil trzymających się za ręce. Poradzisz sobie z następną małą chwilą. A potem z kolejną."],
  ["Number {n} is blessed with strong legs, a steady heart and friends who cheer too loudly. Lean on all three today. Dance your dance, clap for your friends, and soak up the sparkly chaos. This is the good stuff you will remember.",
   "Numer {n} ma silne nogi, spokojne serce i przyjaciół, którzy kibicują za głośno. Oprzyj się dziś na wszystkich trzech. Zatańcz swój taniec, klaszcz dla przyjaciół i chłoń ten błyszczący chaos. To są te dobre rzeczy, które się pamięta."],
  ["The Feis Fairy sends number {n} a pocketful of courage for the stage and a pocketful of patience for the wait. Use the courage first, save the patience for later, and keep a smile in the middle pocket. You have everything you need. Now, deep breath, chin up, and dance.",
   "Wróżka Feisu wysyła numerowi {n} kieszeń odwagi na scenę i kieszeń cierpliwości na czekanie. Najpierw użyj odwagi, cierpliwość zostaw na później, a uśmiech trzymaj w środkowej kieszeni. Masz wszystko, czego potrzebujesz. A teraz głęboki oddech, głowa do góry i tańcz."]
];
const RITUALS = [
  ["Three slow breaths: smell the flowers, blow out the candles, smile.","Trzy powolne oddechy: powąchaj kwiaty, zdmuchnij świeczki, uśmiechnij się."],
  ["Wiggle your toes inside your shoes and tell them: we have got this.","Poruszaj palcami w butach i powiedz im: damy radę."],
  ["Shoulders down, chin up, stand like a trophy for five seconds.","Ramiona w dół, głowa do góry, stań jak puchar przez pięć sekund."],
  ["Smile at a friend backstage. Pass the courage on.","Uśmiechnij się do kogoś za kulisami. Podaj odwagę dalej."],
  ["Think of your favourite step and do a tiny happy version of it.","Pomyśl o ulubionym kroku i zrób jego malutką, wesołą wersję."],
  ["Have a drink of water. Brave dancers hydrate.","Napij się wody. Odważni tancerze piją wodę."],
  ["Shake the nerves out of your hands like glitter.","Strząśnij tremę z rąk jak brokat."],
  ["Whisper to your number card: let us dance.","Szepnij do swojego numeru startowego: tańczmy."],
  ["Picture your happiest dance moment and keep it in your pocket.","Przypomnij sobie najszczęśliwszy moment taneczny i trzymaj go w kieszeni."],
  ["One happy hop, wherever you are standing. There, nerves loosened.","Jeden wesoły podskok, gdziekolwiek stoisz. Proszę, trema poluzowana."],
  ["Name three things you are proud of. Quietly counts.","Nazwij trzy rzeczy, z których jesteś dumna lub dumny. Po cichu też się liczy."],
  ["Roll your shoulders, loosen your jaw, let the smile arrive.","Poruszaj ramionami, rozluźnij szczękę i pozwól, by uśmiech sam przyszedł."],
  ["Tap your toes to an imaginary tune for ten seconds.","Postukaj palcami stóp do wyobrażonej melodii przez dziesięć sekund."],
  ["Give yourself a tiny round of applause. You earned it already.","Zrób sobie małe brawa. Już na nie zasługujesz."],
  ["Look for something sparkly and borrow a little of its shine.","Znajdź coś błyszczącego i pożycz trochę jego blasku."],
  ["Think of someone who believes in you and carry them with you.","Pomyśl o kimś, kto w Ciebie wierzy, i zabierz tę osobę ze sobą w myślach."]
];
const BLESS_T = {
  en:{ title:"Bless Your Number", sub:"The Feis Fairy blesses competitor numbers. Type yours, get courage.",
    label:"Your competitor number", btn:"✨ Bless my number", again:"Bless again",
    err:"Type your number first, digits only, like 247.",
    fairy:"The Feis Fairy says…", ritualLabel:"Your tiny ritual", shareText:"The Feis Fairy blessed my number at the Feis Fun Kit. Waiting for results just got a lot more fun!" },
  pl:{ title:"Pobłogosław numer", sub:"Wróżka Feisu błogosławie numery startowe. Wpisz swój i zgarnij odwagę.",
    label:"Twój numer startowy", btn:"✨ Pobłogosław mój numer", again:"Pobłogosław jeszcze raz",
    err:"Najpierw wpisz swój numer, same cyfry, na przykład 247.",
    fairy:"Wróżka Feisu mówi…", ritualLabel:"Twój mały rytuał", shareText:"Wróżka Feisu pobłogosławiła mój numer w Feis Fun Kit. Czekanie na wyniki właśnie stało się o wiele fajniejsze!" }
};

/* ---------- Co by było gdyby / Would You Rather ---------- */
/* split = playful pre-written % choosing A. Not live votes, and the UI says so. */
const WYR = [
  { a:["Dance first and get it over with","Tańczyć jako pierwsza osoba i mieć to z głowy"],
    b:["Dance last and watch everyone else","Tańczyć na końcu i oglądać wszystkich innych"], split:58,
    lineA:["Brave. First on, first to the snack table.","Odważnie. Pierwszy występ, pierwsza kolejka do przekąsek."],
    lineB:["Smart. Free scouting report, extra nerves included.","Mądrze. Darmowy raport zwiadowczy, trema w pakiecie."] },
  { a:["A wig that never moves","Peruka, która nigdy się nie rusza"],
    b:["Socks that never slide down","Skarpetki, które nigdy nie zjeżdżają"], split:64,
    lineA:["Wig security above all. The Fairy approves.","Bezpieczeństwo peruki ponad wszystko. Wróżka aprobuje."],
    lineB:["Sock glue manufacturers just felt a disturbance.","Producenci kleju do skarpet właśnie coś poczuli."] },
  { a:["Results in five minutes","Wyniki w pięć minut"],
    b:["A whole extra hour with your dance friends","Cała dodatkowa godzina z tanecznymi przyjaciółmi"], split:71,
    lineA:["Five minutes?! The hall would faint from shock.","Pięć minut?! Hala zemdlałaby z wrażenia."],
    lineB:["Friendship over suspense. Very feis of you.","Przyjaźń ważniejsza niż napięcie. Bardzo feisowo."] },
  { a:["Perfect clicks every time","Idealne kliki za każdym razem"],
    b:["A smile that never aches","Uśmiech, który nigdy nie boli"], split:77,
    lineA:["Click click click. The hall echoes your name.","Klik klik klik. Hala powtarza Twoje imię."],
    lineB:["Cheeks saved. A true professional choice.","Policzki uratowane. Prawdziwie profesjonalny wybór."] },
  { a:["Dance in soft shoes all day","Cały dzień tańczyć w miękkich butach"],
    b:["Dance in hard shoes all day","Cały dzień tańczyć w twardych butach"], split:83,
    lineA:["Cloud feet. Your toes send their thanks.","Stopy jak na chmurce. Palce dziękują."],
    lineB:["Loud and proud. The floor fears you now.","Głośno i dumnie. Podłoga się Ciebie boi."] },
  { a:["Know the recall list instantly","Od razu znać listę recall"],
    b:["Be surprised with everyone else","Być zaskoczonym razem ze wszystkimi"], split:69,
    lineA:["No suspense, no drama, just snacks sooner.","Bez napięcia i dramatu, przekąski szybciej."],
    lineB:["The gasp with your friends is half the fun.","Wspólny okrzyk z przyjaciółmi to połowa zabawy."] },
  { a:["A dress with even more sparkle","Sukienka z jeszcze większą ilością błysku"],
    b:["A dress with pockets for snacks","Sukienka z kieszeniami na przekąski"], split:46,
    lineA:["Visible from space. As it should be.","Widoczna z kosmosu. Tak jak trzeba."],
    lineB:["Pockets! A revolution in feis fashion.","Kieszenie! Rewolucja w modzie feisowej."] },
  { a:["Warm up in a quiet corner","Rozgrzewka w cichym kącie"],
    b:["Warm up in the middle of the chaos","Rozgrzewka w samym środku chaosu"], split:52,
    lineA:["Peace, focus, and one suspiciously calm dancer.","Spokój, skupienie i podejrzanie spokojny tancerz."],
    lineB:["Chaos is just energy with glitter on it.","Chaos to tylko energia posypana brokatem."] },
  { a:["Your teacher counts from the side","Nauczycielka liczy z boku sali"],
    b:["Your mum films from the front row","Mama filmuje z pierwszego rzędu"], split:61,
    lineA:["The counts carry you like a tiny orchestra.","Liczenie niesie Cię jak mała orkiestra."],
    lineB:["Front-row mum: part camera, part cheerleader.","Mama z pierwszego rzędu: pół kamera, pół cheerleaderka."] },
  { a:["Chips after dancing","Frytki po tańcu"],
    b:["Ice cream after dancing","Lody po tańcu"], split:57,
    lineA:["The classic feis reward. Salt heals all.","Klasyczna nagroda feisowa. Sól leczy wszystko."],
    lineB:["Sweet victory, literally.","Słodkie zwycięstwo, dosłownie."] }
];
const WYR_TYPES = [
  { max:2, name:["The Calm Strategist","Spokojny strateg"],
    desc:["You plan, you breathe, you sparkle on schedule.","Planujesz, oddychasz i błyszczysz zgodnie z planem."] },
  { max:5, name:["The Steady Feis Survivor","Wytrwały weteran feisu"],
    desc:["Balanced, brave, and always near the snack table.","Zrównoważona głowa, odwaga i zawsze blisko przekąsek."] },
  { max:8, name:["The Bold Sparkle Chaser","Śmiały łowca błysku"],
    desc:["First on stage, loudest clicks, zero fear of glitter.","Pierwsze wyjście na scenę, najgłośniejsze kliki, zero strachu przed brokatem."] },
  { max:10, name:["Pure Feis Chaos (Affectionate)","Czysty feisowy chaos (z czułością)"],
    desc:["You chose the wild option almost every time. Iconic.","Prawie zawsze wybierasz dziką opcję. Ikona."] }
];
const WYR_T = {
  en:{ title:"Would You Rather", sub:"Ten impossible feis choices. Tap one!",
    of:(i,n)=>"Choice "+i+" of "+n,
    splitNote:"The totally official-ish split, pre-written by the Feis Fairy. Not live votes!",
    pickedA:p=>p+"% picked this one", result:"Your feis type is…",
    shareText:"I played Would You Rather, feis edition, at the Feis Fun Kit!" },
  pl:{ title:"Co by było gdyby", sub:"Dziesięć niemożliwych wyborów feisowych. Dotknij jednego!",
    of:(i,n)=>"Wybór "+i+" z "+n,
    splitNote:"Całkowicie oficjalny-ish podział, napisany wcześniej przez Wróżkę Feisu. To nie głosy na żywo!",
    pickedA:p=>p+"% wybrało tę opcję", result:"Twój typ feisowy to…",
    shareText:"Zagrałam/zagrałem w Co by było gdyby, edycja feisowa, w Feis Fun Kit!" }
};

/* ---------- Feis Bingo ---------- */
const BINGO_ITEMS = [
  ["A wig bigger than its dancer","Peruka większa od tancerki"],
  ["Someone asleep upright","Ktoś śpiący na siedząco"],
  ["Emergency bobby pins","Awaryjne wsuwki"],
  ["A dad holding three coffees","Tata z trzema kawami"],
  ["Glitter on the floor","Brokat na podłodze"],
  ["A lost shoe hunt","Poszukiwania zgubionego buta"],
  ["Sock glue emergency","Awaria kleju do skarpet"],
  ["A trophy taller than a child","Puchar wyższy od dziecka"],
  ["Front-row filming mum","Mama filmująca z pierwszego rzędu"],
  ["Warm-up in a corridor","Rozgrzewka na korytarzu"],
  ["A number pinned with hope","Numer przypięty nadzieją"],
  ["Chips before results","Frytki przed wynikami"],
  ["A teacher counting silently","Nauczycielka licząca bezgłośnie"],
  ["Hairspray cloud","Chmura lakieru do włosów"],
  ["A medal selfie","Selfie z medalem"],
  ["The recall gasp","Okrzyk przy liście recall"],
  ["A dress that sparkles from space","Sukienka błyszcząca z kosmosu"],
  ["Breakfast in the car story","Opowieść o śniadaniu w samochodzie"],
  ["A grandma clapping proudly","Babcia klaszcząca dumnie"],
  ["Dance bag survival kit","Torba taneczna jak zestaw przetrwania"],
  ["A click everyone heard","Klik, który słyszeli wszyscy"],
  ["Results sheet photo crowd","Tłum fotografujący wyniki"],
  ["A nap in full costume","Drzemka w pełnym stroju"],
  ["Lucky socks","Szczęśliwe skarpetki"],
  ["A wig stand travelling in style","Stojak na perukę podróżujący z klasą"],
  ["The 5am alarm club","Klub budzika o 5 rano"],
  ["A smile held for ages","Uśmiech trzymany wieki"],
  ["Tan on a white dress panic","Panika: samoopalacz na białej sukience"],
  ["A friend fixing a number","Przyjaciółka poprawiająca numer"],
  ["Victory jig in the car park","Zwycięski jig na parkingu"]
];
const BINGO_T = {
  en:{ title:"Feis Bingo", sub:"Tap each thing when you spot it in the hall. A full line wins!",
    free:"FREE", spotted:(n)=>n+" of 25 spotted",
    line:"🎉 BINGO! A full line!", full:"🏆 FULL HOUSE! Hall legend!",
    shareText:"I played Feis Bingo at the Feis Fun Kit. Waiting for results just got a lot more fun!" },
  pl:{ title:"Feis Bingo", sub:"Dotykaj każdej rzeczy, gdy wypatrzysz ją na hali. Pełna linia wygrywa!",
    free:"GRATIS", spotted:(n)=>"Wypatrzone: "+n+" z 25",
    line:"🎉 BINGO! Pełna linia!", full:"🏆 PEŁNA KARTA! Legenda hali!",
    shareText:"Zagrałam/zagrałem w Feis Bingo w Feis Fun Kit. Czekanie na wyniki właśnie stało się o wiele fajniejsze!" }
};

/* ---------- Daily Card Prompt ---------- */
const DAILY_T = {
  en:{ title:"Daily Card Prompt", sub:"Today's prompt, chosen by the date. Pick your funniest answer!",
    tag:"Today's prompt", pick:"Pick your funniest card", result:"Your card of the day",
    shareText:"I played today's Daily Card Prompt at the Feis Fun Kit!" },
  pl:{ title:"Karta na dziś", sub:"Dzisiejsze hasło, wybrane przez datę. Wybierz najśmieszniejszą odpowiedź!",
    tag:"Hasło na dziś", pick:"Wybierz swoją najśmieszniejszą kartę", result:"Twoja karta dnia",
    shareText:"Zagrałam/zagrałem w Kartę na dziś w Feis Fun Kit!" }
};

/* ---------- Which Feis Mum Are You ---------- */
const MUM_TYPES = {
  sheet:{ name:["Spreadsheet Mum","Mama od arkusza kalkulacyjnego"],
    desc:["Timings colour-coded, snacks scheduled, results predicted. The feis runs on your spreadsheet and everyone knows it.",
          "Godziny pokolorowane, przekąski zaplanowane, wyniki przewidziane. Feis działa na Twoim arkuszu i wszyscy to wiedzą."] },
  kit:{ name:["Emergency Kit Mum","Mama od zestawu ratunkowego"],
    desc:["Bobby pins, plasters, spare socks, courage: if it exists, it is in your bag. Other mums find you in a crisis.",
          "Wsuwki, plastry, zapasowe skarpetki, odwaga: jeśli coś istnieje, jest w Twojej torbie. Inne mamy znajdują Cię w kryzysie."] },
  front:{ name:["Front Row Mum","Mama z pierwszego rzędu"],
    desc:["Camera ready, heart louder than the hard shoes. Your dancer can spot your smile from the stage.",
          "Kamera gotowa, serce głośniejsze niż twarde buty. Twoja tancerka widzi Twój uśmiech ze sceny."] },
  coffee:{ name:["Car Park Coffee Mum","Mama od kawy na parkingu"],
    desc:["Calm, caffeinated, undefeated by 5am alarms. You bring the chill the whole hall borrows.",
          "Spokojna, po kawie, niepokonana przez budziki o 5 rano. Wnosisz luz, który pożycza cała hala."] }
};
const MUM_Q = [
  { q:["It is 5am on feis day. You are…","Jest 5 rano w dniu feisu. Ty…"],
    o:[["Already checking the timetable","Już sprawdzasz harmonogram","sheet"],
       ["Packing the emergency kit","Pakujesz zestaw ratunkowy","kit"],
       ["Practising your proud smile","Ćwiczysz dumny uśmiech","front"],
       ["Making coffee. Obviously.","Robisz kawę. Oczywiście.","coffee"]] },
  { q:["Your dance bag contains…","W Twojej torbie tanecznej jest…"],
    o:[["A printed schedule, highlighted","Wydrukowany harmonogram, zakreślony","sheet"],
       ["Everything. Literally everything.","Wszystko. Dosłownie wszystko.","kit"],
       ["A camera and spare batteries","Kamera i zapasowe baterie","front"],
       ["Snacks and a travel mug","Przekąski i kubek termiczny","coffee"]] },
  { q:["Results are running two hours late. You…","Wyniki spóźniają się dwie godziny. Ty…"],
    o:[["Recalculate everyone's timings","Przeliczasz godziny wszystkim","sheet"],
       ["Hand out plasters and patience","Rozdajesz plastry i cierpliwość","kit"],
       ["Keep the best seats saved","Pilnujesz najlepszych miejsc","front"],
       ["Find coffee. For the group.","Znajdujesz kawę. Dla całej grupy.","coffee"]] },
  { q:["A wig emergency strikes another dancer. You…","Awaria peruki u innej tancerki. Ty…"],
    o:[["Know exactly how long the fix takes","Wiesz dokładnie, ile zajmie naprawa","sheet"],
       ["Produce twelve bobby pins instantly","Natychmiast wyciągasz dwanaście wsuwek","kit"],
       ["Cheer them on like family","Kibicujesz jak rodzinie","front"],
       ["Stay calm and hold the coffee","Zachowujesz spokój i trzymasz kawę","coffee"]] },
  { q:["Your superpower at a feis is…","Twoja supermoc na feisie to…"],
    o:[["Knowing who dances when","Wiedza, kto kiedy tańczy","sheet"],
       ["Being prepared for anything","Gotowość na wszystko","kit"],
       ["Clapping loudest, proudest","Najgłośniejsze, najduższe oklaski","front"],
       ["Surviving any alarm clock","Przetrwanie każdego budzika","coffee"]] },
  { q:["After the feis, you celebrate with…","Po feisie świętujesz…"],
    o:[["Updating the results spreadsheet","Aktualizacją arkusza wyników","sheet"],
       ["Restocking the emergency kit","Uzupełnieniem zestawu ratunkowego","kit"],
       ["Posting the proudest photo","Publikacją najdużniejszego zdjęcia","front"],
       ["Coffee. A big one. Sitting down.","Kawą. Dużą. Na siedząco.","coffee"]] }
];
const MUM_T = {
  en:{ title:"Which Feis Mum Are You?", sub:"Six questions. Answer honestly, the Fairy knows.",
    of:(i,n)=>"Question "+i+" of "+n, result:"You are…",
    shareText:"I found out which feis mum I am at the Feis Fun Kit!" },
  pl:{ title:"Jaką mamą feisową jesteś?", sub:"Sześć pytań. Odpowiadaj szczerze, Wróżka wie.",
    of:(i,n)=>"Pytanie "+i+" z "+n, result:"Jesteś…",
    shareText:"Dowiedziałam się, jaką mamą feisową jestem, w Feis Fun Kit!" }
};

/* ---------- shared bits ---------- */
let M = null; /* mini-game state, memory only */
function backHtml(){
  return '<button class="btn ghost small" id="homeBtn" type="button">'+esc(gt().back)+"</button>";
}
function bindBack(){
  const b = $("#homeBtn"); if(b) b.onclick = ()=>{ clearTimers(); view = "home"; M = null; render(); };
}
function gameHead(emoji, title, sub){
  return backHtml() + '<section class="hero mini"><h1>'+emoji+" "+esc(title)+"</h1><p>"+esc(sub)+"</p></section>";
}
function shareRow(text, cardTitle, cardLines){
  return '<div class="share-row">' +
    '<button class="btn lav small" id="shShare" type="button">📤 '+esc(gt().share)+"</button>" +
    '<button class="btn ghost small" id="shCopy" type="button">📋 '+esc(gt().copy)+"</button>" +
    '<button class="btn ghost small" id="shSave" type="button">💾 '+esc(gt().save)+"</button></div>";
}
function bindShare(text, cardTitle, cardLines){
  const url = location.origin + location.pathname;
  const full = text + " " + url;
  const sh = $("#shShare"), cp = $("#shCopy"), sv = $("#shSave");
  if(sh) sh.onclick = ()=>{
    if(navigator.share) navigator.share({ title:"Feis Fun Kit", text, url }).catch(()=>{});
    else if(navigator.clipboard) navigator.clipboard.writeText(full).then(()=>{ sh.textContent = "✅ " + gt().copied; }).catch(()=>{});
  };
  if(cp) cp.onclick = ()=>{
    if(navigator.clipboard) navigator.clipboard.writeText(full).then(()=>{ cp.textContent = "✅ " + gt().copied; }).catch(()=>{});
  };
  if(sv) sv.onclick = ()=>saveCard(cardTitle, cardLines);
}
function saveCard(title, lines){
  const c = document.createElement("canvas"); c.width = 900; c.height = 1100;
  const x = c.getContext("2d");
  const grad = x.createLinearGradient(0,0,900,1100);
  grad.addColorStop(0,"#ffe3ef"); grad.addColorStop(.55,"#ece8ff"); grad.addColorStop(1,"#dcf7f0");
  x.fillStyle = grad; x.fillRect(0,0,900,1100);
  x.fillStyle = "#ffffff";
  x.beginPath(); x.roundRect(60,60,780,980,48); x.fill();
  x.fillStyle = "#ff5fa2"; x.textAlign = "center";
  x.font = "800 44px system-ui, sans-serif";
  x.fillText("✦ Feis Fun Kit", 450, 170);
  x.fillStyle = "#3a2b4f"; x.font = "800 56px system-ui, sans-serif";
  wrapText(x, title, 450, 280, 700, 68);
  x.font = "600 40px system-ui, sans-serif"; x.fillStyle = "#5b4a78";
  let y = 520;
  lines.forEach(line=>{ y = wrapText(x, line, 450, y, 700, 54) + 36; });
  x.fillStyle = "#8b7cf6"; x.font = "700 32px system-ui, sans-serif";
  x.fillText("marseliaglx.github.io/feis-fun-kit", 450, 980);
  const a = document.createElement("a");
  a.download = "feis-fun-kit-card.png";
  a.href = c.toDataURL("image/png");
  a.click();
}
function wrapText(x, text, cx, y, maxW, lh){
  const words = String(text).split(" "); let line = "";
  words.forEach(w=>{
    const test = line ? line + " " + w : w;
    if(x.measureText(test).width > maxW && line){ x.fillText(line, cx, y); y += lh; line = w; }
    else line = test;
  });
  if(line){ x.fillText(line, cx, y); y += lh; }
  return y;
}

/* ---------- home menu ---------- */
function renderHome(){
  const app = $("#app");
  app.innerHTML =
    '<section class="hero"><div class="trio">' +
    DANCERS.map(d=>'<img src="'+d+'" alt="">').join("") + "</div>" +
    '<p class="edition">✦ Feis Fun Kit</p>' +
    "<h1>Feis Fun Kit</h1><p>"+esc(gt().tagline)+"</p>" +
    '<p class="sub">'+esc(gt().pick)+"</p></section>" +
    '<div class="menu">' + MENU.map(g=>
      '<button class="menu-card" type="button" data-g="'+g.id+'">' +
      '<span class="menu-emoji">'+g.emoji+"</span>" +
      "<strong>"+esc(L(g.title))+"</strong><span>"+esc(L(g.blurb))+"</span></button>"
    ).join("") + "</div>";
  app.querySelectorAll(".menu-card").forEach(b=>b.onclick=()=>{
    view = b.dataset.g; M = null; clearTimers(); render();
    window.scrollTo(0,0);
  });
}

/* ---------- mini games dispatch ---------- */
function renderMini(){
  if(view === "bless") return renderBless();
  if(view === "wyr") return renderWyr();
  if(view === "bingo") return renderBingo();
  if(view === "daily") return renderDaily();
  if(view === "mum") return renderMum();
  view = "home"; renderHome();
}

/* Bless Your Number */
function renderBless(){
  const T2 = BLESS_T[lang], app = $("#app");
  if(!M) M = { num:"", reroll:0, blessed:false, err:false };
  let html = gameHead("✨", T2.title, T2.sub) +
    '<section class="panel bless-panel">' +
    '<img class="bless-dancer" src="'+DANCERS[2]+'" alt="">' +
    '<label class="num-label" for="numInput">'+esc(T2.label)+"</label>" +
    '<input id="numInput" class="num-input" type="text" inputmode="numeric" pattern="[0-9]*" ' +
    'maxlength="6" autocomplete="off" placeholder="247" value="'+esc(M.num)+'">' +
    (M.err ? '<p class="err">'+esc(T2.err)+"</p>" : "") +
    '<button class="btn" id="blessBtn" type="button">'+esc(M.blessed ? T2.again : T2.btn)+"</button>";
  if(M.blessed){
    const rnd = seededRand(seedFrom(M.num) + M.reroll * 7919);
    const blessing = L(BLESSINGS[Math.floor(rnd() * BLESSINGS.length)]).replace("{n}", M.num);
    const ritual = L(RITUALS[Math.floor(rnd() * RITUALS.length)]);
    M.card = [blessing, ritual];
    html += '<div class="bless-card"><p class="bless-fairy">🧚 '+esc(T2.fairy)+"</p>" +
      '<span class="bless-num">'+esc(M.num)+"</span>" +
      '<p class="bless-text">'+esc(blessing)+"</p>" +
      '<div class="ritual-box"><span>'+esc(T2.ritualLabel)+"</span><p>"+esc(ritual)+"</p></div></div>" +
      shareRow(T2.shareText, T2.title, M.card);
  }
  html += "</section>";
  app.innerHTML = html;
  bindBack();
  const input = $("#numInput");
  input.oninput = ()=>{ input.value = input.value.replace(/\D/g,"").slice(0,6); };
  $("#blessBtn").onclick = ()=>{
    const v = input.value.trim();
    if(!/^\d{1,6}$/.test(v)){ M.err = true; M.blessed = false; render(); return; }
    if(M.blessed && v === M.num) M.reroll += 1; else M.reroll = 0;
    M.num = v; M.err = false; M.blessed = true; render();
  };
  if(M.blessed) bindShare(T2.shareText, T2.title, M.card);
}

/* Co by było gdyby / Would You Rather */
function renderWyr(){
  const T2 = WYR_T[lang], app = $("#app");
  if(!M) M = { i:0, aCount:0, picked:null };
  let html = gameHead("🤔", T2.title, T2.sub);
  if(M.i >= WYR.length){
    const type = WYR_TYPES.find(t=>M.aCount <= t.max) || WYR_TYPES[WYR_TYPES.length-1];
    html += '<section class="panel champion"><span class="crown">🎀</span>' +
      '<img src="'+DANCERS[0]+'" alt="">' +
      '<p class="sub">'+esc(T2.result)+"</p><h2>"+esc(L(type.name))+"</h2>" +
      '<p class="sub">'+esc(L(type.desc))+"</p>" +
      '<button class="btn mint" id="againBtn" type="button">🔁 '+esc(gt().again)+"</button>" +
      shareRow(T2.shareText, T2.title, [L(type.name), L(type.desc)]) + "</section>";
    app.innerHTML = html; bindBack();
    $("#againBtn").onclick = ()=>{ M = null; render(); };
    bindShare(T2.shareText, T2.title, [L(type.name), L(type.desc)]);
    return;
  }
  const q = WYR[M.i];
  html += '<p class="status">'+esc(T2.of(M.i+1, WYR.length))+"</p>" +
    '<div class="wyr">' +
    '<button class="wyr-card a'+(M.picked==="a"?" picked":"")+'" type="button" data-p="a" '+(M.picked?"disabled":"")+">"+esc(L(q.a))+"</button>" +
    '<span class="wyr-or">'+(lang==="pl"?"czy":"or")+"</span>" +
    '<button class="wyr-card b'+(M.picked==="b"?" picked":"")+'" type="button" data-p="b" '+(M.picked?"disabled":"")+">"+esc(L(q.b))+"</button></div>";
  if(M.picked){
    const pctA = q.split, pctB = 100 - q.split;
    html += '<div class="split-bar"><span class="split-a" style="width:'+pctA+'%">'+pctA+'%</span>' +
      '<span class="split-b" style="width:'+pctB+'%">'+pctB+"%</span></div>" +
      '<p class="tiny">'+esc(T2.splitNote)+"</p>" +
      '<p class="reaction">💬 '+esc(L(M.picked==="a" ? q.lineA : q.lineB))+"</p>" +
      '<button class="btn mint" id="nextBtn" type="button">▶ '+esc(gt().next)+"</button>";
  }
  app.innerHTML = html; bindBack();
  app.querySelectorAll(".wyr-card").forEach(b=>b.onclick=()=>{
    M.picked = b.dataset.p;
    if(M.picked === "a") M.aCount += 1;
    render();
  });
  const nb = $("#nextBtn");
  if(nb) nb.onclick = ()=>{ M.i += 1; M.picked = null; render(); };
}

/* Feis Bingo */
function bingoLines(marked){
  const lines = [];
  for(let r=0;r<5;r++) lines.push([0,1,2,3,4].map(c=>r*5+c));
  for(let c=0;c<5;c++) lines.push([0,1,2,3,4].map(r=>r*5+c));
  lines.push([0,6,12,18,24]); lines.push([4,8,12,16,20]);
  return lines.filter(line=>line.every(i=>marked[i]));
}
function renderBingo(){
  const T2 = BINGO_T[lang], app = $("#app");
  if(!M){
    const items = shuffle(BINGO_ITEMS.map((_,i)=>i)).slice(0,24);
    items.splice(12, 0, -1); /* centre free square */
    M = { items, marked: items.map(v=>v===-1) };
  }
  const count = M.marked.filter(Boolean).length;
  const lines = bingoLines(M.marked);
  const full = count === 25;
  let html = gameHead("🎯", T2.title, T2.sub) +
    '<p class="status">'+esc(T2.spotted(count))+"</p>";
  if(full) html += '<p class="bingo-win">'+esc(T2.full)+"</p>";
  else if(lines.length) html += '<p class="bingo-win">'+esc(T2.line)+"</p>";
  html += '<div class="bingo">' + M.items.map((item,i)=>
    '<button class="bingo-cell'+(M.marked[i]?" marked":"")+(item===-1?" free":"")+'" type="button" data-i="'+i+'" '+(item===-1?"disabled":"")+">" +
    (item===-1 ? "⭐<span>"+esc(T2.free)+"</span>" : esc(L(BINGO_ITEMS[item]))) + "</button>"
  ).join("") + "</div>" +
    '<button class="btn mint" id="newBtn" type="button">🔁 '+esc(gt().newCard)+"</button>" +
    shareRow(T2.shareText, T2.title, [T2.title, T2.spotted(count)]);
  app.innerHTML = html; bindBack();
  app.querySelectorAll(".bingo-cell").forEach(b=>b.onclick=()=>{
    const i = Number(b.dataset.i);
    M.marked[i] = !M.marked[i];
    render();
  });
  $("#newBtn").onclick = ()=>{ M = null; render(); };
  bindShare(T2.shareText, T2.title, [T2.title, T2.spotted(count)]);
}

/* Daily Card Prompt */
function renderDaily(){
  const T2 = DAILY_T[lang], app = $("#app");
  if(!M){
    const now = new Date();
    const seed = seedFrom(now.getFullYear()+"-"+(now.getMonth()+1)+"-"+now.getDate());
    const rnd = seededRand(seed);
    const promptIdx = Math.floor(rnd() * PROMPTS.en.length);
    const pool = ANSWERS.en.map((_,i)=>i);
    const hand = [];
    while(hand.length < 5){
      const a = pool[Math.floor(rnd() * pool.length)];
      if(!hand.includes(a)) hand.push(a);
    }
    M = { promptIdx, hand, picked:null };
  }
  let html = gameHead("🃏", T2.title, T2.sub) +
    '<div class="prompt-card"><span class="tag">'+esc(T2.tag)+"</span>" +
    esc(PROMPTS[lang][M.promptIdx]) + "</div>";
  if(M.picked === null){
    html += '<p class="status">'+esc(T2.pick)+"</p>" +
      '<div class="hand">' + M.hand.map(a=>
        '<button class="answer" type="button" data-a="'+a+'">'+esc(ANSWERS[lang][a])+"</button>"
      ).join("") + "</div>";
    app.innerHTML = html; bindBack();
    app.querySelectorAll(".answer").forEach(b=>b.onclick=()=>{ M.picked = Number(b.dataset.a); render(); });
    return;
  }
  const filled = PROMPTS[lang][M.promptIdx].replace("_____", ANSWERS[lang][M.picked]);
  html += '<section class="panel champion"><span class="crown">🃏</span>' +
    '<p class="sub">'+esc(T2.result)+"</p>" +
    '<div class="hand one"><div class="answer winner">'+esc(filled)+"</div></div>" +
    shareRow(T2.shareText, T2.title, [filled]) + "</section>";
  app.innerHTML = html; bindBack();
  bindShare(T2.shareText, T2.title, [filled]);
}

/* Which Feis Mum Are You */
function renderMum(){
  const T2 = MUM_T[lang], app = $("#app");
  if(!M) M = { i:0, scores:{ sheet:0, kit:0, front:0, coffee:0 } };
  let html = gameHead("💐", T2.title, T2.sub);
  if(M.i >= MUM_Q.length){
    const best = Object.keys(M.scores).sort((a,b)=>M.scores[b]-M.scores[a])[0];
    const type = MUM_TYPES[best];
    html += '<section class="panel champion"><span class="crown">💐</span>' +
      '<img src="'+DANCERS[2]+'" alt="">' +
      '<p class="sub">'+esc(T2.result)+"</p><h2>"+esc(L(type.name))+"</h2>" +
      '<p class="sub">'+esc(L(type.desc))+"</p>" +
      '<button class="btn mint" id="againBtn" type="button">🔁 '+esc(gt().again)+"</button>" +
      shareRow(T2.shareText, T2.title, [L(type.name), L(type.desc)]) + "</section>";
    app.innerHTML = html; bindBack();
    $("#againBtn").onclick = ()=>{ M = null; render(); };
    bindShare(T2.shareText, T2.title, [L(type.name), L(type.desc)]);
    return;
  }
  const q = MUM_Q[M.i];
  html += '<p class="status">'+esc(T2.of(M.i+1, MUM_Q.length))+"</p>" +
    '<div class="prompt-card"><span class="tag">'+esc(T2.title)+"</span>"+esc(L(q.q))+"</div>" +
    '<div class="hand">' + q.o.map((o,i)=>
      '<button class="answer" type="button" data-o="'+i+'">'+esc(L(o))+"</button>"
    ).join("") + "</div>";
  app.innerHTML = html; bindBack();
  app.querySelectorAll(".answer").forEach(b=>b.onclick=()=>{
    M.scores[q.o[Number(b.dataset.o)][2]] += 1;
    M.i += 1; render();
  });
}
