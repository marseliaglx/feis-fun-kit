"use strict";
/* Feis Fun Kit — the other five games + home menu.
   Entirely client-side, memory only: no accounts, no server, no storage,
   no tracking, no personal data. The only input anywhere is the
   competitor number in Bless Your Number (digits only, never stored).
   English only. */

const L = v => Array.isArray(v) ? v[0] : v;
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
    heroLine:"You have done the brave part. Now breathe, smile, and play for a minute while the results take their sweet time.",
    pick:"Pick a game, superstar. No sign-up, no typing your name, just tap and play.",
    cheer:["Brave feet, happy heart. You belong here.","Kind dancers shine the brightest.","One breath, one smile, one little game."],
    allGames:"All games", back:"← All games",
    share:"Share", copy:"Copy", save:"Save card", copied:"Copied!",
    again:"Play again", newCard:"New card", next:"Next",
    foot:"Made with love for dancers and the people who cheer for them. Safe by design: no accounts, no chat, nothing collected. Just games, courage and sparkle." }
};
const gt = () => GT[lang];

const MENU = [
  { id:"robot", emoji:"🤖", tone:"pink", time:"⏱ 3 minutes", title:"Recall Me Maybe",
    blurb:"Out-funny three robot dancers. First to 5 is champion!" },
  { id:"bless", emoji:"✨", tone:"butter", time:"⏱ 30 seconds", title:"Bless Your Number",
    blurb:"A pocketful of courage from the Feis Fairy, just for your number." },
  { id:"wyr", emoji:"🤔", tone:"lav", time:"⏱ 1 minute", title:"Would You Rather",
    blurb:"Ten impossible feis choices. Trust your gut, giggle, repeat." },
  { id:"bingo", emoji:"🎯", tone:"mint", time:"⏱ All day", title:"Feis Bingo",
    blurb:"Spot the hall classics, tap them off, shout bingo!" },
  { id:"daily", emoji:"🃏", tone:"sky", time:"⏱ 1 minute", title:"Daily Card Prompt",
    blurb:"Today's prompt, your funniest answer. A tiny daily win." },
  { id:"mum", emoji:"💐", tone:"peach", time:"⏱ 1 minute", title:"Which Feis Mum Are You?",
    blurb:"Six questions, one very accurate, very loving result." }
];

