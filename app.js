"use strict";
/* Feis Fun Kit — Recall Me Maybe: Robot Edition
   Solo card game vs three robot dancers. Entirely client-side:
   no accounts, no database, no server, no free-text input, no storage,
   no tracking. Safe by design for dancers aged about 8-16. */

const DANCERS = window.FEIS_DANCERS || [];
const WIN_SCORE = 5, HAND_SIZE = 5;

/* Player characters: predefined stage names, no typing. avatar = index
   into DANCERS (0 blonde girl, 1 boy, 2 brunette girl). */
const CHARACTERS = [
  { name:"Recall Royalty",  avatar:0 },
  { name:"Treble Trouble",  avatar:1 },
  { name:"Glitter Ninja",   avatar:2 },
  { name:"Sock Glue Guru",  avatar:1 },
  { name:"Reel Legend",     avatar:2 },
  { name:"Feis Fry Fan",    avatar:0 },
  { name:"Jig Wizard",      avatar:1 },
  { name:"Lucky Clicks",    avatar:2 },
  { name:"Sparkle Squad",   avatar:0 }
];

/* Robot opponents. taste = favourite humour type; they pick and judge
   by it, with randomness so no two games run the same. */
const ROBOTS = [
  { name:"Recall Royalty", avatar:0, taste:"classic",
    trait:{ en:"Overconfident. Already practising the victory speech.",
            pl:"Pewna siebie do przesady. Już ćwiczy mowę zwycięzcy." },
    lines:{
      submit:{ en:["I have already written my acceptance speech.","A future classic. Obviously.","The judges will frame this one."],
               pl:["Mowa na wręczenie nagród już napisana.","Przyszły klasyk. To oczywiste.","Sędziowie oprawią to w ramkę."] },
      judge:{ en:["I judge with grace, sparkle and total certainty.","Silence. Royalty is deciding."],
              pl:["Oceniam z gracją, błyskiem i absolutną pewnością.","Cisza. Królewska Mość decyduje."] },
      win:{ en:["Naturally. The crown fits.","I would like to thank my wig."],
            pl:["Naturalnie. Korona pasuje.","Chciałabym podziękować mojej peruce."] },
      lose:{ en:["A shocking plot twist. I demand a recount.","Even royalty has off days. Rare ones."],
             pl:["Szokujący zwrot akcji. Żądam przeliczenia głosów.","Nawet królowe mają gorsze dni. Bardzo rzadko."] } } },
  { name:"Glitter Goblin", avatar:2, taste:"absurd",
    trait:{ en:"Chaotic energy, excessive sparkle, questionable wig decisions.",
            pl:"Chaotyczna energia, za dużo brokatu, wątpliwe decyzje perukowe." },
    lines:{
      submit:{ en:["I threw glitter at the cards and this one stuck.","More sparkle. Always more sparkle.","My wig chose this card. I trust the wig."],
               pl:["Rzuciłam brokatem w karty i ta się przykleiła.","Więcej błysku. Zawsze więcej błysku.","Peruka wybrała tę kartę. Ufam peruce."] },
      judge:{ en:["The goblin senses maximum nonsense. Excellent.","Sparkle levels rising. Decision incoming."],
              pl:["Goblin wyczuwa maksymalny absurd. Doskonale.","Poziom brokatu rośnie. Decyzja nadchodzi."] },
      win:{ en:["GLITTER WINS AGAIN!","I am legally required to sparkle now."],
            pl:["BROKAT ZNOWU WYGRYWA!","Teraz prawnie muszę błyszczeć."] },
      lose:{ en:["Out-sparkled?! Impossible.","I shall add more glitter and return."],
             pl:["Ktoś mnie przebłyszczał?! Niemożliwe.","Dodam więcej brokatu i wrócę."] } } },
  { name:"Sock Glue Guru", avatar:1, taste:"sarcastic",
    trait:{ en:"Treats every situation with unnecessary seriousness.",
            pl:"Traktuje każdą sytuację z niepotrzebną powagą." },
    lines:{
      submit:{ en:["I have meditated. The glue has spoken.","A measured choice. Unlike your sock situation.","Stillness. Then, a card."],
               pl:["Medytowałem. Klej przemówił.","Przemyślany wybór. Inaczej niż Twoja sytuacja ze skarpetkami.","Spokój. A potem karta."] },
      judge:{ en:["I shall judge as the glue judges: firmly.","Deep breath. The guru deliberates."],
              pl:["Osądzę tak, jak osądza klej: stanowczo.","Głęboki wdech. Guru się naradza."] },
      win:{ en:["The glue holds. As foretold.","Balance is restored. Socks remain attached."],
            pl:["Klej trzyma. Jak przepowiedziano.","Równowaga przywrócona. Skarpetki wciąż na miejscu."] },
      lose:{ en:["Even glue lets go sometimes. Profound.","A lesson. I shall glue it to my heart."],
             pl:["Nawet klej czasem puszcza. Głębokie.","Lekcja. Przykleję ją do serca."] } } },
  { name:"Treble Trouble", avatar:1, taste:"absurd",
    trait:{ en:"Unpredictable, competitive and mischievous.",
            pl:"Nieprzewidywalny, ambitny i psotny." },
    lines:{
      submit:{ en:["No plan. Pure treble energy.","I picked this at double speed.","Trouble has entered the chat. The dance chat."],
               pl:["Żadnego planu. Czysta energia treble.","Wybrałem to w podwójnym tempie.","Kłopoty wchodzą na scenę. Taneczną scenę."] },
      judge:{ en:["Judge Trouble presiding. Expect chaos.","I will pick the one that made me snort."],
              pl:["Przewodniczy sędzia Kłopot. Spodziewajcie się chaosu.","Wybiorę tę, przy której parsknąłem śmiechem."] },
      win:{ en:["Treble trouble, double bubble!","Too fast to catch, too funny to beat."],
            pl:["Treble trouble, podwójna zabawa!","Za szybki, żeby złapać, za śmieszny, żeby pokonać."] },
      lose:{ en:["Out-troubled. Respect.","I demand a dance-off. Immediately."],
             pl:["Przepsocony. Szacunek.","Żądam pojedynku tanecznego. Natychmiast."] } } }
];

