
/* ================= 공용 진행 엔진 ================= */
const GMAP=Object.fromEntries(GAMES.map(g=>[g.id,g]));
const LEVELS=["1단계","2단계","3단계","4단계","5단계","6단계","7단계"];
const AINAMES=[["콩알","콩떡","콩깍지"],["도토리","도롱이","도담이"],["솔방울","솔잎","솔바람"],["나무꾼","나이테","나무늘보"],["목수","목동","목련"],["장인","장군","장승"],["대목장","대들보","대장목"]];
const LVDESC=["아무 수나 둡니다.","이길 수가 보이면 둡니다.","대충 좋은 수를 고릅니다.","좋은 수를 고릅니다.","가장 좋은 수를 고르고 바로 지는 수를 피합니다.","상대의 대답까지 한 수 더 내다봅니다.","상대의 대답을 넓게 따져 가장 강하게 둡니다."];
const actorsOf=(g,S)=>g.sim?[...Array(S.n).keys()]:g.actors?g.actors(S):[S.turn];
const simMoves=(g,S,p)=>g.opts(S,p).map(o=>o[1]);
const movesOf=(g,S,p)=>g.sim?simMoves(g,S,p):g.moves(S,p);
const clone=S=>typeof structuredClone==="function"?structuredClone(S):JSON.parse(JSON.stringify(S));
function makeState(g,n,opt,seed,names){const R0={seed:seed|0};const S=g.init(n,opt,R0);S.seed=R0.seed;S.n=n;S.nm=names;S.lm=null;S.win=null;S.ws=null;return S}
function applyMove(g,S,m,p){g.apply(S,m,p);S.lm=m.t||m.at||null;
  if(!S.win&&!g.sim){const a=actorsOf(g,S)[0];if(!g.moves(S,a).length){S.ws=[];S.win="무승부 (둘 수 있는 곳이 없음)"}}}

/* ---------- AI ---------- */
function outcome(T,p){if(!T.win)return null;if(!T.ws.length)return 0;return T.ws.includes(p)?(T.ws.length===1?1e6:1e3):-1e6}
const val=(g,T,p)=>{const o=outcome(T,p);return o!==null?o:g.eval(T,p)};
function after(g,S,m,p){const T=clone(S);g.apply(T,m,p);return T}
const sample=(a,k)=>a.length<=k?a:shuffle(a.slice()).slice(0,k);
const passy=m=>m&&(m.pass||m.end||m.stop||m.req);
function aiMove(g,S,p,lv){
  const ms=(g.aiMoves||g.moves)(S,p);if(!ms.length)return null;
  const real=ms.filter(m=>!passy(m)),pool=real.length?real:ms;
  if(lv===0)return pool[rnd(pool.length)];
  if(lv===1){for(const m of sample(pool,60))if(outcome(after(g,S,m,p),p)>=1e3)return m;return pool[rnd(pool.length)]}
  const noise=[0,0,3,1,0,0,0][lv];
  const sc=ms.map(m=>{const T=after(g,S,m,p);return{m,T,v:val(g,T,p)-(passy(m)?.3:0)+Math.random()*noise+Math.random()*.01}}).sort((a,b)=>b.v-a.v);
  if(lv<=3)return sc[0].m;
  const K=lv===4?4:lv===5?(g.K||8):(g.K||8)+4,RW=lv===4?15:lv===5?(g.R||30):(g.R||30)*2;
  let bestM=sc[0].m,bestV=-Infinity;
  for(const s of sc.slice(0,K)){let v=s.v;
    if(outcome(s.T,p)===null&&!(g.shallow&&actorsOf(g,s.T)[0]!==p)){const q=actorsOf(g,s.T)[0],rs=sample((g.aiMoves||g.moves)(s.T,q),RW);
      if(rs.length){const vs=rs.map(r=>val(g,after(g,s.T,r,q),p)+(q===p&&passy(r)?-.3:0));v=q===p?Math.max(...vs):(lv===4?Math.min(...vs)*.5+s.v*.5:Math.min(...vs))}}
    if(lv===4&&outcome(s.T,p)===null)v=Math.max(v,s.v-2);
    if(v+Math.random()*.01>bestV){bestV=v;bestM=s.m}}
  return bestM}
