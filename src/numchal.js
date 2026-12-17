
/* ================= 숫자 챌린지 (그림자 DOM 안에 따로 돌아감) ================= */
let NC_HOST=null;
function numchalHost(){if(NC_HOST)return NC_HOST;NC_HOST=document.createElement("div");NC_HOST.style.cssText="border-radius:10px;overflow:hidden;border:3px solid #5a361e";
  const NCR=NC_HOST.attachShadow({mode:"open"});NCR.innerHTML="<style>"+NC_CSS+"</style>"+NC_BODY;
  (function(NCR){

/* ===== 숫자 챌린지 규칙 엔진 ===== */
const MAXN = 30, GAP_OUT = 50;
const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const divSum = n => { let s = 0; for (let i = 1; i < n; i++) if (n % i === 0) s += i; return s; };
const root = n => Math.round(Math.sqrt(n));
const isSquare = n => root(n) * root(n) === n;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function kindOf(n) { /* prime | perfect | abundant | plain(A: 셋 다 아닌 수, 1 포함) */
  if (n > 1 && isPrime(n)) return 'prime';
  const s = n > 1 ? divSum(n) : 0;
  return n > 1 && s === n ? 'perfect' : (n > 1 && s > n ? 'abundant' : 'plain');
}
/* 제곱수 s가 x에게 규칙 7을 적용받는가 (소수, 자신의 루트의 배수(자신 제외)는 예외) */
function squareBeats(s, x) {
  if (s === 1 || !isSquare(s)) return false;
  if (isPrime(x)) return false;
  if (x !== s && x % root(s) === 0) return false;
  return true;
}
/* 두 수의 대결. aFirst: a가 먼저 냈는가. 반환 {w:'a'|'b'|null, rule, type(1=합, 2=이긴 수)} */
function duel(a, b, aFirst) {
  const big = a > b ? 'a' : 'b', small = a > b ? 'b' : 'a';
  if (a === b) return { w: aFirst ? 'a' : 'b', rule: '같은 수는 먼저 낸 쪽 승 (기본 2)', type: 2 };
  if (a === 1 || b === 1) {
    const one = a === 1 ? 'a' : 'b', other = one === 'a' ? b : a;
    return other % 2 ? { w: one === 'a' ? 'b' : 'a', rule: '1은 홀수에게 짐 (기본 4)', type: 2 }
                     : { w: one, rule: '1은 짝수에게 이김 (기본 4)', type: 2 };
  }
  const sa = squareBeats(a, b), sb = squareBeats(b, a);
  if (sa !== sb) return { w: sa ? 'a' : 'b', rule: '제곱수 ' + (sa ? a : b) + '은 예외가 아닌 상대를 이김 (부가 11)', type: 2 };
  const ka = kindOf(a), kb = kindOf(b), has = k => ka === k || kb === k, who = k => (ka === k ? 'a' : 'b');
  /* 부가 1~6: 소수·완전수·초과수끼리 */
  if (ka === 'prime' && kb === 'prime') return { w: big, rule: '소수 vs 소수: 큰 쪽 승 (부가 1)', type: 1 };
  if (has('prime') && has('abundant')) return { w: who('prime'), rule: '소수 vs 초과수: 소수 승 (부가 2)', type: 2 };
  if (ka === 'abundant' && kb === 'abundant') return { w: small, rule: '초과수 vs 초과수: 작은 쪽 승 (부가 3)', type: 2 };
  if (has('abundant') && has('perfect')) return { w: who('abundant'), rule: '초과수 vs 완전수: 초과수 승 (부가 4)', type: 2 };
  if (ka === 'perfect' && kb === 'perfect') return { w: small, rule: '완전수 vs 완전수: 작은 쪽 승 (부가 5)', type: 2 };
  if (has('perfect') && has('prime')) return { w: who('perfect'), rule: '완전수 vs 소수: 완전수 승 (부가 6)', type: 2 };
  /* 기본 6: 최대공약수 */
  const g = gcd(a, b);
  if (g > 1) return g % 2 ? { w: null, rule: '최대공약수 ' + g + '(홀수): 무승부 (기본 6)', type: 2 }
                           : { w: small, rule: '최대공약수 ' + g + '(짝수): 작은 쪽 승 (기본 6)', type: 2 };
  /* 부가 7~10: A(소수·완전수·초과수가 아닌 수)가 낀 대결 */
  if (has('prime')) return { w: who('prime'), rule: 'A vs 소수: 소수 승 (부가 7)', type: 2 };
  if (has('perfect')) return { w: who('perfect'), rule: 'A vs 완전수: 완전수 승 (부가 8)', type: 2 };
  if (has('abundant')) return { w: who('plain'), rule: 'A vs 초과수: A 승 (부가 9)', type: 2 };
  return { w: big, rule: 'A vs A: 큰 쪽 승 (부가 10)', type: 2 };
}
/* 한 라운드. plays: 낸 순서대로 [{id, n}] */
function resolveRound(plays) {
  const k = plays.length, wins = Array(k).fill(0), losses = Array(k).fill(0), t1 = Array(k).fill(true), log = [];
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
    const r = duel(plays[i].n, plays[j].n, true);
    const wi = r.w === 'a' ? i : r.w === 'b' ? j : -1;
    if (wi >= 0) { const li = wi === i ? j : i; wins[wi]++; losses[li]++; if (r.type !== 1) t1[wi] = false; }
    log.push({ a: i, b: j, w: wi, rule: r.rule });
  }
  const cand = []; for (let i = 0; i < k; i++) if (losses[i] === 0 && wins[i] > 0) cand.push(i);
  if (cand.length !== 1) return { winner: -1, points: 0, log, reason: cand.length ? '무패 플레이어가 여럿이라 무승부' : '승자가 가려지지 않아 무승부' };
  const w = cand[0], sum = plays.reduce((s, p) => s + p.n, 0);
  const sumMode = t1[w];
  return { winner: w, points: sumMode ? sum : plays[w].n, sumMode, log, reason: '' };
}

/* ===== 한 라운드 진행(순수 함수)과 AI ===== */
function simRound(scores, alive, picks, round) {
  const res = resolveRound(picks), sc = scores.slice(), al = alive.slice();
  if (res.winner >= 0) sc[picks[res.winner].id] += res.points;
  const leader = Math.max(...sc.map((s, i) => al[i] ? s : -1)), out = [];
  al.forEach((a, i) => { if (a && leader - sc[i] >= GAP_OUT) { al[i] = false; out.push(i); } });
  const left = al.filter(Boolean).length;
  return { res, sc, al, out, leader, over: left <= 1 || round >= MAXN };
}
/* 내(AI, id 1)가 a, 상대(id 0)가 b를 냈을 때 AI 기준 점수 변화 */
function aiVal(a, b, aiFirst) {
  const plays = aiFirst ? [{ id: 1, n: a }, { id: 0, n: b }] : [{ id: 0, n: b }, { id: 1, n: a }];
  const r = resolveRound(plays);
  return r.winner < 0 ? 0 : (plays[r.winner].id === 1 ? r.points : -r.points);
}
let STR = null;
function strength(n) { /* 한 수가 앞으로 평균적으로 얼마나 센가 */
  if (!STR) { STR = []; for (let a = 1; a <= MAXN; a++) { let s = 0; for (let b = 1; b <= MAXN; b++) s += (aiVal(a, b, true) + aiVal(a, b, false)) / 2; STR[a] = s / MAXN; } }
  return STR[n];
}
const pickRand = arr => arr[Math.floor(Math.random() * arr.length)];
/* 허수아비 학습(fictitious play)으로 혼합 전략을 구한다 */
function mixedStrategy(mat, iters) {
  const R = mat.length, C = mat[0].length, rc = Array(R).fill(1), cc = Array(C).fill(1);
  for (let t = 0; t < iters; t++) {
    let bi = 0, bv = -1e18;
    for (let i = 0; i < R; i++) { let v = 0; for (let j = 0; j < C; j++) v += cc[j] * mat[i][j]; if (v > bv) { bv = v; bi = i; } }
    let bj = 0, wv = 1e18;
    for (let j = 0; j < C; j++) { let v = 0; for (let i = 0; i < R; i++) v += rc[i] * mat[i][j]; if (v < wv) { wv = v; bj = j; } }
    rc[bi]++; cc[bj]++;
  }
  const sum = rc.reduce((x, y) => x + y, 0); return rc.map(x => x / sum);
}
/* level: easy | normal | hard. mine/theirs: 남은 수. diff: (AI 점수 - 사람 점수) */
function aiChoose(level, mine, theirs, aiFirst, diff) {
  if (level === 'easy' || !theirs.length) return pickRand(mine);
  const mat = mine.map(a => theirs.map(b => {
    let v = aiVal(a, b, aiFirst);
    if (level === 'hard') { const d = diff + v; if (d >= GAP_OUT) v += 60; else if (d <= -GAP_OUT) v -= 60; }
    return v;
  }));
  if (level === 'hard') {
    const p = mixedStrategy(mat, 500), means = mat.map(r => r.reduce((a, b) => a + b, 0) / r.length), gi = means.indexOf(Math.max(...means));
    p.forEach((v, i) => p[i] = v * 0.5 + (i === gi ? 0.5 : 0));
    let x = Math.random(), k = 0;
    for (; k < p.length - 1; k++) { x -= p[k]; if (x <= 0) break; }
    return mine[k];
  }
  let best = -1e9, pool = [];
  mine.forEach((a, i) => {
    const score = mat[i].reduce((s, x) => s + x, 0) / mat[i].length + Math.random() * 1.5;
    if (score > best) { best = score; pool = [a]; } else if (score === best) pool.push(a);
  });
  return pickRand(pool);
}

/* ===== 화면 ===== */
const LS_KEY = 'numchal-record-v1', LS_LP = 'numchal-lessons-v1';
const LEVELS = { easy:'쉬움', normal:'보통', hard:'어려움' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $app = NCR.getElementById('app');

function fresh() {
  return { mode:'hub', phase:'setup', n:2, names:['플레이어 1','플레이어 2','플레이어 3','플레이어 4'], level:'normal', myName:'나',
    scores:[], used:[], alive:[], round:0, order:[], picks:[], turn:0, sel:null, last:null, final:null, me:0,
    calc:[12,18], leaveAsk:false, pend:null, lesson:null, joinCode:'' };
}
let S = fresh();
let REC = loadRec(), LP = loadLP();
function loadRec() { try { const r = JSON.parse(localStorage.getItem(LS_KEY)); if (r && r.players) return r; } catch (e) {} return { players:{}, games:[] }; }
function saveRec() { try { localStorage.setItem(LS_KEY, JSON.stringify(REC)); } catch (e) {} }
function loadLP() { try { const r = JSON.parse(localStorage.getItem(LS_LP)); if (Array.isArray(r)) return r; } catch (e) {} return []; }
function saveLP() { try { localStorage.setItem(LS_LP, JSON.stringify(LP)); } catch (e) {} }

const PRIMES = [], PERFECT = [], ABUND = [], SQUARES = [];
for (let n = 1; n <= MAXN; n++) { const k = kindOf(n); if (k==='prime') PRIMES.push(n); if (k==='perfect') PERFECT.push(n); if (k==='abundant') ABUND.push(n); if (isSquare(n)) SQUARES.push(n); }
function tagsOf(n) {
  const t = [], k = kindOf(n);
  if (k==='prime') t.push('소수'); if (k==='perfect') t.push('완전수'); if (k==='abundant') t.push('초과수'); if (k==='plain') t.push('A'); if (isSquare(n) && n > 1) t.push('제곱수');
  return t;
}
function tile(n, o = {}) {
  const k = kindOf(n), cls = 'tile ' + (k==='prime'||k==='perfect'||k==='abundant' ? k : '') + (isSquare(n) && n>1 ? ' sq' : '');
  const inner = '<b>'+n+'</b><i>'+tagsOf(n).join(' ')+'</i>';
  if (o.btn) return '<button type="button" class="'+cls+'" data-act="sel" data-n="'+n+'" aria-pressed="'+(S.sel===n)+'"'+(o.dis?' disabled':'')+' aria-label="'+n+' '+tagsOf(n).join(' ')+'">'+inner+'</button>';
  return '<div class="'+cls+'">'+inner+'</div>';
}
const legend = () => '<div class="legend"><span style="--c:var(--accent)">소수</span><span style="--c:var(--gold)">완전수</span><span style="--c:var(--violet)">초과수</span><span style="--c:var(--mute);">A는 그 밖의 수 · 제곱수는 점선 테두리</span></div>';
const leaderScore = () => Math.max(...S.alive.map((a,i)=>a?S.scores[i]:-1));
const curId = () => S.mode==='local' ? S.order[S.turn] : S.me;
const inGame = () => ['ai','online'].includes(S.mode) && S.phase !== 'setup' && S.phase !== 'over' && !(S.mode==='online' && !ON.g);

function boardHTML() {
  if (S.phase === 'setup' || !S.scores.length) return '';
  const L = leaderScore();
  let h = '<div class="board" aria-label="점수판">';
  for (let i = 0; i < S.n; i++) {
    const gap = L - S.scores[i], out = !S.alive[i], lead = !out && gap === 0 && L > 0;
    h += '<div class="pc'+(lead?' lead':'')+(out?' out':'')+'"><div class="nm">'+esc(S.names[i])+(S.mode==='online'&&i===S.me?' (나)':'')+'</div><div class="sc">'+S.scores[i]+'</div>';
    if (out) h += '<span class="badge hot">탈락</span>';
    else h += '<div class="gap"><i class="'+(gap>=GAP_OUT*2/3?'warn':'')+'" style="width:'+Math.min(100,gap/GAP_OUT*100)+'%"></i></div><div class="small mute">'+(gap===0?(lead?'1등':'선두 타이'):'1등과 -'+gap+' / 탈락선 '+GAP_OUT)+'</div>';
    h += '</div>';
  }
  return h + '</div>';
}

/* ---------- 허브 ---------- */
const MODES = { ai:'AI 대국', online:'온라인 배틀' };
function htile(t, lv, mark, name, meta, cls) {
  return '<button type="button" class="htile'+(cls?' '+cls:'')+'" data-act="tab" data-t="'+t+'"'+(lv?' data-l="'+lv+'"':'')+'><span class="hmark" aria-hidden="true">'+mark+'</span><span class="hname">'+name+'</span><span class="hmeta">'+meta+'</span></button>';
}
function hubHTML() {
  return '<nav class="htiles" aria-label="허브">'+
    htile('ai','','AI','AI 대국','쉬움 · 보통 · 어려움')+
    htile('online','', '2~4','온라인 배틀','방 코드로 모여 각자 화면에서','sun')+
    htile('lesson','','?','레슨',LP.length+' / '+LESSONS.length+' 완료','sun')+'</nav>';
}
/* ---------- 설정 ---------- */
function setupHTML() {
  const ai = S.mode === 'ai';
  let h = '<section class="panel stack"><div><h2>'+(ai?'AI 대국':'함께하기')+'</h2></div>';
  if (ai) {
    h += '<label class="row small" style="flex-wrap:nowrap"><span style="width:4.5em" class="mute">내 이름</span><input type="text" id="myname" data-myname="1" maxlength="12" value="'+esc(S.myName)+'"></label>';
    h += '<div><b class="small">AI 난이도</b><div class="lv" style="margin-top:6px" role="group" aria-label="AI 난이도">';
    [['easy','무작위로 냅니다.'],['normal','이길 확률이 높은 수를 고릅니다.'],['hard','최악의 경우와 탈락까지 계산합니다.']].forEach(([k,d]) => { h += '<button type="button" data-act="level" data-l="'+k+'" aria-pressed="'+(S.level===k)+'"><b>'+LEVELS[k]+'</b><span class="small mute">'+d+'</span></button>'; });
    h += '</div></div>';
  } else {
    h += '<div class="row"><b>인원</b><div class="seg" role="group" aria-label="인원 수">';
    for (let k = 2; k <= 4; k++) h += '<button type="button" data-act="count" data-n="'+k+'" aria-pressed="'+(S.n===k)+'">'+k+'</button>';
    h += '</div></div><div class="stack" style="gap:8px">';
    for (let i = 0; i < S.n; i++) h += '<label class="row small" style="flex-wrap:nowrap"><span style="width:4.5em" class="mute">'+(i+1)+'번 자리</span><input type="text" id="nm'+i+'" data-name="'+i+'" maxlength="12" value="'+esc(S.names[i])+'"></label>';
    h += '</div>';
  }
  return h + '<div><button type="button" class="btn accent" data-act="start">게임 시작</button></div></section>';
}

/* ---------- 진행 화면 ---------- */
function orderLine() { return '이번 라운드 선공: <b>'+esc(S.names[S.order[0]])+'</b> (같은 수면 선공 승)'; }
function gateHTML() {
  const id = S.order[S.turn], first = S.turn === 0;
  const seq = S.order.map((p,k)=>'<span class="'+(k===S.turn?'badge acc':'mute')+'">'+(k+1)+'. '+esc(S.names[p])+'</span>').join(' ');
  return '<section class="panel gate"><div class="mute small">'+S.round+' / '+MAXN+' 라운드</div><div class="who">'+esc(S.names[id])+'</div>'+
    '<p class="mute" style="margin:0 0 6px">'+(S.turn+1)+'번째로 냅니다'+(first?' (선공)':'')+'. 다른 사람은 화면을 보지 마세요.</p>'+
    '<p class="small" style="margin:0 0 16px">'+seq+'</p><p class="small mute" style="margin:0 0 16px">같은 수가 나오면 먼저 낸 사람이 이깁니다.</p>'+
    '<button type="button" class="btn accent" data-act="ready">내 숫자 고르기</button></section>';
}
function pickHTML() {
  const id = curId(), pos = S.order.indexOf(id) + 1;
  let h = '<section class="panel stack"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+esc(S.names[id])+'님, 숫자를 고르세요</h2><span class="badge acc">'+S.round+' / '+MAXN+' 라운드 · '+pos+'번째</span></div>';
  h += '<p class="small mute" style="margin:0">'+orderLine()+'</p><div class="tiles">';
  for (let n = 1; n <= MAXN; n++) h += tile(n, { btn:true, dis:S.used[id][n] });
  h += '</div>'+legend();
  h += '<div class="row"><button type="button" class="btn" data-act="play"'+(S.sel?'':' disabled')+'>'+(S.sel?S.sel+' 내기':'숫자를 선택하세요')+'</button><span class="small mute">남은 숫자 '+(MAXN - S.used[id].filter(Boolean).length)+'개</span></div></section>';
  return h;
}
function lockedHTML() {
  return '<section class="panel gate"><div class="mute small">'+S.round+' / '+MAXN+' 라운드</div><div class="who">낸 숫자가 잠겼습니다</div>'+
    '<p class="mute" style="margin:0"><span class="spin" aria-hidden="true"></span>상대가 고르는 중입니다. 둘 다 내면 함께 공개됩니다.</p></section>';
}
function revealHTML() {
  const L = S.last, r = L.res, nm = i => esc(S.names[L.picks[i].id]);
  let h = '<section class="panel stack"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+L.round+'라운드 결과</h2><span class="small mute">낸 순서대로</span></div><div class="reveal">';
  L.picks.forEach((p,i) => { h += '<div class="rc'+(r.winner===i?' win':'')+'"><div class="ord">'+(i+1)+'번째 · '+nm(i)+'</div><div class="big">'+p.n+'</div><div class="small mute">'+(tagsOf(p.n).join(' ')||'&nbsp;')+'</div></div>'; });
  h += '</div>';
  if (r.winner >= 0) h += '<p class="banner"><span style="color:var(--gold)">'+nm(r.winner)+'</span> 승, +'+r.points+'점 <span class="small mute" style="font-family:var(--body)">'+(r.sumMode?'(수들의 합)':'(이긴 수만큼)')+'</span></p>';
  else h += '<p class="banner">무승부 <span class="small mute" style="font-family:var(--body)">'+esc(r.reason)+'</span></p>';
  h += '<ul class="log">';
  r.log.forEach(g => {
    const a = L.picks[g.a], b = L.picks[g.b];
    h += '<li><b>'+esc(S.names[a.id])+' '+a.n+'</b> vs <b>'+esc(S.names[b.id])+' '+b.n+'</b> → '+(g.w<0?'무승부':esc(S.names[L.picks[g.w].id])+' 승')+'<br><span class="mute small">'+esc(g.rule)+'</span></li>';
  });
  h += '</ul>';
  L.out.forEach(i => { h += '<p style="margin:0"><span class="badge hot">탈락</span> '+esc(S.names[i])+' (1등과 '+(L.leader - S.scores[i])+'점 차)</p>'; });
  h += '<div><button type="button" class="btn accent" data-act="next">'+(L.over?'최종 결과 보기':'다음 라운드')+'</button></div></section>';
  return h;
}
function overHTML() {
  const F = S.final, on = S.mode === 'online';
  let h = '<section class="panel stack"><h2>게임 종료</h2><p class="banner">우승 <span style="color:var(--gold)">'+F.winners.map(i=>esc(S.names[i])).join(', ')+'</span></p>';
  h += '<div class="tw"><table><thead><tr><th>순위</th><th>이름</th><th>점수</th><th></th></tr></thead><tbody>';
  F.rank.forEach(r => { h += '<tr><td>'+r.rank+'위</td><td>'+esc(S.names[r.id])+'</td><td>'+S.scores[r.id]+'</td><td>'+(r.out?'<span class="badge hot">탈락</span>':'')+'</td></tr>'; });
  h += '</tbody></table></div><p class="small mute" style="margin:0">'+F.why+'</p>';
  h += '<h3 style="margin:4px 0 0">누적 기록</h3><div class="tw"><table><thead><tr><th>이름</th><th>판</th><th>우승</th><th>누적 점수</th><th>최고 점수</th></tr></thead><tbody>';
  F.rank.forEach(r => { const p = REC.players[S.names[r.id]]; if (p) h += '<tr><td>'+esc(S.names[r.id])+'</td><td>'+p.g+'</td><td>'+p.w+'</td><td>'+p.p+'</td><td>'+p.best+'</td></tr>'; });
  h += '</tbody></table></div>';
  h += '<div class="row">'+(on ? (S.isHost ? '<button type="button" class="btn accent" data-act="onl-start">같은 방에서 다시</button>' : '<span class="small mute">방장이 다시 시작하길 기다리는 중입니다.</span>') : '<button type="button" class="btn accent" data-act="again">다시 하기</button><button type="button" class="btn ghost" data-act="setup">설정으로</button>')+'<button type="button" class="btn ghost" data-act="tab" data-t="hub">허브로</button></div></section>';
  return h;
}
function gameHTML() {
  let h = boardHTML();
  if (S.phase === 'setup') h += setupHTML();
  else if (S.phase === 'gate') h += gateHTML();
  else if (S.phase === 'pick') h += pickHTML();
  else if (S.phase === 'locked') h += lockedHTML();
  else if (S.phase === 'reveal') h += revealHTML();
  else if (S.phase === 'over') h += overHTML();
  return h;
}

/* ---------- 규칙 진행 로직 ---------- */
function startGame() {
  if (S.mode === 'ai') { S.n = 2; S.names = [S.myName.trim() || '나', ({easy:'콩알',normal:'솔방울',hard:'대목장'})[S.level] + ' · ' + LEVELS[S.level]]; }
  S.scores = Array(S.n).fill(0); S.used = Array.from({length:S.n},()=>Array(MAXN+1).fill(false));
  S.alive = Array(S.n).fill(true); S.round = 1; S.final = null; S.last = null; S.me = 0; S.shift = S.mode === 'ai' ? Math.floor(Math.random() * 2) : 0; beginRound();
}
function beginRound() {
  const act = S.alive.map((a,i)=>a?i:-1).filter(i=>i>=0), rot = (S.round - 1 + (S.shift || 0)) % act.length;
  S.order = act.slice(rot).concat(act.slice(0,rot)); S.picks = []; S.turn = 0; S.sel = null;
  S.phase = S.mode === 'ai' ? 'pick' : 'gate';
}
function commitRound() {
  const sim = simRound(S.scores, S.alive, S.picks, S.round);
  S.scores = sim.sc; S.alive = sim.al;
  S.last = { round:S.round, picks:S.picks.slice(), res:sim.res, out:sim.out, leader:sim.leader, over:sim.over };
  S.phase = 'reveal';
}
function playPick() {
  if (S.mode === 'ai') {
    const mine = [], theirs = [];
    for (let n = 1; n <= MAXN; n++) { if (!S.used[1][n]) mine.push(n); if (!S.used[0][n] && n !== S.sel) theirs.push(n); }
    const ai = aiChoose(S.level, mine, theirs, S.order[0] === 1, S.scores[1] - S.scores[0]);
    S.used[0][S.sel] = true; S.used[1][ai] = true;
    const me = { id:0, n:S.sel }, op = { id:1, n:ai };
    S.picks = S.order.map(i => i === 0 ? me : op); S.sel = null; S.turn = S.order.length; commitRound(); return;
  }
  const id = S.order[S.turn]; S.picks.push({ id, n:S.sel }); S.used[id][S.sel] = true; S.sel = null; S.turn++;
  if (S.turn < S.order.length) { S.phase = 'gate'; return; }
  commitRound();
}
function buildFinal() {
  const act = [], gone = [];
  for (let i = 0; i < S.n; i++) (S.alive[i] ? act : gone).push(i);
  const by = (a,b)=>S.scores[b]-S.scores[a]; act.sort(by); gone.sort(by);
  const rank = []; let pos = 0;
  act.forEach((id,k) => { if (k===0 || S.scores[id] !== S.scores[act[k-1]]) pos = k+1; rank.push({ id, rank:pos, out:false }); });
  gone.forEach((id,k) => rank.push({ id, rank:act.length+k+1, out:true }));
  const winners = rank.filter(r=>r.rank===1).map(r=>r.id);
  const why = act.length === 1 && S.n > 1 ? '다른 플레이어가 모두 탈락해 끝났습니다.' : '30라운드를 모두 마쳤습니다.';
  S.final = { rank, winners, why };
}
function recordFinal() {
  const d = new Date(), date = (d.getMonth()+1)+'/'+d.getDate();
  S.final.rank.forEach(r => {
    const nm = S.names[r.id], p = REC.players[nm] || (REC.players[nm] = { g:0, w:0, p:0, best:0 });
    p.g++; p.p += S.scores[r.id]; p.best = Math.max(p.best, S.scores[r.id]); if (r.rank===1) p.w++;
  });
  REC.games.push({ date, rank: S.final.rank.map(r=>({ rank:r.rank, name:S.names[r.id], score:S.scores[r.id], out:r.out })) });
  REC.games = REC.games.slice(-30); saveRec();
}
function finishGame() { buildFinal(); recordFinal(); S.phase = 'over'; }

/* ---------- 레슨 ---------- */
const PLAIN = []; for (let n = 1; n <= MAXN; n++) if (kindOf(n) === 'plain') PLAIN.push(n);
const LESSONS = [
 { t:'게임의 흐름', chart:true, intro:['각자 1~30을 한 번씩만 낼 수 있습니다. 매 라운드 모두가 숨기고 고른 뒤 함께 공개합니다.','이긴 쪽이 점수를 받습니다. 기본은 이긴 수만큼, 소수끼리 붙을 때만 두 수의 합입니다.','같은 수가 나오면 먼저 낸 쪽이 이깁니다. 선공은 라운드마다 번갈아 바뀝니다.','1등과 점수가 50점 이상 벌어지면 탈락하고, 한 판은 최대 30라운드입니다. 한 판이 끝나면 누적 기록이 남습니다. 2~4명이 할 수 있습니다.','아래 표는 1~30을 분류한 것입니다. 소수, 완전수, 초과수, A(셋 다 아닌 수), 제곱수는 이어지는 레슨에서 하나씩 배웁니다.'],
   ex:[[7,7],[10,21]], q:[[7,7],[20,20],[10,21],[10,21,'pts']] },
 { t:'1은 특별하다', intro:['1은 홀수에게는 지고 짝수에게는 이깁니다.','소수인 2도 짝수이므로 1이 이깁니다.'], ex:[[1,7],[1,14]], q:[[1,7],[1,14],[30,1],[1,2],[1,9]] },
 { t:'소수', intro:['소수는 1과 자기 자신으로만 나누어떨어지는 1보다 큰 수입니다: '+PRIMES.join(', '),'소수끼리는 큰 쪽이 이기고, 이때만 두 수의 합을 점수로 받습니다 (부가 1).','소수는 초과수도 이기고 (부가 2), A도 이깁니다 (부가 7). 완전수에게는 집니다 (부가 6).'], ex:[[7,13],[5,12]], q:[[7,13],[7,13,'pts'],[29,12],[5,30],[2,3,'pts'],[11,8]] },
 { t:'완전수와 초과수', intro:['완전수는 자신을 뺀 약수의 합이 자신과 같은 수입니다: 6(1+2+3), 28(1+2+4+7+14).','초과수는 그 합이 자신보다 큰 수입니다: 12(1+2+3+4+6=16), 18, 20, 24, 30.','초과수끼리는 작은 쪽 (부가 3), 초과수 대 완전수는 초과수 (부가 4), 완전수끼리는 작은 쪽 (부가 5), 완전수 대 소수는 완전수가 이깁니다 (부가 6).'], ex:[[12,30],[6,28]], q:[[12,30],[6,12],[6,28],[28,13],[24,18],[20,6]] },
 { t:'A: 그 밖의 수', intro:['A는 소수도 완전수도 초과수도 아닌 수입니다. 1도 A입니다. 1~30에서는 '+PLAIN.join(', ')+'입니다.','A 대 소수는 소수 (부가 7), A 대 완전수는 완전수 (부가 8), A 대 초과수는 A (부가 9), A끼리는 큰 쪽 (부가 10)이 이깁니다.','단, 두 수에 1 말고 공약수가 있으면 최대공약수 규칙이 먼저입니다. 이 레슨의 문제는 공약수가 없는 짝입니다.'], ex:[[15,28],[21,20]], q:[[15,28],[26,3],[21,20],[10,21],[14,15],[22,27]] },
 { t:'제곱수', intro:['제곱수는 1, 4, 9, 16, 25입니다. 제곱수는 대부분의 수를 이깁니다 (부가 11).','예외는 소수와 자신의 루트의 배수(자신 제외)입니다. 9의 루트는 3이니 3, 6, 12, 15 같은 수는 예외입니다.','예외인 상대와는 다른 규칙으로 가립니다. 제곱수끼리는 이 규칙을 건너뜁니다.'], ex:[[9,20],[9,15]], q:[[9,20],[16,6],[9,15],[25,10],[16,8],[9,7]] },
 { t:'최대공약수', intro:['두 수에 1 말고 공약수가 있을 때 쓰는 규칙입니다 (기본 6).','최대공약수가 홀수면 무승부, 짝수면 작은 쪽이 이깁니다.','공약수가 1뿐이면 이 규칙은 건너뛰고 다른 규칙으로 갑니다.'], ex:[[14,22],[15,27]], q:[[14,22],[15,27],[8,24],[21,14],[18,27],[10,21]] },
 { t:'적용 순서', intro:['같은 수 → 1 → 제곱수 → 소수·완전수·초과수끼리의 규칙(부가 1~6) → 최대공약수 → A가 낀 규칙(부가 7~10) 순으로 처음 맞는 규칙을 씁니다.','예를 들어 6과 24는 최대공약수가 6(짝수)이지만 초과수 대 완전수 규칙이 먼저라 24가 이깁니다.','반대로 3과 9는 A 대 소수 규칙이 있어도 최대공약수 3(홀수)이 먼저라 무승부입니다.'], ex:[[6,24],[3,9]], q:[[6,24],[3,9],[15,24],[4,12],[1,2],[25,5]] },
 { t:'종합 문제', intro:['지금까지 배운 규칙을 섞어 8문제를 풉니다. 5문제 이상 맞히면 완료됩니다.'], ex:[], rand:8 }
];
function lessonQs(i) {
  const L = LESSONS[i];
  if (L.rand) {
    const pool = []; LESSONS.forEach(x => (x.q||[]).forEach(q => pool.push(q)));
    const picked = []; while (picked.length < L.rand) { const q = pickRand(pool); if (!picked.includes(q)) picked.push(q); } return picked.map(q => q.slice());
  }
  return L.q.map(q => q.slice());
}
function qOptions(q) {
  const [a,b,t] = q, r = duel(a,b,true);
  if (t === 'pts') {
    const win = r.w === 'a' ? a : b, set = [...new Set([win, a+b, 0])].sort((x,y)=>x-y);
    return { correct:String(r.type===1?a+b:win), opts:set.map(v=>({ v:String(v), l:v+'점' })), ask:'이긴 쪽이 받는 점수는?' };
  }
  return { correct: r.w===null?'d':r.w, opts:[{v:'a',l:'A 승'},{v:'b',l:'B 승'},{v:'d',l:'무승부'}], ask:'누가 이길까요?' };
}
function lessonHTML() {
  const ls = S.lesson;
  if (!ls) {
    let h = '<section class="panel stack"><h2>레슨</h2><p class="mute small" style="margin:0">순서대로 풀 필요는 없습니다. 각 레슨은 설명을 읽고 문제 5~6개를 풉니다.</p><div class="lessons">';
    LESSONS.forEach((L,i) => { h += '<button type="button" class="card" data-act="lstart" data-i="'+i+'"><span class="tag">'+(LP.includes(i)?'완료':(i+1)+'과')+'</span><h2>'+esc(L.t)+'</h2></button>'; });
    h += '</div>'+calcHTML()+'</section>';
    return h;
  }
  const L = LESSONS[ls.i];
  let h = '<section class="panel stack"><div class="row" style="justify-content:space-between"><h2 style="margin:0">'+(ls.i+1)+'과. '+esc(L.t)+'</h2><button type="button" class="btn ghost" data-act="lexit">목록</button></div>';
  if (ls.qi === -1) {
    h += '<ul class="rules" style="list-style:none;padding:0;display:flex;flex-direction:column;gap:8px">'+L.intro.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>';
    L.ex.forEach(([a,b]) => { const r = duel(a,b,true); h += '<div class="ex">'+tile(a)+'<b>vs</b>'+tile(b)+'<span class="small" style="flex:1 1 200px">'+(a===b?'같은 수':(r.w===null?'무승부':(r.w==='a'?a:b)+' 승'))+'<br><span class="mute">'+esc(r.rule)+'</span></span></div>'; });
    if (L.chart) h += '<div class="tiles">'+Array.from({length:MAXN},(_,i)=>tile(i+1)).join('')+'</div>'+legend();
    h += '<div><button type="button" class="btn accent" data-act="lnext">문제 풀기</button></div>';
  } else if (ls.qi >= ls.qs.length) {
    const need = Math.ceil(ls.qs.length * (L.rand ? 5/8 : 0.6)), ok = ls.right >= need;
    h += '<p class="banner">'+ls.right+' / '+ls.qs.length+' 정답</p><p class="mute" style="margin:0">'+(ok?'완료로 기록했습니다.':'조금만 더 하면 됩니다. 설명을 다시 읽고 도전해 보세요.')+'</p>';
    h += '<div class="row"><button type="button" class="btn accent" data-act="lstart" data-i="'+ls.i+'">다시 풀기</button>'+(ls.i+1<LESSONS.length?'<button type="button" class="btn ghost" data-act="lstart" data-i="'+(ls.i+1)+'">다음 과</button>':'')+'<button type="button" class="btn ghost" data-act="lexit">목록</button></div>';
  } else {
    const q = ls.qs[ls.qi], [a,b] = q, o = qOptions(q), r = duel(a,b,true);
    h += '<div class="row" style="justify-content:space-between"><span class="badge acc">문제 '+(ls.qi+1)+' / '+ls.qs.length+'</span><span class="small mute">A가 먼저 냈습니다</span></div>';
    h += '<div class="qrow"><div class="pair"><span class="small mute">A · 선공</span>'+tile(a)+'</div><div class="pair"><span class="small mute">B</span>'+tile(b)+'</div></div><p style="margin:0"><b>'+o.ask+'</b></p><div class="opts">';
    o.opts.forEach(x => { const cls = ls.ans === null ? '' : (x.v===o.correct?'ok':(x.v===ls.ans?'no':'')); h += '<button type="button" class="'+cls+'" data-act="lans" data-v="'+x.v+'"'+(ls.ans!==null?' disabled':'')+'>'+x.l+'</button>'; });
    h += '</div>';
    if (ls.ans !== null) {
      const good = ls.ans === o.correct;
      h += '<div class="fb'+(good?'':' bad')+'"><b>'+(good?'정답입니다.':'아쉽습니다.')+'</b><br><span class="small">'+esc(r.rule)+(o.ask.includes('점수')?' · '+(r.type===1?'소수끼리라 두 수의 합':'이긴 수만큼'):'')+'</span></div>';
      h += '<div><button type="button" class="btn accent" data-act="lnext">'+(ls.qi+1<ls.qs.length?'다음 문제':'결과 보기')+'</button></div>';
    }
  }
  return h + '</section>';
}
function lessonClick(a, d) {
  const ls = S.lesson;
  if (a === 'lstart') S.lesson = { i:+d.i, qi:-1, qs:lessonQs(+d.i), ans:null, right:0 };
  else if (a === 'lexit') S.lesson = null;
  else if (a === 'lans') { if (ls.ans !== null) return; ls.ans = d.v; if (d.v === qOptions(ls.qs[ls.qi]).correct) ls.right++; }
  else if (a === 'lnext') {
    ls.qi++; ls.ans = null;
    if (ls.qi >= ls.qs.length) { const L = LESSONS[ls.i], need = Math.ceil(ls.qs.length * (L.rand ? 5/8 : 0.6)); if (ls.right >= need && !LP.includes(ls.i)) { LP.push(ls.i); saveLP(); } }
  }
}

/* ---------- 온라인 배틀 ---------- */
const ON = { status:'idle', g:null, code:'', st:null, peers:[], opp:null, spectator:false, pending:null, viewed:0, cheat:false, recorded:-1, name:'' };
const uid = () => Math.random().toString(36).slice(2, 10);
const MYUID = uid();
function h53(str) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1>>>16), 2246822507) ^ Math.imul(h2 ^ (h2>>>13), 3266489909); h2 = Math.imul(h2 ^ (h2>>>16), 2246822507) ^ Math.imul(h1 ^ (h1>>>13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1>>>0)).toString(36); }
const commitHash = (n, salt, r) => h53(n + ':' + salt + ':' + r);
function normPeers(p) {
  const arr = Array.isArray(p) ? p : (p && typeof p === 'object' ? Object.values(p) : []);
  return arr.map(x => (x && (x.state || x.data || x.presence)) || x).filter(s => s && typeof s === 'object' && typeof s.uid === 'string' && Array.isArray(s.hist) && Array.isArray(s.commits));
}
function push() { try { ON.g.presence(JSON.parse(JSON.stringify(ON.st))); } catch (e) {} }
async function onlineJoin(code) {
  ON.status = 'connecting'; ON.code = code; render();
  let room = null;
  try { room = await getRoomNS(); } catch (e) {}
  let g = null;
  try { g = room && room.join ? await room.join('numchal-' + code) : null; } catch (e) {}
  if (!g) { ON.status = 'unavailable'; render(); return; }
  ON.g = g; ON.status = 'joined'; ON.peers = []; ON.opp = null; ON.viewed = 0; ON.pending = null; ON.cheat = false; ON.recorded = -1;
  ON.st = { uid:MYUID, t:Date.now(), name:ON.name, g:0, commits:[], hist:[], salts:[] };
  try { g.onPeers(peers => { ON.peers = normPeers(peers); if (S.mode === 'online') { onlineRefresh(); render(); } }); } catch (e) {}
  push(); onlineRefresh(); render();
}
function onlineLeave() { try { ON.g && ON.g.leave && ON.g.leave(); } catch (e) {} ON.g = null; ON.status = 'idle'; ON.st = null; ON.opp = null; ON.peers = []; ON.pending = null; }
const members = () => [ON.st].concat(ON.peers.filter(p => p.uid !== ON.st.uid)).sort((a,b) => (a.t - b.t) || (a.uid < b.uid ? -1 : 1));
function resetMine(g) { const me = ON.st; me.g = g; me.commits = []; me.hist = []; me.salts = []; ON.pending = null; ON.viewed = 0; ON.cheat = false; ON.recorded = -1; S.final = null; S.last = null; }
function replayAll(n, hs) {
  const used = Array.from({length:n}, () => Array(MAXN+1).fill(false)); let sc = Array(n).fill(0), al = Array(n).fill(true), L = [], over = 0, bad = false;
  for (let rr = 1; rr <= MAXN && !over; rr++) {
    const act = al.map((a,i) => a ? i : -1).filter(i => i >= 0); if (act.some(i => hs[i].length < rr)) break;
    const rot = (rr-1) % act.length, order = act.slice(rot).concat(act.slice(0, rot)), picks = order.map(id => ({ id, n:hs[id][rr-1] }));
    if (picks.some(p => !Number.isInteger(p.n) || p.n < 1 || p.n > MAXN || used[p.id][p.n])) { bad = true; break; }
    picks.forEach(p => used[p.id][p.n] = true);
    const sim = simRound(sc, al, picks, rr); sc = sim.sc; al = sim.al;
    L.push({ round:rr, picks, res:sim.res, out:sim.out, leader:sim.leader, over:sim.over, sc:sc.slice(), al:al.slice() });
    if (sim.over) over = rr;
  }
  return { L, over, bad, used };
}
function onlineRefresh() {
  if (!ON.g || !ON.st) return;
  const me = ON.st, mem = members(), host = mem[0], st = host.start; ON.members = mem; S.isHost = host.uid === me.uid;
  if (!st) { S.phase = 'wait'; return; }
  const roster = st.uids; ON.roster = roster;
  if (!roster.includes(me.uid)) { S.phase = 'full'; return; }
  if (me.g !== st.g) { resetMine(st.g); push(); }
  const byId = {}; mem.forEach(m => byId[m.uid] = m);
  ON.cache = ON.cache || {};
  const n = roster.length, seat = roster.indexOf(me.uid); S.me = seat; S.n = n;
  const raw = roster.map(u => byId[u] ? byId[u].name : (ON.cache[u] ? ON.cache[u].name : '(나감)'));
  S.names = raw.map((nm,i) => raw.indexOf(nm) === i && raw.lastIndexOf(nm) === i ? nm : nm + ' ' + (raw.slice(0,i+1).filter(x => x === nm).length));
  const missing = roster.filter(u => !byId[u]);
  roster.forEach(u => { if (byId[u] && byId[u].g === st.g) ON.cache[u] = JSON.parse(JSON.stringify(byId[u])); });
  roster.forEach(u => { const x = byId[u]; if (x && x.g === st.g) for (let i = 0; i < x.hist.length; i++) if (x.commits[i] && x.commits[i] !== commitHash(x.hist[i], x.salts[i], i+1)) ON.cheat = true; });
  if (roster.some(u => byId[u] && byId[u].g !== st.g)) { S.phase = 'sync'; return; }
  const get = u => (u === me.uid ? me : (byId[u] && byId[u].g === st.g ? byId[u] : ON.cache[u])) || { hist:[], commits:[], salts:[] };
  const hsOf = () => roster.map(u => get(u).hist);
  let R = replayAll(n, hsOf());
  /* 내 수 공개: 아직 살아 있는 모두가 이번 라운드를 잠갔을 때 */
  const r = me.hist.length + 1;
  if (ON.pending && ON.pending.r === r && R.L.length >= r - 1) {
    const aliveAt = r > 1 ? R.L[r-2].al : Array(n).fill(true);
    const ready = roster.every((u,i) => i === seat || !aliveAt[i] || get(u).commits.length >= r || get(u).hist.length >= r);
    if (ready) { me.hist.push(ON.pending.n); me.salts.push(ON.pending.salt); ON.pending = null; push(); R = replayAll(n, hsOf()); }
  }
  const { L, over, bad, used } = R, V = ON.viewed;
  if (R.bad) ON.cheat = true;
  me.hist.forEach(x => { if (Number.isInteger(x) && x >= 1 && x <= MAXN) used[seat][x] = true; }); if (ON.pending) used[seat][ON.pending.n] = true;
  const shown = Math.min(L.length, V + 1);
  S.scores = shown ? L[shown-1].sc : Array(n).fill(0); S.alive = shown ? L[shown-1].al : Array(n).fill(true);
  S.used = used; S.round = Math.min(MAXN, V + 1);
  const aliveV = V ? L[V-1].al : Array(n).fill(true), act = aliveV.map((a,i) => a ? i : -1).filter(i => i >= 0), rot = act.length ? (S.round-1) % act.length : 0;
  S.order = act.slice(rot).concat(act.slice(0, rot)); S.turn = 0;
  if (L.length > V) { S.phase = 'reveal'; S.last = L[V]; }
  else if (over && V >= over) {
    S.phase = 'over'; S.round = over;
    if (!S.final || ON.recorded !== me.g) { buildFinal(); if (ON.recorded !== me.g) { recordFinal(); ON.recorded = me.g; } }
  } else if (missing.length) { S.phase = 'left'; ON.missing = missing.map(u => (ON.cache[u] ? ON.cache[u].name : '?')); }
  else if (bad) S.phase = 'sync';
  else if (!aliveV[seat]) S.phase = 'watch';
  else S.phase = me.commits.length >= V + 1 ? 'locked' : 'pick';
}
function onlinePlay() {
  const me = ON.st, r = me.hist.length + 1, salt = uid();
  ON.pending = { r, n:S.sel, salt }; me.commits = me.commits.slice(0, r - 1); me.commits.push(commitHash(S.sel, salt, r)); S.sel = null; push(); onlineRefresh();
}
function onlineStart() {
  const mem = members(); if (mem[0].uid !== ON.st.uid || mem.length < 2) return;
  const g = Math.max(...mem.map(m => m.g || 0)) + 1; resetMine(g); ON.cache = {};
  ON.st.start = { uids: mem.slice(0, 4).map(m => m.uid), g }; push(); onlineRefresh();
}
function newCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function onlineHTML() {
  if (ON.status === 'connecting') return '<section class="panel gate"><p class="mute" style="margin:0"><span class="spin" aria-hidden="true"></span>방에 연결하는 중입니다.</p></section>';
  if (ON.status === 'unavailable') return '<section class="panel stack"><h2>온라인 배틀을 쓸 수 없습니다</h2><p class="mute" style="margin:0">실시간 서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요. AI 대국은 그대로 쓸 수 있습니다.</p><div class="row"><button type="button" class="btn accent" data-act="onl-reset">다시 시도</button><button type="button" class="btn ghost" data-act="tab" data-t="hub">허브로</button></div></section>';
  if (ON.status !== 'joined') {
    return '<section class="panel stack"><div><h2>온라인 배틀</h2><p class="mute small" style="margin:0">2~4명이 같은 페이지를 열고 같은 방 코드로 모입니다. 두 명 이상이 들어오면 방장이 시작할 수 있고, 각자 자기 화면에서 동시에 고릅니다. 모두 내야 공개됩니다.</p></div>'+
    '<label class="row small" style="flex-wrap:nowrap"><span style="width:4.5em" class="mute">내 이름</span><input type="text" id="myname" data-myname="1" maxlength="12" value="'+esc(S.myName)+'"></label>'+
    '<div class="row"><button type="button" class="btn accent" data-act="onl-create">방 만들기</button></div>'+
    '<div class="row"><input type="text" id="joincode" data-joincode="1" maxlength="4" placeholder="방 코드 4자리" value="'+esc(S.joinCode)+'" style="width:9em;text-transform:uppercase"><button type="button" class="btn" data-act="onl-join">입장</button></div></section>';
  }
  const bar = '<div class="row small mute" style="justify-content:space-between"><span>방 코드 <b style="color:var(--ink)">'+esc(ON.code)+'</b></span><button type="button" class="btn ghost" style="padding:4px 12px" data-act="onl-leave">방 나가기</button></div>';
  if (S.phase === 'wait') {
    const mem = ON.members || [], cnt = Math.min(mem.length, 4);
    let h = '<section class="panel gate stack" style="align-items:center">'+bar+'<div class="who code">'+esc(ON.code)+'</div><div class="row" style="justify-content:center">'+mem.map((m,i)=>'<span class="badge '+(i===0?'gold':'acc')+'">'+esc(m.name)+(i===0?' · 방장':'')+(m.uid===ON.st.uid?' (나)':'')+'</span>').join('')+'</div>';
    if (S.isHost) h += '<p class="mute" style="margin:0">'+(mem.length < 2 ? '<span class="spin" aria-hidden="true"></span>두 명 이상 들어와야 시작할 수 있습니다. 이 코드를 알려 주세요.' : cnt+'명이 모였습니다. 최대 4명까지 함께합니다.')+'</p><button type="button" class="btn accent" data-act="onl-start"'+(mem.length<2?' disabled':'')+'>게임 시작</button>';
    else h += '<p class="mute" style="margin:0"><span class="spin" aria-hidden="true"></span>방장이 시작하길 기다리는 중입니다.</p>';
    return h + '</section>';
  }
  if (S.phase === 'full') return '<section class="panel gate">'+bar+'<p style="margin:0">이미 시작한 판이거나 방이 가득 찼습니다. 다음 판에 들어오거나 다른 코드로 입장해 주세요.</p></section>';
  if (S.phase === 'sync') return '<section class="panel gate">'+bar+'<p class="mute" style="margin:0"><span class="spin" aria-hidden="true"></span>모두가 판을 맞추는 중입니다.</p></section>';
  if (S.phase === 'left') return '<section class="panel gate stack" style="align-items:center">'+bar+'<p style="margin:0"><b>'+esc((ON.missing||[]).join(', '))+'</b>님이 나가서 이어갈 수 없습니다.</p>'+(S.isHost?'<button type="button" class="btn accent" data-act="onl-start">남은 사람끼리 다시 시작</button>':'<p class="mute small" style="margin:0">방장이 다시 시작하길 기다리는 중입니다.</p>')+'</section>';
  if (S.phase === 'watch') return bar + boardHTML() + '<section class="panel gate"><div class="who">탈락했습니다</div><p class="mute" style="margin:0"><span class="spin" aria-hidden="true"></span>남은 사람들의 대국이 끝나길 기다리는 중입니다.</p></section>';
  return bar + (ON.cheat ? '<div class="warnbar"><b>공개된 수가 맞지 않습니다.</b><span class="small">처음 잠근 수와 다르거나 규칙에 어긋납니다. 이 판은 믿을 수 없습니다.</span></div>' : '') + gameHTML();
}