/* ---------- Bless Your Number: number only, no name, no category ---------- */
const BLESSINGS = [
  "Number {n}, the Feis Fairy has sprinkled a little courage over your shoes. If your tummy feels fluttery, that just means you care, and caring is a lovely thing. Breathe in the music, lift your chin, and let your feet tell the story they have practised so many times. Whatever happens, you belong on that stage.",
  "Dear number {n}, your steps are already inside you, tucked safely in your feet. You do not have to be perfect, you only have to dance with your whole heart. Smile like the music is your friend, because it is. Someone who loves you is already so proud.",
  "Number {n} has been blessed with a calm mind and a brave, happy heart. When the music starts, listen for the first beat and let it carry you. If a step wobbles, keep smiling and keep going, dancers do that all the time. One wobbly moment never tells the whole story.",
  "The Feis Fairy has polished number {n} with sparkle and kindness. Before you dance, look around at your dance friends and remember you are all in this together. Cheer for them, and let their cheers fill you up too. Kind dancers shine the brightest of all.",
  "Number {n}, those heavy shoes may feel big, but your courage is bigger. Every click you make is a little drumbeat saying, I am here, I can do this. Stand tall, shoulders down, heart open. The stage is lucky to have you today.",
  "A soft cloud of calm now floats around number {n}. Waiting for results can feel very long, so fill the wait with snacks, giggles and being proud of dancing at all. You were brave enough to get up there, and that matters. Rest now, brave dancer, you have earned it.",
  "Number {n}, the Fairy has tucked a tiny star into your wig for luck. Not luck that promises anything, just the warm kind that reminds you to believe in yourself. Dance for the joy of the music, for the friend beside you, for the little dancer you used to be. That joy is the real sparkle.",
  "Blessed be number {n}, with steady feet and a smile that reaches your eyes. The adjudicator is just a person who loves dancing, so dance like you are sharing something you love. Your best is always enough for today. And today, your best is going to be beautiful to watch.",
  "Number {n}, if nerves arrive, thank them politely and dance anyway. Nerves mean your heart is awake and ready. Think of your favourite step, the one that makes you grin, and let that feeling lead. You have practised, you have prepared, and now you get to enjoy it.",
  "The Feis Fairy wraps number {n} in a hug made of courage and glitter. Backstage, be the dancer who smiles at someone new, because a friendly face can save a whole day. Then step out and shine in your own way. There is only one dancer exactly like you, and that is your superpower.",
  "Number {n} is blessed with music in the feet and sunshine in the heart. When you hear your tune, imagine it is a path of light and you are skipping along it. Turn, leap, click, smile. Every dance is a small celebration, and you are invited.",
  "Dear number {n}, remember how far you have come since your very first class. All those practices, all that trying again, brought you here. Be proud of the dancer you are becoming. Today is one more happy page in your story.",
  "Number {n}, may your laces stay tied, your socks stay up and your smile stay easy. May you remember every step, and forgive yourself kindly if one goes wandering. Dancers are not robots, and that is wonderful. A real, joyful dance beats a perfect one every time.",
  "The Fairy has sprinkled patience over number {n} for the long results wait. While you wait, celebrate your friends, hug your family and enjoy being part of this sparkly day. Results are only one small part of a feis. The dancing, the friends and the chips are the rest, and they are already yours.",
  "Number {n}, stand like you mean it and smile like you love it, because you do. Your teacher believes in you, your family believes in you, and now the Fairy is adding a little extra belief on top. Take a deep breath and go and show them your dance. We are all cheering, quietly and loudly at once.",
  "A blessing for number {n}: brave before the music, joyful during it, and proud afterwards, whatever the results sheet says. You danced, and dancing takes courage that not everyone has. Keep that proud feeling safe in your heart. It belongs to you and nobody can take it away.",
  "Number {n}, imagine your courage as a warm light in your chest. With every breath it glows a little brighter, from your heart right down to your toes. When your number is called, carry that light onto the stage. Let everyone see how much you love to dance.",
  "The Feis Fairy has blessed number {n} with kind thoughts. Be kind to the dancer beside you, kind to your friends waiting for results, and extra kind to yourself. Kindness makes the whole hall warmer. And a warm heart dances beautifully.",
  "Number {n}, your wig is magnificent, your costume sparkles, but the best thing you are wearing is your brave face. Put it on with your smile and dance like the music was written just for you. If you forget a tiny bit, invent a happy bit and carry on. The Fairy will never tell.",
  "Dear number {n}, today you get to do the thing you love, in front of people who love it too. That is a pretty magical day already. Dance big, dance happy, and finish with a smile that says, I did that. Then go and find your people for a hug.",
  "Number {n} has been given an extra sprinkle of belief. Believe in your practice, believe in your feet, believe in the dancer you are becoming. Some dances feel easy and some feel wobbly, and both kinds help you grow. Every single one counts.",
  "The Fairy whispers to number {n}: slow down, breathe, you have time. The music will wait for your first step, and your feet know the way. Look up, smile out, and enjoy being seen. This is your moment and it is a good one.",
  "Number {n}, may you dance like nobody is marking you and everybody is cheering for you. Because in the ways that matter, they are. Your family, your friends and your teacher are proud before you even start. Let that love make your jumps a little higher.",
  "A blessing of giggles for number {n}. Feis days are long and serious faces are everywhere, so your smile is a gift to the whole hall. Share it backstage, share it on stage, keep some for yourself. Happy dancers make happy dances.",
  "Number {n}, the Fairy has tied your laces with courage and your heart with hope. Hope is a good thing to carry, as long as you remember your worth was never hanging on one result. You are loved, you are learning, you are shining. Now go and dance like it.",
  "Dear number {n}, if today feels big, make it small: one breath, one step, one smile at a time. Big days are just lots of little moments holding hands. You can do the next little moment. And then the next one after that.",
  "Number {n} is blessed with strong legs, a steady heart and friends who cheer too loudly. Lean on all three today. Dance your dance, clap for your friends, and soak up the sparkly chaos. This is the good stuff you will remember.",
  "The Feis Fairy sends number {n} a pocketful of courage for the stage and a pocketful of patience for the wait. Use the courage first, save the patience for later, and keep a smile in the middle pocket. You have everything you need. Now, deep breath, chin up, and dance."
];
const RITUALS = [
  "Three slow breaths: smell the flowers, blow out the candles, smile.",
  "Wiggle your toes inside your shoes and tell them: we have got this.",
  "Shoulders down, chin up, stand like a trophy for five seconds.",
  "Smile at a friend backstage. Pass the courage on.",
  "Think of your favourite step and do a tiny happy version of it.",
  "Have a drink of water. Brave dancers hydrate.",
  "Shake the nerves out of your hands like glitter.",
  "Whisper to your number card: let us dance.",
  "Picture your happiest dance moment and keep it in your pocket.",
  "One happy hop, wherever you are standing. There, nerves loosened.",
  "Name three things you are proud of. Quietly counts.",
  "Roll your shoulders, loosen your jaw, let the smile arrive.",
  "Tap your toes to an imaginary tune for ten seconds.",
  "Give yourself a tiny round of applause. You earned it already.",
  "Look for something sparkly and borrow a little of its shine.",
  "Think of someone who believes in you and carry them with you."
];
const BLESS_T = {
  en:{ title:"Bless Your Number", sub:"The Feis Fairy blesses competitor numbers. Type yours, get courage.",
    label:"Your competitor number", btn:"✨ Bless my number", again:"Bless again",
    err:"Type your number first, digits only, like 247.",
    fairy:"The Feis Fairy says…", ritualLabel:"Your tiny ritual", shareText:"The Feis Fairy blessed my number at the Feis Fun Kit. Waiting for results just got a lot more fun!" }
};

