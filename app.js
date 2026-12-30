"use strict";
/* Feis Fun Kit — Recall Me Maybe: Robot Edition
   Solo card game vs three robot dancers. Entirely client-side:
   no accounts, no database, no server, no free-text input, no storage,
   no tracking. Safe by design for dancers aged about 8-16. */

const DANCERS = window.FEIS_DANCERS || [];
const WIN_SCORE = 5, HAND_SIZE = 5, QUICK_ROUNDS = 4;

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
    trait:{ en:"Overconfident. Already practising the victory speech." },
    lines:{
      submit:{ en:["I have already written my acceptance speech.","A future classic. Obviously.","The judges will frame this one."] },
      judge:{ en:["I judge with grace, sparkle and total certainty.","Silence. Royalty is deciding."] },
      win:{ en:["Naturally. The crown fits.","I would like to thank my wig."] },
      lose:{ en:["A shocking plot twist. I demand a recount.","Even royalty has off days. Rare ones."] } } },
  { name:"Glitter Goblin", avatar:2, taste:"absurd",
    trait:{ en:"Chaotic energy, excessive sparkle, questionable wig decisions." },
    lines:{
      submit:{ en:["I threw glitter at the cards and this one stuck.","More sparkle. Always more sparkle.","My wig chose this card. I trust the wig."] },
      judge:{ en:["The goblin senses maximum nonsense. Excellent.","Sparkle levels rising. Decision incoming."] },
      win:{ en:["GLITTER WINS AGAIN!","I am legally required to sparkle now."] },
      lose:{ en:["Out-sparkled?! Impossible.","I shall add more glitter and return."] } } },
  { name:"Sock Glue Guru", avatar:1, taste:"sarcastic",
    trait:{ en:"Treats every situation with unnecessary seriousness." },
    lines:{
      submit:{ en:["I have meditated. The glue has spoken.","A measured choice. Unlike your sock situation.","Stillness. Then, a card."] },
      judge:{ en:["I shall judge as the glue judges: firmly.","Deep breath. The guru deliberates."] },
      win:{ en:["The glue holds. As foretold.","Balance is restored. Socks remain attached."] },
      lose:{ en:["Even glue lets go sometimes. Profound.","A lesson. I shall glue it to my heart."] } } },
  { name:"Treble Trouble", avatar:1, taste:"absurd",
    trait:{ en:"Unpredictable, competitive and mischievous." },
    lines:{
      submit:{ en:["No plan. Pure treble energy.","I picked this at double speed.","Trouble has entered the chat. The dance chat."] },
      judge:{ en:["Judge Trouble presiding. Expect chaos.","I will pick the one that made me snort."] },
      win:{ en:["Treble trouble, double bubble!","Too fast to catch, too funny to beat."] },
      lose:{ en:["Out-troubled. Respect.","I demand a dance-off. Immediately."] } } }
];

const T = {
  en: {
    title:"Recall Me Maybe: Card Game", edition:"Robot Edition",
    tagline:"Choose funny answers to Irish dancing prompts and compete against three computer-controlled dancers.",
    howTitle:"How to play",
    how:["Choose your dancer below, then choose a four-round game or a classic game.","When a computer dancer is judging, pick the answer card that best completes the prompt.","When it is your turn to judge, choose the funniest answer. Earn a point when your card wins."],
    pickDancer:"Choose your dancer",
    pickDancerSub:"Tap one of the characters to start. Your opponents are computer players, not real people.",
    meetRobots:"Meet your computer opponents",
    start:"Start the game",
    you:"You", robot:"robot",
    round:"Round", firstTo:"First to "+WIN_SCORE+" wins",
    promptTag:"Prompt card",
    youJudge:"Your turn to judge!",
    youJudgeSub:"The robots played their cards. Tap the funniest one.",
    judgeIs:n=>n+" is judging",
    pickCard:"Pick your funniest card",
    pickSub:n=>n+" will choose the winner. Make them laugh!",
    thinking:"The robots are choosing…",
    revealing:"Cards on the table!",
    winnerIs:n=>n+" wins the round!",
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
    foot:"No accounts, chat or player profiles. Just cards and robots."
  }
};