function aiPick(g,S,p,lv){if(g.aiPick)return g.aiPick(S,p,lv);const ms=simMoves(g,S,p);if(lv===0||ms.length===1)return ms[rnd(ms.length)];
  const N=[0,8,15,30,60,110,200][lv],noise=[0,3,2,1,.4,.1,0][lv];let bm=ms[0],bv=-Infinity;
  for(const m of ms){let t=0;for(let k=0;k<N;k++){const picks=[...Array(S.n).keys()].map(q=>{if(q===p)return m;const o=simMoves(g,S,q);return o[rnd(o.length)]});
      const T=clone(S);T.seed=(Math.random()*2**31)|0;g.resolve(T,picks);t+=Math.max(-50,Math.min(50,val(g,T,p)))}
    const v=t/N+Math.random()*noise;if(v>bv){bv=v;bm=m}}
  return bm}

/* ---------- 화면 상태 ---------- */
const app=document.getElementById("app");
let V={scr:"home"},X=null,aiT=null,tick=null;
let MYNAME=(()=>{try{return localStorage.getItem("pow-name")||"나"}catch(e){return"나"}})();
const saveName=v=>{MYNAME=(v||"").trim().slice(0,12)||"나";try{localStorage.setItem("pow-name",MYNAME)}catch(e){}};
function stopMatch(){clearTimeout(aiT);clearInterval(tick);X=null}
function go(v){if(ON.gr&&v.scr!=="room"&&v.scr!=="match")leaveGameRoom();if(v.scr!=="match"&&v.scr!=="room")stopMatch();V=v;render();scrollTo(0,0)}
function render(){app.textContent="";
  ({home:homeView,game:gameView,aisetup:aiSetupView,rules:rulesView,lobby:lobbyView,room:roomView,match:matchView,numchal:numchalView,lessons:lessonsView,skill:skillView})[V.scr]()}
const back=(label,f)=>$("button",{onclick:f},"← "+label);
const nameInput=()=>{const i=$("input",{type:"text",maxlength:"12",value:MYNAME,"aria-label":"내 이름"});i.oninput=()=>saveName(i.value);return $("label",{class:"row"},$("b",{},"내 이름"),i)};

function homeView(){
  const IC={doom:"💥",block:"🧱",wall:"🚧",split:"🍪",colony:"🚩",race:"🏁",hunt:"🐯",flip:"🔄",boom:"💣",minor:"🎨",jump:"👑",card:"🃏",pawn:"♟️",career:"♚"};
  const cells=GAMES.map(g=>$("button",{"data-g":g.id,onclick:()=>go({scr:"game",g})},$("span",{class:"ic","aria-hidden":"true"},IC[g.id]||""),$("span",{},g.name)));
  cells.push($("button",{"data-g":"numchal",class:"nc",onclick:()=>go({scr:"numchal"})},$("span",{class:"ic","aria-hidden":"true"},"🔢"),$("span",{},"숫자 챌린지")));
  app.append($("h1",{},"결투의 자리"),$("div",{class:"home"},cells))}
function gameView(){const g=V.g;
  const tile=(mk,nm,mt,f)=>$("button",{onclick:f},$("span",{class:"mk"},mk),$("span",{class:"nm"},nm),$("span",{class:"mt"},mt));
  app.append(back("홈",()=>go({scr:"home"})),$("h2",{},g.name),
    $("div",{class:"tiles5"},tile("AI","AI 대국","1~7단계",()=>go({scr:"aisetup",g,n:g.n[0],seat:0,lv:3,opt:false})),
      tile(g.n.length>1?g.n[0]+"~"+g.n[g.n.length-1]:"2","온라인 대국","방 목록",()=>go({scr:"lobby",g})),
      tile("?","규칙","기본 규칙",()=>go({scr:"rules",g})),
      tile("9","레슨",(LPD[g.id]||[]).length+" / 9 완료",()=>go({scr:"lessons",g})),
      tile(String(skOf(g.id).r),"실력 측정","100단계 중 "+skOf(g.id).r,()=>go({scr:"skill",g}))))}
