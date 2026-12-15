
/* ================= 실시간 방 연결 =================
   claude.ai에서는 claude의 room을 쓰고, 그 밖(깃허브 페이지 등)에서는 공개 MQTT 서버로 같은 기능을 흉내 낸다.
   presence(state) = 내 상태, onPeers(fn) = 모두의 상태, join(name) = 따로 된 방 */
const MQ_BROKERS=window.POW_BROKERS||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://test.mosquitto.org:8081"];
const MQ_LIB=["https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js","https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js"];
let MQ_LOAD=null,ROOMNS=null;
function loadMqtt(){if(window.mqtt)return Promise.resolve(window.mqtt);
  return MQ_LOAD||(MQ_LOAD=(async()=>{for(const src of MQ_LIB){try{await new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});if(window.mqtt)return window.mqtt}catch(e){}}throw new Error("mqtt")})())}
function mqConnect(lib,will){return(async()=>{
  for(const url of MQ_BROKERS){const c=await new Promise(ok=>{let done=false;const cl=lib.connect(url,{clientId:"pow_"+Math.random().toString(36).slice(2,12),clean:true,connectTimeout:6000,reconnectPeriod:3000,keepalive:30,will});
      const fin=v=>{if(done)return;done=true;if(!v)try{cl.end(true)}catch(e){}ok(v)};
      cl.once("connect",()=>fin(cl));cl.once("error",()=>fin(null));setTimeout(()=>fin(null),7000)});
    if(c)return c}
  return null})()}
async function mqRoom(lib,name){
  const base="placeofwar/v1/"+name.replace(/[^A-Za-z0-9_-]/g,"_")+"/p/",me=base+Math.random().toString(36).slice(2,12);
  const client=await mqConnect(lib,{topic:me,payload:"",retain:true,qos:1});if(!client)return null;
  const peers=new Map(),fns=[];let st=null,closed=false;
  const emit=()=>{const now=Date.now(),arr=[];for(const p of peers.values())if(now-p.ts<95000)arr.push(p.s);for(const f of fns)try{f(arr)}catch(e){}};
  const pub=()=>{if(closed||st==null)return;try{client.publish(me,JSON.stringify({s:st,ts:Date.now()}),{retain:true,qos:1})}catch(e){}};
  client.on("message",(t,buf)=>{if(!t.startsWith(base))return;if(!buf||!buf.length){peers.delete(t);emit();return}
    try{const d=JSON.parse(buf.toString());if(d&&typeof d==="object"&&d.s&&typeof d.s==="object"){peers.set(t,{s:d.s,ts:+d.ts||0});emit()}}catch(e){}});
  client.on("connect",()=>{client.subscribe(base+"+",{qos:1});pub()});
  client.subscribe(base+"+",{qos:1});
  const hb=setInterval(pub,30000),sweep=setInterval(emit,30000);
  return{presence(s){st=s;pub()},onPeers(f){fns.push(f);emit()},
    leave(){if(closed)return;closed=true;clearInterval(hb);clearInterval(sweep);try{client.publish(me,"",{retain:true,qos:1},()=>client.end())}catch(e){try{client.end()}catch(_){}}}}}
async function mqRoot(){const lib=await loadMqtt(),lobby=await mqRoom(lib,"lobby");if(!lobby)return null;
  return{presence:s=>lobby.presence(s),onPeers:f=>lobby.onPeers(f),join:async n=>{const r=await mqRoom(lib,n);if(!r)throw new Error("join");return r}}}
function getRoomNS(){return ROOMNS||(ROOMNS=(async()=>{let r=null;
  if(window.claude&&window.claude.use){try{r=await window.claude.use("room")}catch(e){r=null}}
  if(r)return r;try{return await mqRoot()}catch(e){return null}})())}