/* ---------- Would You Rather ---------- */
/* split = playful pre-written % choosing A. Not live votes, and the UI says so. */
const WYR = [
  { a:"Dance first and get it over with",
    b:"Dance last and watch everyone else", split:58,
    lineA:"Brave. First on, first to the snack table.",
    lineB:"Smart. Free scouting report, extra nerves included." },
  { a:"A wig that never moves",
    b:"Socks that never slide down", split:64,
    lineA:"Wig security above all. The Fairy approves.",
    lineB:"Sock glue manufacturers just felt a disturbance." },
  { a:"Results in five minutes",
    b:"A whole extra hour with your dance friends", split:71,
    lineA:"Five minutes?! The hall would faint from shock.",
    lineB:"Friendship over suspense. Very feis of you." },
  { a:"Perfect clicks every time",
    b:"A smile that never aches", split:77,
    lineA:"Click click click. The hall echoes your name.",
    lineB:"Cheeks saved. A true professional choice." },
  { a:"Dance in soft shoes all day",
    b:"Dance in hard shoes all day", split:83,
    lineA:"Cloud feet. Your toes send their thanks.",
    lineB:"Loud and proud. The floor fears you now." },
  { a:"Know the recall list instantly",
    b:"Be surprised with everyone else", split:69,
    lineA:"No suspense, no drama, just snacks sooner.",
    lineB:"The gasp with your friends is half the fun." },
  { a:"A dress with even more sparkle",
    b:"A dress with pockets for snacks", split:46,
    lineA:"Visible from space. As it should be.",
    lineB:"Pockets! A revolution in feis fashion." },
  { a:"Warm up in a quiet corner",
    b:"Warm up in the middle of the chaos", split:52,
    lineA:"Peace, focus, and one suspiciously calm dancer.",
    lineB:"Chaos is just energy with glitter on it." },
  { a:"Your teacher counts from the side",
    b:"Your mum films from the front row", split:61,
    lineA:"The counts carry you like a tiny orchestra.",
    lineB:"Front-row mum: part camera, part cheerleader." },
  { a:"Chips after dancing",
    b:"Ice cream after dancing", split:57,
    lineA:"The classic feis reward. Salt heals all.",
    lineB:"Sweet victory, literally." }
];
const WYR_TYPES = [
  { max:2, name:"The Calm Strategist",
    desc:"You plan, you breathe, you sparkle on schedule." },
  { max:5, name:"The Steady Feis Survivor",
    desc:"Balanced, brave, and always near the snack table." },
  { max:8, name:"The Bold Sparkle Chaser",
    desc:"First on stage, loudest clicks, zero fear of glitter." },
  { max:10, name:"Pure Feis Chaos (Affectionate)",
    desc:"You chose the wild option almost every time. Iconic." }
];
const WYR_T = {
  en:{ title:"Would You Rather", sub:"Ten impossible feis choices. Tap one!",
    of:(i,n)=>"Choice "+i+" of "+n,
    splitNote:"The totally official-ish split, pre-written by the Feis Fairy. Not live votes!",
    pickedA:p=>p+"% picked this one", result:"Your feis type is…",
    shareText:"I played Would You Rather, feis edition, at the Feis Fun Kit!" }
};