const rulesList=g=>[$("h3",{},"규칙"),$("ul",{},g.rules.concat(g.guess).map(t=>$("li",{},t)))];
function rulesView(){const g=V.g;app.append(back(g.name,()=>go({scr:"game",g})),$("h2",{},g.name+" 규칙"),$("div",{class:"panel"},rulesList(g)))}
const seatNames=(g,n)=>g.seats?g.seats(n):Array.from({length:n},(_,i)=>(i+1)+"번 자리");
function aiSetupView(){const v=V,g=v.g;
  const p=$("div",{class:"panel"});
  p.append(nameInput());
  if(g.n.length>1)p.append($("div",{class:"row"},$("b",{},"인원"),g.n.map(n=>$("button",{class:v.n===n?"on":"",onclick:()=>{v.n=n;v.seat=Math.min(v.seat,n-1);render()}},n+"명"))),$("div",{class:"status small mute"},"나 1명 + AI "+(v.n-1)+"명"));
  if(!g.sim)p.append($("div",{class:"row"},$("b",{},"내 자리"),seatNames(g,v.n).map((s,i)=>$("button",{class:v.seat===i?"on":"",onclick:()=>{v.seat=i;render()}},s+(i===0?" (먼저)":"")))));
  p.append($("b",{},"AI 난이도"),$("div",{class:"lv",role:"group","aria-label":"AI 난이도"},LEVELS.map((l,i)=>$("button",{class:v.lv===i?"on":"",title:AINAMES[i][0]+" · "+LVDESC[i],onclick:()=>{v.lv=i;render()}},i+1))),$("div",{class:"status small"},LEVELS[v.lv]+" AI "+AINAMES[v.lv][0]+": "+LVDESC[v.lv]));
  if(g.opts){const box=$("input",{type:"checkbox"});box.checked=v.opt;box.onchange=()=>v.opt=box.checked;p.append($("label",{class:"row"},box,g.opts[0]))}
  p.append($("div",{class:"row"},$("button",{class:"go",onclick:()=>startAI(g,v.n,v.seat,v.lv,v.opt)},"대국 시작")));
  app.append(back(g.name,()=>go({scr:"game",g})),$("h2",{},g.name+" · AI 대국"),p,$("details",{},$("summary",{},"규칙 보기"),rulesList(g)))}

/* ---------- 대국 ---------- */
function startAI(g,n,seat,lv,opt,rank){stopMatch();
  const names=Array.from({length:n},(_,i)=>i===seat?MYNAME:AINAMES[lv][(i<seat?i:i-1)%3]+" · "+(lv+1)+"단계");
  X={g,mode:"ai",n,lv,opt,me:seat,names,S:makeState(g,n,opt,(Math.random()*2**31)|0,names),ui:{},ver:0,mv:-1,moves:[],rank:!!rank};
  V={scr:"match"};resetTimer();render();scrollTo(0,0);aiStep()}
function resetTimer(){if(X)X.deadline=Date.now()+120000}
function aiStep(){clearTimeout(aiT);if(!X||X.mode!=="ai")return;const{g,S}=X;if(S.win||g.sim)return;
  const p=actorsOf(g,S)[0];if(p===X.me)return;
  X.thinking=true;render();
  aiT=setTimeout(()=>{if(!X||X.S!==S)return;const m=aiMove(g,S,p,X.lv);if(m)applyMove(g,S,m,p);else{S.ws=[];S.win="무승부"}
    X.thinking=false;X.ui={};X.ver++;resetTimer();render();aiStep()},420)}
function play(m){if(!X||!X.mine)return;const{g,S}=X;
  if(X.mode==="ai"){applyMove(g,S,m,X.me);X.ui={};X.ver++;resetTimer();render();aiStep()}
  else onlinePlay(m)}
