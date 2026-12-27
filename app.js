"use strict";
/* Feis Fun Kit Rooms
   Demo mode (no Supabase config): simulated players on one phone.
   Real mode (config.js with SUPABASE_URL + SUPABASE_ANON_KEY): rooms sync
   through one Supabase table, public.feis_rooms, state stored as JSON.
   No accounts, no personal data: nickname, room code, scores, timestamps. */

const DANCERS = window.FEIS_DANCERS || [];
const WIN_SCORE = 5, HAND_SIZE = 5, MAX_PLAYERS = 8, MIN_PLAYERS = 2;
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no I,L,O,0,1
const BAD_WORDS = ["fuck","shit","bitch","bastard","wanker","kurwa","chuj","pierdol","jebac","jebać","cipa","pizda","nigger","faggot","retard"];

const T = {
  en: {
    title:"Recall Me Maybe", tagline:"The sassy feis card game. Everyone on their own phone, nobody passing anything around.",
    demo:"Demo mode — no Supabase keys yet, so robot dancers are playing with you on this phone. The real rooms switch on when config.js has your keys.",
    nick:"Your nickname", nickPh:"e.g. WigWhisperer", create:"Create a room", join:"Join a room",
    code:"Room code", codePh:"FEIS7", or:"or", foot:"Kid and teenager safe. Nicknames only, no accounts, rooms delete themselves after a few hours.",
    needNick:"Pick a nickname first (2–16 characters).", badNick:"That nickname won't fly at a feis. Try a kinder one.",
    needCode:"Type the room code your friend sent you.", roomFull:"That room is full (8 dancers max).",
    roomGone:"That room doesn't exist, or it has already expired. Check the code and try again.",
    gameStarted:"That game has already started. Ask for a new room.",
    lobby:"Waiting room", shareCode:"Send this code or link to your friends:",
    copyLink:"Copy invite link", copied:"Copied!", players:"Dancers in the room",
    waitingHost:"Waiting for the host to start…", start:"Start the game",
    needMore:"You need at least 2 dancers. Share the code!",
    youAreJudge:"You are the judge this round 👑", judgeIs:n=>n+" is judging this round 👑",
    pickCard:"Pick your funniest card", picked:"Card played! Waiting for the others…",
    judgeWait:"The dancers are choosing their cards…", judgePick:"Pick the funniest answer",
    answersIn:(a,b)=>a+" of "+b+" cards in", round:"Round", firstTo:"First to "+WIN_SCORE+" points wins",
    winnerIs:n=>n+" wins the round! 🎉", nextRound:"Next round", waitingNext:"Waiting for the next round…",
    champion:n=>n+" is the Feis Champion! 🏆", playAgain:"Play again", newRoom:"New room",
    shareResult:"Share result", host:"host", you:"you", bot:"robot",
    promptTag:"Prompt", anon:"Anonymous answers — the judge doesn't know whose is whose.",
    left:"Leave room", expired:"This room has expired. Rooms last a few hours, then they vanish like results sheets.",
    connErr:"Couldn't reach the game server. Check your signal and try again.",
    shareText:(n,s)=>"🏆 "+n+" won our Feis Fun Kit card game "+s+"! Play with us next feis.",
    demoBots:["WigWhisperer","SockGlueQueen","RecallReady","TanTastic"]
  },
  pl: {
    title:"Co by było gdyby… na feisie", tagline:"Zadziorna gra karciana o feisach. Każdy na swoim telefonie, nikt niczego nie podaje z rąk do rąk.",
    demo:"Tryb demo — nie ma jeszcze kluczy Supabase, więc grają z Tobą roboty-tancerki na tym telefonie. Prawdziwe pokoje włączą się, gdy w config.js pojawią się Twoje klucze.",
    nick:"Twój pseudonim", nickPh:"np. KrólowaPeruki", create:"Załóż pokój", join:"Dołącz do pokoju",
    code:"Kod pokoju", codePh:"FEIS7", or:"albo", foot:"Bezpieczne dla dzieci i nastolatków. Tylko pseudonimy, żadnych kont, pokoje same znikają po kilku godzinach.",
    needNick:"Najpierw wybierz pseudonim (2–16 znaków).", badNick:"Taki pseudonim na feisie nie przejdzie. Spróbuj milszego.",
    needCode:"Wpisz kod pokoju, który dostałaś/dostałeś od znajomych.", roomFull:"Ten pokój jest pełny (maks. 8 tancerzy).",
    roomGone:"Taki pokój nie istnieje albo już wygasł. Sprawdź kod i spróbuj jeszcze raz.",
    gameStarted:"Ta gra już się zaczęła. Poproś o nowy pokój.",
    lobby:"Poczekalnia", shareCode:"Wyślij ten kod albo link znajomym:",
    copyLink:"Kopiuj link z zaproszeniem", copied:"Skopiowane!", players:"Tancerze w pokoju",
    waitingHost:"Czekamy, aż gospodarz zacznie grę…", start:"Zacznij grę",
    needMore:"Potrzeba co najmniej 2 tancerzy. Udostępnij kod!",
    youAreJudge:"W tej rundzie Ty jesteś sędzią 👑", judgeIs:n=>n+" jest sędzią w tej rundzie 👑",
    pickCard:"Wybierz swoją najśmieszniejszą kartę", picked:"Karta zagrana! Czekamy na resztę…",
    judgeWait:"Tancerze wybierają swoje karty…", judgePick:"Wybierz najśmieszniejszą odpowiedź",
    answersIn:(a,b)=>"Kart na stole: "+a+" z "+b, round:"Runda", firstTo:"Wygrywa osoba, która pierwsza zdobędzie "+WIN_SCORE+" punktów",
    winnerIs:n=>n+" wygrywa rundę! 🎉", nextRound:"Następna runda", waitingNext:"Czekamy na następną rundę…",
    champion:n=>n+" to Mistrzyni/Mistrz Feisu! 🏆", playAgain:"Zagraj jeszcze raz", newRoom:"Nowy pokój",
    shareResult:"Udostępnij wynik", host:"gospodarz", you:"Ty", bot:"robot",
    promptTag:"Hasło", anon:"Odpowiedzi są anonimowe — sędzia nie wie, czyja jest która.",
    left:"Wyjdź z pokoju", expired:"Ten pokój już wygasł. Pokoje żyją kilka godzin, a potem znikają jak kartki z wynikami.",
    connErr:"Nie udało się połączyć z serwerem gry. Sprawdź zasięg i spróbuj jeszcze raz.",
    shareText:(n,s)=>"🏆 "+n+" wygrał(a) naszą grę karcianą Feis Fun Kit "+s+"! Zagraj z nami na następnym feisie.",
    demoBots:["KrólowaPeruki","KlejDoSkarpet","GotowaNaRecall","OpalonaNaBrąz"]
  }
};