const T = {
  en: {
    title:"Recall Me Maybe", edition:"Robot Edition",
    tagline:"Waiting for results just got a lot more fun.",
    howTitle:"How to play",
    how:["Pick your dancer","Play your funniest card","The judge picks a winner. First to 5 is champion!"],
    pickDancer:"Who are you today?",
    pickSub:"Tap a dancer. No typing, no sign-up, just play.",
    meetRobots:"Your robot rivals",
    start:"Start the game",
    you:"You", robot:"robot",
    round:"Round", firstTo:"First to "+WIN_SCORE+" wins",
    promptTag:"Prompt card",
    youJudge:"You are the judge! 👑",
    youJudgeSub:"The robots played their cards. Tap the funniest one.",
    judgeIs:n=>n+" is judging 👑",
    pickCard:"Pick your funniest card",
    pickSub:n=>n+" will choose the winner. Make them laugh!",
    thinking:"The robots are choosing…",
    revealing:"Cards on the table!",
    winnerIs:n=>n+" wins the round! 🎉",
    yourCard:"Your card",
    nextRound:"Next round",
    championYou:"You are the Feis Champion! 🏆",
    championRobot:n=>n+" is the Feis Champion! 🏆",
    champSubYou:"The robots demand a rematch. Obviously.",
    champSubRobot:"So close! The robots are doing a victory jig.",
    playAgain:"Play again", changeDancer:"Change dancer",
    share:"Share the game",
    shareText:"I just played Recall Me Maybe, the Irish dancing card game vs robot dancers. Waiting for results just got a lot more fun!",
    copied:"Copied! Send it to a dance friend.",
    foot:"Safe by design: no accounts, no chat, no typing, nothing collected. Just cards and robots."
  },
  pl: {
    title:"Recall Me Maybe", edition:"Edycja Robotów",
    tagline:"Czekanie na wyniki właśnie stało się o wiele fajniejsze.",
    howTitle:"Jak grać",
    how:["Wybierz swoją tancerkę lub tancerza","Zagraj najśmieszniejszą kartę","Sędzia wybiera zwycięzcę. Kto pierwszy zdobędzie 5 punktów, wygrywa!"],
    pickDancer:"Kim jesteś dzisiaj?",
    pickSub:"Dotknij tancerza. Bez pisania, bez zapisywania się, po prostu graj.",
    meetRobots:"Twoi robotyczni rywale",
    start:"Zacznij grę",
    you:"Ty", robot:"robot",
    round:"Runda", firstTo:"Wygrywa, kto pierwszy zdobędzie "+WIN_SCORE+" punktów",
    promptTag:"Karta hasła",
    youJudge:"Ty jesteś sędzią! 👑",
    youJudgeSub:"Roboty zagrały swoje karty. Dotknij najśmieszniejszej.",
    judgeIs:n=>n+" jest sędzią 👑",
    pickCard:"Wybierz swoją najśmieszniejszą kartę",
    pickSub:n=>n+" wybierze zwycięzcę. Rozśmiesz sędziego!",
    thinking:"Roboty wybierają…",
    revealing:"Karty na stół!",
    winnerIs:n=>n+" wygrywa rundę! 🎉",
    yourCard:"Twoja karta",
    nextRound:"Następna runda",
    championYou:"Jesteś Mistrzynią / Mistrzem Feisu! 🏆",
    championRobot:n=>n+" to Mistrz Feisu! 🏆",
    champSubYou:"Roboty żądają rewanżu. Oczywiście.",
    champSubRobot:"Tak blisko! Roboty tańczą zwycięskiego jiga.",
    playAgain:"Zagraj jeszcze raz", changeDancer:"Zmień tancerza",
    share:"Udostępnij grę",
    shareText:"Właśnie zagrałam/zagrałem w Recall Me Maybe, grę karcianą o tańcu irlandzkim przeciwko robotom-tancerzom. Czekanie na wyniki właśnie stało się o wiele fajniejsze!",
    copied:"Skopiowane! Wyślij znajomej tancerce albo znajomemu tancerzowi.",
    foot:"Bezpieczna z założenia: żadnych kont, czatu ani pisania, nic nie zbieramy. Tylko karty i roboty."
  }
};