function pick(v){if(!X||!X.mine)return;const{g,S}=X;
  if(X.mode==="ai"){const picks=[...Array(S.n).keys()].map(q=>q===X.me?v:aiPick(g,S,q,X.lv));g.resolve(S,picks);X.ver++;render()}
  else onlinePick(v)}
function matchView(){const x=X;if(!x)return go({scr:"home"});const g=x.g,S=x.S;
  const act=S.win?[]:actorsOf(g,S);
  x.mine=!S.win&&x.me>=0&&!x.thinking&&(g.sim?(x.mode==="ai"||onCanPick()):act[0]===x.me);
  if(x.mine&&!g.sim){if(x.mv!==x.ver){x.moves=g.moves(S,x.me);x.mv=x.ver}}else{x.moves=[];x.mv=-1}
  x.play=play;x.redraw=render;
  const leave=()=>{const f=()=>{if(x.mode==="online")go({scr:"lobby",g});else if(x.rank)go({scr:"skill",g});else go({scr:"game",g})};if(!S.win&&x.me>=0)ask("진행 중인 대국을 그만둘까요?",[["그만두기",f],["계속하기"]]);else f()};
  const top=$("div",{class:"row",style:"justify-content:space-between"},back(x.mode==="online"?"방 나가기":"그만두기",leave),
    x.mode==="ai"&&!x.rank?$("button",{onclick:()=>ask("새로 시작할까요?",[["새 대국",()=>startAI(g,x.n,x.me,x.lv,x.opt)],["취소"]])},"다시"):x.rank?$("span",{class:"small mute"},"실력 측정 대국"):$("span",{class:"small mute"},"방 "+(ON.info?ON.info.name:"")));
  app.append(top,$("h2",{},g.name+(x.rank?" · 실력 측정":x.mode==="ai"?" · AI "+(x.lv+1)+"단계":" · 온라인")));
  if(x.mode==="online")onlineBars();
  const sl=seatNames(g,S.n);
  app.append($("div",{class:"seats"},x.names.map((nm,i)=>$("span",{class:"seat"+(S.win?(S.ws.includes(i)?" win":""):act.includes(i)&&!g.sim?" act":"")},nm+(g.seats?" · "+sl[i]:"")+(i===x.me?" (나)":"")))));
  let st;
  if(S.win)st="🏆 "+S.win;
  else if(g.sim){st="모두 몰래 하나씩 고르세요. 다 내면 자동으로 공개됩니다.";const e=g.status(S);if(e)st+=" · "+e}
  else{const a=act[0];st=(a===x.me?"내 차례":x.names[a]+" 차례")+(x.thinking?" — 생각 중…":"");const e=g.status(S);if(e)st+=" · "+e}
  app.append($("div",{class:"status"+(S.win?" winst":""),id:"st"},st));
  if(S.win&&!x.confetti){x.confetti=true;const cf=$("div",{class:"confetti","aria-hidden":"true"});const cl=["#e0a526","#c5362f","#2b62c9","#238a47","#fb8c00","#7b1fa2"];
    for(let i=0;i<36;i++)cf.append($("i",{style:`left:${Math.random()*100}%;background:${cl[i%6]};animation-delay:${Math.random()*.8}s`}));document.body.append(cf);setTimeout(()=>cf.remove(),3800)}
  if(S.timer&&!S.win)app.append($("div",{class:"status",id:"tm"}));
  const root=$("div");app.append(root);g.draw(x,root);
  if(g.sim&&!S.win)app.append(simArea(x));
  if(S.win){const r=$("div",{class:"row"});skillResult(x);
    if(x.rank){app.append($("div",{class:"status skres"},x.rankMsg||""));r.append($("button",{class:"go",onclick:()=>{const s=skOf(g.id);startAI(g,x.n,g.sim?0:rnd(x.n),skAI(s.r),false,true)}},"다음 측정 대국"),$("button",{onclick:()=>go({scr:"skill",g})},"실력 보기"))}
    else if(x.mode==="ai")r.append($("button",{class:"go",onclick:()=>startAI(g,x.n,x.me,x.lv,x.opt)},"다시 하기"),$("button",{onclick:()=>go({scr:"aisetup",g,n:x.n,seat:x.me,lv:x.lv,opt:x.opt})},"설정 바꾸기"));
    else if(ON.creator)r.append($("button",{class:"go",onclick:onlineStart},"같은 방에서 다시"));else r.append($("span",{class:"small mute"},"방장이 다시 시작하길 기다리는 중입니다."));
    app.append(r)}
  app.append($("details",{},$("summary",{},"규칙 보기"),rulesList(g)));
  clearInterval(tick);
  if(S.timer&&!S.win){const run=()=>{if(!X||X.S!==S||S.win)return;const t=Math.ceil((X.deadline-Date.now())/1000),e=document.getElementById("tm"),a=actorsOf(g,S)[0];
      if(a!==X.me&&X.mode==="ai"){X.deadline=Date.now()+120000;if(e)e.textContent="AI 차례";return}
      if(t<=0){if(a===X.me&&X.mine&&!X.sentTO){X.sentTO=true;play({timeout:1})}}else if(e)e.textContent=(a===X.me?"내":x.names[a])+" 남은 시간 "+t+"초"};
    run();tick=setInterval(run,500)}}