/* ---------- Feis Bingo ---------- */
const BINGO_ITEMS = [
  "A wig bigger than its dancer",
  "Someone asleep upright",
  "Emergency bobby pins",
  "A dad holding three coffees",
  "Glitter on the floor",
  "A lost shoe hunt",
  "Sock glue emergency",
  "A trophy taller than a child",
  "Front-row filming mum",
  "Warm-up in a corridor",
  "A number pinned with hope",
  "Chips before results",
  "A teacher counting silently",
  "Hairspray cloud",
  "A medal selfie",
  "The recall gasp",
  "A dress that sparkles from space",
  "Breakfast in the car story",
  "A grandma clapping proudly",
  "Dance bag survival kit",
  "A click everyone heard",
  "Results sheet photo crowd",
  "A nap in full costume",
  "Lucky socks",
  "A wig stand travelling in style",
  "The 5am alarm club",
  "A smile held for ages",
  "Tan on a white dress panic",
  "A friend fixing a number",
  "Victory jig in the car park"
];
const BINGO_T = {
  en:{ title:"Feis Bingo", sub:"Tap each thing when you spot it in the hall. A full line wins!",
    free:"FREE", spotted:(n)=>n+" of 25 spotted",
    line:"🎉 BINGO! A full line!", full:"🏆 FULL HOUSE! Hall legend!",
    shareText:"I played Feis Bingo at the Feis Fun Kit. Waiting for results just got a lot more fun!" }
};

/* ---------- Daily Card Prompt ---------- */
const DAILY_T = {
  en:{ title:"Daily Card Prompt", sub:"Today's prompt, chosen by the date. Pick your funniest answer!",
    tag:"Today's prompt", pick:"Pick your funniest card", result:"Your card of the day",
    shareText:"I played today's Daily Card Prompt at the Feis Fun Kit!" }
};