const PROMPTS = {
 "en": [
  "The real reason results take four hours is _____.",
  "My wig has seen things. Mostly _____.",
  "Nothing says feis morning like _____.",
  "The judge smiled at me, which definitely means _____.",
  "I knew it was going to be a long day when _____.",
  "My secret weapon on stage is _____.",
  "Forget the trophy. I came here for _____.",
  "The hardest part of Irish dancing is not the steps. It is _____.",
  "If my dance bag could talk, it would complain about _____.",
  "Stage fright? Never met her. I have _____.",
  "The recall list is up and I am feeling _____.",
  "My teacher's face when I forgot the step said _____.",
  "A feis without _____ is just a very expensive nap.",
  "The car park at 6am smells of _____.",
  "I practise my smile in the mirror until it looks like _____.",
  "That one mum in the front row is powered entirely by _____.",
  "My hard shoes make a sound like _____.",
  "The trophy shelf at home is mostly _____.",
  "When the music starts too fast, I become _____.",
  "Nothing humbles you like _____.",
  "My pre-stage ritual involves _____.",
  "The wig shop lady knows me by _____.",
  "If Irish dancing were an Olympic sport, the commentators would say _____.",
  "I survived the feis thanks to _____.",
  "The dressing room at 7am is basically _____.",
  "My number card is held on by hope and _____.",
  "Grandma thinks Irish dancing is just _____.",
  "The face I make during a treble reel is _____.",
  "Someone brought _____ to the feis and honestly, genius.",
  "My competition strategy is 10% practice, 90% _____.",
  "The adjudicator's pen stopped moving. That means _____.",
  "I would trade my medal for _____.",
  "Feis friendships are built on _____.",
  "The real championship is surviving _____.",
  "My socks have more glue than _____.",
  "When I finally nail that click, I will _____.",
  "The hotel breakfast before a major is _____.",
  "Nobody warned me about _____.",
  "My dance teacher can spot _____ from three halls away.",
  "And the award for most dramatic feis moment goes to _____.",
  "The best part of the whole day was _____."
 ],
 "pl": [
  "Prawdziwy powód, dla którego wyniki trwają cztery godziny, to _____.",
  "Moja peruka widziała już wszystko. Głównie _____.",
  "Nic tak nie mówi „poranek na feisie” jak _____.",
  "Sędzia się do mnie uśmiechnął, co na pewno oznacza _____.",
  "Od razu było wiadomo, że to będzie długi dzień, gdy _____.",
  "Moja tajna broń na scenie to _____.",
  "Zapomnij o pucharze. Tu naprawdę chodzi o _____.",
  "Najtrudniejsze w tańcu irlandzkim to nie kroki. To _____.",
  "Gdyby moja torba taneczna umiała mówić, skarżyłaby się na _____.",
  "Trema? Nie znam. Mam za to _____.",
  "Lista recall już wisi, a ja czuję _____.",
  "Mina mojej nauczycielki po zapomnianym kroku mówiła _____.",
  "Feis bez _____ to tylko bardzo droga drzemka.",
  "Parking o 6 rano pachnie _____.",
  "Ćwiczę uśmiech przed lustrem, aż wygląda jak _____.",
  "Ta jedna mama w pierwszym rzędzie działa wyłącznie na _____.",
  "Moje twarde buty brzmią jak _____.",
  "Półka z pucharami w domu to głównie _____.",
  "Gdy muzyka zaczyna za szybko, zamieniam się w _____.",
  "Nic tak nie uczy pokory jak _____.",
  "Mój rytuał przed wyjściem na scenę obejmuje _____.",
  "Pani ze sklepu z perukami poznaje mnie po _____.",
  "Gdyby taniec irlandzki był sportem olimpijskim, komentatorzy mówiliby _____.",
  "Ten feis udało się przetrwać dzięki _____.",
  "Garderoba o 7 rano to właściwie _____.",
  "Mój numer startowy trzyma się na nadziei i _____.",
  "Babcia myśli, że taniec irlandzki to po prostu _____.",
  "Moja mina podczas treble reela to _____.",
  "Ktoś przyniósł na feis _____ i szczerze mówiąc, geniusz.",
  "Moja strategia startowa to 10% treningu i 90% _____.",
  "Długopis sędziego przestał się ruszać. To oznacza _____.",
  "Medal można oddać za _____.",
  "Przyjaźnie z feisów buduje się na _____.",
  "Prawdziwe mistrzostwa to przetrwanie _____.",
  "Moje skarpetki mają więcej kleju niż _____.",
  "Gdy w końcu trafię ten klik, to _____.",
  "Hotelowe śniadanie przed wielkimi zawodami to _____.",
  "Nikt mnie nie ostrzegł przed _____.",
  "Moja nauczycielka tańca wypatrzy _____ z odległości trzech hal.",
  "A nagrodę za najbardziej dramatyczny moment feisu dostaje _____.",
  "Najlepsza część całego dnia to _____."
 ]
};
const ANSWERS = {
 "en": [
  "a wig bigger than the child wearing it",
  "sock glue in places sock glue should never be",
  "results that arrive sometime next week",
  "a dad asleep upright, still holding coffee",
  "tan on a white dress, five minutes before stage",
  "the 5am alarm that started it all",
  "a smile held so long my cheeks filed a complaint",
  "the recall list and pure panic",
  "hard shoes that sound like a hailstorm",
  "a teacher counting with her whole soul",
  "the car park changing room experience",
  "emergency bobby pins, always emergency bobby pins",
  "a number card pinned through three layers of hope",
  "the front-row mum filming like it's the Olympics",
  "a treble reel at double speed",
  "glitter. So much glitter.",
  "the smell of hairspray and ambition",
  "a medal the size of a dinner plate",
  "socks that have seen things",
  "the judge's mysterious little nod",
  "a wig emergency in the toilets",
  "breakfast eaten in a moving car",
  "the feis hall heating, set to tropical",
  "a costume worth more than the family car",
  "clicks that almost happened",
  "the longest four hours in Ireland",
  "a grandma who claps on the wrong beat, proudly",
  "stage makeup applied by headlamp",
  "the dressing room floor, a sea of dance bags",
  "pure, sparkling confidence",
  "a lost shoe found in someone else's bag",
  "the adjudicator writing a novel about my reel",
  "a smile that says I definitely practised",
  "warm-up jumps in a hotel corridor",
  "the tan tent queue of destiny",
  "a trophy taller than the dancer",
  "mum's emergency kit: plasters, pins, snacks, courage",
  "the music starting before I was ready",
  "a wig that has its own postcode",
  "tears, then a medal, then chips",
  "the 6am service station stop",
  "a champion's walk to the chip van",
  "sock glue on my fingers, my dress, my soul",
  "the results announcer building suspense like a film trailer",
  "a practice skirt with main-character energy",
  "my teacher mouthing the counts from the side",
  "the hall that echoes every single click",
  "a medal ceremony longer than the dancing",
  "pure luck and a very good wig",
  "the friend who fixes your number without being asked",
  "a nap between dances, in full costume",
  "the smell of fake tan and victory",
  "an Irish dance mum with a spreadsheet",
  "the step I practised 400 times and still invented live",
  "a curl that escaped and chose freedom",
  "the applause from my whole school",
  "a feis bag packed like a survival kit",
  "the judge who has seen my reel in her dreams",
  "breakfast, second breakfast, and feis snacks",
  "a hard shoe buckle with a mind of its own",
  "the car journey home, asleep in the wig",
  "a photo where everyone blinked except me",
  "the champion of the waiting game",
  "glue, glitter, and sheer determination",
  "a teacher's raised eyebrow of doom",
  "the moment the music stopped and I kept going",
  "a dress that sparkles from space",
  "the queue for the toilets at results time",
  "my lucky socks, unwashed since the last feis",
  "a recall I did not see coming",
  "the whole hall gasping at one click",
  "a mum who packed for every possible emergency",
  "the smell of chips at exactly the wrong moment",
  "a wig stand that travels better than I do",
  "pure joy in a pink skirt",
  "the results sheet everyone photographs at once",
  "a dance friend who shares her hairspray",
  "the long drive home with a medal on the dashboard",
  "confidence borrowed from my teacher",
  "the best four hours of my week, honestly"
 ],
 "pl": [
  "peruka większa niż dziecko, które ją nosi",
  "klej do skarpet w miejscach, gdzie klej nigdy nie powinien być",
  "wyniki, które przyjdą jakoś w przyszłym tygodniu",
  "tata śpiący na siedząco, wciąż z kawą w ręku",
  "samoopalacz na białej sukience, pięć minut przed sceną",
  "budzik o 5 rano, od którego wszystko się zaczęło",
  "uśmiech trzymany tak długo, że policzki złożyły skargę",
  "lista recall i czysta panika",
  "twarde buty brzmiące jak gradobicie",
  "nauczycielka licząca całą duszą",
  "przebieranie się na parkingu",
  "awaryjne wsuwki, zawsze awaryjne wsuwki",
  "numer startowy przypięty przez trzy warstwy nadziei",
  "mama z pierwszego rzędu filmująca jak olimpiadę",
  "treble reel w podwójnym tempie",
  "brokat. Tyle brokatu.",
  "zapach lakieru do włosów i ambicji",
  "medal wielkości talerza obiadowego",
  "skarpetki, które widziały już wszystko",
  "tajemnicze małe kiwnięcie sędziego",
  "awaria peruki w toalecie",
  "śniadanie zjedzone w jadącym samochodzie",
  "ogrzewanie hali ustawione na tropiki",
  "strój droższy niż rodzinny samochód",
  "kliki, które prawie się udały",
  "najdłuższe cztery godziny w Irlandii",
  "babcia klaszcząca dumnie nie w rytm",
  "makijaż sceniczny robiony przy latarce",
  "podłoga garderoby, morze toreb tanecznych",
  "czysta, błyszcząca pewność siebie",
  "zagubiony but znaleziony w cudzej torbie",
  "sędzia piszący powieść o moim reelu",
  "uśmiech mówiący: trening był, na pewno",
  "rozgrzewkowe skoki na hotelowym korytarzu",
  "kolejka do namiotu z opalaniem, kolejka przeznaczenia",
  "puchar wyższy niż jego właściciel",
  "zestaw ratunkowy mamy: plastry, agrafki, przekąski, odwaga",
  "muzyka, która zaczęła się zdecydowanie za wcześnie",
  "peruka z własnym kodem pocztowym",
  "łzy, potem medal, potem frytki",
  "postój na stacji benzynowej o 6 rano",
  "marsz po frytki jak po złoto",
  "klej do skarpet na palcach, sukience i duszy",
  "konferansjer budujący napięcie jak zwiastun filmu",
  "spódnica treningowa z energią głównej bohaterki",
  "nauczycielka odliczająca bezgłośnie z boku",
  "hala, w której słychać każdy klik",
  "ceremonia medalowa dłuższa niż samo tańczenie",
  "czyste szczęście i bardzo dobra peruka",
  "przyjaciółka, która poprawia Ci numer bez pytania",
  "drzemka między tańcami, w pełnym stroju",
  "zapach samoopalacza i zwycięstwa",
  "mama tancerki z arkuszem kalkulacyjnym",
  "krok ćwiczony 400 razy, a i tak wymyślony na żywo",
  "loczek, który uciekł i wybrał wolność",
  "oklaski całej mojej szkoły",
  "torba na feis spakowana jak zestaw przetrwania",
  "sędzia, który widzi mój reel w snach",
  "śniadanie, drugie śniadanie i przekąski feisowe",
  "klamra twardego buta z własnym zdaniem",
  "powrót samochodem do domu, sen w peruce",
  "zdjęcie, na którym wszyscy mrugnęli, tylko nie ja",
  "mistrzostwo świata w czekaniu",
  "klej, brokat i czysta determinacja",
  "uniesiona brew nauczycielki, brew zagłady",
  "moment, gdy muzyka stanęła, a taniec trwał dalej",
  "sukienka błyszcząca z kosmosu",
  "kolejka do toalety w czasie wyników",
  "moje szczęśliwe skarpetki, nieprane od ostatniego feisu",
  "recall zupełnie znikąd",
  "cała hala wstrzymująca oddech przy jednym kliku",
  "mama spakowana na każdą możliwą awarię",
  "zapach frytek w najgorszym możliwym momencie",
  "stojak na perukę, który podróżuje lepiej niż ja",
  "czysta radość w różowej spódnicy",
  "kartka z wynikami, którą wszyscy fotografują naraz",
  "koleżanka z tańca pożyczająca lakier do włosów",
  "długa droga do domu z medalem na desce rozdzielczej",
  "pewność siebie pożyczona od nauczycielki",
  "najlepsze cztery godziny mojego tygodnia, szczerze"
 ]
};
/* Humour type per answer index: absurd / sarcastic / classic feis joke.
   Robots favour their taste when playing and judging. */