function simArea(x){const g=x.g,S=x.S,box=$("div",{class:"panel"});
  if(x.me<0){box.append($("div",{class:"status"},"관전 중입니다."));return box}
  if(x.mine){box.append($("div",{class:"status"},"하나를 고르세요 — 다른 사람에게는 보이지 않아요"),$("div",{class:"row"},g.opts(S,x.me).map(([label,v,style])=>$("button",{class:"tok",style,onclick:()=>pick(v)},label))));return box}
  const done=ON.R?ON.roster.map((u,i)=>ON.getS(u).cm.length>ON.R.rd?x.names[i]:null).filter(Boolean):[];
  box.append($("div",{class:"status"},$("span",{class:"spin"}),"냈어요. 다른 사람을 기다리는 중 ("+done.length+"/"+S.n+")"));return box}

/* ================= 온라인 ================= */
const uid=()=>Math.random().toString(36).slice(2,10);
const ON={room:undefined,lobby:[],uid:uid(),gr:null,st:null,peers:[],R:null,info:null,creator:false,cache:{},pend:null,cheat:false,status:"idle"};
function h53(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
const commitHash=(v,salt,k)=>h53(JSON.stringify(v)+":"+salt+":"+k);
function normPeers(p){const arr=Array.isArray(p)?p:(p&&typeof p==="object"?Object.values(p):[]);
  return arr.map(x=>(x&&(x.state||x.data||x.presence))||x).filter(s=>s&&typeof s==="object"&&typeof s.uid==="string")}
const newCode=()=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<6;i++)s+=a[rnd(a.length)];return s};
async function getRoom(){if(ON.room!==undefined)return ON.room;
  ON.room=null;try{ON.room=await getRoomNS()}catch(e){ON.room=null}
  if(ON.room){try{ON.room.onPeers(p=>{ON.lobby=normPeers(p);if(V.scr==="lobby")render()})}catch(e){}lobbyPresence()}
  return ON.room}
function lobbyPresence(){if(!ON.room)return;let lob=null;
  if(ON.creator&&ON.info){const mem=ON.gr?members():[];lob={code:ON.info.code,name:ON.info.name,gid:ON.info.gid,host:MYNAME,cnt:Math.max(1,mem.length),max:ON.info.max,play:!!(ON.st&&ON.st.start&&ON.R&&!ON.R.S.win)}}
  try{ON.room.presence({uid:ON.uid,lob})}catch(e){}}