const PROMPTS = {
en:[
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
pl:[
"Prawdziwy powód, dla którego wyniki trwają cztery godziny, to _____.",
"Moja peruka widziała już wszystko. Głównie _____.",
"Nic tak nie mówi „poranek na feisie” jak _____.",
"Sędzia się do mnie uśmiechnął, co na pewno oznacza _____.",
"Wiedziałam, że to będzie długi dzień, gdy _____.",
"Moja tajna broń na scenie to _____.",
"Zapomnij o pucharze. Przyjechałam tu po _____.",
"Najtrudniejsze w tańcu irlandzkim to nie kroki. To _____.",
"Gdyby moja torba taneczna umiała mówić, skarżyłaby się na _____.",
"Trema? Nie znam. Mam za to _____.",
"Lista recall już wisi, a ja czuję _____.",
"Mina mojej nauczycielki, gdy zapomniałam kroku, mówiła _____.",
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
"Przetrwałam feis dzięki _____.",
"Garderoba o 7 rano to właściwie _____.",
"Mój numer startowy trzyma się na nadziei i _____.",
"Babcia myśli, że taniec irlandzki to po prostu _____.",
"Moja mina podczas treble reela to _____.",
"Ktoś przyniósł na feis _____ i szczerze mówiąc, geniusz.",
"Moja strategia startowa to 10% treningu i 90% _____.",
"Długopis sędziego przestał się ruszać. To oznacza _____.",
"Oddałabym medal za _____.",
"Przyjaźnie z feisów buduje się na _____.",
"Prawdziwe mistrzostwa to przetrwanie _____.",
"Moje skarpetki mają więcej kleju niż _____.",
"Gdy w końcu trafię ten klik, to _____.",
"Hotelowe śniadanie przed wielkimi zawodami to _____.",
"Nikt mnie nie ostrzegł przed _____.",
"Moja nauczycielka tańca wypatrzy _____ z odległości trzech hal.",
"A nagrodę za najbardziej dramatyczny moment feisu dostaje _____.",
"Najlepsza część całego dnia to _____."
]};

const ANSWERS = {
en:[
"a wig bigger than the child wearing it","sock glue in places sock glue should never be",
"results that arrive sometime next week","a dad asleep upright, still holding coffee",
"tan on a white dress, five minutes before stage","the 5am alarm that started it all",
"a smile held so long my cheeks filed a complaint","the recall list and pure panic",
"hard shoes that sound like a hailstorm","a teacher counting with her whole soul",
"the car park changing room experience","emergency bobby pins, always emergency bobby pins",
"a number card pinned through three layers of hope","the front-row mum filming like it's the Olympics",
"a treble reel at double speed","glitter. So much glitter.",
"the smell of hairspray and ambition","a medal the size of a dinner plate",
"socks that have seen things","the judge's mysterious little nod",
"a wig emergency in the toilets","breakfast eaten in a moving car",
"the feis hall heating, set to tropical","a costume worth more than the family car",
"clicks that almost happened","the longest four hours in Ireland",
"a grandma who claps on the wrong beat, proudly","stage makeup applied by headlamp",
"the dressing room floor, a sea of dance bags","pure, sparkling confidence",
"a lost shoe found in someone else's bag","the adjudicator writing a novel about my reel",
"a smile that says I definitely practised","warm-up jumps in a hotel corridor",
"the tan tent queue of destiny","a trophy taller than the dancer",
"mum's emergency kit: plasters, pins, snacks, courage","the music starting before I was ready",
"a wig that has its own postcode","tears, then a medal, then chips",
"the 6am service station stop","a champion's walk to the chip van",
"sock glue on my fingers, my dress, my soul","the results announcer building suspense like a film trailer",
"a practice skirt with main-character energy","my teacher mouthing the counts from the side",
"the hall that echoes every single click","a medal ceremony longer than the dancing",
"pure luck and a very good wig","the friend who fixes your number without being asked",
"a nap between dances, in full costume","the smell of fake tan and victory",
"an Irish dance mum with a spreadsheet","the step I practised 400 times and still invented live",
"a curl that escaped and chose freedom","the applause from my whole school",
"a feis bag packed like a survival kit","the judge who has seen my reel in her dreams",
"breakfast, second breakfast, and feis snacks","a hard shoe buckle with a mind of its own",
"the car journey home, asleep in the wig","a photo where everyone blinked except me",
"the champion of the waiting game","glue, glitter, and sheer determination",
"a teacher's raised eyebrow of doom","the moment the music stopped and I kept going",
"a dress that sparkles from space","the queue for the toilets at results time",
"my lucky socks, unwashed since the last feis","a recall I did not see coming",
"the whole hall gasping at one click","a mum who packed for every possible emergency",
"the smell of chips at exactly the wrong moment","a wig stand that travels better than I do",
"pure joy in a pink skirt","the results sheet everyone photographs at once",
"a dance friend who shares her hairspray","the long drive home with a medal on the dashboard",
"confidence borrowed from my teacher","the best four hours of my week, honestly"
],
pl:[
"peruka większa niż dziecko, które ją nosi","klej do skarpet w miejscach, gdzie klej nigdy nie powinien być",
"wyniki, które przyjdą jakoś w przyszłym tygodniu","tata śpiący na siedząco, wciąż z kawą w ręku",
"samoopalacz na białej sukience, pięć minut przed sceną","budzik o 5 rano, od którego wszystko się zaczęło",
"uśmiech trzymany tak długo, że policzki złożyły skargę","lista recall i czysta panika",
"twarde buty brzmiące jak gradobicie","nauczycielka licząca całą duszą",
"przebieranie się na parkingu","awaryjne wsuwki, zawsze awaryjne wsuwki",
"numer startowy przypięty przez trzy warstwy nadziei","mama z pierwszego rzędu filmująca jak olimpiadę",
"treble reel w podwójnym tempie","brokat. Tyle brokatu.",
"zapach lakieru do włosów i ambicji","medal wielkości talerza obiadowego",
"skarpetki, które widziały już wszystko","tajemnicze małe kiwnięcie sędziego",
"awaria peruki w toalecie","śniadanie zjedzone w jadącym samochodzie",
"ogrzewanie hali ustawione na tropiki","strój droższy niż rodzinny samochód",
"kliki, które prawie się udały","najdłuższe cztery godziny w Irlandii",
"babcia klaszcząca dumnie nie w rytm","makijaż sceniczny robiony przy latarce",
"podłoga garderoby, morze toreb tanecznych","czysta, błyszcząca pewność siebie",
"zagubiony but znaleziony w cudzej torbie","sędzia piszący powieść o moim reelu",
"uśmiech mówiący: na pewno ćwiczyłam","rozgrzewkowe skoki na hotelowym korytarzu",
"kolejka do namiotu z opalaniem, kolejka przeznaczenia","puchar wyższy niż tancerka",
"zestaw ratunkowy mamy: plastry, agrafki, przekąski, odwaga","muzyka, która zaczęła się, zanim byłam gotowa",
"peruka z własnym kodem pocztowym","łzy, potem medal, potem frytki",
"postój na stacji benzynowej o 6 rano","marsz mistrzyni do budki z frytkami",
"klej do skarpet na palcach, sukience i duszy","konferansjer budujący napięcie jak zwiastun filmu",
"spódnica treningowa z energią głównej bohaterki","nauczycielka odliczająca bezgłośnie z boku",
"hala, w której słychać każdy klik","ceremonia medalowa dłuższa niż samo tańczenie",
"czyste szczęście i bardzo dobra peruka","przyjaciółka, która poprawia Ci numer bez pytania",
"drzemka między tańcami, w pełnym stroju","zapach samoopalacza i zwycięstwa",
"mama tancerki z arkuszem kalkulacyjnym","krok ćwiczony 400 razy, a i tak wymyślony na żywo",
"loczek, który uciekł i wybrał wolność","oklaski całej mojej szkoły",
"torba na feis spakowana jak zestaw przetrwania","sędzia, który widzi mój reel w snach",
"śniadanie, drugie śniadanie i przekąski feisowe","klamra twardego buta z własnym zdaniem",
"powrót samochodem do domu, sen w peruce","zdjęcie, na którym wszyscy mrugnęli, tylko nie ja",
"mistrzyni czekania","klej, brokat i czysta determinacja",
"uniesiona brew nauczycielki, brew zagłady","moment, gdy muzyka stanęła, a ja tańczyłam dalej",
"sukienka błyszcząca z kosmosu","kolejka do toalety w czasie wyników",
"moje szczęśliwe skarpetki, nieprane od ostatniego feisu","recall, którego się nie spodziewałam",
"cała hala wstrzymująca oddech przy jednym kliku","mama spakowana na każdą możliwą awarię",
"zapach frytek w najgorszym możliwym momencie","stojak na perukę, który podróżuje lepiej niż ja",
"czysta radość w różowej spódnicy","kartka z wynikami, którą wszyscy fotografują naraz",
"koleżanka z tańca pożyczająca lakier do włosów","długa droga do domu z medalem na desce rozdzielczej",
"pewność siebie pożyczona od nauczycielki","najlepsze cztery godziny mojego tygodnia, szczerze"
]};

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "p"+Date.now()+Math.random().toString(16).slice(2));
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const makeCode = () => "FEIS" + CODE_CHARS[Math.floor(Math.random()*CODE_CHARS.length)] + CODE_CHARS[Math.floor(Math.random()*CODE_CHARS.length)];
function validNick(n){
  n = (n||"").trim();
  if(n.length<2 || n.length>16) return null;
  const low = n.toLowerCase().replace(/[^a-zà-ž0-9]/gi,"");
  if(BAD_WORDS.some(w=>low.includes(w))) return "bad";
  if(/https?:|www\.|@/.test(n)) return "bad";
  return n;
}
const cfg = window.FEIS_CONFIG || {};
const REAL = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.includes("YOUR-") && !cfg.SUPABASE_ANON_KEY.includes("YOUR-") &&
  window.supabase);
