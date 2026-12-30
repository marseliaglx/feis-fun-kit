"use strict";
/* Feis Fun Kit — the other five games + home menu.
   Entirely client-side: no accounts, game backend or tracking.
   Bingo stores board progress locally; the optional competitor number stays in memory.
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
    heroLine:"You’ve done the brave part. Take a breath and enjoy a little game.",
    pick:"Pick a game. No sign-up needed.",
    cheer:["Brave feet, happy heart. You belong here.","Kind dancers shine the brightest.","One breath, one smile, one little game."],
    allGames:"All games", back:"← All games",
    share:"Share", copy:"Copy", save:"Save card", copied:"Copied!",
    again:"Play again", newCard:"New card", next:"Next",
    foot:"Made with love for dancers and their cheer squads. No accounts, chat or advertising." }
};
const gt = () => GT[lang];

const MENU = [
  { id:"robot", emoji:"🤖", tone:"pink", time:"1–5+ min", title:"Recall Me Maybe",
    blurb:"Out-funny three robots. Quick or classic game." },
  { id:"bless", emoji:"✨", tone:"butter", time:"30 sec", title:"Bless Your Number",
    blurb:"A pocketful of courage. Number optional." },
  { id:"wyr", emoji:"🤔", tone:"lav", time:"1 min", title:"Would You Rather",
    blurb:"Ten tricky feis choices." },
  { id:"bingo", emoji:"🎯", tone:"mint", time:"All day", title:"Feis Bingo",
    blurb:"Spot feis hall classics." },
  { id:"daily", emoji:"🃏", tone:"sky", time:"1 min", title:"Daily Feis Giggle",
    blurb:"A daily joke and tiny challenge." },
  { id:"memory", emoji:"🧩", tone:"mint", time:"2 min", title:"Feis Memory Match", blurb:"Find six matching pairs." },
  { id:"personality", emoji:"🌟", tone:"lav", time:"1 min", title:"Your Feis Personality", blurb:"Discover your dancer superpower." },
  { id:"mum", emoji:"💐", tone:"peach", time:"1 min", title:"Which Feis Mum Are You?",
    blurb:"Find your feis mum type." }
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
  en:{ title:"Bless Your Number", sub:"A little encouragement from the Feis Fairy. No number needed.",
    label:"Competitor number (optional, shown only here)", btn:"✨ Give me courage", again:"Another blessing",
    err:"Use up to six digits, or leave this blank.",
    fairy:"The Feis Fairy says…", ritualLabel:"Your tiny ritual", shareText:"A little courage from the Feis Fairy at Feis Fun Kit!" }
};

/* ---------- Would You Rather ---------- */
/* Two playful choices and friendly reactions. */
const WYR = [
  { a:"Dance first and get it over with",
    b:"Dance last and watch everyone else",
    lineA:"Brave. First on, first to the snack table.",
    lineB:"Smart. Free scouting report, extra nerves included." },
  { a:"A wig that never moves",
    b:"Socks that never slide down",
    lineA:"Wig security above all. The Fairy approves.",
    lineB:"Sock glue manufacturers just felt a disturbance." },
  { a:"Results in five minutes",
    b:"A whole extra hour with your dance friends",
    lineA:"Five minutes?! The hall would faint from shock.",
    lineB:"Friendship over suspense. Very feis of you." },
  { a:"Perfect clicks every time",
    b:"A smile that never aches",
    lineA:"Click click click. The hall echoes your name.",
    lineB:"Cheeks saved. A true professional choice." },
  { a:"Dance in soft shoes all day",
    b:"Dance in hard shoes all day",
    lineA:"Cloud feet. Your toes send their thanks.",
    lineB:"Loud and proud. The floor fears you now." },
  { a:"Know the recall list instantly",
    b:"Be surprised with everyone else",
    lineA:"No suspense, no drama, just snacks sooner.",
    lineB:"The gasp with your friends is half the fun." },
  { a:"A dress with even more sparkle",
    b:"A dress with pockets for snacks",
    lineA:"Visible from space. As it should be.",
    lineB:"Pockets! A revolution in feis fashion." },
  { a:"Warm up in a quiet corner",
    b:"Warm up in the middle of the chaos",
    lineA:"Peace, focus, and one suspiciously calm dancer.",
    lineB:"Chaos is just energy with glitter on it." },
  { a:"Your teacher counts from the side",
    b:"Your family cheers from the front row",
    lineA:"The counts carry you like a tiny orchestra.",
    lineB:"Front-row cheer squad: loud and proud." },
  { a:"Chips after dancing",
    b:"Ice cream after dancing",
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
    result:"Your feis type is…",
    shareText:"I played Would You Rather, feis edition, at the Feis Fun Kit!" }
};