/* ---------- 대결 확인기 ---------- */
function calcResult() {
  const [a,b] = S.calc, r = duel(a,b,true);
  return a===b ? '같은 수: 먼저 낸 쪽 승 (기본 2)' : (r.w===null?'무승부':(r.w==='a'?a:b)+' 승')+' · '+r.rule+' · 점수 '+(r.type===1?'수들의 합 '+(a+b):'이긴 수만큼');
}
function calcHTML() {
  const opt = k => Array.from({length:MAXN},(_,i)=>'<option'+(S.calc[k]===i+1?' selected':'')+'>'+(i+1)+'</option>').join('');
  return '<h3 style="margin:8px 0 0">대결 확인기</h3><div class="calc"><select id="ca" aria-label="첫 번째 수(먼저 냄)">'+opt(0)+'</select><span>vs</span><select id="cb" aria-label="두 번째 수">'+opt(1)+'</select></div><p id="calcout" class="small" style="margin:0">'+esc(calcResult())+'</p>';
}

/* ---------- 렌더/이벤트 ---------- */
function render() {
  const play = ['ai','online'].includes(S.mode);
  let h = '';
  if (S.leaveAsk) h += '<div class="warnbar"><span>진행 중인 판을 그만두고 이동할까요?</span><button type="button" class="btn" data-act="leave-yes">이동</button><button type="button" class="btn ghost" data-act="leave-no">계속하기</button></div>';
  if (S.mode !== 'hub') h += '<div class="game-top"><button type="button" class="link" data-act="tab" data-t="hub">← 허브</button><span class="game-kind">'+(play ? MODES[S.mode] : '레슨')+'</span></div>';
  if (S.mode === 'hub') h += hubHTML();
  else if (S.mode === 'lesson') h += lessonHTML();
  else if (S.mode === 'online') h += onlineHTML();
  else h += gameHTML();
  $app.innerHTML = h;
}
function doNav(t) {
  if (S.mode === 'online') onlineLeave();
  S.mode = t; S.leaveAsk = false; S.pend = null; S.phase = 'setup'; S.scores = []; S.final = null; S.last = null; S.lesson = null; S.sel = null;
  if (t === 'ai') { S.n = 2; if (S.pendLevel) S.level = S.pendLevel; }
  if (t === 'online') { S.phase = 'lobby'; ON.status = 'idle'; }
}
function navTo(t, lv) { if (lv) S.pendLevel = lv; else S.pendLevel = null; if (t !== S.mode && inGame()) { S.leaveAsk = true; S.pend = t; } else if (t !== S.mode) doNav(t); }