const sb = REAL ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

let lang = localStorage.getItem("feis-lang") || ((navigator.language||"en").startsWith("pl") ? "pl" : "en");
if(!T[lang]) lang = "en";
const t = () => T[lang];
let me = { id: localStorage.getItem("feis-player-id") || uid(), nick: localStorage.getItem("feis-nick") || "" };
localStorage.setItem("feis-player-id", me.id);
let S = null;          // room state
let channel = null, pollTimer = null, botTimers = [];
let errorMsg = "";

function newState(code, hostNick){
  return { code, status:"lobby", round:0, promptIdx:-1, judgeId:null,
    players:[{id:me.id, nick:hostNick, score:0, host:true}],
    hands:{}, submissions:{}, winnerId:null, winningAnswer:null, championId:null,
    usedPrompts:[], createdAt:Date.now() };
}
function dealHands(state){
  const deck = shuffle(ANSWERS.en.map((_,i)=>i));
  state.hands = {};
  state.players.forEach((p,i)=>{ state.hands[p.id] = deck.slice(i*HAND_SIZE,(i+1)*HAND_SIZE); });
}
function startRound(state){
  state.round += 1;
  let pool = PROMPTS.en.map((_,i)=>i).filter(i=>!state.usedPrompts.includes(i));
  if(!pool.length){ state.usedPrompts=[]; pool = PROMPTS.en.map((_,i)=>i); }
  state.promptIdx = pool[Math.floor(Math.random()*pool.length)];
  state.usedPrompts.push(state.promptIdx);
  const judgeIdx = (state.round-1) % state.players.length;
  state.judgeId = state.players[judgeIdx].id;
  state.submissions = {}; state.winnerId = null; state.winningAnswer = null;
  dealHands(state);
  state.status = "playing";
}
function maybeJudging(state){
  const need = state.players.filter(p=>p.id!==state.judgeId).length;
  if(Object.keys(state.submissions).length >= need) state.status = "judging";
}
function pickWinner(state, playerId){
  state.winnerId = playerId;
  state.winningAnswer = state.submissions[playerId];
  const w = state.players.find(p=>p.id===playerId);
  if(w) w.score += 1;
  if(w && w.score >= WIN_SCORE){ state.championId = playerId; state.status = "finished"; }
  else state.status = "roundEnd";
}