/* ---------- Feis Bingo ---------- */
const BINGO_ITEMS = [
  "A wig sparkling under the lights",
  "Someone asleep upright",
  "Emergency bobby pins",
  "A dad holding three coffees",
  "Glitter on the floor",
  "A lost shoe hunt",
  "Sock glue emergency",
  "A trophy taller than a child",
  "A family cheering from their seats",
  "Warm-up in a corridor",
  "A number pinned with hope",
  "Chips before results",
  "A teacher counting silently",
  "Hairspray cloud",
  "A medal celebration",
  "The recall gasp",
  "A dress that sparkles from space",
  "Breakfast in the car story",
  "A grandma clapping proudly",
  "Dance bag survival kit",
  "A click everyone heard",
  "A crowd waiting for results",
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
    free:"FREE", spotted:(n)=>n+" of 24 spotted",
    line:"🎉 BINGO! A full line!", full:"🏆 FULL HOUSE! Hall legend!",
    shareText:"I played Feis Bingo at the Feis Fun Kit. Waiting for results just got a lot more fun!" }
};

/* ---------- Which Feis Mum Are You ---------- */
const MUM_TYPES = {
  sheet:{ name:"Spreadsheet Mum",
    desc:"Timings colour-coded, snacks scheduled, results predicted. The feis runs on your spreadsheet and everyone knows it." },
  kit:{ name:"Emergency Kit Mum",
    desc:"Bobby pins, plasters, spare socks, courage: if it exists, it is in your bag. Other mums find you in a crisis." },
  front:{ name:"Front Row Mum",
    desc:"Heart louder than the hard shoes. Your dancer can spot your smile from the stage." },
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
       ["A big smile and spare tissues", "front"],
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
       ["Sharing a proud moment together", "front"],
       ["Coffee. A big one. Sitting down.", "coffee"]] }
];
const MUM_T = {
  en:{ title:"Which Feis Mum Are You?", sub:"Six questions. Answer honestly, the Fairy knows.",
    of:(i,n)=>"Question "+i+" of "+n, result:"You are…",
    shareText:"I found out which feis mum I am at the Feis Fun Kit!" }
};