const ANSWER_TAGS = ["absurd", "absurd", "sarcastic", "classic", "classic", "classic", "sarcastic", "classic", "absurd", "sarcastic", "classic", "classic", "classic", "classic", "classic", "absurd", "classic", "absurd", "sarcastic", "sarcastic", "classic", "classic", "classic", "classic", "classic", "sarcastic", "classic", "classic", "classic", "classic", "classic", "sarcastic", "absurd", "classic", "absurd", "sarcastic", "classic", "absurd", "absurd", "classic", "sarcastic", "absurd", "classic", "absurd", "sarcastic", "classic", "classic", "absurd", "sarcastic", "classic", "sarcastic", "classic", "classic", "absurd", "sarcastic", "classic", "absurd", "absurd", "sarcastic", "classic", "classic", "absurd", "sarcastic", "classic", "classic", "sarcastic", "absurd", "classic", "absurd", "sarcastic", "classic", "absurd", "sarcastic", "absurd", "classic", "sarcastic", "classic", "classic", "sarcastic", "classic"];

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];

let lang = (navigator.language||"en").toLowerCase().startsWith("pl") ? "pl" : "en";
const t = () => T[lang];
let timers = [];
const later = (fn,ms) => timers.push(setTimeout(fn,ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

/* ---------- game state (memory only, nothing stored) ---------- */
let G = null;
let view = "home"; /* home | robot | bless | wyr | bingo | daily | mum */
function newGame(character){
  const robots = ROBOTS.filter(r => r.name !== character.name).slice(0,3)
    .map(r => ({...r, score:0, isRobot:true}));
  return {
    screen:"intro", round:0, promptIdx:-1, judgeIdx:0,
    players:[{...character, score:0, isRobot:false}, ...robots],
    hands:{}, submissions:[], winnerIdx:null, championIdx:null,
    usedPrompts:[], reaction:""
  };
}
function dealHands(){
  const deck = shuffle(ANSWERS.en.map((_,i)=>i));
  G.hands = {};
  G.players.forEach((p,i)=>{ G.hands[i] = deck.slice(i*HAND_SIZE,(i+1)*HAND_SIZE); });
}
function startRound(){
  clearTimers();
  G.round += 1;
  let pool = PROMPTS.en.map((_,i)=>i).filter(i=>!G.usedPrompts.includes(i));
  if(!pool.length){ G.usedPrompts=[]; pool = PROMPTS.en.map((_,i)=>i); }
  G.promptIdx = pick(pool);
  G.usedPrompts.push(G.promptIdx);
  G.judgeIdx = (G.round-1) % G.players.length;
  G.submissions = []; G.winnerIdx = null; G.reaction = "";
  dealHands();
  G.screen = "playing";
  render();
  if(G.judgeIdx === 0){
    /* Player judges: robots submit after a beat. */
    G.screen = "thinking"; render();
    later(()=>{ robotSubmitAll(); G.screen="judging"; render(); }, 1100);
  }
}
/* Robot card choice: favour taste, keep some chaos. */
function robotPickCard(robot, hand){
  const favoured = hand.filter(a => ANSWER_TAGS[a] === robot.taste);
  if(favoured.length && Math.random() < 0.75) return pick(favoured);
  return pick(hand);
}
function robotSubmitAll(){
  G.players.forEach((p,i)=>{
    if(i !== G.judgeIdx && p.isRobot && !G.submissions.some(s=>s.player===i)){
      G.submissions.push({ player:i, answer:robotPickCard(p, G.hands[i]) });
    }
  });
}
function playerPlay(answerIdx){
  G.submissions.push({ player:0, answer:answerIdx });
  G.screen = "thinking"; render();
  later(()=>{
    robotSubmitAll();
    G.screen = "judging"; render();
    const judge = G.players[G.judgeIdx];
    if(judge.isRobot){
      G.reaction = pick(judge.lines.judge[lang]);
      render();
      later(()=>robotJudge(), 1700);
    }
  }, 1000);
}
function robotJudge(){
  const judge = G.players[G.judgeIdx];
  const favoured = G.submissions.filter(s => ANSWER_TAGS[s.answer] === judge.taste);
  const pool = (favoured.length && Math.random() < 0.8) ? favoured : G.submissions;
  finishRound(pick(pool).player);
}
function finishRound(winnerIdx){
  G.winnerIdx = winnerIdx;
  const winner = G.players[winnerIdx];
  winner.score += 1;
  if(winner.isRobot) G.reaction = pick(winner.lines.win[lang]);
  else {
    const loser = pick(G.players.filter(p=>p.isRobot));
    G.reaction = loser.name + ": “" + pick(loser.lines.lose[lang]) + "”";
  }
  if(winner.score >= WIN_SCORE){ G.championIdx = winnerIdx; G.screen = "finished"; }
  else G.screen = "roundEnd";
  render();
}

/* ---------- rendering ---------- */
function avatarImg(p, cls){
  return '<img class="'+(cls||"")+'" src="'+DANCERS[p.avatar % DANCERS.length]+'" alt="">';
}
function scorebar(){
  return '<div class="players">' + G.players.map((p,i)=>
    '<span class="player'+(i===G.judgeIdx?" judge":"")+(i===0?" me":"")+'">' +
    avatarImg(p) + esc(p.name) + (p.isRobot ? " 🤖" : " ⭐") +
    ' <span class="score">'+p.score+'</span></span>'
  ).join("") + "</div>";
}
function promptCard(){
  return '<div class="prompt-card"><span class="tag">'+esc(t().promptTag)+'</span>' +
    esc(PROMPTS[lang][G.promptIdx]) + "</div>";
}
function roundMeta(){
  return '<div class="round-meta"><span>'+esc(t().round)+" "+G.round+'</span><span>'+esc(t().firstTo)+"</span></div>";
}
function reactionHtml(){
  return G.reaction ? '<p class="reaction">💬 '+esc(G.reaction)+"</p>" : "";
}

function render(){
  $("#langEn").classList.toggle("on", lang==="en");
  $("#langPl").classList.toggle("on", lang==="pl");
  document.documentElement.lang = lang;
  $("#footNote").textContent = view === "robot" ? t().foot : gt().foot;
  const hb = $("#headHome");
  if(hb) hb.textContent = "🏠 " + gt().allGames;
  if(view === "home") return renderHome();
  if(view !== "robot") return renderMini();
  const app = $("#app");

  if(!G){
    app.innerHTML = backHtml() +
      '<section class="hero"><div class="trio">' +
      DANCERS.map(d=>'<img src="'+d+'" alt="">').join("") + "</div>" +
      '<p class="edition">✦ Feis Fun Kit · '+esc(t().edition)+' 🤖</p>' +
      "<h1>"+esc(t().title)+"</h1><p>"+esc(t().tagline)+"</p></section>" +
      '<section class="how"><h2>'+esc(t().howTitle)+"</h2><ol>" +
      t().how.map(h=>"<li>"+esc(h)+"</li>").join("") + "</ol></section>" +
      '<section class="panel"><h2>'+esc(t().pickDancer)+"</h2>" +
      '<p class="sub">'+esc(t().pickSub)+"</p>" +
      '<div class="char-grid">' + CHARACTERS.map((c,i)=>
        '<button class="char" type="button" data-c="'+i+'">' + avatarImg(c) +
        "<span>"+esc(c.name)+"</span></button>").join("") + "</div></section>";
    app.querySelectorAll(".char").forEach(b=>b.onclick=()=>{
      G = newGame(CHARACTERS[Number(b.dataset.c)]); render();
    });
    bindBack();
    return;
  }

  if(G.screen==="intro"){
    app.innerHTML =
      '<section class="panel"><h2>🎀 '+esc(t().meetRobots)+"</h2>" +
      '<div class="rivals">' + G.players.slice(1).map(r=>
        '<div class="rival">' + avatarImg(r) + "<div><strong>"+esc(r.name)+" 🤖</strong>" +
        "<p>"+esc(r.trait[lang])+"</p></div></div>").join("") + "</div>" +
      '<p class="status">'+esc(G.players[0].name)+" ⭐ · "+esc(t().firstTo)+"</p>" +
      '<button class="btn mint" id="startBtn" type="button">▶ '+esc(t().start)+"</button>" +
      '<button class="btn ghost" id="backBtn" type="button">'+esc(t().changeDancer)+"</button></section>";
    $("#startBtn").onclick = startRound;
    $("#backBtn").onclick = ()=>{ G=null; render(); };
    return;
  }

  const judge = G.players[G.judgeIdx];
  let html = roundMeta() + promptCard() + scorebar();

  if(G.screen==="playing"){
    html += '<p class="status">'+esc(t().pickCard)+
      '<span class="sub">'+esc(t().pickSub(judge.name))+"</span></p>" +
      '<div class="hand">' + G.hands[0].map(a=>
        '<button class="answer" type="button" data-a="'+a+'">'+esc(ANSWERS[lang][a])+"</button>"
      ).join("") + "</div>";
    app.innerHTML = html;
    app.querySelectorAll(".answer").forEach(b=>b.onclick=()=>playerPlay(Number(b.dataset.a)));
    return;
  }

  if(G.screen==="thinking"){
    html += '<p class="status">🤖 '+esc(t().thinking)+"</p>" +
      '<div class="thinking-row">' + G.players.slice(1).map(r=>avatarImg(r,"bob")).join("") + "</div>";
    app.innerHTML = html;
    return;
  }

  if(G.screen==="judging"){
    const subs = shuffle(G.submissions);
    if(G.judgeIdx===0){
      html += '<p class="status">'+esc(t().youJudge)+
        '<span class="sub">'+esc(t().youJudgeSub)+"</span></p>";
    } else {
      html += '<p class="status">👑 '+esc(t().judgeIs(judge.name))+"</p>" + reactionHtml();
    }
    html += '<div class="hand">' + subs.map(s=>
      '<button class="answer'+(s.player===0?" mine":"")+'" type="button" data-p="'+s.player+'" '+
      (G.judgeIdx===0?"":"disabled")+">" +
      (s.player===0 ? '<span class="mine-tag">'+esc(t().yourCard)+"</span>" : "") +
      esc(ANSWERS[lang][s.answer])+"</button>"
    ).join("") + "</div>";
    app.innerHTML = html;
    if(G.judgeIdx===0) app.querySelectorAll(".answer").forEach(b=>
      b.onclick=()=>finishRound(Number(b.dataset.p)));
    return;
  }

  if(G.screen==="roundEnd" || G.screen==="finished"){
    const winner = G.players[G.winnerIdx];
    const winSub = G.submissions.find(s=>s.player===G.winnerIdx);
    html += '<p class="status">🎉 '+esc(t().winnerIs(winner.name))+"</p>" + reactionHtml() +
      '<div class="hand one"><div class="answer winner">' +
      esc(ANSWERS[lang][winSub.answer]) + "</div></div>";
    if(G.screen==="finished"){
      const champ = G.players[G.championIdx];
      html += '<section class="panel champion"><span class="crown">👑</span>' +
        avatarImg(champ) +
        "<h2>"+esc(G.championIdx===0 ? t().championYou : t().championRobot(champ.name))+"</h2>" +
        '<p class="sub">'+esc(G.championIdx===0 ? t().champSubYou : t().champSubRobot)+"</p>" +
        '<button class="btn mint" id="againBtn" type="button">🔁 '+esc(t().playAgain)+"</button>" +
        '<button class="btn lav" id="shareBtn" type="button">📤 '+esc(t().share)+"</button>" +
        '<button class="btn ghost" id="backBtn" type="button">'+esc(t().changeDancer)+"</button></section>";
    } else {
      html += '<button class="btn mint" id="nextBtn" type="button">▶ '+esc(t().nextRound)+"</button>";
    }
    app.innerHTML = html;
    const nb=$("#nextBtn"); if(nb) nb.onclick=startRound;
    const ab=$("#againBtn"); if(ab) ab.onclick=()=>{
      const character = CHARACTERS.find(c=>c.name===G.players[0].name) || CHARACTERS[0];
      G = newGame(character); startRound();
    };
    const bb=$("#backBtn"); if(bb) bb.onclick=()=>{ clearTimers(); G=null; render(); };
    const sh=$("#shareBtn"); if(sh) sh.onclick=shareGame;
    return;
  }
  app.innerHTML = html;
}
function shareGame(){
  const url = location.origin + location.pathname;
  if(navigator.share) navigator.share({ title:"Recall Me Maybe", text:t().shareText, url }).catch(()=>{});
  else if(navigator.clipboard) navigator.clipboard.writeText(t().shareText+" "+url).then(()=>{
    const b=$("#shareBtn"); if(b) b.textContent="✅ "+t().copied;
  }).catch(()=>{});
}
const headHomeBtn = $("#headHome");
if(headHomeBtn) headHomeBtn.onclick = ()=>{ clearTimers(); view = "home"; M = null; render(); window.scrollTo(0,0); };
$("#langEn").onclick = ()=>{ lang="en"; render(); };
$("#langPl").onclick = ()=>{ lang="pl"; render(); };
render();
