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
  ["Number {n} has been sprinkled with courage and a tiny bit of glitter.","Numer {n} został posypany odwagą i odrobiną brokatu."],
  ["The Feis Fairy has polished number {n} until it sparkles. Shine on.","Wróżka Feisu wypolerowała numer {n} na błysk. Błyszcz dalej."],
  ["Number {n}: officially brave, unofficially fabulous.","Numer {n}: oficjalnie odważny, nieoficjalnie fantastyczny."],
  ["A small cloud of luck now follows number {n} around the hall.","Mała chmurka szczęścia chodzi teraz za numerem {n} po hali."],
  ["Number {n} has been blessed with steady feet and a happy heart.","Numer {n} otrzymał błogosławieństwo pewnych stóp i szczęśliwego serca."],
  ["The Feis Fairy whispers: number {n}, you have got this.","Wróżka Feisu szepcze: numerze {n}, dasz radę."],
  ["Number {n} is now powered by courage, kindness and snacks.","Numer {n} działa teraz na odwagę, życzliwość i przekąski."],
  ["Sparkles deployed around number {n}. Wig security: excellent.","Brokat rozmieszczony wokół numeru {n}. Bezpieczeństwo peruki: znakomite."],
  ["Number {n} has received one (1) extra dose of stage sparkle.","Numer {n} otrzymał jedną (1) dodatkową dawkę scenicznego błysku."],
  ["The Feis Fairy has tied number {n}'s laces with invisible courage.","Wróżka Feisu zawiązała sznurówki numeru {n} niewidzialną odwagą."],
  ["Number {n}: calm mind, clicky feet, champion smile.","Numer {n}: spokojna głowa, klikające stopy, uśmiech mistrza."],
  ["A gentle breeze of confidence now surrounds number {n}.","Delikatny wietrzyk pewności siebie otacza teraz numer {n}."],
  ["Number {n} has been sprinkled with patience for the results wait.","Numer {n} został posypany cierpliwością na czas oczekiwania na wyniki."],
  ["The Feis Fairy rates number {n}: ten out of ten for bravery.","Wróżka Feisu ocenia numer {n}: dziesięć na dziesięć za odwagę."],
  ["Number {n} carries a pocketful of courage today. Use freely.","Numer {n} ma dziś kieszeń pełną odwagi. Używaj śmiało."],
  ["Blessed and ready: number {n}, go and enjoy your dance.","Pobłogosławiony i gotowy: numerze {n}, idź i ciesz się tańcem."]
];
const RITUALS = [
  ["Tiny ritual: three deep breaths and one secret smile.","Mały rytuał: trzy głębokie oddechy i jeden sekretny uśmiech."],
  ["Tiny ritual: wiggle your toes inside your shoes, twice.","Mały rytuał: poruszaj palcami w butach, dwa razy."],
  ["Tiny ritual: think of your favourite snack. Smile. Done.","Mały rytuał: pomyśl o ulubionej przekąsce. Uśmiechnij się. Gotowe."],
  ["Tiny ritual: stand tall like a trophy for five seconds.","Mały rytuał: stań prosto jak puchar przez pięć sekund."],
  ["Tiny ritual: whisper “I can do this” to your number card.","Mały rytuał: szepnij „dam radę” do swojego numeru startowego."],
  ["Tiny ritual: one happy hop, wherever you are standing.","Mały rytuał: jeden wesoły podskok, gdziekolwiek stoisz."],
  ["Tiny ritual: shake the nerves out of your hands like glitter.","Mały rytuał: strząśnij tremę z rąk jak brokat."],
  ["Tiny ritual: picture your happiest dance moment. Keep it close.","Mały rytuał: przypomnij sobie najszczęśliwszy moment taneczny. Trzymaj go blisko."]
];
const BLESS_T = {
  en:{ title:"Bless Your Number", sub:"The Feis Fairy blesses competitor numbers. Type yours, get courage.",
    label:"Your competitor number", btn:"✨ Bless my number", again:"Bless again",
    err:"Type your number first, digits only, like 247.",
    shareText:"The Feis Fairy blessed my number at the Feis Fun Kit. Waiting for results just got a lot more fun!" },
  pl:{ title:"Pobłogosław numer", sub:"Wróżka Feisu błogosławie numery startowe. Wpisz swój i zgarnij odwagę.",
    label:"Twój numer startowy", btn:"✨ Pobłogosław mój numer", again:"Pobłogosław jeszcze raz",
    err:"Najpierw wpisz swój numer, same cyfry, na przykład 247.",
    shareText:"Wróżka Feisu pobłogosławiła mój numer w Feis Fun Kit. Czekanie na wyniki właśnie stało się o wiele fajniejsze!" }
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
    html += '<div class="bless-card"><span class="bless-num">'+esc(M.num)+"</span>" +
      "<p>"+esc(blessing)+"</p><p class=\"ritual\">"+esc(ritual)+"</p></div>" +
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