const PROMPTS = {
 "en": [
  "The real reason results take four hours is _____.",
  "My wig has seen things. Mostly _____.",
  "Nothing says feis morning like _____.",
  "The judge smiled at me. My imaginary explanation: _____.",
  "The first sign of a very long feis day was _____.",
  "My secret weapon on stage is _____.",
  "Forget the trophy. I came here for _____.",
  "The hardest part of Irish dancing is not the steps. It is _____.",
  "If my dance bag could talk, it would complain about _____.",
  "Stage fright? Never met her. I have _____.",
  "My reaction to the recall list is best described as _____.",
  "My teacher's face when I forgot the step reminded me of _____.",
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
  "If Irish dancing were an Olympic sport, the main event would be _____.",
  "I survived the feis thanks to _____.",
  "The dressing room at 7am is basically _____.",
  "My number card is held on by hope and _____.",
  "Grandma thinks Irish dancing is just _____.",
  "The face I make during a treble reel is _____.",
  "The most unexpected thing at this feis was _____.",
  "My competition strategy is 10% practice, 90% _____.",
  "The adjudicator's pen stopped moving. My imaginary explanation: _____.",
  "I would trade my medal for _____.",
  "Feis friendships are built on _____.",
  "The real championship is surviving _____.",
  "The real enemy of sock glue is _____.",
  "My reward for finally nailing that click: _____.",
  "The hotel breakfast before a major is _____.",
  "Nobody warned me about _____.",
  "My dance teacher can spot _____ from three halls away.",
  "And the award for most dramatic feis moment goes to _____.",
  "The best part of the whole day was _____."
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
  "the front-row cheer squad",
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

const lang = "en"; /* English only */
const t = () => T[lang];
let timers = [];
const later = (fn,ms) => timers.push(setTimeout(fn,ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

/* ---------- game state (memory only, nothing stored) ---------- */
let G = null;
let view = "home"; /* home | robot | bless | wyr | bingo | memory | personality | mum */
function newGame(character, quick=false){
  const robots = ROBOTS.filter(r => r.name !== character.name).slice(0,3)
    .map(r => ({...r, score:0, isRobot:true}));
  return {
    screen:"intro", round:0, promptIdx:-1, judgeIdx:0, quick, tied:false,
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
  if(G.quick ? G.round >= QUICK_ROUNDS : winner.score >= WIN_SCORE){ const high=Math.max(...G.players.map(p=>p.score)); const leaders=G.players.map((p,i)=>p.score===high?i:-1).filter(i=>i>=0); G.tied=leaders.length>1; G.championIdx=leaders[0]; G.screen="finished"; }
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
  return '<div class="round-meta"><span>'+esc(t().round)+" "+G.round+(G.quick?" / "+QUICK_ROUNDS:"")+'</span><span>'+esc(G.quick?"Quick game":t().firstTo)+"</span></div>";
}
function reactionHtml(){
  return G.reaction ? '<p class="reaction">💬 '+esc(G.reaction)+"</p>" : "";
}

function render(){
  document.documentElement.lang = lang;
  $("#footNote").textContent = view === "robot" ? t().foot : gt().foot;
  const hb = $("#headHome");
  if(hb){ hb.textContent = "← " + gt().allGames; hb.hidden = view==="home"; }
  if(view === "home") return renderHome();
  if(view !== "robot") return renderMini();
  const app = $("#app");

  if(!G){
    app.innerHTML = backHtml() +
      '<section class="hero"><div class="trio">' +
      DANCERS.map(d=>'<img src="'+d+'" alt="">').join("") + "</div>" +
      '<h1 tabindex="-1">'+esc(t().title)+"</h1><p>"+esc(t().tagline)+"</p></section>" +
      '<section class="how"><h2>'+esc(t().howTitle)+"</h2><ol>" +
      t().how.map(h=>"<li>"+esc(h)+"</li>").join("") + "</ol></section>" +
      '<section class="panel"><h2>'+esc(t().pickDancer)+"</h2>" +
      '<p class="sub">'+esc(t().pickDancerSub)+"</p>" +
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
      '<section class="panel"><h2>'+esc(t().meetRobots)+"</h2>" +
      '<div class="rivals">' + G.players.slice(1).map(r=>
        '<div class="rival">' + avatarImg(r) + "<div><strong>"+esc(r.name)+"</strong>" +
        "<p>"+esc(r.trait[lang])+"</p></div></div>").join("") + "</div>" +
      '<p class="status">'+esc(G.players[0].name)+" · "+"Choose your game length</p>" +
      '<button class="btn mint" id="quickBtn" type="button">Start quick game · 4 rounds</button>' +
      '<button class="btn lav" id="startBtn" type="button">Start classic game · First to 5 points</button>' +
      '<button class="btn ghost" id="backBtn" type="button">'+esc(t().changeDancer)+"</button></section>";
    $("#startBtn").onclick = ()=>{ G.quick=false; startRound(); };
    $("#quickBtn").onclick = ()=>{ G.quick=true; startRound(); };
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
    html += '<p class="status">'+esc(t().thinking)+"</p>" +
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
      html += '<p class="status">'+esc(t().judgeIs(judge.name))+"</p>" + reactionHtml();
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
    html += '<p class="status">'+esc(t().winnerIs(winner.name))+"</p>" + reactionHtml() +
      '<div class="hand one"><div class="answer winner">' +
      esc(ANSWERS[lang][winSub.answer]) + "</div></div>";
    if(G.screen==="finished"){
      const champ = G.players[G.championIdx];
      html += '<section class="panel champion">' +
        (G.tied?"":avatarImg(champ)) +
        "<h2>"+esc(G.tied ? "It’s a tie! 🎉" : G.championIdx===0 ? "You win the card game! 🏆" : champ.name+" wins the card game! 🏆")+"</h2>" +
        '<p class="sub">'+esc(G.tied ? "A shared victory for the dance crew." : G.championIdx===0 ? t().champSubYou : "A good game! Try again whenever you like.")+"</p>" +
        '<button class="btn mint" id="againBtn" type="button">'+esc(t().playAgain)+"</button>" +
        '<button class="btn lav" id="shareBtn" type="button">'+esc(t().share)+"</button>" +
        '<button class="btn ghost" id="backBtn" type="button">'+esc(t().changeDancer)+"</button></section>";
    } else {
      html += '<button class="btn mint" id="nextBtn" type="button">'+esc(t().nextRound)+"</button>";
    }
    app.innerHTML = html;
    const nb=$("#nextBtn"); if(nb) nb.onclick=startRound;
    const ab=$("#againBtn"); if(ab) ab.onclick=()=>{
      const character = CHARACTERS.find(c=>c.name===G.players[0].name) || CHARACTERS[0];
      G = newGame(character,G.quick); startRound();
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
if(headHomeBtn) headHomeBtn.onclick = ()=>{ clearTimers(); G=null; view = "home"; M = null; render(); window.scrollTo(0,0); };
render();
