"use strict";
const $=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==="onclick")e.onclick=v;else if(n==="style")e.style.cssText=v;else if(v!==false&&v!=null)e.setAttribute(n,v)}e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* 시드 난수: 온라인에서 모두가 같은 결과를 내도록 상태 안에 씨앗을 둔다 */
const RNG=S=>{let t=(S.seed=(S.seed+0x6D2B79F5)|0);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
const ri=(S,n)=>Math.floor(RNG(S)*n);
const shufS=(S,a)=>{for(let i=a.length-1;i>0;i--){const j=ri(S,i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const D8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],D4=[[-1,0],[1,0],[0,-1],[0,1]],DG=[[-1,-1],[-1,1],[1,-1],[1,1]];
const empty=(h,w=h)=>Array.from({length:h},()=>Array(w).fill(null));
const inb=(b,r,c)=>r>=0&&c>=0&&r<b.length&&c<b[0].length;
const all=b=>{const o=[];b.forEach((row,r)=>row.forEach((v,c)=>{if(v)o.push([r,c,v])}));return o};
const cnt=(b,p)=>{let k=0;for(const row of b)for(const v of row)if(v&&v.o===p)k++;return k};
const eq=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
const COL=["#2b62c9","#238a47","#c5362f","#e6b800"],CN=["파랑","초록","빨강","노랑"];
const BW=[{bg:"#fff",fg:"#111",n:"백"},{bg:"#1c1c22",fg:"#fff",n:"흑"}];
const BWN=p=>BW[p].n;
const disc=(bg,fg="#fff",t="",cls="")=>$("div",{class:"p "+cls,style:`background:${bg};color:${fg}`},t);
const bw=(o,t="")=>disc(BW[o].bg,BW[o].fg,t);
const WIN=(S,ws,lab,why)=>{S.ws=ws;S.win=(ws.length?ws.map(lab).join(", ")+" 승리":"무승부")+(why?" ("+why+")":"")};
const others=(S,p)=>[...Array(S.n).keys()].filter(q=>q!==p);
const maxOther=(S,p,f)=>Math.max(...others(S,p).map(f));
function grid(h,w,fn,click){
  const g=$("div",{class:"board",style:`grid-template-columns:repeat(${w},1fr)`});
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){const o=fn(r,c)||{};g.append($("div",{class:"c "+(o.cls||""),"data-k":r+","+c,onclick:()=>click(r,c)},o.el))}
  return g;
}
function ask(text,choices){
  const m=document.getElementById("modal"),b=m.firstElementChild;b.textContent="";
  b.append($("p",{},text),$("div",{class:"row"},choices.map(([l,f])=>$("button",{onclick:()=>{m.style.display="none";f&&f()}},l))));
  m.style.display="flex";
}
const scoreLine=a=>$("div",{class:"row"},a.map(t=>$("span",{style:"border:1px solid #6b4226;background:#fff8e8;border-radius:6px;padding:2px 8px"},t)));
const best=(arr,cmp)=>{let w=[0];for(let i=1;i<arr.length;i++){const d=cmp(arr[i],arr[w[0]]);if(d>0)w=[i];else if(d===0)w.push(i)}return w};
/* 말 고르고 옮기기 공용 판: x.moves 중 {f,t} 수를 쓴다 */
function pickBoard(x,h,w,cellEl,bg,pre){
  const S=x.S,s=x.ui.sel,ms=x.moves.filter(m=>m.f),tg=s?ms.filter(m=>eq(m.f,s)):[];
  return grid(h,w,(r,c)=>({el:cellEl(r,c),cls:s&&s[0]===r&&s[1]===c?"sel":tg.some(m=>eq(m.t,[r,c]))?"hint":eq(S.lm,[r,c])?"last":bg?bg(r,c):""}),(r,c)=>{
    if(!x.mine)return;if(pre&&pre(r,c))return;
    const hit=tg.filter(m=>eq(m.t,[r,c]));
    if(hit.length>1)return ask("승급할 말을 고르세요",hit.map(m=>[KN[m.up]||"?",()=>x.play(m)]));
    if(hit.length)return x.play(hit[0]);
    if(ms.some(m=>eq(m.f,[r,c]))){x.ui.sel=[r,c];x.redraw()}else if(s){x.ui.sel=null;x.redraw()}});
}
const stepMoves=(S,p,ok)=>{const o=[];for(const[r,c,v]of all(S.b))if(v.o===p)for(const[a,d]of D8){const i=r+a,j=c+d;if(inb(S.b,i,j)&&ok(r,c,i,j,a,d,v))o.push({f:[r,c],t:[i,j]})}return o};

const GAMES=[];
const G=o=>GAMES.push(o);

/* 1 멸망의 전쟁 */
G({id:"doom",name:"멸망의 전쟁",n:[2],seats:()=>["백","흑"],
rules:["10×10 보드, 흑/백, 말 30개.","팔방으로 먹을 수 있고, 먹으면 둘 다 죽는다. 터진 곳 주변 팔방 2칸도 다 죽는다.","마지막까지 살아남은 쪽이 승리. 단, 남은 기물이 모두 5개 이하면 적은 쪽이 승리."],
guess:["말 30개는 흑 15개, 백 15개입니다.","이동은 팔방 1칸, 상대 말 위로 가면 먹습니다.","'주변 2칸'은 터진 칸을 중심으로 5×5 범위입니다."],
init(){const b=empty(10);for(let c=0;c<10;c++){b[0][c]={o:1};b[9][c]={o:0};if(c%2===0){b[1][c]={o:1};b[8][9-c]={o:0}}}return{b,turn:0}},
moves:(S,p)=>stepMoves(S,p,(r,c,i,j)=>S.b[i][j]?.o!==p),
apply(S,m){const[r,c]=m.t,mv=S.b[m.f[0]][m.f[1]];S.b[m.f[0]][m.f[1]]=null;
  if(S.b[r][c]){for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(inb(S.b,r+i,c+j))S.b[r+i][c+j]=null}else S.b[r][c]=mv;
  const k=[cnt(S.b,0),cnt(S.b,1)];
  if(!k[0]&&!k[1])WIN(S,[],BWN);else if(!k[0]||!k[1])WIN(S,[k[0]?0:1],BWN);
  else if(k[0]+k[1]<=5)WIN(S,k[0]===k[1]?[]:[k[0]<k[1]?0:1],BWN,"적은 쪽");
  S.turn^=1},
eval:(S,p)=>cnt(S.b,p)-cnt(S.b,p^1),
draw(x,root){const S=x.S;root.append(scoreLine([0,1].map(p=>BW[p].n+" "+cnt(S.b,p)+"개")),pickBoard(x,10,10,(r,c)=>S.b[r][c]&&bw(S.b[r][c].o)))},
status:()=>""});

/* 2 장애물 전쟁 */
const REDS=[[1,4,6,7,9],[0,2,4,5,8],[0,1,3,6,9],[0,2,4,6,8],[1,3,5,7,9],[1,3,5,7,9],[0,3,4,6,8],[0,2,4,6,8]];
const bgoal=p=>p?9:0;
G({id:"block",name:"장애물 전쟁",n:[2],seats:()=>["백","흑"],shallow:true,
rules:["10×10 판, 2인. 흑과 백이 말 10개씩 양쪽 끝에서 시작한다.","가운데 8줄은 빨간 장애물. 처음 배치는 공책 그림 그대로.","빨간 말은 한 줄에서 하나가 움직이고, 시작한 뒤에는 말을 먹을 수 있다(그 줄 안에서만).","흑/백은 한 번에 2개씩 이동."],
guess:["흑/백 말은 팔방 1칸 이동, 서로 먹지는 않습니다.","차례가 끝날 때마다 무작위 한 줄의 빨간 말 하나가 옆으로 1칸 움직입니다.","말 3개를 먼저 반대편 끝줄에 보내면 승리. 살아 있는 말이 3개 미만이 되면 패배."],
init(){const b=empty(10);for(let c=0;c<10;c++){b[0][c]={o:1};b[9][c]={o:0}}REDS.forEach((cs,i)=>cs.forEach(c=>b[i+1][c]={o:2}));return{b,turn:0,moved:[]}},
moves:(S,p)=>stepMoves(S,p,(r,c,i,j)=>r!==bgoal(p)&&!S.moved.includes(r+","+c)&&!S.b[i][j]),
apply(S,m){const[r,c]=m.t;S.b[r][c]=S.b[m.f[0]][m.f[1]];S.b[m.f[0]][m.f[1]]=null;S.moved.push(r+","+c);
  const p=S.turn,arrived=S.b[bgoal(p)].filter(v=>v?.o===p).length;
  if(arrived>=3){WIN(S,[p],BWN);return}
  const movable=all(S.b).some(([i,j,v])=>v.o===p&&i!==bgoal(p)&&!S.moved.includes(i+","+j)&&D8.some(([a,d])=>inb(S.b,i+a,j+d)&&!S.b[i+a][j+d]));
  if(S.moved.length<2&&movable)return;
  for(const row of shufS(S,[1,2,3,4,5,6,7,8])){const opts=[];S.b[row].forEach((v,j)=>{if(v?.o===2)for(const d of[-1,1])if(j+d>=0&&j+d<10&&S.b[row][j+d]?.o!==2)opts.push([j,j+d])});
    if(opts.length){const[a,z]=opts[ri(S,opts.length)];S.b[row][z]=S.b[row][a];S.b[row][a]=null;S.red=[row,z];break}}
  const k=[0,1].map(q=>cnt(S.b,q));
  if(k[0]<3&&k[1]<3)WIN(S,[],BWN);else if(k[0]<3)WIN(S,[1],BWN);else if(k[1]<3)WIN(S,[0],BWN);
  S.turn^=1;S.moved=[]},
eval(S,p){const f=q=>{const pr=[];let s=0;for(const[r,c,v]of all(S.b))if(v.o===q){const d=q?r:9-r;pr.push(r===bgoal(q)?20:d);
    if(r>0&&r<9&&[c-1,c+1].some(j=>S.b[r][j]?.o===2))s-=.3}
  pr.sort((a,b)=>b-a);return s+pr.slice(0,3).reduce((a,b)=>a+b,0)+pr.slice(3).reduce((a,b)=>a+b*.05,0)+cnt(S.b,q)*2};return f(p)-f(p^1)},
draw(x,root){const S=x.S;
  root.append(scoreLine([0,1].map(p=>BW[p].n+" 도착 "+S.b[bgoal(p)].filter(v=>v?.o===p).length+"/3")),
  pickBoard(x,10,10,(r,c)=>{const v=S.b[r][c];return v&&(v.o===2?disc("#c5362f"):bw(v.o))},(r,c)=>eq(S.red,[r,c])?"last":""))},
status:S=>"이번에 "+(2-S.moved.length)+"개 더 이동"});

/* 3 이동과 벽 */
const hasH=(S,r,c)=>S.walls.some(w=>w.d==="h"&&w.r===r&&(w.c===c||w.c===c-1));
const hasV=(S,r,c)=>S.walls.some(w=>w.d==="v"&&w.c===c&&(w.r===r||w.r===r-1));
const orthOpen=(S,r,c,a,b)=>a?!hasH(S,Math.min(r,r+a),c):!hasV(S,r,Math.min(c,c+b));
const open8=(S,r,c,a,b)=>!a||!b?orthOpen(S,r,c,a,b):(orthOpen(S,r,c,a,0)&&orthOpen(S,r+a,c,0,b))||(orthOpen(S,r,c,0,b)&&orthOpen(S,r,c+b,a,0));
const GOAL=[(r,c)=>r===0,(r,c)=>r===9,(r,c)=>c===9,(r,c)=>c===0];
function reach(S,p,r0,c0){const seen=new Set([r0+","+c0]),q=[[r0,c0]];while(q.length){const[r,c]=q.pop();if(GOAL[p](r,c))return true;for(const[a,b]of D8){const i=r+a,j=c+b;if(i<0||j<0||i>9||j>9||seen.has(i+","+j)||!open8(S,r,c,a,b))continue;seen.add(i+","+j);q.push([i,j])}}return false}
function wallOk(S,w){if(S.walls.some(o=>o.r===w.r&&o.c===w.c||o.d===w.d&&(w.d==="h"?o.r===w.r&&Math.abs(o.c-w.c)<2:o.c===w.c&&Math.abs(o.r-w.r)<2)))return false;const T={walls:[...S.walls,w]};return all(S.b).every(([r,c,v])=>reach(T,v.o,r,c))}
function wdist(S,q){const ds=[];for(const[r0,c0,v]of all(S.b)){if(v.o!==q)continue;const seen=new Set([r0+","+c0]);let fr=[[r0,c0]],d=0,got=99;
  while(fr.length&&got===99){const nx=[];for(const[r,c]of fr){if(GOAL[q](r,c)){got=d;break}for(const[a,b]of D8){const i=r+a,j=c+b;if(i<0||j<0||i>9||j>9||seen.has(i+","+j)||!open8(S,r,c,a,b))continue;seen.add(i+","+j);nx.push([i,j])}}fr=nx;d++}
  ds.push(got)}ds.sort((a,b)=>a-b);return ds.length<2?60:ds[0]+ds[1]}
function wallNext(S){const alive=[...Array(S.n).keys()].filter(p=>cnt(S.b,p)>=2);
  if(alive.length===1){WIN(S,[alive[0]],q=>CN[q]);return}
  for(let k=0;k<S.n;k++){S.turn=(S.turn+1)%S.n;if(alive.includes(S.turn))return}}
G({id:"wall",name:"이동과 벽",n:[2,3,4],seats:n=>CN.slice(0,n),K:6,
rules:["10×10 판, 한 팀이 말 3개(파랑, 초록, 노랑, 빨강).","상대 끝면에 말 2개가 도착하면 승리.","한 사람이 2칸짜리 벽을 가지고 상대의 길을 막을 수 있다. 출구를 다 막으면 안 된다.","팔방으로 1칸씩 이동. 대각선으로는 상대를 먹을 수 있다."],
guess:["벽은 한 사람당 5개이며, 한 차례에 말 이동 또는 벽 놓기 중 하나를 합니다.","말이 2개 미만이 된 사람은 탈락합니다."],
init(n){const b=empty(10),st=[[[9,2],[9,4],[9,7]],[[0,2],[0,5],[0,7]],[[2,0],[4,0],[7,0]],[[2,9],[5,9],[7,9]]];for(let p=0;p<n;p++)st[p].forEach(([r,c])=>b[r][c]={o:p});return{b,walls:[],left:Array(n).fill(5),turn:0}},
moves(S,p){const o=stepMoves(S,p,(r,c,i,j,a,d)=>{if(!open8(S,r,c,a,d))return false;const v=S.b[i][j];return !v||(v.o!==p&&a&&d)});
  if(S.left[p]>0)for(const d of["h","v"])for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(wallOk(S,{d,r,c}))o.push({w:{d,r,c}});
  o.push({pass:1});return o},
aiMoves(S,p){const o=stepMoves(S,p,(r,c,i,j,a,d)=>{if(!open8(S,r,c,a,d))return false;const v=S.b[i][j];return !v||(v.o!==p&&a&&d)}),seen=new Set();
  if(S.left[p]>0)for(const[r0,c0,v]of all(S.b)){if(v.o===p)continue;for(let r=Math.max(0,r0-2);r<=Math.min(8,r0+1);r++)for(let c=Math.max(0,c0-2);c<=Math.min(8,c0+1);c++)for(const d of["h","v"]){const k=d+r+c;if(seen.has(k))continue;seen.add(k);if(wallOk(S,{d,r,c}))o.push({w:{d,r,c}})}}
  o.push({pass:1});return o},
apply(S,m,p){if(m.pass)return wallNext(S);
  if(m.w){S.walls.push({...m.w,p});S.left[p]--;return wallNext(S)}
  const[r,c]=m.t;S.b[r][c]=S.b[m.f[0]][m.f[1]];S.b[m.f[0]][m.f[1]]=null;
  if(all(S.b).filter(([i,j,v])=>v.o===p&&GOAL[p](i,j)).length>=2)WIN(S,[p],q=>CN[q]);else wallNext(S)},
eval:(S,p)=>maxOther(S,p,q=>-wdist(S,q))*-1-wdist(S,p)*1.15+cnt(S.b,p)*1.5+S.left[p]*.25,
draw(x,root){const S=x.S,m=x.ui.mode;
  const g=pickBoard(x,10,10,(r,c)=>S.b[r][c]&&disc(COL[S.b[r][c].o]),null,m?(r,c)=>{const w={d:m,r:Math.min(r,8),c:Math.min(c,8)};
    const mv=x.moves.find(z=>z.w&&z.w.d===w.d&&z.w.r===w.r&&z.w.c===w.c);if(!mv)ask("거기에는 벽을 놓을 수 없어요. 겹치거나 길이 완전히 막힙니다.",[["확인"]]);else x.play(mv);return true}:null);
  for(const w of S.walls)g.append($("div",{class:"wall",style:(w.d==="h"?`left:${w.c*10}%;top:${w.r*10+9.3}%;width:20%;height:1.4%`:`left:${w.c*10+9.3}%;top:${w.r*10}%;width:1.4%;height:20%`)+`;outline:2px solid ${COL[w.p]}`}));
  root.append(scoreLine(S.left.map((l,p)=>CN[p]+" 벽 "+l)),g,
    x.mine?$("div",{class:"row"},[["","말 이동"],["h","가로벽 ─"],["v","세로벽 │"]].map(([k,l])=>$("button",{class:(m||"")===k?"on":"",disabled:k&&!S.left[S.turn],onclick:()=>{x.ui={mode:k};x.redraw()}},l)),$("button",{onclick:()=>x.play({pass:1})},"차례 넘기기")):"",
    m?$("div",{class:"status"},"칸을 누르면 그 칸의 "+(m==="h"?"아래":"오른쪽")+"에 벽이 놓입니다"):"");
},
status:()=>""});

/* 4 나누기와 먹기 */
G({id:"split",name:"나누기와 먹기",n:[2,3,4],sim:true,
rules:["'나누기' 또는 '먹기'를 낸다.","2명: 나누기+나누기 → 1개씩, 나누기+먹기 → 먹기가 2개, 먹기+먹기 → 둘 다 못 가진다.","토큰은 총 30개, 많은 사람이 이긴다.","보너스 룰(3·4명): 다수가 지고 소수가 이긴다. ↳ 2명이면 1개씩."],
guess:["3·4명에서 소수가 1명이면 2개를 받습니다.","2:2로 나뉘면 모두 1개씩 받습니다. 전원이 같으면 아무도 못 받습니다.","각자 몰래 고르고, 모두 고르면 자동으로 공개됩니다."],
init:n=>({pool:30,sc:Array(n).fill(0),log:""}),
opts:()=>[["나누기",0],["먹기",1]],
resolve(S,p){const nm=i=>S.nm[i],give=(i,k)=>{const t=Math.min(k,S.pool);S.sc[i]+=t;S.pool-=t};
  const eat=p.filter(v=>v).length,sp=p.length-eat;
  if(S.n===2){if(!eat){give(0,1);give(1,1)}else if(eat===1)give(p.indexOf(1),2)}
  else if(eat&&sp){if(eat===sp)p.forEach((_,i)=>give(i,1));else{const m=eat<sp?1:0;p.forEach((v,i)=>{if(v===m)give(i,Math.min(eat,sp)===1?2:1)})}}
  S.last=p.slice();
  S.log="직전 결과 — "+p.map((v,i)=>nm(i)+": "+(v?"먹기":"나누기")).join(", ");
  if(!S.pool)WIN(S,best(S.sc,(a,b)=>a-b),nm)},
aiPick(S,p,lv){const L=S.last;let e;
  if(S.n===2){const o=1-p;e=!L?.45:L[o]?.7:.3;if(L&&L[p]&&!L[o])e=.45;if(S.pool<=4)e+=.15}
  else{if(!L)e=.5;else{const ot=L.filter((v,i)=>i!==p),ea=ot.filter(v=>v).length,sp=ot.length-ea;e=ea<sp?.65:ea>sp?.35:.5}}
  const k=lv/6*.8+.2;e=.5+(e-.5)*k;e=Math.max(.15,Math.min(.8,e));return Math.random()<e?1:0},
eval:(S,p)=>S.sc[p]-maxOther(S,p,q=>S.sc[q]),
draw(x,root){const S=x.S;root.append(scoreLine([...S.sc.map((v,i)=>S.nm[i]+": "+v),"남은 토큰 "+S.pool]),$("div",{class:"status"},S.log))},
status:()=>""});

/* 5 식민지 */
const LN=["파","초","빨","노"],LC=[COL[0],COL[1],COL[2],COL[3]],POS=[0,2,3,1];
const LINKS={2:[[0,[3,0],1,[0,0]],[0,[3,3],1,[0,3]]],3:[[0,[3,0],1,[0,0]],[1,[3,3],2,[3,0]],[2,[0,0],0,[3,3]]],4:[[0,[0,3],3,[0,0]],[3,[3,3],2,[0,3]],[2,[3,0],1,[3,3]],[1,[0,0],0,[3,0]]]};
function colonies(S,p,land){const b=S.lands[land],seen=new Set(),out=[];
  for(const[r,c,v]of all(b)){if(v.o!==p||seen.has(r+","+c))continue;const q=[[r,c]],cells=[];seen.add(r+","+c);
    while(q.length){const[i,j]=q.pop();cells.push([i,j]);for(const[a,d]of D8){const y=i+a,z=j+d;if(inb(b,y,z)&&b[y][z]?.o===p&&!seen.has(y+","+z)){seen.add(y+","+z);q.push([y,z])}}}
    const has=(i,j)=>cells.some(k=>k[0]===i&&k[1]===j);
    let link=false,cut=false;for(const[A,a,B,z]of LINKS[S.n]){const h=A===p&&B===land?[a,z]:B===p&&A===land?[z,a]:null;if(h&&has(...h[1])){link=true;const o=S.lands[p][h[0][0]][h[0][1]];if(o&&o.o!==p)cut=true}}
    let enc=false;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(!has(i,j)&&D4.every(([a,d])=>!inb(b,i+a,j+d)||has(i+a,j+d)))enc=true;
    const made=cells.length>=5||(cells.length>=4&&enc);
    out.push({cells,has,made,link,ok:(link&&!cut)||made,cut})}
  return out}
const colFull=S=>S.lands.slice(0,S.n).every(b=>all(b).length===16);
function colScore(S,q){let k=all(S.lands[q]).filter(a=>a[2].o===q).length;for(let l=0;l<S.n;l++)if(l!==q)colonies(S,q,l).filter(c=>c.ok).forEach(c=>k+=c.cells.length);return k}
function colEnd(S){const p=S.order[S.i];
  for(let l=0;l<S.n;l++){if(l===p)continue;const bad=colonies(S,p,l).filter(k=>!k.ok),key=p+"-"+l;
    if(!bad.length){delete S.age[key];continue}S.age[key]=(S.age[key]||0)+1;
    if(S.age[key]>=3){bad.forEach(k=>k.cells.forEach(([r,c])=>S.lands[l][r][c]=null));delete S.age[key]}}
  if(colFull(S)||S.stock.every(v=>!v)){const sc=[...Array(S.n).keys()].map(q=>colScore(S,q));
    WIN(S,best(sc,(a,b)=>a-b),q=>LN[q],"땅 "+sc.map((v,q)=>LN[q]+" "+v).join(", "));return}
  S.i=(S.i+1)%S.n;S.acts=2}
function colRemovable(S,p,l,r,c){const v=S.lands[l][r][c];if(!v||v.o===p||l===p)return false;
  if(!D8.some(([a,d])=>inb(S.lands[l],r+a,c+d)&&S.lands[l][r+a][c+d]?.o===p))return false;
  return !(v.o!==l&&colonies(S,v.o,l).some(k=>k.has(r,c)&&k.made))}
G({id:"colony",name:"식민지",n:[2,3,4],seats:n=>["파랑","초록","빨강","노랑"].slice(0,n),shallow:true,
rules:["4인 게임. 2·3인은 파·초 또는 파·초·빨만 사용. 각 본토는 4×4.","줄로 연결된 식민지(2갈래)는 1칸 이상이면 된다. 단, 본토의 연결 자리가 다른 세력에게 점령되면 3수 안에 패망.","연결고리 없는 식민지는 5칸, 또는 4칸 + 둘러싼 1칸이 있어야 한다. 못 만들면 패망. 패망한 토큰은 버려진다.","각자 토큰 25개, 원하는 곳에 한 턴에 2개씩. 순서는 랜덤.","한 개를 놓는 대신 뺄 수도 있다(침략자만, 완성된 식민지는 불가).","각 땅에 꽂힌 깃발이 본토를 표시한다.","더 놓을 데가 없으면 끝. 땅이 가장 많은 쪽이 승리."],
guess:["연결 자리는 ◆ 표시입니다. 식민지는 대각선까지 이어진 한 덩어리입니다.","연결 없는 식민지를 완성할 기한도 자기 차례 3번입니다.","'빼기'는 내가 말을 둔 남의 땅에서, 내 말에 붙은 상대 말에만 할 수 있습니다.","빈칸이 없거나 모두 토큰을 다 쓰면 끝납니다.","'땅'은 본토의 내 칸 + 살아남은 식민지 칸을 합한 수입니다."],
init(n,o,R0){return{lands:[0,1,2,3].map(()=>empty(4)),stock:Array(n).fill(25),order:shufS(R0,[...Array(n).keys()]),i:0,acts:2,age:{}}},
actors:S=>[S.order[S.i]],
moves(S,p){const o=[];for(let l=0;l<S.n;l++)for(let r=0;r<4;r++)for(let c=0;c<4;c++){if(!S.lands[l][r][c]){if(S.stock[p])o.push({pl:[l,r,c]})}else if(colRemovable(S,p,l,r,c))o.push({rm:[l,r,c]})}o.push({end:1});return o},
apply(S,m,p){if(m.end)return colEnd(S);
  if(m.pl){const[l,r,c]=m.pl;S.lands[l][r][c]={o:p};S.stock[p]--;S.lm2=m.pl;if(!--S.acts||colFull(S))colEnd(S);return}
  const[l,r,c]=m.rm;S.lands[l][r][c]=null;if(!--S.acts)colEnd(S)},
eval(S,p){const bad=q=>{let k=0;for(let l=0;l<S.n;l++)if(l!==q)colonies(S,q,l).filter(c=>!c.ok).forEach(c=>k+=c.cells.length*.4);return k};
  const f=q=>colScore(S,q)-bad(q);return f(p)-maxOther(S,p,f)},
draw(x,root){const S=x.S,p=S.order[S.i];
  const click=(l,r,c)=>{if(!x.mine)return;const v=S.lands[l][r][c];
    if(!v){const m=x.moves.find(m=>m.pl&&m.pl+""===[l,r,c]+"");if(m)x.play(m);return}
    const m=x.moves.find(m=>m.rm&&m.rm+""===[l,r,c]+"");
    if(!m){if(v.o!==p)ask("이 토큰은 뺄 수 없어요. 남의 땅에서 내 토큰에 붙은 것만, 완성된 식민지가 아닌 것만 뺄 수 있어요.",[["확인"]]);return}
    ask("이 "+LN[v.o]+" 토큰을 뺄까요?",[["빼기",()=>x.play(m)],["취소"]])};
  const wrap=$("div",{class:"lands"});
  const flagged=(l,g)=>{g.append($("div",{style:"position:absolute;left:50%;top:50%;width:3px;height:30%;margin-top:-30%;background:#111;pointer-events:none"},$("div",{style:`position:absolute;left:3px;top:0;width:26px;height:17px;background:${LC[l]};-webkit-clip-path:polygon(0 0,100% 50%,0 100%);clip-path:polygon(0 0,100% 50%,0 100%)`})));return g};
  for(const l of[0,1,2,3].map(pos=>POS.indexOf(pos))){if(l>=S.n){wrap.append($("div"));continue}
    wrap.append($("div",{},$("div",{style:`text-align:center;font-weight:700;color:${l===3?"#8a6d00":LC[l]}`},LN[l]+" 본토"),
      flagged(l,grid(4,4,(r,c)=>{const v=S.lands[l][r][c],ln=LINKS[S.n].findIndex(([A,a,B,z])=>A===l&&a+""===[r,c]+""||B===l&&z+""===[r,c]+"");
        return{el:v?disc(LC[v.o],"#fff",ln>=0?"◆":""):ln>=0?"◆"+(ln+1):null,cls:S.lm2&&S.lm2+""===[l,r,c]+""?"last":""}},(r,c)=>click(l,r,c)))))}
  const warn=Object.entries(S.age).map(([k,a])=>{const[q,l]=k.split("-");return LN[q]+"의 "+LN[l]+" 땅 식민지: 패망까지 "+(3-a)+"수"});
  root.append(scoreLine(S.stock.map((v,q)=>LN[q]+" 남은 토큰 "+v)),wrap,$("div",{class:"status"},"◆ 같은 번호끼리 줄로 연결"),warn.length?$("div",{class:"status"},warn.join(" / ")):"",
    x.mine?$("div",{class:"row"},$("button",{onclick:()=>x.play({end:1})},"차례 끝내기")):"");
},
status:S=>"행동 "+S.acts+"번 남음"});

/* 6 더블 경주 */
function dblMoves(S,r,c){const p=S.b[r][c].o,f=p?1:-1,right=p?-1:1,out=[];
  for(const[a,d,mv]of[[f,-1,1],[f,0,1],[f,1,1],[0,right,0]]){const i=r+a,j=c+d;if(!inb(S.b,i,j))continue;const v=S.b[i][j];
    if(!v&&mv)out.push({r:i,c:j});else if(v&&v.o!==p&&i!==0&&i!==9)out.push({r:i,c:j,cap:true})}
  return out}
const dblAll=(S,p)=>all(S.b).filter(a=>a[2].o===p).flatMap(([r,c])=>dblMoves(S,r,c));
const dhome=(S,p)=>S.b[p?9:0].filter(v=>v?.o===p).length;
G({id:"race",name:"더블 경주",n:[2],seats:()=>["백","흑"],
rules:["10:10 흑/백 양면 말, 일렬 세팅.","말 3개를 상대편 끝에 놓으면 승리.","전방 3칸이나 오른쪽의 상대 말을 먹을 수 있다.","먹으면 상대 말은 내 말이 있던 자리로 가서 내 말이 되고, 내 말은 상대 자리에 간다.","먹을 수 있으면 무조건 먹기. 양 끝줄의 말은 먹을 수 없다.","이동은 전방 3칸(오른쪽 이동은 먹을 때만).","150수가 되면 기물이 많은 쪽이 승리.","한 말로 11수 이상 연달아 싸울 수 없다: 같은 말은 10번 연달아 쓰면 다음 차례에는 다른 말을 움직여야 한다."],
guess:["둘 곳이 없으면 차례를 넘기고, 둘 다 없으면 끝줄 말이 많은 쪽이 승리합니다.","150수는 양쪽이 둔 수를 합쳐 셉니다. 기물 수가 같으면 무승부입니다."],
init(){const b=empty(10);let id=1;for(let c=0;c<10;c++){b[0][c]={o:1,id:id++};b[9][c]={o:0,id:id++}}return{b,turn:0,ply:0,nid:id,streak:[{id:0,k:0},{id:0,k:0}]}},
moves(S,p){const o=[],st=S.streak&&S.streak[p];for(const[r,c,v]of all(S.b))if(v.o===p&&!(st&&st.k>=10&&v.id===st.id))for(const m of dblMoves(S,r,c))o.push({f:[r,c],t:[m.r,m.c],cap:m.cap?1:0});return o.some(m=>m.cap)?o.filter(m=>m.cap):o},
apply(S,m){const[r,c]=m.t,me=S.b[m.f[0]][m.f[1]],v=S.b[r][c];S.b[r][c]=me;S.b[m.f[0]][m.f[1]]=v?{o:S.turn,id:S.nid++}:null;
  const st=S.streak[S.turn];if(st.id===me.id)st.k++;else{st.id=me.id;st.k=1}
  if(dhome(S,S.turn)>=3){WIN(S,[S.turn],BWN);return}
  if(++S.ply>=150){const[a,b]=[0,1].map(q=>cnt(S.b,q));WIN(S,a===b?[]:[a>b?0:1],BWN,"150수, 기물 수");return}
  if(GMAP.race.moves(S,S.turn^1).length)S.turn^=1;else if(!GMAP.race.moves(S,S.turn).length){const a=dhome(S,0),b=dhome(S,1);WIN(S,a===b?[]:[a>b?0:1],BWN)}},
eval(S,p){const f=q=>{let s=dhome(S,q)*15+cnt(S.b,q)*2;for(const[r,,v]of all(S.b))if(v.o===q)s+=(q?r:9-r)*.15;return s};return f(p)-f(p^1)},
draw(x,root){const S=x.S;root.append(scoreLine([0,1].map(p=>BW[p].n+" 도착 "+dhome(S,p)+"/3 · 말 "+cnt(S.b,p))),pickBoard(x,10,10,(r,c)=>S.b[r][c]&&bw(S.b[r][c].o)),
  x.mine&&x.moves.some(m=>m.cap)?$("div",{class:"status"},"먹을 수 있으니 반드시 먹어야 해요"):"")},
status:S=>{const st=S.streak&&S.streak[S.turn];return S.ply+"/150수"+(st&&st.k>=8?" · 같은 말 연속 "+Math.min(st.k,10)+"/10"+(st.k>=10?" (그 말은 이번에 못 움직여요)":""):"")}});

/* 7 사냥 */
const zone=(o,r)=>o?r<2:r>5; /* o=1 호랑이(위), 0 사냥패(아래) */
const near=(b,r,c,o)=>DG.filter(([a,d])=>inb(b,r+a,c+d)&&b[r+a][c+d]?.o===o).length;
const HN=["사냥패","호랑이"];
G({id:"hunt",name:"사냥",n:[2],seats:()=>HN,
rules:["호랑이 5마리 대 사람 3명 + 개 2마리.","양쪽 끝 2×8칸은 호랑이와 사냥패 전용 공간. 전용 공간 속에 있으면 공격 불가.","대각선으로 이동하여 2:1 상황이면 1이 죽는다(어느 방향이든).","살아남은 팀이 승리."],
guess:["말은 대각선 1칸 이동. 상대 전용 공간에는 못 들어갑니다.","2:1은 '상대 말 하나에 내 말 2개가 대각선으로 붙고, 그 말 옆에 동료가 없을 때'입니다.","60수 동안 아무도 안 죽으면 말이 많은 쪽이 승리합니다."],
init(){const b=empty(8);[0,2,3,5,7].forEach(c=>b[1][c]={o:1,t:"🐯"});[[0,"사"],[2,"개"],[4,"사"],[5,"개"],[7,"사"]].forEach(([c,t])=>b[6][c]={o:0,t});return{b,turn:0,quiet:0}},
moves:(S,p)=>stepMoves(S,p,(r,c,i,j,a,d)=>a&&d&&!S.b[i][j]&&!zone(p^1,i)),
apply(S,m){const p=S.turn,e=p^1,[r,c]=m.t;S.b[r][c]=S.b[m.f[0]][m.f[1]];S.b[m.f[0]][m.f[1]]=null;S.quiet++;
  const dead=DG.map(([a,d])=>[r+a,c+d]).filter(([i,j])=>inb(S.b,i,j)&&S.b[i][j]?.o===e&&!zone(e,i)&&near(S.b,i,j,p)>=2&&!near(S.b,i,j,e));
  dead.forEach(([i,j])=>{S.b[i][j]=null;S.quiet=0});
  const k=[0,1].map(q=>cnt(S.b,q)),lab=q=>HN[q];
  if(!k[e])WIN(S,[p],lab);else if(S.quiet>=60||(k[0]<2&&k[1]<2))WIN(S,k[0]===k[1]?[]:[k[0]>k[1]?0:1],lab);
  if(all(S.b).some(([i,j,v])=>v.o===e&&DG.some(([a,d])=>inb(S.b,i+a,j+d)&&!S.b[i+a][j+d]&&!zone(p,i+a))))S.turn=e},
eval(S,p){let s=(cnt(S.b,p)-cnt(S.b,p^1))*3;for(const[r,c,v]of all(S.b)){if(zone(v.o,r))continue;const own=near(S.b,r,c,v.o),en=near(S.b,r,c,v.o^1);const risk=en>=1&&!own?.4*en:0;s+=v.o===p?-risk:risk}return s},
draw(x,root){const S=x.S;root.append(scoreLine(["사냥패 "+cnt(S.b,0),"호랑이 "+cnt(S.b,1),"조용한 수 "+S.quiet+"/60"]),
  pickBoard(x,8,8,(r,c)=>{const v=S.b[r][c];return v&&disc(v.o?"#f0a030":"#fff","#111",v.t)},(r,c)=>(r<2||r>5)?"safe":""))},
status:()=>""});

/* 8 돌리기 */
const RB=["#c5362f","#2b62c9"],RBN=["빨강","파랑"];
G({id:"flip",name:"돌리기",n:[2],seats:()=>RBN,K:6,
rules:["10×10 보드, 빨강/파랑 양면 블록 100개.","상대 말이 팔방 한 칸에 있거나, 팔방으로 가두면 그 말들을 다 먹는다.","더 많이 차지한 사람이 이긴다. 2인까지."],
guess:["아무 빈칸에나 놓을 수 있고, 100칸이 다 차면 끝납니다."],
init:()=>({b:empty(10),turn:0}),
moves(S){const o=[];for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(!S.b[r][c])o.push({at:[r,c]});return o},
apply(S,m){const[r,c]=m.at,p=S.turn,fl=[];for(const[a,d]of D8){let i=r+a,j=c+d;const run=[];while(inb(S.b,i,j)&&S.b[i][j]&&S.b[i][j].o!==p){run.push([i,j]);i+=a;j+=d}
    if(run.length){fl.push(run[0]);if(inb(S.b,i,j)&&S.b[i][j]?.o===p)fl.push(...run)}}
  S.b[r][c]={o:p};fl.forEach(([i,j])=>S.b[i][j]={o:p});S.turn^=1;
  if(all(S.b).length===100){const k=cnt(S.b,0);WIN(S,k===50?[]:[k>50?0:1],q=>RBN[q])}},
eval:(S,p)=>cnt(S.b,p)-cnt(S.b,p^1),
draw(x,root){const S=x.S;
  root.append(scoreLine([0,1].map(p=>RBN[p]+" "+cnt(S.b,p))),grid(10,10,(r,c)=>({el:S.b[r][c]&&disc(RB[S.b[r][c].o]),cls:eq(S.lm,[r,c])?"last":""}),(r,c)=>{
    if(!x.mine||S.b[r][c])return;x.play({at:[r,c]})}))},
status:()=>""});

/* 9 폭팔 */
const FWD=[[-1,0],[1,0],[0,1],[0,-1]];
function boomMoves(S,r,c){const v=S.b[r][c];let[a,d]=FWD[v.o];if(v.back){a=-a;d=-d}
  return (a?[[a,-1],[a,0],[a,1]]:[[-1,d],[0,d],[1,d]]).map(([y,z])=>({r:r+y,c:c+z,diag:!!(y&&z)})).filter(m=>inb(S.b,m.r,m.c)&&S.b[m.r][m.c]?.o!==v.o).map(m=>({...m,cap:!!S.b[m.r][m.c]}))}
const boomAll=(S,p)=>all(S.b).filter(a=>a[2].o===p).flatMap(([r,c])=>boomMoves(S,r,c));
const BN=["빨강","파랑","초록","노랑"],BCL=["#c5362f","#2b62c9","#238a47","#e6b800"];
function boomFinish(S,score,fewer){const w=best(score,(a,b)=>fewer?b-a:a-b);WIN(S,w.length>1?[]:w,q=>BN[q])}
G({id:"boom",name:"폭팔",n:[2,3,4],seats:n=>BN.slice(0,n),
rules:["각 팀 말 10개, 11×11 보드. 2~4명.","전진해 상대 말을 먹으면 터지고, 근방 8칸의 것도 사라진다. 단, 대각선으로 잡으면 잡힌 말만 터진다.","2명: 모든 말을 먼저 잃은 사람이 승리.","3·4명: 누군가 다 잃었을 때 말이 가장 많이 남은 사람이 승리.","승자가 없으면(같이 폭발) 말이 많았던 사람이 승.","잡을 수 있으면 무조건 잡아야 한다."],
guess:["'전진'은 앞과 앞 대각선 1칸. 끝줄에 닿으면 방향이 반대가 됩니다.","150수가 지나면 2명은 말이 적은 쪽, 3·4명은 많은 쪽이 승리합니다."],
init(n){const b=empty(11);for(let p=0;p<n;p++)for(let i=0;i<5;i++)for(let k=0;k<2;k++){const u=3+i;const[r,c]=[[10-k,u],[k,u],[u,k],[u,10-k]][p];b[r][c]={o:p}}return{b,turn:0,ply:0}},
moves(S,p){const o=[];for(const[r,c,v]of all(S.b))if(v.o===p)for(const m of boomMoves(S,r,c))o.push({f:[r,c],t:[m.r,m.c],cap:m.cap?1:0,dg:m.diag?1:0});return o.some(m=>m.cap)?o.filter(m=>m.cap):o},
apply(S,m){const[r,c]=m.t,before=[...Array(S.n).keys()].map(q=>cnt(S.b,q)),me=S.b[m.f[0]][m.f[1]],p=S.turn;S.b[m.f[0]][m.f[1]]=null;S.ply++;
  if(m.cap&&!m.dg){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(inb(S.b,r+i,c+j))S.b[r+i][c+j]=null}
  else{S.b[r][c]=me;const[a,d]=FWD[p];const ea=me.back?-a:a,ed=me.back?-d:d;if(ea&&r===(ea<0?0:10)||ed&&c===(ed<0?0:10))me.back=!me.back}
  const after=before.map((_,q)=>cnt(S.b,q)),out=after.flatMap((v,q)=>v?[]:[q]);
  if(out.length){if(S.n===2){if(out.length===1)WIN(S,[out[0]],q=>BN[q]);else boomFinish(S,before,false)}else if(out.length===S.n)boomFinish(S,before,false);else boomFinish(S,after,false);return}
  if(S.ply>=150)return boomFinish(S,after,S.n===2);
  for(let k=1;k<=S.n;k++){const q=(p+k)%S.n;if(boomAll(S,q).length){S.turn=q;return}}boomFinish(S,after,S.n===2)},
eval:(S,p)=>S.n===2?cnt(S.b,1-p)-cnt(S.b,p):cnt(S.b,p)-maxOther(S,p,q=>cnt(S.b,q)),
draw(x,root){const S=x.S;root.append(scoreLine([...Array(S.n).keys()].map(p=>BN[p]+" "+cnt(S.b,p)+"개")),pickBoard(x,11,11,(r,c)=>S.b[r][c]&&disc(BCL[S.b[r][c].o],"#fff",S.b[r][c].back?"↺":"")),
  x.mine&&x.moves.some(m=>m.cap)?$("div",{class:"status"},"잡을 수 있으니 반드시 잡아야 해요"):"")},
status:S=>S.ply+"/150수"});

/* 10 불리한 승리 */
const HUE=[["빨강","#d32f2f"],["노랑","#fdd835"],["주황","#fb8c00"],["갈색","#6d4c41"],["검정","#111111"],["하양","#ffffff"],["회색","#9e9e9e"],["연두","#9ccc65"],["초록","#2e7d32"],["하늘","#81d4fa"],["파랑","#1e63d6"],["남색","#1a237e"],["보라","#7b1fa2"],["자주","#ad1457"],["핑크","#f48fb1"]];
const DARK=[0,3,4,8,10,11,12,13];
const hueStyle=h=>`background:${HUE[h][1]};color:${DARK.includes(h)?"#fff":"#111"}`;
G({id:"minor",name:"불리한 승리",n:[3,4,5,6],sim:true,
rules:["15가지 색 토큰.","3~6명.","각자 비공개로 내고, 모두 낸 순간 자동으로 공개된다.","다수가 지고 소수가 이긴다. 2명이 이기면 똑같이 분배하고, 다수와 소수가 없으면 랜덤으로 돌려받는다.","한 사람이 토큰을 모두 비우면 끝난다.","300판 안에 끝나지 않으면 그때 토큰이 가장 많은 사람이 승리한다."],
guess:["각자 15색을 하나씩 가지고, 매 판 몰래 1개를 냅니다. 같은 색을 가장 적게 낸 쪽이 '소수'입니다.","나눠떨어지지 않는 토큰은 승자에게 랜덤으로 갑니다. 끝났을 때 토큰이 가장 많은 사람이 승리합니다."],
init:n=>({hands:Array.from({length:n},()=>HUE.map((_,i)=>i)),show:null,res:"",rd:0}),
opts:(S,i)=>[...new Set(S.hands[i])].sort((a,b)=>a-b).map(h=>{const k=S.hands[i].filter(v=>v===h).length;return[HUE[h][0]+(k>1?"×"+k:""),h,hueStyle(h)]}),
resolve(S,p){const nm=i=>S.nm[i];p.forEach((h,i)=>S.hands[i].splice(S.hands[i].indexOf(h),1));
  const size=p.map(h=>p.filter(v=>v===h).length),min=Math.min(...size),pot=shufS(S,[...p]);let res;
  if(min===Math.max(...size)){pot.forEach((h,i)=>S.hands[i].push(h));res="다수·소수가 없어 랜덤으로 돌려받음"}
  else{const w=shufS(S,size.flatMap((v,i)=>v===min?[i]:[]));pot.forEach((h,i)=>S.hands[w[i%w.length]].push(h));res=w.sort().map(nm).join(", ")+" 승"}
  S.show=[...p];S.res=res;S.rd=(S.rd||0)+1;
  if(S.hands.some(h=>!h.length))WIN(S,best(S.hands,(a,b)=>a.length-b.length),nm);
  else if(S.rd>=300)WIN(S,best(S.hands,(a,b)=>a.length-b.length),nm,"300판, 토큰 수")},
eval:(S,p)=>S.hands[p].length-maxOther(S,p,q=>S.hands[q].length),
draw(x,root){const S=x.S;root.append(scoreLine(S.hands.map((h,i)=>S.nm[i]+": "+h.length+"개")));
  if(S.show){root.append($("div",{class:"status"},"직전 판 공개"));S.show.forEach((h,i)=>root.append($("div",{class:"row"},S.nm[i],$("span",{style:hueStyle(h)+";border:1.5px solid #111;border-radius:8px;padding:4px 10px"},HUE[h][0]))));root.append($("div",{class:"status"},S.res))}},
status:S=>(S.rd||0)+"/300판"});

/* 11 뛰어넘기 */
function jumps(S,r,c){const v=S.b[r][c],f=v.o?1:-1;return (v.k?D8:[[f,-1],[f,1]]).filter(([a,d])=>inb(S.b,r+2*a,c+2*d)&&S.b[r+a][c+d]&&S.b[r+a][c+d].o!==v.o&&!S.b[r+2*a][c+2*d]).map(([a,d])=>({r:r+2*a,c:c+2*d,over:[r+a,c+d]}))}
const steps=(S,r,c)=>{const v=S.b[r][c],f=v.o?1:-1;return (v.k?D8:[[f,-1],[f,1]]).filter(([a,d])=>inb(S.b,r+a,c+d)&&!S.b[r+a][c+d]).map(([a,d])=>({r:r+a,c:c+d}))};
const canJump=(S,p)=>all(S.b).some(([r,c,v])=>v.o===p&&jumps(S,r,c).length);
const canMove=(S,p)=>all(S.b).some(([r,c,v])=>v.o===p&&(jumps(S,r,c).length||steps(S,r,c).length));
function jumpEnd(S){const p=S.turn,e=p^1;S.chain=null;S.n2=0;
  if(!all(S.b).some(a=>a[2].o===e)||!canMove(S,e)){WIN(S,[p],BWN);return}S.turn=e}
G({id:"jump",name:"뛰어넘기",n:[2],seats:()=>["백","흑"],
rules:["말 20개, 대각선 배열.","졸은 대각선으로 뛰어넘어 먹고, 한 번에 최대 3개까지 먹을 수 있다.","상대편 라인에 닿으면 왕. 왕은 팔방으로 갈 수 있다(졸은 전방 대각선만).","한쪽이 전멸하면 끝.","먹을 수 있으면 2수 안에 먹기."],
guess:["먹을 수 있는데 한 번 미루면, 다음 내 차례에는 반드시 먹어야 합니다.","둘 수 없는 쪽은 패배합니다."],
init(){const b=empty(10);for(let r=0;r<2;r++)for(let c=0;c<10;c++){if((r+c)%2)b[r][c]={o:1};if((8+r+c)%2)b[8+r][c]={o:0}}return{b,turn:0,defer:[false,false],chain:null,n2:0}},
moves(S,p){if(S.chain){const[r,c]=S.chain;return[...jumps(S,r,c).map(j=>({f:[r,c],t:[j.r,j.c],ov:j.over})),{stop:1}]}
  const must=S.defer[p]&&canJump(S,p),o=[];
  for(const[r,c,v]of all(S.b))if(v.o===p){for(const j of jumps(S,r,c))o.push({f:[r,c],t:[j.r,j.c],ov:j.over});if(!must)for(const s of steps(S,r,c))o.push({f:[r,c],t:[s.r,s.c]})}
  return o},
apply(S,m){if(m.stop)return jumpEnd(S);
  const[r,c]=m.t,v=S.b[m.f[0]][m.f[1]],p=S.turn;if(!S.chain)S.defer[p]=!m.ov&&canJump(S,p);
  S.b[m.f[0]][m.f[1]]=null;S.b[r][c]=v;if(m.ov){S.b[m.ov[0]][m.ov[1]]=null;S.n2++;S.defer[p]=false}
  if(!v.k&&r===(p?9:0)){v.k=true;return jumpEnd(S)}
  if(m.ov&&S.n2<3&&jumps(S,r,c).length){S.chain=[r,c];return}jumpEnd(S)},
eval(S,p){const f=q=>all(S.b).reduce((s,[r,,v])=>s+(v.o===q?(v.k?2.5:1+(q?r:9-r)*.03):0),0);return f(p)-f(p^1)},
draw(x,root){const S=x.S;if(S.chain)x.ui.sel=S.chain;
  root.append(scoreLine([0,1].map(p=>BW[p].n+" "+cnt(S.b,p)+"개")),pickBoard(x,10,10,(r,c)=>{const v=S.b[r][c];return v&&bw(v.o,v.k?"♛":"")},(r,c)=>(r+c)%2?"safe":""),
    S.chain&&x.mine?$("div",{class:"row"},$("button",{onclick:()=>x.play({stop:1})},"그만 먹고 차례 끝내기")):"",x.mine&&!S.chain&&S.defer[S.turn]&&canJump(S,S.turn)?$("div",{class:"status"},"이번에는 반드시 먹어야 해요"):"")},
status:S=>S.chain?"이어서 먹을 수 있어요":""});

/* 12 카드 전쟁 */
const cn=v=>v===14?"왕":v===15?"조커":String(v);
const csum=a=>a.reduce((t,v)=>t+v,0);
G({id:"card",name:"카드 전쟁",n:[2,3,4],sim:true,
rules:["각자 1~13 카드, 왕 1장, 조커 1장. 2~4명.","큰 수가 이긴다. 3·4명에서 2~3명의 수가 같으면 다른 사람이 이긴다. 2명에서 같으면 다시 가져온다.","이긴 사람이 낸 카드를 모두 가져가며 재사용 불가.","다 떨어지면 점수가 높은 쪽 승리(왕 14, 조커 15). 점수가 같으면 카드 수가 적은 사람."],
guess:["같은 수는 빼고 겹치지 않은 카드끼리 겨룹니다. 전부 겹치면 다시 가져갑니다.","마지막 한 장이 전부 겹치면 버립니다.","각자 몰래 고르고, 모두 고르면 자동으로 공개됩니다."],
init:n=>({hands:Array.from({length:n},()=>Array.from({length:15},(_,i)=>i+1)),got:Array.from({length:n},()=>[]),log:""}),
opts:(S,i)=>S.hands[i].map(v=>[cn(v),v]),
resolve(S,p){const nm=i=>S.nm[i];p.forEach((v,i)=>S.hands[i].splice(S.hands[i].indexOf(v),1));
  const uni=p.filter(v=>p.filter(u=>u===v).length===1);let res;
  if(uni.length){const w=p.indexOf(Math.max(...uni));S.got[w].push(...p);res=nm(w)+"가 가져감"}
  else if(S.hands.every(h=>!h.length))res="모두 겹쳐 버림";
  else{p.forEach((v,i)=>{S.hands[i].push(v);S.hands[i].sort((a,b)=>a-b)});res="겹쳐서 다시 가져감"}
  S.log="직전: "+p.map((v,i)=>nm(i)+" "+cn(v)).join(", ")+" → "+res;
  if(S.hands.every(h=>!h.length))WIN(S,best(S.got,(a,b)=>(csum(a)-csum(b))||b.length-a.length),nm)},
eval:(S,p)=>csum(S.got[p])-maxOther(S,p,q=>csum(S.got[q]))+csum(S.hands[p])*.15,
draw(x,root){const S=x.S;root.append(scoreLine(S.got.map((g,i)=>S.nm[i]+": "+csum(g)+"점 ("+g.length+"장)")),$("div",{class:"status"},S.log))},
status:S=>"남은 카드 "+S.hands[0].length+"장"});

/* 13 졸 전쟁 */
const N={},E=[],ADJ={};
const node=(k,x,y,z)=>{N[k]={x,y,z};ADJ[k]=new Set()};
const path=(...k)=>{for(let i=1;i<k.length;i++){E.push([k[i-1],k[i]]);ADJ[k[i-1]].add(k[i]);ADJ[k[i]].add(k[i-1])}};
for(const[side,xs]of[["l",[20,75,130,185]],["r",[700,645,590,535]]]){node(side+"0",xs[0],170,"b");[[1,57],[2,100],[3,135]].forEach(([i,h])=>["t","m","d"].forEach((t,j)=>node(side+i+t,xs[i],170+(j-1)*h,"b")))}
node("A",215,35);node("Am",215,170);node("B",215,305);node("C",505,35);node("Cm",505,170);node("D",505,305);
node("a",280,90);node("am",280,170);node("b",280,250);node("c",440,90);node("cm",440,170);node("d",440,250);
node("T",360,35,"r");node("Bt",360,305,"r");node("t2",360,90);node("b2",360,250);
[["s1",328,138],["sT",360,138],["s2",392,138],["sR",392,170],["s3",392,202],["sB",360,202],["s4",328,202],["sL",328,170]].forEach(a=>node(...a,"r"));
for(const s of"lr"){for(const t of"tmd")path(s+"0",s+"1"+t,s+"2"+t,s+"3"+t);for(let i=1;i<4;i++)path(s+i+"t",s+i+"m",s+i+"d")}
path("l3t","A","Am","B","l3d");path("r3t","C","Cm","D","r3d");path("l3m","Am","am","sL");path("sR","cm","Cm","r3m");
path("A","T","C");path("B","Bt","D");path("A","a","s1");path("B","b","s4");path("C","c","s2");path("D","d","s3");
path("a","t2","c");path("b","b2","d");path("a","am","b");path("c","cm","d");path("T","t2","sT");path("Bt","b2","sB");
path("s1","sT","s2","sR","s3","sB","s4","sL","s1");
const SPAWN=["sT","sR","sB","sL"];
const LINES=[["l0","l1m","l2m","l3m","Am","am","sL","sR","cm","Cm","r3m","r2m","r1m","r0"],["T","t2","sT","sB","b2","Bt"]];
function pawnSpawn(S){for(const k of SPAWN)if(!S.at[k]&&S.res>0){S.at[k]="p";S.res--}}
const pawns=S=>Object.values(S.at).filter(v=>v==="p").length,leaders=S=>Object.keys(S.at).filter(k=>S.at[k]==="L");
const PN=["지도자","졸"];
function pawnSettle(S,moved){
  for(const ln of LINES)for(let i=0;i+3<ln.length;i++){const w=ln.slice(i,i+4),ls=w.filter(k=>S.at[k]==="L"),ps=w.filter(k=>S.at[k]==="p");
    if(ls.length===1&&ps.length===3&&w.includes(moved)){const li=w.indexOf(ls[0]);ps.sort((a,b)=>Math.abs(w.indexOf(a)-li)-Math.abs(w.indexOf(b)-li));S.at[ps[0]]="L"}}
  for(const k of leaders(S)){const r1=[...ADJ[k]],r2=new Set(r1.flatMap(a=>[...ADJ[a]]).filter(a=>a!==k&&!r1.includes(a)&&N[a].z!=="b"));
    if(r1.every(a=>S.at[a]==="p")&&[...r2].every(a=>S.at[a]==="p"))delete S.at[k]}
  pawnSpawn(S);
  if(!leaders(S).length){if(!S.rev[0]){S.rev[0]=true;S.at.l0="L";S.note="지도자가 부활권을 써서 왼쪽 끝에서 부활!"}else WIN(S,[1],q=>PN[q])}
  else if(!pawns(S)&&!S.res){if(!S.rev[1]){S.rev[1]=true;S.res=15;pawnSpawn(S);S.note="졸 전원 부활!"}else WIN(S,[0],q=>PN[q])}}
G({id:"pawn",name:"졸 전쟁",n:[2],seats:()=>["지도자(파랑)","졸(빨강)"],
rules:["지도자(파랑) 1개 대 졸(빨강) 15개. 지도자는 왼쪽 끝, 졸은 가운데 4곳에서 시작하고 비면 채워진다.","파랑 지역은 지도자만, 빨강 지역은 졸만. 상대 영역으로 가면 죽는다.","지도자는 모든 방향 한 칸의 졸을 먹을 수 있다.","졸은 지도자를 2겹으로 완벽히 포위해야 죽일 수 있다.","지도자와 졸 3개가 일렬이 되면 졸이 지도자가 된다.","지도자가 졸을 다 먹거나 죽으면 끝.","부활권: 양측 한 번씩 전원 부활. 졸이 다 죽기 전에 부활하려 하면 지도자가 거부할 수 있다."],
guess:["2겹 포위 = 지도자에서 1칸, 2칸 떨어진 점이 모두 졸일 때.","일렬은 가운데 가로줄·세로줄에서 4개가 연달아 놓일 때이며, 지도자 옆 졸이 지도자가 됩니다.","졸의 부활 요청은 차례마다 한 번만 할 수 있습니다."],
init(){const S={at:{l0:"L"},res:15,turn:0,ate:0,rev:[false,false],req:0,asked:0,note:""};pawnSpawn(S);return S},
actors:S=>[S.req?0:S.turn],
moves(S,p){if(S.req)return p===0?[{ans:0},{ans:1}]:[];const o=[],me=p?"p":"L";
  for(const k in S.at)if(S.at[k]===me)for(const t of ADJ[k])if(p===0?S.at[t]!=="L":!S.at[t])o.push({f:k,t});
  if(p===1&&!S.rev[1]&&!S.asked)o.push({req:1});return o},
apply(S,m,p){if(m.req){S.req=1;S.asked=1;return}
  if("ans"in m){S.req=0;if(m.ans){S.rev[1]=true;S.res=15-pawns(S);pawnSpawn(S);S.note="졸 전원 부활!"}else S.note="지도자가 졸의 부활을 거부했어요";return}
  const s=m.f,k=m.t;S.note="";
  if(p===0){if(S.at[k]==="p")S.ate++;delete S.at[s];if(N[k].z!=="r")S.at[k]="L";else S.note="지도자가 빨강 지역에 들어가 죽었어요"}
  else{delete S.at[s];if(N[k].z!=="b")S.at[k]="p";else S.note="졸이 파랑 지역에 들어가 죽었어요"}
  pawnSettle(S,k);S.turn^=1;S.asked=0},
eval(S,p){let v=S.ate*2+leaders(S).length*6-pawns(S)*.3-S.res*.3+(S.rev[0]?0:3)-(S.rev[1]?0:3);
  for(const k of leaders(S))for(const a of ADJ[k])if(S.at[a]==="p")v-=.5;return p===0?v:-v},
draw(x,root){const S=x.S,s=x.ui.sel;
  const can=k=>s&&x.moves.some(m=>m.f===s&&m.t===k);
  const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");const tall=innerWidth<600,P=n=>tall?[n.y,720-n.x]:[n.x,n.y];svg.setAttribute("viewBox",tall?"0 0 340 720":"0 0 720 340");svg.setAttribute("width","100%");
  const el=(t,a,f)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(f)e.onclick=f;svg.append(e);return e};
  E.forEach(([a,b])=>el("line",{x1:P(N[a])[0],y1:P(N[a])[1],x2:P(N[b])[0],y2:P(N[b])[1],stroke:"#222","stroke-width":2}));
  for(const[k,n]of Object.entries(N)){const v=S.at[k];const[cx,cy]=P(n);
    el("circle",{cx,cy,r:v?15:7,fill:v==="L"?"#1a2a7a":v==="p"?"#c5362f":n.z==="b"?"#a9c4ee":n.z==="r"?"#f0aaa4":"#fffbe6",stroke:k===s?"#00a0ff":can(k)?"#1c8a4a":k===S.lm?"#e08a00":"#222","stroke-width":k===s||can(k)||k===S.lm?6:1.5});
    el("circle",{cx,cy,r:18,fill:"transparent",class:"hit","data-n":k},()=>{if(!x.mine)return;if(can(k))return x.play(x.moves.find(m=>m.f===s&&m.t===k));if(x.moves.some(m=>m.f===k)){x.ui.sel=k;x.redraw()}})}
  const box=$("div",{style:`background:#fff8e8;border:3px solid #5a361e;border-radius:8px;margin:0 auto;max-width:${tall?360:600}px`});box.append(svg);
  const req=x.mine&&x.moves.find(m=>m.req);
  root.append(scoreLine(["판 위 졸 "+pawns(S),"대기 졸 "+S.res,"잡힌 졸 "+S.ate,"부활권 지도자 "+(S.rev[0]?"씀":"있음")+" · 졸 "+(S.rev[1]?"씀":"있음")]),box,$("div",{class:"status"},S.note||(tall?"세로 화면이라 판을 돌렸어요 — 왼쪽 끝이 아래입니다":"")),
    req?$("div",{class:"row"},$("button",{onclick:()=>x.play(req)},"졸 전원 부활 요청")):"",
    S.req&&x.mine?$("div",{class:"row"},$("span",{},"졸이 전원 부활을 요청했어요."),$("button",{onclick:()=>x.play({ans:1})},"받아들임"),$("button",{onclick:()=>x.play({ans:0})},"거부")):"");
},
status:S=>S.req?"지도자가 부활 요청에 답할 차례":""});

/* 14 커리어 */
const KN={K:"지도",Q:"부관",R:"장관",S:"신하",B:"공작",N:"기사",P:"병"};
const KV={K:0,Q:9,R:5,B:5,N:3,S:2,P:1};
const L21=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],L32=[[3,2],[2,3],[-3,2],[-2,3],[3,-2],[2,-3],[-3,-2],[-2,-3]];
function raw(b,r,c,check){const v=b[r][c],f=v.o?1:-1,out=[];
  const add=(i,j)=>{if(inb(b,i,j)&&b[i][j]?.o!==v.o){out.push([i,j]);return true}return false};
  const slide=ds=>ds.forEach(([a,d])=>{let i=r+a,j=c+d;while(add(i,j)&&!b[i][j]){i+=a;j+=d}});
  const leap=ds=>ds.forEach(([a,d])=>add(r+a,c+d));
  switch(v.t){
    case"K":leap(D8);if(check)D4.forEach(([a,d])=>{if(inb(b,r+a,c+d)&&!b[r+a][c+d])add(r+2*a,c+2*d)});break;
    case"Q":slide(D8);leap(L21);break;
    case"R":slide(D4);leap(DG);break;
    case"B":slide(DG);leap(D4);break;
    case"N":leap(L21);leap(L32);break;
    case"S":leap([[f,-1],[f,0],[f,1]]);if(inb(b,r+f,c)&&!b[r+f][c])add(r+2*f,c);break;
    case"P":for(const d of[-1,0,1]){const i=r+f,j=c+d;if(inb(b,i,j)&&(b[i][j]?b[i][j].o!==v.o:d!==0))out.push([i,j])}break}
  return out}