/* ---------- persistence ---------- */
async function save(){
  if(!S) return;
  if(!REAL){ scheduleBots(); render(); return; }
  const { error } = await sb.from("feis_rooms")
    .update({ state:S, status:S.status, updated_at:new Date().toISOString() })
    .eq("code", S.code);
  if(error){ errorMsg = t().connErr; }
  render();
}
async function fetchRoom(code){
  const { data, error } = await sb.from("feis_rooms").select("*").eq("code",code).maybeSingle();
  if(error) throw error;
  return data;
}
function subscribe(code){
  if(!REAL) return;
  if(channel) sb.removeChannel(channel);
  channel = sb.channel("room-"+code)
    .on("postgres_changes",{event:"UPDATE",schema:"public",table:"feis_rooms",filter:"code=eq."+code},
      payload=>{ if(payload.new && payload.new.state){ S = payload.new.state; render(); } })
    .subscribe();
  clearInterval(pollTimer);
  pollTimer = setInterval(async()=>{ // polling fallback, patchy hall signal
    try{ const row = await fetchRoom(code); if(row && row.state){ S=row.state; render(); } }catch(e){}
  }, 3000);
}

/* ---------- demo bots ---------- */
function scheduleBots(){
  if(REAL || !S) return;
  botTimers.forEach(clearTimeout); botTimers = [];
  const bots = S.players.filter(p=>p.bot);
  if(S.status==="playing"){
    bots.filter(b=>b.id!==S.judgeId && S.submissions[b.id]===undefined).forEach((b,i)=>{
      botTimers.push(setTimeout(()=>{
        if(!S || S.status!=="playing") return;
        const hand = S.hands[b.id]||[];
        S.submissions[b.id] = hand[Math.floor(Math.random()*hand.length)];
        maybeJudging(S); scheduleBots(); render();
      }, 900 + i*1100));
    });
    if(S.judgeId && bots.some(b=>b.id===S.judgeId)) { /* judge bot waits for submissions */ }
  }
  if(S.status==="judging" && bots.some(b=>b.id===S.judgeId)){
    botTimers.push(setTimeout(()=>{
      if(!S || S.status!=="judging") return;
      const ids = Object.keys(S.submissions);
      pickWinner(S, ids[Math.floor(Math.random()*ids.length)]);
      render();
    }, 1600));
  }
}