function lobbyView(){const g=V.g;
  app.append(back(g.name,()=>go({scr:"game",g})),$("h2",{},g.name+" · 온라인 대국"));
  if(ON.room===undefined){app.append($("div",{class:"panel status"},$("span",{class:"spin"}),"온라인에 연결하는 중입니다."));if(!ON.connecting){ON.connecting=true;getRoom().then(()=>{ON.connecting=false;if(V.scr==="lobby")render()})}return}
  if(!ON.room){app.append($("div",{class:"panel"},$("b",{},"온라인 대국을 쓸 수 없습니다"),$("p",{},"실시간 서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 들어와 주세요. AI 대국은 그대로 할 수 있어요.")));return}
  const nameBox=$("input",{type:"text",maxlength:"20",placeholder:"예) "+MYNAME+"의 방","aria-label":"방 이름"});
  let cap=g.n[g.n.length-1];
  const capRow=g.n.length>1?$("div",{class:"row"},$("b",{},"최대 인원"),g.n.map(n=>{const b=$("button",{class:n===cap?"on":"",onclick:()=>{cap=n;capRow.querySelectorAll("button").forEach(z=>z.classList.toggle("on",z===b))}},n+"명");return b})):"";
  app.append($("div",{class:"panel"},nameInput(),$("h3",{},"방 만들기"),$("label",{class:"row"},$("b",{},"방 이름"),nameBox),capRow,
    $("div",{class:"row"},$("button",{class:"go",onclick:()=>{const nm=(nameBox.value.trim()||MYNAME+"의 방").slice(0,20);createRoom(g,nm,cap)}},"방 만들기"))));
  const list=ON.lobby.filter(p=>p.uid!==ON.uid&&p.lob&&typeof p.lob==="object"&&p.lob.gid===g.id&&typeof p.lob.code==="string"&&/^[A-Z0-9]{6}$/.test(p.lob.code));
  const box=$("div",{class:"panel"},$("h3",{},"방 목록 ("+list.length+")"));
  if(!list.length)box.append($("p",{class:"mute"},"열린 방이 없어요. 방을 만들어 보세요. 상대가 같은 링크를 열고 이 게임의 온라인 대국에 들어오면 방이 보여요."));
  const rs=$("div",{class:"rooms"});
  for(const p of list){const L=p.lob,full=+L.cnt>=+L.max;
    rs.append($("div",{class:"room"},$("div",{},$("b",{},String(L.name||"이름 없는 방").slice(0,20)),$("small",{},"방장 "+String(L.host||"?").slice(0,12)+" · "+(+L.cnt||1)+"/"+(+L.max||2)+"명"+(L.play?" · 대국 중":" · 기다리는 중"))),
      $("button",{class:"go",disabled:full||L.play,onclick:()=>joinRoom(g,L.code,{code:L.code,name:String(L.name||"").slice(0,20),gid:g.id,max:+L.max||2},false)},full?"가득 참":L.play?"대국 중":"들어가기")))}
  box.append(rs);app.append(box)}
function createRoom(g,name,max){ON.creator=true;ON.info={code:newCode(),name,gid:g.id,max};joinRoom(g,ON.info.code,ON.info,true)}
async function joinRoom(g,code,info,creator){
  ON.creator=creator;ON.info=info;ON.status="connecting";V={scr:"room",g};render();
  let gr=null;try{gr=ON.room&&ON.room.join?await ON.room.join("pow-"+g.id+"-"+code):null}catch(e){}
  if(!gr){ON.status="fail";render();return}
  ON.gr=gr;ON.status="joined";ON.peers=[];ON.R=null;ON.cache={};ON.pend=null;ON.cheat=false;
  ON.st={uid:ON.uid,t:Date.now(),name:MYNAME,g:0,mv:[],cm:[],pk:[]};if(creator)ON.st.host={code,name:info.name,gid:g.id,max:info.max};
  try{gr.onPeers(p=>{ON.peers=normPeers(p);onlineRefresh();if(V.scr==="room"||V.scr==="match")render()})}catch(e){}
  push();onlineRefresh();lobbyPresence();render()}