function inCheck(b,p){const k=all(b).find(a=>a[2].o===p&&a[2].t==="K");if(!k)return true;return all(b).some(([r,c,v])=>v.o!==p&&raw(b,r,c,false).some(([i,j])=>i===k[0]&&j===k[1]))}
function legal(b,r,c){const v=b[r][c],chk=inCheck(b,v.o);
  return raw(b,r,c,chk).filter(([i,j])=>{const t=b[i][j];b[i][j]=v;b[r][c]=null;const bad=inCheck(b,v.o);b[r][c]=v;b[i][j]=t;return!bad})}
function careerFinish(S){const p=S.turn,e=p^1,ct=q=>cnt(S.b,q);
  const mat=why=>{const a=ct(0),b=ct(1);WIN(S,a===b?[]:[a>b?0:1],BWN,why)};
  const c=inCheck(S.b,e),moves=all(S.b).some(([r,cc,v])=>v.o===e&&legal(S.b,r,cc).length);
  if(S.promo[p]>=3)WIN(S,[p],BWN,"병 3개 승급");
  else if(c&&!moves)WIN(S,[p],BWN,"체크메이트");else if(ct(0)===1||ct(1)===1)mat("킹만 남음");else if(!moves)mat("움직일 수 없음");else S.turn=e}