/* ---------- actions ---------- */
async function createRoom(){
  const nick = readNick(); if(!nick) return;
  me.nick = nick; localStorage.setItem("feis-nick", nick);
  errorMsg = "";
  if(!REAL){
    S = newState(makeCode(), nick);
    t().demoBots.slice(0,3).forEach((n,i)=>S.players.push({id:"bot"+i, nick:n, score:0, bot:true}));
    render(); return;
  }
  for(let attempt=0; attempt<5; attempt++){
    const code = makeCode();
    const state = newState(code, nick);
    const { error } = await sb.from("feis_rooms").insert({ code, status:"lobby", state });
    if(!error){ S = state; subscribe(code); history.replaceState(null,"","?room="+code); render(); return; }
    if(error.code !== "23505"){ errorMsg = t().connErr; render(); return; }
  }
  errorMsg = t().connErr; render();
}
async function joinRoom(codeArg){
  const nick = readNick(); if(!nick) return;
  const code = (codeArg || ($("#code") ? $("#code").value : "") || "").trim().toUpperCase();
  if(!code){ errorMsg = t().needCode; render(); return; }
  me.nick = nick; localStorage.setItem("feis-nick", nick);
  errorMsg = "";
  if(!REAL){
    S = newState(code, t().demoBots[0]);
    S.players[0].id = "bot0"; S.players[0].bot = true;
    S.players.push({id:me.id, nick, score:0});
    t().demoBots.slice(1,3).forEach((n,i)=>S.players.push({id:"bot"+(i+1), nick:n, score:0, bot:true}));
    render(); return;
  }
  try{
    const row = await fetchRoom(code);
    if(!row){ errorMsg = t().roomGone; render(); return; }
    if(row.expires_at && new Date(row.expires_at) < new Date()){ errorMsg = t().expired; render(); return; }
    S = row.state;
    if(!S.players.some(p=>p.id===me.id)){
      if(S.status!=="lobby"){ errorMsg = t().gameStarted; S=null; render(); return; }
      if(S.players.length>=MAX_PLAYERS){ errorMsg = t().roomFull; S=null; render(); return; }
      S.players.push({id:me.id, nick, score:0});
      await save();
    }
    subscribe(code); history.replaceState(null,"","?room="+code); render();
  }catch(e){ errorMsg = t().connErr; S=null; render(); }
}
function readNick(){
  const el = $("#nick");
  const raw = el ? el.value : me.nick;
  const v = validNick(raw);
  if(v==="bad"){ errorMsg = t().badNick; render(); return null; }
  if(!v){ errorMsg = t().needNick; render(); return null; }
  return v;
}
const isHost = () => S && S.players.some(p=>p.id===me.id && p.host);
const playerById = id => S.players.find(p=>p.id===id);