/* ---------- Which Feis Mum Are You ---------- */
const MUM_TYPES = {
  sheet:{ name:"Spreadsheet Mum",
    desc:"Timings colour-coded, snacks scheduled, results predicted. The feis runs on your spreadsheet and everyone knows it." },
  kit:{ name:"Emergency Kit Mum",
    desc:"Bobby pins, plasters, spare socks, courage: if it exists, it is in your bag. Other mums find you in a crisis." },
  front:{ name:"Front Row Mum",
    desc:"Camera ready, heart louder than the hard shoes. Your dancer can spot your smile from the stage." },
  coffee:{ name:"Car Park Coffee Mum",
    desc:"Calm, caffeinated, undefeated by 5am alarms. You bring the chill the whole hall borrows." }
};
const MUM_Q = [
  { q:"It is 5am on feis day. You are…",
    o:[["Already checking the timetable", "sheet"],
       ["Packing the emergency kit", "kit"],
       ["Practising your proud smile", "front"],
       ["Making coffee. Obviously.", "coffee"]] },
  { q:"Your dance bag contains…",
    o:[["A printed schedule, highlighted", "sheet"],
       ["Everything. Literally everything.", "kit"],
       ["A camera and spare batteries", "front"],
       ["Snacks and a travel mug", "coffee"]] },
  { q:"Results are running two hours late. You…",
    o:[["Recalculate everyone's timings", "sheet"],
       ["Hand out plasters and patience", "kit"],
       ["Keep the best seats saved", "front"],
       ["Find coffee. For the group.", "coffee"]] },
  { q:"A wig emergency strikes another dancer. You…",
    o:[["Know exactly how long the fix takes", "sheet"],
       ["Produce twelve bobby pins instantly", "kit"],
       ["Cheer them on like family", "front"],
       ["Stay calm and hold the coffee", "coffee"]] },
  { q:"Your superpower at a feis is…",
    o:[["Knowing who dances when", "sheet"],
       ["Being prepared for anything", "kit"],
       ["Clapping loudest, proudest", "front"],
       ["Surviving any alarm clock", "coffee"]] },
  { q:"After the feis, you celebrate with…",
    o:[["Updating the results spreadsheet", "sheet"],
       ["Restocking the emergency kit", "kit"],
       ["Posting the proudest photo", "front"],
       ["Coffee. A big one. Sitting down.", "coffee"]] }
];
const MUM_T = {
  en:{ title:"Which Feis Mum Are You?", sub:"Six questions. Answer honestly, the Fairy knows.",
    of:(i,n)=>"Question "+i+" of "+n, result:"You are…",
    shareText:"I found out which feis mum I am at the Feis Fun Kit!" }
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
  const cheer = gt().cheer[new Date().getDate() % gt().cheer.length];
  app.innerHTML =
    '<section class="splash">' +
    '<div class="sparkles" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>✧</span><span>✦</span></div>' +
    '<p class="splash-kicker">✨ For dancers, mums, dads and cheer squads ✨</p>' +
    "<h1>Feis Fun Kit</h1>" +
    '<p class="splash-tag">'+esc(gt().tagline)+"</p>" +
    '<div class="trio splash-trio">' +
    DANCERS.map((d,i)=>'<img src="'+d+'" alt="Kawaii Irish dancer '+(i+1)+'">').join("") + "</div>" +
    '<p class="splash-line">'+esc(gt().heroLine)+"</p>" +
    '<p class="cheer-strip">💖 '+esc(cheer)+"</p>" +
    '<p class="splash-pick">'+esc(gt().pick)+"</p></section>" +
    '<div class="menu">' + MENU.map(g=>
      '<button class="menu-card tone-'+g.tone+'" type="button" data-g="'+g.id+'">' +
      '<span class="menu-top"><span class="menu-emoji">'+g.emoji+"</span>" +
      '<span class="menu-time">'+esc(g.time)+"</span></span>" +
      "<strong>"+esc(g.title)+"</strong><span class=\"menu-blurb\">"+esc(g.blurb)+"</span>" +
      '<span class="menu-go">Play →</span></button>'
    ).join("") + "</div>" +
    '<p class="splash-foot-note">🌈 No accounts, no chat, nothing collected. Just tap, play, and keep that smile warm.</p>';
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

/* Would You Rather */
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
    '<span class="wyr-or">or</span>' +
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
    M.scores[q.o[Number(b.dataset.o)][1]] += 1;
    M.i += 1; render();
  });
}