function push(){try{ON.gr.presence(JSON.parse(JSON.stringify(ON.st)))}catch(e){}}
function leaveGameRoom(){try{ON.gr&&ON.gr.leave&&ON.gr.leave()}catch(e){}ON.gr=null;ON.st=null;ON.R=null;ON.creator=false;ON.info=null;ON.status="idle";lobbyPresence();stopMatch()}
function leaveAll(){leaveGameRoom()}
const members=()=>[ON.st].concat(ON.peers.filter(p=>p.uid!==ON.uid&&Array.isArray(p.mv))).sort((a,b)=>(a.t-b.t)||(a.uid<b.uid?-1:1));
const hostOf=()=>members().find(m=>m.host&&typeof m.host==="object");
function onlineStart(){if(!ON.creator)return;const g=V.g,mem=members(),n=Math.min(mem.length,ON.info.max);if(!g.n.includes(n))return;
  const host=mem.find(m=>m.uid===ON.uid),rest=mem.filter(m=>m.uid!==ON.uid),seats=[host,...rest].slice(0,n);
  const gno=Math.max(0,...mem.map(m=>+m.g||0))+1;
  ON.st.start={g:gno,uids:seats.map(m=>m.uid),names:seats.map(m=>String(m.name||"?").slice(0,12)),n,opt:!!ON.opt,seed:(Math.random()*2**31)|0};
  resetMine(gno);push();onlineRefresh();lobbyPresence();render()}
function resetMine(gno){const s=ON.st;s.g=gno;s.mv=[];s.cm=[];s.pk=[];ON.pend=null;ON.R=null;ON.cheat=false;ON.cache={}}
const legalIn=(g,S,m,p)=>{if(g.id==="career"&&m&&m.timeout===1&&Object.keys(m).length===1)return true;const k=JSON.stringify(m);return movesOf(g,S,p).some(z=>JSON.stringify(z)===k)};
function onlineRefresh(){if(!ON.gr||!ON.st)return;const g=V.g,host=hostOf();ON.hostSt=host;
  if(!host){ON.phase="nohost";return}
  const st=host.start;
  if(!st||typeof st!=="object"||!Array.isArray(st.uids)||!g.n.includes(st.n)||st.uids.length!==st.n){ON.phase="wait";if(X&&X.mode==="online")X=null;return}
  if(st.g!==ON.st.g){resetMine(st.g);push()}
  const byId={};ON.peers.forEach(p=>byId[p.uid]=p);
  st.uids.forEach(u=>{const p=byId[u];if(p&&p.g===st.g)ON.cache[u]=JSON.parse(JSON.stringify(p))});
  const getS=u=>(u===ON.uid?ON.st:(byId[u]&&byId[u].g===st.g?byId[u]:ON.cache[u]))||{mv:[],cm:[],pk:[]};
  const safe=o=>({mv:Array.isArray(o.mv)?o.mv:[],cm:Array.isArray(o.cm)?o.cm:[],pk:Array.isArray(o.pk)?o.pk:[]});
  ON.getS=u=>safe(getS(u));ON.roster=st.uids;
  if(!ON.R||ON.R.g!==st.g){const names=st.uids.map((u,i)=>String((st.names&&st.names[i])||"?").slice(0,12));
    ON.R={g:st.g,S:makeState(g,st.n,!!st.opt,st.seed|0,names),ptr:Array(st.n).fill(0),rd:0,names}}
  const R=ON.R,S=R.S,me=st.uids.indexOf(ON.uid);let changed=false;
  while(!S.win&&!ON.cheat){
    if(g.sim){const k=R.rd,L=st.uids.map(u=>ON.getS(u));
      if(me>=0&&ON.pend&&ON.pend.k===k&&ON.st.pk.length===k&&L.every(z=>z.cm.length>k)){ON.st.pk.push({v:ON.pend.v,s:ON.pend.s});ON.pend=null;push();continue}
      if(L.every(z=>z.cm.length>k&&z.pk.length>k)){const picks=[];
        for(let q=0;q<st.n;q++){const z=L[q].pk[k];if(!z||commitHash(z.v,z.s,k)!==L[q].cm[k]||!legalIn(g,S,z.v,q)){ON.cheat=true;break}picks.push(z.v)}
        if(ON.cheat)break;g.resolve(S,picks);R.rd++;changed=true;continue}
      break}
    const p=actorsOf(g,S)[0],L=ON.getS(st.uids[p]).mv;
    if(R.ptr[p]<L.length){const m=L[R.ptr[p]];if(!m||typeof m!=="object"||!legalIn(g,S,m,p)){ON.cheat=true;break}applyMove(g,S,m,p);R.ptr[p]++;changed=true;continue}
    break}
  ON.phase="play";ON.missing=st.uids.filter(u=>u!==ON.uid&&!byId[u]).map((u,i)=>ON.cache[u]?String(ON.cache[u].name||"?"):"?");
  if(!X||X.mode!=="online"||X.S!==S){X={g,mode:"online",S,names:R.names,me,ui:{},ver:0,mv:-1,moves:[]};resetTimer()}
  if(changed){X.ver++;X.ui={};resetTimer();X.sentTO=false}
  if(V.scr==="room")V={scr:"match",g};
  lobbyPresence()}