async function act(fn){ fn(S); await save(); }

/* ---------- rendering ---------- */
function dancerFor(i){ return DANCERS[i % DANCERS.length]; }
function playersHtml(showScores){
  return '<div class="players">' + S.players.map((p,i)=>
    '<span class="player'+(p.id===S.judgeId?" judge":"")+(p.id===me.id?" me":"")+'">' +
    '<img src="'+dancerFor(i)+'" alt="">' + esc(p.nick) +
    (p.host ? " ⭐" : "") + (p.bot ? " 🤖" : "") +
    (showScores ? ' <span class="score">'+p.score+'</span>' : "") + "</span>"
  ).join("") + "</div>";
}
function inviteHtml(){
  const link = location.origin + location.pathname + "?room=" + S.code;
  return '<div class="room-code">'+esc(S.code)+'</div>' +
    '<div class="invite"><canvas id="qr" width="180" height="180" aria-label="QR code"></canvas>' +
    '<div class="link">'+esc(link)+'</div>' +
    '<button class="btn small lav" id="copyBtn" type="button">'+t().copyLink+'</button></div>';
}
function drawQr(){
  const el = $("#qr"); if(!el || !window.QRCode) { if(el) el.remove(); return; }
  const link = location.origin + location.pathname + "?room=" + S.code;
  window.QRCode.toCanvas(el, link, {width:180, margin:1, color:{dark:"#3a2b4f", light:"#ffffff"}}, ()=>{});
}
function render(){
  $("#langEn").classList.toggle("on", lang==="en");
  $("#langPl").classList.toggle("on", lang==="pl");
  document.documentElement.lang = lang;
  $("#footNote").textContent = t().foot;
  const app = $("#app");
  const err = errorMsg ? '<div class="error">'+esc(errorMsg)+'</div>' : "";
  const demo = !REAL ? '<div class="demo-banner">🤖 '+esc(t().demo)+'</div>' : "";

  if(!S){
    const prefill = new URLSearchParams(location.search).get("room") || "";
    app.innerHTML =
      '<section class="hero"><div class="trio">' +
      DANCERS.map(d=>'<img src="'+d+'" alt="">').join("") + "</div>" +
      "<h1>"+esc(t().title)+"</h1><p>"+esc(t().tagline)+"</p></section>" + demo + err +
      '<section class="panel"><label for="nick">'+esc(t().nick)+'</label>' +
      '<input type="text" id="nick" maxlength="16" autocomplete="off" placeholder="'+esc(t().nickPh)+'" value="'+esc(me.nick)+'">' +
      '<button class="btn" id="createBtn" type="button">✨ '+esc(t().create)+'</button>' +
      '<div class="or">'+esc(t().or)+'</div>' +
      '<label for="code">'+esc(t().code)+'</label>' +
      '<input type="text" id="code" class="code-input" maxlength="8" autocomplete="off" placeholder="'+esc(t().codePh)+'" value="'+esc(prefill.toUpperCase())+'">' +
      '<button class="btn lav" id="joinBtn" type="button">💃 '+esc(t().join)+'</button></section>';
    $("#createBtn").onclick = createRoom;
    $("#joinBtn").onclick = () => joinRoom();
    return;
  }

  const judge = playerById(S.judgeId);
  const iAmJudge = S.judgeId === me.id;
  let html = demo + err;

  if(S.status==="lobby"){
    html += '<section class="panel"><h2>🎀 '+esc(t().lobby)+'</h2><p>'+esc(t().shareCode)+'</p>' +
      inviteHtml() + "<h2>"+esc(t().players)+" ("+S.players.length+"/"+MAX_PLAYERS+")</h2>" +
      playersHtml(false) +
      (isHost() || !REAL
        ? '<button class="btn mint" id="startBtn" type="button" '+(S.players.length<MIN_PLAYERS?"disabled":"")+'>▶ '+esc(t().start)+'</button>' +
          (S.players.length<MIN_PLAYERS ? '<p class="tiny">'+esc(t().needMore)+'</p>' : "")
        : '<p class="status">'+esc(t().waitingHost)+'</p>') +
      '<button class="btn ghost" id="leaveBtn" type="button">'+esc(t().left)+'</button></section>';
    app.innerHTML = html; drawQr();
    const sb2 = $("#startBtn"); if(sb2) sb2.onclick = () => act(s=>startRound(s));
    $("#copyBtn").onclick = copyInvite;
    $("#leaveBtn").onclick = leave;
    return;
  }

  const prompt = PROMPTS[lang][S.promptIdx] || "";
  const meta = '<div class="round-meta"><span>'+esc(t().round)+" "+S.round+'</span><span>'+esc(t().firstTo)+'</span></div>';
  const promptHtml = '<div class="prompt-card"><span class="tag">'+esc(t().promptTag)+'</span>'+esc(prompt)+'</div>';
  const scores = '<div class="scorebar">'+playersHtml(true)+'</div>';

  if(S.status==="playing"){
    const need = S.players.filter(p=>p.id!==S.judgeId).length;
    const got = Object.keys(S.submissions).length;
    html += meta + promptHtml + scores;
    if(iAmJudge){
      html += '<p class="status">👑 '+esc(t().youAreJudge)+'<span class="sub">'+esc(t().judgeWait)+" "+esc(t().answersIn(got,need))+'</span></p>' +
        '<img class="waiting-dancer" src="'+dancerFor(S.round)+'" alt="">';
    } else if(S.submissions[me.id]!==undefined){
      html += '<p class="status">✅ '+esc(t().picked)+'<span class="sub">'+esc(t().judgeIs(judge?judge.nick:""))+" · "+esc(t().answersIn(got,need))+'</span></p>' +
        '<img class="waiting-dancer" src="'+dancerFor(S.round+1)+'" alt="">';
    } else {
      const hand = S.hands[me.id] || [];
      html += '<p class="status">'+esc(t().pickCard)+'<span class="sub">'+esc(t().judgeIs(judge?judge.nick:""))+'</span></p>' +
        '<div class="hand">' + hand.map(a=>'<button class="answer" type="button" data-a="'+a+'">'+esc(ANSWERS[lang][a])+'</button>').join("") + "</div>";
    }
    app.innerHTML = html;
    app.querySelectorAll(".answer").forEach(b=>b.onclick=()=>act(s=>{
      s.submissions[me.id] = Number(b.dataset.a); maybeJudging(s);
    }));
    return;
  }

  if(S.status==="judging"){
    const subs = shuffle(Object.entries(S.submissions));
    html += meta + promptHtml + scores;
    html += '<p class="status">'+(iAmJudge ? "👑 "+esc(t().judgePick) : esc(t().judgeIs(judge?judge.nick:"")))+
      '<span class="sub">'+esc(t().anon)+'</span></p>';
    html += '<div class="hand">' + subs.map(([pid,a])=>
      '<button class="answer" type="button" data-p="'+esc(pid)+'" '+(iAmJudge?"":"disabled")+'>'+esc(ANSWERS[lang][a])+'</button>'
    ).join("") + "</div>";
    app.innerHTML = html;
    if(iAmJudge) app.querySelectorAll(".answer").forEach(b=>b.onclick=()=>act(s=>pickWinner(s,b.dataset.p)));
    return;
  }

  if(S.status==="roundEnd" || S.status==="finished"){
    const winner = playerById(S.winnerId);
    const champ = S.championId ? playerById(S.championId) : null;
    html += meta + promptHtml + scores;
    if(champ){
      const ci = S.players.indexOf(champ);
      html += '<section class="panel champion"><span class="crown">👑</span>' +
        '<img src="'+dancerFor(ci)+'" alt=""><h2>'+esc(t().champion(champ.nick))+'</h2>' +
        '<div class="share-row"><button class="btn lav" id="shareBtn" type="button">📤 '+esc(t().shareResult)+'</button></div>' +
        (isHost()||!REAL ? '<button class="btn mint" id="againBtn" type="button">🔁 '+esc(t().playAgain)+'</button>' : "") +
        '<button class="btn ghost" id="leaveBtn" type="button">'+esc(t().newRoom)+'</button></section>';
    } else {
      html += '<p class="status">🎉 '+esc(t().winnerIs(winner?winner.nick:""))+'</p>' +
        '<div class="hand"><div class="answer winner">'+esc(ANSWERS[lang][S.winningAnswer])+'</div></div>' +
        (isHost()||!REAL
          ? '<button class="btn mint" id="nextBtn" type="button">▶ '+esc(t().nextRound)+'</button>'
          : '<p class="status">'+esc(t().waitingNext)+'</p>');
    }
    app.innerHTML = html;
    const nb=$("#nextBtn"); if(nb) nb.onclick=()=>act(s=>startRound(s));
    const ab=$("#againBtn"); if(ab) ab.onclick=()=>act(s=>{ s.players.forEach(p=>p.score=0); s.round=0; s.championId=null; s.usedPrompts=[]; startRound(s); });
    const lb=$("#leaveBtn"); if(lb) lb.onclick=leave;
    const sh=$("#shareBtn"); if(sh) sh.onclick=shareResult;
    return;
  }
  app.innerHTML = html;
}
function copyInvite(){
  const link = location.origin + location.pathname + "?room=" + S.code;
  const done = ()=>{ const b=$("#copyBtn"); if(b) b.textContent = "✅ "+t().copied; };
  if(navigator.clipboard) navigator.clipboard.writeText(link).then(done).catch(()=>prompt(t().copyLink, link));
  else prompt(t().copyLink, link);
}
function shareResult(){
  const champ = playerById(S.championId);
  const scores = S.players.map(p=>p.nick+" "+p.score).join(", ");
  const text = t().shareText(champ?champ.nick:"", "("+scores+")");
  if(navigator.share) navigator.share({title:"Feis Fun Kit", text}).catch(()=>{});
  else if(navigator.clipboard) navigator.clipboard.writeText(text);
}
function leave(){
  S = null; errorMsg = "";
  botTimers.forEach(clearTimeout);
  clearInterval(pollTimer);
  if(channel && sb) sb.removeChannel(channel);
  history.replaceState(null,"",location.pathname);
  render();
}
$("#langEn").onclick = ()=>{ lang="en"; localStorage.setItem("feis-lang",lang); render(); };
$("#langPl").onclick = ()=>{ lang="pl"; localStorage.setItem("feis-lang",lang); render(); };
render();