G({id:"career",name:"커리어",n:[2],seats:()=>["백","흑"],K:5,R:24,opts:["2분 타이머 켜기"],
rules:["지도자 1, 부관 1, 신하 2, 장관 2, 공작 2, 기사 2, 병사 10.","지도자: 팔방 1칸. 포위(공격) 때만 사방 2칸 가능.","부관: 팔방 무제한 + 한 칸 사방과 한 칸 대각선.","장관: 사방 무제한 + 대각선 1칸. 공작: 대각선 무제한 + 사방 1칸.","신하: 전방 3칸, 직진은 최대 2칸.","기사: 한 칸 사방 + 한 칸 대각선, 한 칸 사방 + 두 칸 대각선.","병: 대각선 전진. 잡을 때는 전방 3칸. 끝에 닿거나 말 3개를 잡으면 부관·장관·공작으로 승급.","체크는 체스와 같다: 지도자가 공격받으면 피하거나, 막거나, 공격한 말을 잡아야 한다. 체크메이트면 승리.","병 3개 승급 또는 체크메이트로 승리.","수정 규칙: 승부차기는 없고, 승부차기 상황(움직일 수 없음, 킹만 남음)이면 말이 많은 쪽 승리. 2분 이상 안 두면 패배."],
guess:["처음 배치: 장관·공작·기사·신하·지도자·부관·신하·기사·공작·장관, 그 앞에 병 10개.","기사는 다른 말을 뛰어넘습니다. 둘 수는 없는데 체크가 아니면 말이 많은 쪽이 승리합니다.","승부차기 판(6×8)은 쓰지 않습니다.","2분 타이머는 사람 차례에만 흐릅니다."],
init(n,o){const b=empty(10);["R","B","N","S","K","Q","S","N","B","R"].forEach((t,c)=>{b[0][c]={t,o:1};b[9][c]={t,o:0}});for(let c=0;c<10;c++){b[1][c]={t:"P",o:1,k:0};b[8][c]={t:"P",o:0,k:0}}return{b,turn:0,promo:[0,0],timer:!!o}},
moves(S,p){const o=[];for(const[r,c,v]of all(S.b)){if(v.o!==p)continue;for(const[i,j]of legal(S.b,r,c)){const t=S.b[i][j];
  if(v.t==="P"&&t?.t!=="K"&&(i===(v.o?9:0)||(t&&v.k+1>=3)))for(const up of["Q","R","B"])o.push({f:[r,c],t:[i,j],up});else o.push({f:[r,c],t:[i,j]})}}return o},
apply(S,m,p){if(m.timeout){WIN(S,[p^1],BWN,"시간 초과");return}
  const v=S.b[m.f[0]][m.f[1]],[r,c]=m.t,t=S.b[r][c];S.b[m.f[0]][m.f[1]]=null;S.b[r][c]=v;
  if(t?.t==="K"){WIN(S,[p],BWN);return}
  if(t&&v.t==="P")v.k++;if(m.up){v.t=m.up;S.promo[p]++}careerFinish(S)},
eval(S,p){let s=0;for(const[,,v]of all(S.b))s+=(v.o===p?1:-1)*KV[v.t];s+=(S.promo[p]-S.promo[p^1])*3;if(inCheck(S.b,p^1))s+=.4;if(inCheck(S.b,p))s-=.4;return s},
draw(x,root){const S=x.S,chk=!S.win&&inCheck(S.b,S.turn);
  root.append(scoreLine([0,1].map(p=>BW[p].n+" 승급 "+S.promo[p]+"/3")),pickBoard(x,10,10,(r,c)=>{const v=S.b[r][c],el=v&&bw(v.o,KN[v.t]);if(el&&chk&&v.t==="K"&&v.o===S.turn)el.classList.add("shake");return el},(r,c)=>(r+c)%2?"safe":""),
    chk?$("div",{class:"status"},"체크! 지도자를 지켜야 해요"):"")},
status:()=>""});