NCR.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, d = b.dataset;
  if (a==='tab' || a==='go') { if (b.tagName === 'A' && e.preventDefault) e.preventDefault(); navTo(d.t || d.m, d.l); }
  else if (a==='leave-yes') doNav(S.pend || 'hub');
  else if (a==='leave-no') S.leaveAsk = false;
  else if (a==='count') S.n = +d.n;
  else if (a==='level') S.level = d.l;
  else if (a==='start') { if (S.mode === 'local') S.names = S.names.map((n,i)=>(n.trim()||'플레이어 '+(i+1))); startGame(); }
  else if (a==='ready') S.phase = 'pick';
  else if (a==='sel') S.sel = +d.n;
  else if (a==='play') { if (!S.sel) return; if (S.mode === 'online') onlinePlay(); else playPick(); }
  else if (a==='next') { if (S.mode === 'online') { ON.viewed++; onlineRefresh(); } else if (S.last.over) finishGame(); else { S.round++; beginRound(); } }
  else if (a==='again') startGame();
  else if (a==='setup') { S.phase = 'setup'; S.scores = []; }
  else if (a.startsWith('l') && ['lstart','lexit','lans','lnext'].includes(a)) lessonClick(a, d);
  else if (a==='onl-create') { ON.name = S.myName.trim() || '나'; onlineJoin(newCode()); return; }
  else if (a==='onl-join') { const c = S.joinCode.trim().toUpperCase(); if (c.length !== 4) return; ON.name = S.myName.trim() || '나'; onlineJoin(c); return; }
  else if (a==='onl-leave') { onlineLeave(); S.phase = 'lobby'; S.scores = []; S.final = null; }
  else if (a==='onl-reset') { ON.status = 'idle'; }
  else if (a==='onl-start') onlineStart();
  render(); if (a==='tab' || a==='lstart') window.scrollTo(0,0);
});
NCR.addEventListener('input', e => {
  const t = e.target, ds = t.dataset || {};
  if (ds.name !== undefined) S.names[+ds.name] = t.value;
  if (ds.myname !== undefined) S.myName = t.value;
  if (ds.joincode !== undefined) S.joinCode = t.value;
});
NCR.addEventListener('change', e => {
  if (e.target.id==='ca' || e.target.id==='cb') { S.calc = [+NCR.getElementById('ca').value, +NCR.getElementById('cb').value]; NCR.getElementById('calcout').textContent = calcResult(); }
});
function start(data) {
  if (data && data.mode) { S = Object.assign(fresh(), data); if (S.mode === 'online') { S.mode = 'hub'; S.phase = 'setup'; } }
  render();
}
start({});


  })(NCR);
  return NC_HOST}