function onCanPick(){return !!(ON.R&&X&&X.me>=0&&ON.st.cm.length===ON.R.rd&&!ON.pend)}
function onlinePlay(m){ON.st.mv.push(m);push();onlineRefresh();render()}
function onlinePick(v){const k=ON.R.rd,s=uid()+uid();ON.st.cm.push(commitHash(v,s,k));ON.pend={k,v,s};push();onlineRefresh();render()}
function onlineBars(){
  if(ON.cheat)app.append($("div",{class:"warn"},$("b",{},"주고받은 수가 맞지 않습니다. "),"규칙에 어긋나거나 처음 잠근 선택과 달라요. 이 판은 믿을 수 없습니다."));
  if(ON.missing&&ON.missing.length)app.append($("div",{class:"warn"},ON.missing.join(", ")+"님의 연결이 끊겼어요. 돌아오지 않으면 방장이 다시 시작할 수 있어요."));
  if(!hostOf())app.append($("div",{class:"warn"},"방장이 나가서 방이 닫혔어요."))}
function roomView(){const g=V.g;
  app.append(back("방 나가기",()=>go({scr:"lobby",g})),$("h2",{},g.name+" · 온라인 대국"));
  if(ON.status==="connecting")return app.append($("div",{class:"panel status"},$("span",{class:"spin"}),"방에 들어가는 중입니다."));
  if(ON.status!=="joined")return app.append($("div",{class:"panel"},"방에 들어가지 못했어요. 다시 시도해 주세요."));
  const host=hostOf();
  if(!host)return app.append($("div",{class:"panel status"},ON.creator?"방을 여는 중…":"방장이 나가서 방이 닫혔어요."));
  const info=host.host,mem=members(),n=Math.min(mem.length,+info.max||2);
  const p=$("div",{class:"panel"},$("div",{class:"status"},"방 이름"),$("h2",{},String(info.name||"").slice(0,20)),
    $("div",{class:"seats"},mem.map((m,i)=>$("span",{class:"seat"+(m.host?" win":"")},String(m.name||"?").slice(0,12)+(m.host?" · 방장":"")+(m.uid===ON.uid?" (나)":"")+(i>=(+info.max||2)?" · 관전":"")))),
    $("div",{class:"status small"},mem.length+" / "+(+info.max||2)+"명"));
  if(ON.creator){
    if(g.opts){const box=$("input",{type:"checkbox"});box.checked=!!ON.opt;box.onchange=()=>ON.opt=box.checked;p.append($("label",{class:"row"},box,g.opts[0]))}
    const ok=g.n.includes(n);
    p.append($("div",{class:"row"},$("button",{class:"go",disabled:!ok,onclick:onlineStart},"대국 시작")),
      $("div",{class:"status small mute"},ok?(n+"명으로 시작합니다. 시작은 방장만 할 수 있어요."):"최소 "+g.n[0]+"명이 모여야 시작할 수 있어요."))}
  else p.append($("div",{class:"status"},$("span",{class:"spin"}),"방장이 시작하길 기다리는 중입니다."));
  app.append(p,$("details",{},$("summary",{},"규칙 보기"),rulesList(g)))}