/* ---------- shared bits ---------- */
let M = null; /* mini-game state; Bingo persists only game progress */
function backHtml(){ return ""; }
function bindBack(){
  const b = $("#homeBtn"); if(b) b.onclick = ()=>{ clearTimers(); view = "home"; M = null; render(); };
}
function gameHead(emoji, title, sub){
  return backHtml() + '<section class="hero mini"><span class="game-emblem" aria-hidden="true">'+emoji+'</span><h1>'+esc(title)+"</h1><p>"+esc(sub)+"</p></section>";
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
  const c = document.createElement("canvas"); c.width = 900; c.height = 1500;
  const x = c.getContext("2d");
  const grad = x.createLinearGradient(0,0,900,1500);
  grad.addColorStop(0,"#ffe3ef"); grad.addColorStop(.55,"#ece8ff"); grad.addColorStop(1,"#dcf7f0");
  x.fillStyle = grad; x.fillRect(0,0,900,1100);
  x.fillStyle = "#ffffff";
  x.beginPath(); x.roundRect(60,60,780,1380,48); x.fill();
  x.fillStyle = "#ff5fa2"; x.textAlign = "center";
  x.font = "800 44px system-ui, sans-serif";
  x.fillText("✦ Feis Fun Kit", 450, 170);
  x.fillStyle = "#3a2b4f"; x.font = "800 56px system-ui, sans-serif";
  wrapText(x, title, 450, 280, 700, 68);
  x.font = "600 40px system-ui, sans-serif"; x.fillStyle = "#5b4a78";
  let y = 410;
  lines.forEach(line=>{ y = wrapText(x, line, 450, y, 700, 54) + 36; });
  x.fillStyle = "#8b7cf6"; x.font = "700 32px system-ui, sans-serif";
  x.fillText("marseliaglx.github.io/feis-fun-kit", 450, 1400);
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
    '<section class="splash"><div class="splash-copy">' +
    '<h1>Feis <span>Fun</span> Kit<span class="title-spark" aria-hidden="true">✦</span></h1>' +
    '<p class="splash-tag">Waiting for results just got a lot more fun.</p>' +
    '<p class="splash-line">You’ve done the brave part. Now take a breath and enjoy a little game.</p></div>' +
    '<div class="trio splash-trio">' +
    DANCERS.map((d,i)=>'<img src="'+d+'" alt="Illustrated Irish dancer '+(i+1)+'">').join("") + '</div></section>' +
    '<div class="menu-heading"><h2>Pick a game</h2><span>No sign-up needed.</span></div>' +
    '<div class="menu">' + MENU.map(g=>
      '<button class="menu-card tone-'+g.tone+'" type="button" data-g="'+g.id+'">' +
      '<span class="menu-top"><span class="menu-emoji" aria-hidden="true">'+g.emoji+'</span><span class="menu-time">'+esc(g.time)+'</span></span>' +
      '<strong>'+esc(g.title)+'</strong><span class="menu-blurb">'+esc(g.blurb)+'</span>' +
      '<span class="menu-go" aria-hidden="true">Play <span>→</span></span></button>'
    ).join("") + '</div>';
  app.querySelectorAll(".menu-card").forEach(b=>b.onclick=()=>{
    view = b.dataset.g; M = null; G = null; clearTimers(); render();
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
  if(view === "memory") return renderMemory();
  if(view === "personality") return renderPersonality();
  view = "home"; renderHome();
}

/* Bless Your Number */
function renderBless(){
  const T2 = BLESS_T[lang], app = $("#app");
  if(!M) M = { num:"", seed: Math.floor(Math.random()*4294967296), reroll:0, blessed:false, err:false };
  let html = gameHead("✨", T2.title, T2.sub) +
    '<section class="panel bless-panel">' +
    '<img class="bless-dancer" src="'+DANCERS[2]+'" alt="">' +
    '<label class="num-label" for="numInput">'+esc(T2.label)+"</label>" +
    '<input id="numInput" class="num-input" type="text" inputmode="numeric" pattern="[0-9]*" ' +
    'maxlength="6" autocomplete="off" placeholder="247" value="'+esc(M.num)+'">' +
    (M.err ? '<p class="err">'+esc(T2.err)+"</p>" : "") +
    '<button class="btn" id="blessBtn" type="button">'+esc(M.blessed ? T2.again : T2.btn)+"</button>";
  if(M.blessed){
    const rnd = seededRand(M.seed + M.reroll * 7919);
    const blessing = L(BLESSINGS[Math.floor(rnd() * BLESSINGS.length)]).replace(/Dear number \{n\}/g,"Dear dancer").replace(/Number \{n\}/g,"Brave dancer").replace(/number \{n\}/g,"this dancer");
    const ritual = L(RITUALS[Math.floor(rnd() * RITUALS.length)]);
    M.card = [blessing, ritual];
    html += '<div class="bless-card"><p class="bless-fairy">🧚 '+esc(T2.fairy)+"</p>" +
      (M.num ? '<span class="bless-num">'+esc(M.num)+"</span>" : "") +
      '<p class="bless-text">'+esc(blessing)+"</p>" +
      '<div class="ritual-box"><span>'+esc(T2.ritualLabel)+"</span><p>"+esc(ritual)+"</p></div></div>" +
      shareRow(T2.shareText, T2.title, M.card);
  }
  html += "</section>";
  app.innerHTML = html;
  bindBack();
  const input = $("#numInput");
  input.addEventListener("keydown", e=>{if(e.key==="Enter") $("#blessBtn").click();});
  input.oninput = ()=>{ input.value = input.value.replace(/\D/g,"").slice(0,6); };
  $("#blessBtn").onclick = ()=>{
    const v = input.value.trim();
    if(!/^\d{0,6}$/.test(v)){ M.err = true; M.blessed = false; render(); return; }
    if(M.blessed) M.reroll += 1;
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
    html +=       '<p class="reaction">💬 '+esc(L(M.picked==="a" ? q.lineA : q.lineB))+"</p>" +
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
const BINGO_KEY="feis-fun-kit.bingo.v1";
let bingoCache=null;
function saveBingo(){bingoCache=M;try{localStorage.setItem(BINGO_KEY,JSON.stringify(M))}catch{}}
function loadBingo(){if(bingoCache)return bingoCache;try{const b=JSON.parse(localStorage.getItem(BINGO_KEY));if(b&&Array.isArray(b.items)&&b.items.length===25&&b.items[12]===-1&&new Set(b.items).size===25&&b.items.every((v,i)=>i===12||Number.isInteger(v)&&v>=0&&v<BINGO_ITEMS.length)&&Array.isArray(b.marked)&&b.marked.length===25&&b.marked.every(v=>typeof v==="boolean")&&b.marked[12])return(bingoCache=b);}catch{}return null;}
function renderBingo(){
  const T2 = BINGO_T[lang], app = $("#app");
  if(!M) M=loadBingo();
  if(!M){
    const items = shuffle(BINGO_ITEMS.map((_,i)=>i)).slice(0,24);
    items.splice(12, 0, -1); /* centre free square */
    M = { items, marked: items.map(v=>v===-1) }; saveBingo();
  }
  const count = M.marked.filter((v,i)=>v && M.items[i]!==-1).length;
  const lines = bingoLines(M.marked);
  const full = count === 24;
  let html = gameHead("🎯", T2.title, T2.sub) +
    '<p class="status">'+esc(T2.spotted(count))+"</p>";
  if(full) html += '<p class="bingo-win">'+esc(T2.full)+"</p>";
  else if(lines.length) html += '<p class="bingo-win">'+esc(T2.line)+"</p>";
  html += '<div class="bingo">' + M.items.map((item,i)=>
    '<button class="bingo-cell'+(M.marked[i]?" marked":"")+(item===-1?" free":"")+'" type="button" data-i="'+i+'" aria-pressed="'+M.marked[i]+'" '+(item===-1?"disabled":"")+">" +
    (item===-1 ? "⭐<span>"+esc(T2.free)+"</span>" : esc(L(BINGO_ITEMS[item]))) + "</button>"
  ).join("") + "</div>" +
    '<button class="btn mint" id="newBtn" type="button">🔁 '+esc(gt().newCard)+"</button>" +
    shareRow(T2.shareText, T2.title, [T2.title, T2.spotted(count)]);
  app.innerHTML = html; bindBack();
  app.querySelectorAll(".bingo-cell").forEach(b=>b.onclick=()=>{
    const i = Number(b.dataset.i);
    M.marked[i] = !M.marked[i]; saveBingo();
    render();
  });
  $("#newBtn").onclick = ()=>{ if(count>0 && !window.confirm("Start a new bingo card? Your current card will be replaced.")) return; bingoCache=null; try{localStorage.removeItem(BINGO_KEY)}catch{} M = null; render(); };
  bindShare(T2.shareText, T2.title, [T2.title, T2.spotted(count)]);
}

/* Daily Feis Giggle */
const GIGGLES=[
 ["Why did the hard shoe get a promotion?","It always took the right steps.","Find one thing that made you smile today."],
 ["What is a wig’s favourite subject?","Curl-culus.","Give a dance friend a kind compliment."],
 ["Why was the dance bag so good at surprises?","It had everything up its sleeve.","Think of something you did well today."],
 ["Why did the sock glue win an award?","It really stuck with it.","Take three relaxed breaths."],
 ["What does a reel say to a friend?","I’m really glad you’re here.","Cheer for someone else today."],
 ["Why did the trophy take a nap?","It was tired of standing on its pedestal.","Think of a funny moment from your last feis."],
 ["Why did the bobby pin bring a map?","It didn’t want to get lost in the curls.","Thank someone who helped you today."],
 ["What did the soft shoe say to the hard shoe?","You make quite an entrance!","Drink some water and relax your shoulders."],
 ["Why did the feis clock learn to dance?","It had plenty of time to practise.","Notice one lovely thing about the hall."],
 ["What did the glitter say to the dress?","Together, we’re brilliant.","Remember your favourite part of dancing."],
 ["Why did the click get a round of applause?","It made a great impression.","Name one thing you’re looking forward to."],
 ["Why did the lucky sock refuse to retire?","It was still on a roll.","Give yourself credit for showing up today."],
 ["What did the number card say backstage?","I’m pinned and ready!","Smile at someone who looks like they need a smile."],
 ["Why did the jig shoe bring a snack?","It had a lot of steps to take.","Take a little break from the screen."]
];
function renderDaily(){
 const app=$("#app"), now=new Date();
 const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const joke=GIGGLES[((day%GIGGLES.length)+GIGGLES.length)%GIGGLES.length];
 if(!M)M={revealed:false};
 app.innerHTML=gameHead("🃏","Daily Feis Giggle","A little laugh and a tiny challenge for today.")+
 '<div class="prompt-card"><span class="tag">Today’s joke</span>'+esc(joke[0])+'</div>'+
 (M.revealed?'<section class="panel"><h2>'+esc(joke[1])+'</h2><p class="sub">Your tiny challenge</p><p>'+esc(joke[2])+'</p>'+
 shareRow("A feis joke for today!", "Daily Feis Giggle", [joke[0],joke[1]])+'</section>':
 '<button class="btn mint" id="revealJoke" type="button">Reveal the punchline</button>');
 if(M.revealed)bindShare("A feis joke for today!","Daily Feis Giggle",[joke[0],joke[1]]);
 else $("#revealJoke").onclick=()=>{M.revealed=true;render();};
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

/* Memory match: no timer, scores, or pressure. */
const MATCH_ICONS=[["🏆","Trophy"],["👑","Tiara"],["🎵","Music"],["🧦","Dance socks"],["🎀","Bow"],["✨","Sparkle"]];
function renderMemory(){
 const app=$("#app");
 if(!M)M={deck:shuffle([0,1,2,3,4,5,0,1,2,3,4,5]),open:[],matched:[]};
 const done=M.matched.length===12;
 app.innerHTML=gameHead("🧩","Feis Memory Match","Flip two cards. Find all six pairs at your own pace.")+
 '<p class="status">'+M.matched.length/2+' of 6 pairs found</p>'+
 '<div class="memory-grid">'+M.deck.map((v,i)=>{
 const matched=M.matched.includes(i),open=matched||M.open.includes(i);
 return '<button type="button" class="memory-cell'+(open?' revealed':'')+(matched?' matched':'')+'" data-m="'+i+'" aria-label="Card '+(i+1)+(open?": "+MATCH_ICONS[v][1]:"")+" "+(matched?"matched":"")+'" '+(matched||M.open.includes(i)||M.open.length===2?"disabled":"")+'>'+ (open?MATCH_ICONS[v][0]:"✦")+'</button>';
 }).join("")+'</div>'+
 (done?'<p class="bingo-win">🎉 All six pairs! Brilliant matching.</p>':'')+
 '<button class="btn ghost" id="memoryAgain" type="button">🔁 New game</button>';
 app.querySelectorAll(".memory-cell").forEach(b=>b.onclick=()=>{
 const index=Number(b.dataset.m); if(M.open.length>=2||M.matched.includes(index)||M.open.includes(index))return;
 M.open.push(index);
 if(M.open.length===2&&M.deck[M.open[0]]===M.deck[M.open[1]]){M.matched.push(...M.open);M.open=[];render();return;}
 render();
 if(M.open.length===2)later(()=>{M.open=[];render();},850);
 });
 $("#memoryAgain").onclick=()=>{clearTimers();M=null;render();};
}
const PERSONALITIES=[
 ["The Quiet Warrior","You find strength in a calm mind, steady effort and showing up for yourself."],
 ["The Sparkle Strategist","You love a good plan, little details and finding clever ways to improve."],
 ["The Backstage Sunshine","You lift the people around you. Your kindness is a wonderful part of your dancing."],
 ["The Joyful Adventurer","You bring curiosity, humour and courage to new challenges."]
];
const PERSONALITY_QUESTIONS=[
 ["Before dancing, what helps you most?",["A quiet moment","Knowing my routine","A kind word from a friend","A silly joke"]],
 ["What makes a practice feel good?",["Finding my focus","Solving a tricky step","Encouraging a friend","Trying something new"]],
 ["During a long results wait, you prefer…",["A little break","A game or puzzle","Chatting with family","Finding something funny"]],
 ["Your favourite dance memory is usually…",["Feeling proud inside","Finally mastering a move","Laughing with dance friends","A surprise adventure"]],
 ["What would your ideal feis superpower be?",["A calm mind","Super memory","Make everyone smile","Endless imagination"]]
];
function renderPersonality(){
 const app=$("#app"); if(!M)M={i:0,scores:[0,0,0,0]};
 let html=gameHead("🌟","Your Feis Personality","A just-for-fun quiz about what makes you shine.");
 if(M.i===PERSONALITY_QUESTIONS.length){
 const p=PERSONALITIES[M.scores.indexOf(Math.max(...M.scores))];
 html+='<section class="panel champion"><span class="crown">🌟</span><h2>'+esc(p[0])+'</h2><p>'+esc(p[1])+'</p><p class="sub">Every dancer has a mix of strengths.</p><button class="btn mint" id="personAgain" type="button">Play again</button>'+shareRow("Discover your feis personality!", "Your Feis Personality",p)+'</section>';
 app.innerHTML=html; $("#personAgain").onclick=()=>{M=null;render();};bindShare("Discover your feis personality!","Your Feis Personality",p);return;
 }
 const q=PERSONALITY_QUESTIONS[M.i];
 app.innerHTML=html+'<p class="status">Question '+(M.i+1)+' of '+PERSONALITY_QUESTIONS.length+'</p><div class="prompt-card">'+esc(q[0])+'</div><div class="hand">'+q[1].map((v,i)=>'<button class="answer" type="button" data-p="'+i+'">'+esc(v)+'</button>').join("")+'</div>';
 app.querySelectorAll(".answer").forEach(b=>b.onclick=()=>{M.scores[Number(b.dataset.p)]++;M.i++;render();});
}