const NC_CSS="\n/* \ubc30\uce58: \uc704\uc5d0 \uc810\uc218\ud310 \ub760, \uac00\uc6b4\ub370 \uc22b\uc790 \ud0c0\uc77c\uc774 \ub193\uc774\ub294 \ud0c1\uc790, \uc544\ub798\uc5d0 \uae30\ub85d\uacfc \uaddc\uce59 */\n:host{display:block;\n  --bg:#efd9ae; --panel:#fbf1dc; --ink:#2a1a0e; --mute:#6b4f36; --line:#b48b5c;\n  --accent:#7d4e2d; --accent-ink:#fbf1dc; --hot:#c93d22; --gold:#a87600; --violet:#5f45ad;\n  --display:\"Do Hyeon\",\"Apple SD Gothic Neo\",\"Malgun Gothic\",sans-serif;\n  --body:\"IBM Plex Sans KR\",\"Apple SD Gothic Neo\",\"Malgun Gothic\",sans-serif;\n  color-scheme:light;\n}\n*{box-sizing:border-box}\n:host{margin:0;background-color:#c89a63;background-image:repeating-linear-gradient(92deg,rgba(90,54,30,.13) 0 1px,transparent 1px 7px,rgba(255,240,210,.10) 7px 9px,transparent 9px 17px);color:var(--ink);font-family:var(--body);font-size:16px;line-height:1.55}\n\nbutton{font:inherit;color:inherit;cursor:pointer}\n:focus-visible{outline:3px solid var(--accent);outline-offset:2px}\n.wrap{max-width:880px;margin:0 auto;padding:16px}\nheader.top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:8px 0 14px}\nh1{font-family:var(--display);font-weight:400;font-size:2.4rem;line-height:1;margin:0;letter-spacing:.01em}\nh1 span{color:var(--accent)}\nh2{font-family:var(--display);font-weight:400;font-size:1.5rem;margin:0 0 8px;text-wrap:balance}\nh3{font-size:1rem;margin:18px 0 6px}\nnav.tabs{display:flex;gap:4px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:4px}\nnav.tabs button{border:0;background:none;padding:6px 16px;border-radius:7px;font-weight:500;color:var(--mute)}\nnav.tabs button[aria-selected=\"true\"]{background:var(--accent);color:var(--accent-ink)}\n.panel{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px}\n.stack{display:flex;flex-direction:column;gap:16px}\n.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}\n.mute{color:var(--mute)}\n.small{font-size:.875rem}\n.btn{border:2px solid var(--ink);background:var(--ink);color:var(--bg);border-radius:9px;padding:10px 20px;font-weight:600}\n.btn.accent{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}\n.btn.ghost{background:none;color:var(--ink);border-color:var(--line)}\n.btn:disabled{opacity:.4;cursor:not-allowed}\n.seg{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}\n.seg button{border:0;background:none;padding:8px 18px;font-family:var(--display);font-size:1.2rem}\n.seg button[aria-pressed=\"true\"]{background:var(--ink);color:var(--bg)}\ninput[type=text]{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px 10px;width:100%}\nselect{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:6px 8px}\n/* \uc810\uc218\ud310 */\n.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}\n.pc{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px;position:relative;overflow:hidden}\n.pc.lead{border-color:var(--gold);box-shadow:inset 0 3px 0 var(--gold)}\n.pc.out{opacity:.5}\n.pc .nm{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pc .sc{font-family:var(--display);font-size:2.4rem;line-height:1.1;font-variant-numeric:tabular-nums}\n.pc .gap{height:6px;border-radius:3px;background:var(--line);margin:6px 0 3px;overflow:hidden}\n.pc .gap i{display:block;height:100%;background:var(--accent)}\n.pc .gap i.warn{background:var(--hot)}\n.badge{display:inline-block;font-size:.75rem;font-weight:600;padding:1px 8px;border-radius:99px;border:1px solid currentColor}\n.badge.gold{color:var(--gold)} .badge.hot{color:var(--hot)} .badge.acc{color:var(--accent)}\n/* \ud0c0\uc77c */\n.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:8px}\n.tile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-height:64px;padding:4px 2px;border-radius:10px;\n  border:2px solid var(--line);background:var(--bg);font-variant-numeric:tabular-nums;--k:var(--mute)}\n.tile b{font-family:var(--display);font-weight:400;font-size:1.65rem;line-height:1.1}\n.tile i{font-style:normal;font-size:.68rem;color:var(--k);font-weight:600;min-height:1em;line-height:1.1;text-align:center}\n.tile.prime{--k:var(--accent);border-color:var(--line);border-color:color-mix(in srgb,var(--accent) 55%,var(--line))}\n.tile.perfect{--k:var(--gold);border-color:var(--gold);background:var(--line);background:color-mix(in srgb,var(--gold) 14%,var(--bg))}\n.tile.abundant{--k:var(--violet);border-color:var(--line);border-color:color-mix(in srgb,var(--violet) 55%,var(--line))}\n.tile.sq::after{content:\"\";position:absolute;top:3px;left:3px;right:3px;bottom:3px;inset:3px;border:1px dashed var(--k);border-radius:7px;pointer-events:none;opacity:.7}\nbutton.tile:hover:not(:disabled){border-color:var(--ink)}\nbutton.tile:disabled{opacity:.25;cursor:not-allowed;text-decoration:line-through}\nbutton.tile[aria-pressed=\"true\"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}\nbutton.tile[aria-pressed=\"true\"] i{color:var(--bg)}\n.legend{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:.8rem;color:var(--mute)}\n.legend span::before{content:\"\";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px;border:2px solid var(--c)}\n/* \uacf5\uac1c */\n.reveal{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}\n.rc{border:1px solid var(--line);border-radius:12px;padding:10px;text-align:center;background:var(--bg)}\n.rc.win{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}\n.rc .big{font-family:var(--display);font-size:3.4rem;line-height:1.1}\n.rc .ord{font-size:.75rem;color:var(--mute)}\n.banner{font-family:var(--display);font-size:1.7rem;line-height:1.25;margin:0}\nul.log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:.92rem}\nul.log li{padding:6px 10px;border-left:3px solid var(--line);background:var(--bg);border-radius:0 8px 8px 0}\n.gate{text-align:center;padding:26px 10px}\n.gate .who{font-family:var(--display);font-size:2.6rem;line-height:1.1;margin:8px 0}\n/* \ud45c\uc640 \uaddc\uce59 */\n.tw{overflow-x:auto}\ntable{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}\nth,td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}\nth:first-child,td:first-child{text-align:left}\nth{font-size:.8rem;color:var(--mute);font-weight:500}\nol.rules,ul.rules{margin:6px 0 0;padding-left:1.3em}\nol.rules li,ul.rules li{margin:4px 0}\n.defs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}\n.defs div{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--bg)}\n.defs b{font-family:var(--display);font-weight:400;font-size:1.15rem}\n.calc{display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n@media (prefers-reduced-motion:no-preference){\n  .rc{animation:pop .35s ease both}.rc:nth-child(2){animation-delay:.08s}.rc:nth-child(3){animation-delay:.16s}.rc:nth-child(4){animation-delay:.24s}\n}\n@keyframes pop{from{transform:translateY(8px) scale(.96);opacity:0}to{transform:none;opacity:1}}\n\n.hub{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}\n.card{position:relative;overflow:hidden;text-align:left;display:flex;flex-direction:column;gap:6px;min-height:150px;padding:16px 18px;border-radius:14px;border:1px solid var(--line);background:var(--panel);color:var(--ink)}\n.card:hover{border-color:var(--ink)}\n.card .wm{position:absolute;right:10px;bottom:-14px;font-family:var(--display);font-size:6.4rem;line-height:1;color:var(--accent);opacity:.16;pointer-events:none}\n.card h2{margin:0}\n.card.main{background:var(--ink);color:var(--bg);border-color:var(--ink)}\n.card.main .wm{color:var(--bg);opacity:.18}\n.card .tag{font-size:.75rem;font-weight:600;color:var(--accent)}\n.card.main .tag{color:var(--bg);opacity:.8}\n.lv{display:flex;gap:6px;flex-wrap:wrap}\n.lv button{flex:1 1 90px;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:10px 6px;text-align:center}\n.lv button[aria-pressed=\"true\"]{border-color:var(--accent);background:var(--line);background:color-mix(in srgb,var(--accent) 14%,var(--bg))}\n.lv b{display:block;font-family:var(--display);font-weight:400;font-size:1.25rem}\n.code{font-family:var(--display);font-size:3.2rem;letter-spacing:.18em;line-height:1.1}\n.lessons{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}\n.lessons .card{min-height:104px}\n.qrow{display:flex;gap:10px;flex-wrap:wrap}\n.qrow .pair{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1 1 110px;max-width:170px}\n.qrow .pair .tile{width:100%;min-height:84px}\n.qrow .pair .tile b{font-size:2.3rem}\n.opts{display:flex;gap:8px;flex-wrap:wrap}\n.opts button{border:2px solid var(--line);background:var(--bg);border-radius:9px;padding:9px 16px;font-weight:600}\n.opts button:hover:not(:disabled){border-color:var(--ink)}\n.opts button.ok{border-color:var(--accent);background:var(--line);background:color-mix(in srgb,var(--accent) 18%,var(--bg))}\n.opts button.no{border-color:var(--hot);background:var(--line);background:color-mix(in srgb,var(--hot) 14%,var(--bg))}\n.fb{padding:10px 12px;border-radius:9px;background:var(--bg);border-left:4px solid var(--accent)}\n.fb.bad{border-left-color:var(--hot)}\n.ex{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}\n.ex .tile{width:62px}\n.warnbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-radius:10px;border:1px solid var(--hot);background:var(--line);background:color-mix(in srgb,var(--hot) 10%,var(--panel))}\n.spin{display:inline-block;width:14px;height:14px;border:2px solid var(--line);border-top-color:var(--accent);border-radius:50%;vertical-align:-2px;margin-right:6px}\n@media (prefers-reduced-motion:no-preference){.spin{animation:sp 1s linear infinite}}\n@keyframes sp{to{transform:rotate(360deg)}}\nh1 button{all:unset;cursor:pointer}\nh1 button:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:4px}\n\nheader.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:6px 0 10px}\n.brand{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;font-family:var(--display);font-size:1.7rem;line-height:1}\n.brand:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:6px}\n.bm{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;background:var(--ink);color:var(--bg);font-size:1.5rem}\n.chips{display:flex;gap:6px;flex-wrap:wrap}\n.chip{font-size:.8rem;border:1px solid var(--line);background:var(--panel);border-radius:99px;padding:3px 12px;color:var(--mute)}\n.chip b{color:var(--ink)}\n.chip.sun{border-color:var(--gold);color:var(--gold)}\nnav.tabs{display:flex;gap:2px;overflow-x:auto;border-bottom:2px solid var(--line);margin-bottom:16px;background:none;border-radius:0;padding:0;border-left:0;border-right:0;border-top:0}\nnav.tabs a{flex:0 0 auto;padding:9px 16px;text-decoration:none;color:var(--mute);font-weight:600;border-bottom:3px solid transparent;margin-bottom:-2px;white-space:nowrap}\nnav.tabs a[aria-current=\"page\"]{color:var(--ink);border-bottom-color:var(--accent)}\nnav.tabs a:hover{color:var(--ink)}\n.game-top{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.game-kind{font-size:.8rem;font-weight:600;color:var(--accent)}\nbutton.link{all:unset;cursor:pointer;color:var(--mute);font-weight:600}\nbutton.link:hover{color:var(--ink)}\nbutton.link:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:4px}\n.hero2{display:grid;grid-template-columns:minmax(0,220px) 1fr;gap:20px;align-items:center;padding:20px;border:1px solid var(--line);border-radius:14px;background:var(--panel)}\n@media (max-width:560px){.hero2{grid-template-columns:1fr}}\n.elo-label{font-size:.8rem;font-weight:600;color:var(--mute)}\n.hbig{font-family:var(--display);font-size:3.6rem;line-height:1.05;white-space:nowrap}\n.hbig span{color:var(--accent)}\n.htiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}\n.htile{min-height:170px}\n.htile{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:16px;border-radius:14px;border:2px solid var(--line);background:var(--panel);text-align:left;color:var(--ink)}\n.htile:hover{border-color:var(--ink)}\n.htile .hmark{display:inline-flex;align-items:center;justify-content:center;min-width:48px;height:48px;padding:0 8px;border-radius:12px;background:var(--ink);color:var(--bg);font-family:var(--display);font-size:1.5rem}\n.htile.sun .hmark{background:var(--gold);color:#fff}\n.htile .hname{font-family:var(--display);font-size:1.3rem;margin-top:6px}\n.htile .hmeta{font-size:.8rem;color:var(--mute)}\n.pill{display:inline-block;font-size:.75rem;font-weight:600;padding:2px 10px;border-radius:99px;border:1px solid currentColor}\n.pill.good{color:var(--accent)} .pill.flat{color:var(--mute)}\n";
const NC_BODY="<div class=\"wrap\">\n  <header class=\"top\">\n    <h1><button type=\"button\" data-act=\"tab\" data-t=\"hub\" aria-label=\"\ud5c8\ube0c\ub85c\">\uc22b\uc790 <span>\ucc4c\ub9b0\uc9c0<\/span><\/button><\/h1>\n  <\/header>\n  <main id=\"app\" class=\"stack\"><\/main>\n<\/div>\n";
function numchalView(){app.append(back("결투의 자리 홈",()=>go({scr:"home"})),numchalHost())}
