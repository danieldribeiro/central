'use strict';
{
const KEY='central.v1',host=!!window.claude||/claude/.test(location.hostname);
const COL=['#c4574a','#c08036','#8b8344','#4f8560','#3b8790','#4676b0','#7369b3','#ad5f88','#77777f'];
const SND=[['','Sem som'],['floresta','Floresta'],['riacho','Riacho'],['fogueira','Fogueira'],['noite','Noite'],['chuva','Chuva'],['mar','Mar'],['marrom','Ruído marrom']];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dt=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c,12)};
const add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date());
const dow=k=>(dt(k).getDay()+6)%7; // 0 = segunda
const mon=k=>add(k,-dow(k));
const DL=['S','T','Q','Q','S','S','D'],DN=['seg','ter','qua','qui','sex','sáb','dom'];
const fmt=(k,o)=>dt(k).toLocaleDateString('pt-BR',o||{day:'numeric',month:'short'});
const nf=n=>Number(n||0).toLocaleString('pt-BR',{maximumFractionDigits:1});
const hm=m=>{m=Math.round(m);return m<60?m+' min':Math.floor(m/60)+'h'+(m%60?p2(m%60):'')};
const pl=(n,a,b)=>nf(n)+' '+(n===1?a:b);

// ---------- dados ----------
const blank=()=>({v:1,habits:[],log:{},sessions:[],books:[],pages:[],ent:[],set:{focus:25,short:5,long:15,every:4,goal:12,rh:'',theme:'auto',sound:''},t:null,round:0,rd:'',backup:'',demo:false,tr:null,trd:[],tw:0,xb:0,ach:{},lv:0,av:0,g0:false,ob:false,me:{name:'',user:'',photo:''}});
const isDay=s=>/^\d{4}-\d\d-\d\d$/.test(s);
const num=(v,d=0,a=0,b=1e6)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const sid=v=>String(v||'').replace(/[^\w-]/g,'').slice(0,40);
const OLID=n=>'https://covers.openlibrary.org/b/id/'+n+'-L.jpg';
const cvr=c=>typeof c==='number'&&c>0?OLID(c|0):typeof c==='string'&&(/^https:\/\/[^\s"'<>\\]{4,600}$/.test(c)||/^data:image\/jpeg;base64,[\w+/=]{1,120000}$/.test(c))?c:'';
const nick=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[^a-z0-9._]/g,'').slice(0,30);
function clean(r){ // aceita só o formato esperado, inclusive em backups
  if(!r||typeof r!=='object'||!Array.isArray(r.habits)||!Array.isArray(r.books))throw Error('formato');
  const o=blank(),arr=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object'):[];
  o.habits=arr(r.habits).map(h=>({id:sid(h.id)||uid(),name:String(h.name||'Hábito').slice(0,60),icon:String(h.icon||'').slice(0,8),color:num(h.color,0,0,COL.length-1)|0,type:['check','count','time'].includes(h.type)?h.type:'check',target:num(h.target,1,.1),unit:String(h.unit||'').slice(0,20),parts:(Array.isArray(h.parts)?h.parts:[h.step||1]).map(x=>num(x)).filter(x=>x>0).slice(0,3),freq:h.freq==='week'?'week':'days',days:Array.isArray(h.days)?h.days.map(Number).filter(d=>d>=0&&d<7):[0,1,2,3,4,5,6],times:num(h.times,3,1,7)|0,created:isDay(h.created)?h.created:today(),arch:!!h.arch,hist:(Array.isArray(h.hist)?h.hist:[]).filter(x=>Array.isArray(x)&&isDay(x[0])&&num(x[1])>0).map(x=>[x[0],num(x[1])]).sort((x,y)=>x[0]<y[0]?-1:1).slice(-60)}));
  for(const h of o.habits){if(!h.days.length)h.days=[0,1,2,3,4,5,6];const L=o.log[h.id]={},s=r.log?.[h.id];if(s&&typeof s==='object')for(const k in s)if(isDay(k)&&num(s[k])>0)L[k]=num(s[k])}
  o.sessions=arr(r.sessions).filter(s=>isDay(s.d)).map(s=>({id:sid(s.id)||uid(),d:s.d,min:num(s.min,0,0,1440),link:/^[hb]:[\w-]+$/.test(s.link)?s.link:'',hid:sid(s.hid),at:num(s.at,0,0,1e14)}));
  o.books=arr(r.books).map(b=>({id:sid(b.id)||uid(),title:String(b.title||'Sem título').slice(0,200),author:String(b.author||'').slice(0,120),pages:num(b.pages)|0,page:num(b.page)|0,status:['want','reading','done'].includes(b.status)?b.status:'want',rating:num(b.rating,0,0,5)|0,notes:String(b.notes||'').slice(0,20000),cover:cvr(b.cover),isbn:String(b.isbn||'').replace(/[^\dX]/gi,'').slice(0,13),publisher:String(b.publisher||'').slice(0,120),year:String(b.year||'').slice(0,4),synopsis:String(b.synopsis||'').slice(0,3000),started:isDay(b.started)?b.started:'',finished:isDay(b.finished)?b.finished:'',color:num(b.color,0,0,COL.length-1)|0}));
  o.pages=arr(r.pages).filter(p=>isDay(p.d)).map(p=>({id:sid(p.id)||uid(),b:sid(p.b),d:p.d,n:num(p.n,0,-1e5,1e5),at:num(p.at,0,0,1e14)}));
  const old=Date.now()-400*864e5;o.ent=arr(r.ent).filter(e=>isDay(e.d)&&o.log[sid(e.h)]&&num(e.at,0,0,1e14)>old).map(e=>({id:sid(e.id)||uid(),h:sid(e.h),d:e.d,n:num(e.n,0,-1e6,1e6),at:num(e.at,0,0,1e14),g:sid(e.g),adj:!!e.adj}));
  const s=r.set||{};o.set={focus:num(s.focus,25,1,180),short:num(s.short,5,1,60),long:num(s.long,15,1,90),every:num(s.every,4,0,12)|0,goal:num(s.goal,12,1,999)|0,rh:sid(s.rh),theme:['light','dark'].includes(s.theme)?s.theme:'auto',sound:SND.some(x=>x[0]===s.sound)?s.sound:''};
  if(r.t&&typeof r.t==='object')o.t={mode:r.t.mode==='free'?'free':'pomo',phase:r.t.phase==='break'?'break':'focus',dur:num(r.t.dur,0,0,180),acc:num(r.t.acc,0,0,1e12),run:r.t.run?num(r.t.run,0,0,1e14):null,link:/^[hb]:[\w-]+$/.test(r.t.link)?r.t.link:'',sid:sid(r.t.sid)};
  o.trd=arr(r.trd).filter(x=>TR[x.id]&&isDay(x.end)).map(x=>({id:x.id,end:x.end,st:isDay(x.st)?x.st:'',hid:sid(x.hid)}));o.tw=num(r.tw)|0;o.xb=num(r.xb)|0;o.lv=num(r.lv,0,0,LV.length-1)|0;o.av=num(r.av)|0;o.ob=!!r.ob||o.habits.length>0||o.books.length>0;o.g0=!!r.g0;
  if(r.ach&&typeof r.ach==='object')for(const[id]of ACH)if(num(r.ach[id],0,0,1e14)>0)o.ach[id]=num(r.ach[id],0,0,1e14);
  const me=r.me||{};o.me={name:String(me.name||'').slice(0,40),user:nick(me.user),photo:String(me.photo||'').startsWith('data:')?cvr(me.photo):''};
  const q=r.tr;if(q&&TR[q.id]&&isDay(q.ws)&&o.habits.some(h=>h.id===q.hid))o.tr={id:q.id,hid:sid(q.hid),ws:q.ws,st:isDay(q.st)?q.st:q.ws,wk:num(q.wk,0,0,TR[q.id].w.length-1)|0,rep:num(q.rep)|0,goal:num(q.goal,2000,1000,4000)};
  o.round=num(r.round)|0;o.rd=isDay(r.rd)?r.rd:'';o.backup=isDay(r.backup)?r.backup:'';o.demo=!!r.demo;return o}
let S=blank(),broken=false,ckT=0;
function save(live){if(!S.ob&&S.books.length)S.ob=true;if(live!==1)cloudSoon();clearTimeout(ckT);ckT=setTimeout(check,60);try{localStorage.setItem(KEY,JSON.stringify(S));broken=false}catch(e){if(!broken)toast('Não consegui salvar neste aparelho. Faça um backup agora.');broken=true}}
try{navigator.storage?.persist?.()}catch(e){}
const theme0=document.documentElement.dataset.theme0||'';
function theme(){const d=document.documentElement,v=S.set.theme;if(v==='auto'){if(theme0)d.dataset.theme=theme0;else delete d.dataset.theme}else d.dataset.theme=v;
  document.querySelectorAll('meta[name=theme-color]').forEach((m,i)=>m.content=v==='dark'||(v==='auto'&&i)?'#000000':'#ffffff')}
// ---------- backup automático ----------
// O código nunca sai do aparelho: dele saem a chave que criptografa (AES-GCM) e o id da cópia (HKDF).
const NU='https://xvzmjabvjodnzbnjismy.supabase.co/rest/v1/rpc/',NK='sb_publishable_fD2hOeX3Jg0yjhfsNuWeeg_OUpQqyWV';
const NKEY='central.nuvem',A32='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
let N=null,nErr='',nTimer=0,nBusy=null,draft='';
try{const x=JSON.parse(localStorage.getItem(NKEY));if(x&&norm(x.code))N={code:norm(x.code),at:Number(x.at)||0,sent:String(x.sent||''),slim:!!x.slim}}catch(e){}
const nSave=()=>{try{N?localStorage.setItem(NKEY,JSON.stringify(N)):localStorage.removeItem(NKEY)}catch(e){}};
function norm(s){s=String(s||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');return s.length===20&&[...s].every(c=>A32.includes(c))?s:''}
const pretty=s=>s.match(/.{4}/g).join('-');
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(b=>A32[b&31]).join('');
const hex=b=>[...new Uint8Array(b)].map(x=>p2(x.toString(16))).join('');
const utf=s=>new TextEncoder().encode(s);
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function keys(code){const k=await crypto.subtle.importKey('raw',utf(code),'HKDF',false,['deriveBits','deriveKey']),h=i=>({name:'HKDF',hash:'SHA-256',salt:utf('central.backup.v1'),info:utf(i)});
  return{id:hex(await crypto.subtle.deriveBits(h('id'),k,256)),key:await crypto.subtle.deriveKey(h('chave'),k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}}
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function seal(txt,key){let z=0,u=utf(txt);if(window.CompressionStream){u=await pipe(u,new CompressionStream('gzip'));z=1}const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new Uint8Array([z])},key,u)),o=new Uint8Array(13+c.length);o[0]=z;o.set(iv,1);o.set(c,13);return b64(o)}
async function unseal(s,key){const o=un64(s),u=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:o.subarray(1,13),additionalData:o.subarray(0,1)},key,o.subarray(13)));return new TextDecoder().decode(o[0]?await pipe(u,new DecompressionStream('gzip')):u)}
async function rpc(f,body){const c=new AbortController(),t=setTimeout(()=>c.abort(),2e4);try{const x=await fetch(NU+f,{method:'POST',signal:c.signal,headers:{apikey:NK,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!x.ok){const j=await x.json().catch(()=>({}));throw Error(j.message||'http '+x.status)}return await x.json()}finally{clearTimeout(t)}}
const why2=e=>/sem_vagas/.test(e.message)?'Não há mais vagas neste backup.':navigator.onLine===false?'Sem internet agora.':'O serviço de backup não respondeu.';
// só envia quando há algo novo; exemplo e app vazio nunca substituem uma cópia boa
const worth=()=>!S.demo&&(S.habits.length||S.books.length);
const plain=()=>JSON.stringify({...S,t:null});
const print1=async s=>hex(await crypto.subtle.digest('SHA-256',utf(s)));
function cloudSoon(){if(N&&!host){clearTimeout(nTimer);nTimer=setTimeout(cloudNow,4e3)}}
function cloudNow(){clearTimeout(nTimer);if(!N||host||!worth())return Promise.resolve();if(nBusy)return nBusy.then(cloudNow);return nBusy=push1().finally(()=>nBusy=null)}
async function push1(){const n=N;try{const txt=plain(),h=await print1(txt);if(h===n.sent&&ymd(new Date(n.at))===today()){nErr='';return}
    const k=await keys(n.code);let d=await seal(txt,k.key),slim=false;
    if(d.length>19e5){slim=true;d=await seal(JSON.stringify({...S,t:null,books:S.books.map(b=>b.cover.startsWith('data:')?{...b,cover:''}:b)}),k.key)}
    await rpc('backup_salvar',{p_id:k.id,p_dados:d});if(N!==n)return;n.at=Date.now();n.sent=h;n.slim=slim;nErr='';nSave()}
  catch(e){nErr=why2(e)}
  const p=$('#nst');if(p&&N)p.textContent=cloudTxt()}
const cloudTxt=()=>nErr?nErr+' O app tenta de novo sozinho.'+(N.at?' Última cópia '+ago(N.at)+'.':''):N.at?`Última cópia ${ago(N.at)}, às ${clk(N.at)}.${N.slim?' As fotos de capa ficaram de fora por serem grandes demais.':''}`:'Preparando a primeira cópia.';
const cloudBox=()=>host?'<p class="mut">O backup automático funciona só no app instalado.</p>':N?`<div class="last"><b>Backup automático ligado</b><br><span class="mut" id="nst">${esc(cloudTxt())}</span></div><div class="row"><button class="btn2 grow" data-a="ncode">Ver código</button><button class="btn2 grow" data-a="ncopies">Restaurar cópia</button></div>`
  :'<p class="mut" style="text-wrap:wrap">Envia uma cópia criptografada sempre que você muda algo. Só quem tem o seu código consegue abrir.</p><button class="btn" data-a="non">Ligar backup automático</button><button class="btn2" data-a="nhave">Já tenho um código</button>';
function codeSheet(first){const c=first?draft:N.code;sheet('Seu código',`<div class="stackv" style="gap:20px"><p class="code" id="nc">${pretty(c)}</p><p style="text-wrap:wrap">Guarde este código fora do celular ou no app Senhas. Ele é a única forma de recuperar o backup: <b>se perder, ninguém consegue abrir</b>.</p><button class="btn2" data-a="ncopy">Copiar código</button>${first?'<button class="btn" data-a="nok">Já guardei, ligar backup</button>':'<button class="btn2 danger" data-a="noff">Desligar e apagar cópias online</button>'}</div>`)}
function codeForm(){sheet('Recuperar backup','<form id="nf" class="stackv"><label>Código de 20 letras e números<input id="ni" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" required></label><button class="btn">Buscar cópias</button><p class="mut" id="nm" role="status"></p></form>')}
let rc='';
async function copies(code){const say=t=>{const m=$('#nm');if(m)m.textContent=t};say('Buscando...');
  try{const L=await rpc('backup_listar',{p_id:(await keys(code)).id});if(!L.length)return say('Nenhuma cópia encontrada para esse código. Confira se digitou certo.');rc=code;
    sheet('Escolha uma cópia',`<div class="stackv"><p class="mut" style="text-wrap:wrap">A cópia escolhida substitui o que está no app agora.</p><div class="list">${L.map(x=>`<button class="hab" data-a="nload" data-v="${esc(x.dia)}"><span class="grow">${esc(fmt(String(x.dia),{weekday:'long',day:'numeric',month:'long'}))}</span><span class="mut">${clk(+new Date(x.salvo_em))}</span></button>`).join('')}</div><p class="mut" id="nm" role="status"></p></div>`)}
  catch(e){say(why2(e)+' Tente de novo.')}}
let undo=null,tt;
const mark=()=>JSON.stringify(S);
function toast(msg,snap){undo=snap||null;const e=$('#toast');($('#dlg').open?$('#dlg'):document.body).append(e);e.innerHTML='<span>'+esc(msg)+'</span>'+(snap?'<button data-a="undo">Desfazer</button>':'');e.className='on';clearTimeout(tt);tt=setTimeout(()=>{e.className='';undo=null},6000)}

// ---------- hábitos ----------
const H=id=>S.habits.find(h=>h.id===id),B=id=>S.books.find(b=>b.id===id);
const val=(h,k)=>S.log[h.id]?.[k]||0;
// a meta vale a partir do dia em que mudou: subir a meta não desfaz o que já foi cumprido
const goal=(h,k)=>{if(h.type==='check')return 1;if(!k||!h.hist?.length)return h.target;let t=h.hist[0][1];for(const x of h.hist){if(x[0]>k)break;t=x[1]}return t};
function setGoal(h,t,d){if(h.target===t&&!h.hist.length)return;const L=h.hist.length?h.hist.filter(x=>x[0]<d):[];if(!L.length)L.push(['2000-01-01',h.hist[0]?.[1]??h.target]);if(L.at(-1)[1]!==t)L.push([d,t]);h.hist=L;h.target=t}
const done=(h,k)=>val(h,k)>=goal(h,k);
const setv=(h,k,v)=>{const L=S.log[h.id]||={};v=Math.round(v*10)/10;if(v>0)L[k]=v;else delete L[k]};
// cada lançamento guarda a hora; g liga ao foco ou à leitura que o gerou
const put=(h,d,n,g='',at=Date.now(),adj=false)=>{if(!n)return;setv(h,d,val(h,d)+n);S.ent.push({id:uid(),h:h.id,d,n,at,g,adj})};
const of=(h,k)=>S.ent.filter(e=>e.h===h.id&&e.d===k).sort((a,b)=>b.at-a.at);
function unput(id){const e=S.ent.find(x=>x.id===id),g=e?e.g:id,hit=g?S.ent.filter(x=>x.g===g):[e];
  if(!e&&!hit.length){const s=S.sessions.find(q=>q.id===g),h=s&&H(s.hid);if(h)setv(h,s.d,val(h,s.d)-s.min)} // sessões antigas
  for(const x of hit){const h=H(x.h);if(h)setv(h,x.d,val(h,x.d)-x.n)}
  const p=g&&S.pages.find(q=>q.id===g),b=p&&B(p.b);if(b)b.page=Math.max(0,b.page-p.n);
  S.ent=S.ent.filter(x=>!hit.includes(x));if(g){S.sessions=S.sessions.filter(q=>q.id!==g);S.pages=S.pages.filter(q=>q.id!==g)}}
const clk=at=>{const d=new Date(at);return p2(d.getHours())+':'+p2(d.getMinutes())};
const ago=at=>{const m=Math.floor((Date.now()-at)/6e4);return m<1?'agora mesmo':m<60?`há ${m} min`:m<1440?`há ${Math.floor(m/60)}h${m%60&&m<360?p2(m%60):''}`:'em '+fmt(ymd(new Date(at)))};
const when=(at,d)=>!at?'':ymd(new Date(at))===d?clk(at):`${clk(at)}, lançado ${ymd(new Date(at))===today()?'hoje':'em '+fmt(ymd(new Date(at)))}`;
const sg=n=>(n<0?'−':'+')+nf(Math.abs(n));
const due=(h,k)=>h.freq==='week'||h.days.includes(dow(k));
const first=h=>Object.keys(S.log[h.id]||{}).reduce((a,b)=>b<a?b:a,h.created);
const live=()=>S.habits.filter(h=>!h.arch);
const unit=h=>h.type==='time'?'min':h.unit;
const wk=(h,m)=>{let n=0;for(let i=0;i<7;i++)if(done(h,add(m,i)))n++;return n};
function stats(h){
  const T=today(),f=first(h);let cur=0,best=0,run=0,total=0,sum=0;
  for(const k in S.log[h.id]||{}){sum+=val(h,k);if(done(h,k))total++}
  let hit=0,all=0;const from=add(T,-29)>f?add(T,-29):f;
  if(h.freq==='week'){
    for(let m=mon(f),now=mon(T);m<=now;m=add(m,7)){if(wk(h,m)>=h.times)run++;else if(m!==now)run=0;best=Math.max(best,run)}
    for(let m=mon(from);m<=mon(T);m=add(m,7)){const part=Math.min(7,1+Math.round((dt(T)-dt(m))/864e5));const n=wk(h,m);hit+=Math.min(h.times,n);all+=m===mon(T)?Math.max(Math.min(h.times,n),Math.floor(h.times*part/7)):h.times}
  }else for(let k=f;k<=T;k=add(k,1)){
    if(!h.days.includes(dow(k)))continue;const ok=done(h,k);
    if(ok)run++;else if(k!==T)run=0;best=Math.max(best,run);
    if(k>=from&&(ok||k!==T)){all++;if(ok)hit++}
  }
  cur=run;return{cur,best,total,sum,rate:all?Math.round(hit/all*100):0}}
const freqTxt=h=>h.freq==='week'?h.times+'x por semana':h.days.length===7?'todo dia':h.days.slice().sort().map(d=>DN[d]).join(', ');
const goalTxt=h=>h.type==='check'?freqTxt(h):nf(h.target)+' '+unit(h)+' · '+freqTxt(h);
const streakTxt=(h,s)=>h.freq==='week'?pl(s.cur,'semana seguida','semanas seguidas'):pl(s.cur,'dia seguido','dias seguidos');
function score(k){let a=0,b=0;for(const h of live()){if(k<first(h))continue;const d=done(h,k);if(h.freq==='week'?d:due(h,k)){b++;if(d)a++}}return b?a/b:0}
function heat(weeks,f,color,empty,label){
  const T=today(),s=add(mon(T),-7*(weeks-1));let r='';
  for(let i=0;i<weeks*7;i++){const k=add(s,i);if(k>T)break;const v=Math.min(1,f(k));
    r+=`<rect x="${(i/7|0)*12}" y="${i%7*12}" width="10" height="10" rx="3" fill="${v>0?color:empty}"${v>0?` opacity="${v>=1?1:v>.66?.78:v>.33?.56:.36}"`:''}/>`}
  return `<svg class="heat" viewBox="0 0 ${weeks*12-2} 82" role="img" aria-label="${esc(label)}">${r}</svg>`}
const HOLE='var(--hole)';
const I=(p,x='')=>`<svg class="i" viewBox="0 0 24 24" ${x}><path d="${p}"/></svg>`;
const PLUS='M12 5v14M5 12h14',CHECK='M5.5 12.5l4.2 4.2L18.5 7.5',X='M6.5 6.5l11 11M17.5 6.5l-11 11';
const ring=(p,c,inner,size,w=2.5,base=HOLE)=>{const q=(size-w)/2,L=2*Math.PI*q;p=Math.max(0,Math.min(1,p));return`<span class="rg" style="--s:${size}px"><svg class="r" viewBox="0 0 ${size} ${size}" fill="none" stroke-width="${w}"><circle cx="${size/2}" cy="${size/2}" r="${q}" stroke="${base}"/>${p?`<circle cx="${size/2}" cy="${size/2}" r="${q}" stroke="${c}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-p)}"/>`:''}</svg>${inner}</span>`};
const em=h=>h.icon?`<span class="em">${esc(h.icon)}</span>`:'';

// ---------- telas ----------
let tab='hoje',day=today(),shelf='reading',calM=today().slice(0,7);
const T4=[['hoje','Hoje','M5 12.5l4.5 4.5L19 7.5'],['habitos','Hábitos','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],['foco','Foco','M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4l2.5 2M9.5 2h5'],['livros','Leituras','M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14']];
const V={};
function render(){theme();const ob=onbOn();document.body.classList.toggle('ob',ob);if(ob){$('#view').innerHTML=OB[ON.s]();return}
  $('#tabs').innerHTML=T4.map(t=>`<button data-a="tab" data-v="${t[0]}"${tab===t[0]?' aria-current="page"':''}>${I(t[2])}${t[1]}</button>`).join('');
  $('#view').innerHTML=V[tab]();const q=$('#snd'),s=q?.querySelector('[aria-pressed=true]');if(s)q.scrollLeft=s.offsetLeft-(q.offsetWidth-s.offsetWidth)/2}
const head=(t,sub,btn)=>`<div class="head"><h1 class="grow">${t}</h1>${btn}${sub?`<p class="mut">${sub}</p>`:''}</div>`;
const addBtn=(a,l)=>`<button class="round" data-a="${a}" aria-label="${l}">${I(PLUS)}</button>`;
V.hoje=()=>{
  const T=today(),hs=live().filter(h=>due(h,day)),n=hs.filter(h=>done(h,day)).length,rd=S.books.filter(b=>b.status==='reading');
  const fm=S.sessions.filter(s=>s.d===day).reduce((a,s)=>a+s.min,0),old=!S.demo&&S.habits.length&&!broken&&(N?Date.now()-N.at>3*864e5&&nErr:!S.backup?S.habits.some(h=>h.created<add(T,-14)):S.backup<add(T,-30));
  const nm=day===T?'Hoje':day===add(T,-1)?'Ontem':esc(fmt(day,{weekday:'long'}).replace('-feira','').replace(/^./,c=>c.toUpperCase()));
  return head(nm,esc(fmt(day,{day:'numeric',month:'long'}))+(hs.length?` · ${n} de ${hs.length}`:'')+(fm?` · ${hm(fm)} de foco`:''),`${lvBtn()}<button class="round" data-a="history" aria-label="Histórico">${I('M4 12a8 8 0 1 0 2.6-5.9M4 4.5v4h4M12 8v4.2l2.8 1.8')}</button><button class="round" data-a="settings" aria-label="Ajustes">${I('M4 8h9M18.5 8H20M4 16h1.5M11 16h9M15.75 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8.25 13.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z')}</button>`)+
  `<div class="week">${[...Array(7)].map((_,i)=>{const k=add(T,i-6);return`<button data-a="day" data-v="${k}" aria-pressed="${k===day}" aria-label="${esc(fmt(k,{weekday:'long',day:'numeric',month:'long'}))}">${DL[dow(k)]}${ring(k===day?0:score(k),'var(--ink)',dt(k).getDate(),40,2)}</button>`}).join('')}</div>
  <div class="stackv gap">${day===T?trRow():''}${S.demo?`<div class="row"><span class="grow mut">Dados de exemplo</span><button class="btn2" data-a="wipe">Começar o meu</button></div>`:''}
  ${old?`<div class="row"><span class="grow mut">${N?'O backup automático não está funcionando.':'Faz tempo que você não salva um backup.'}</span><button class="btn2" data-a="settings">Abrir</button></div>`:''}
  ${tip()}${S.habits.length?`<div class="list" style="margin-top:-12px">${hs.map(h=>today1(h)).join('')||'<p class="mut" style="padding:16px 0">Nenhum hábito previsto para este dia.</p>'}</div>`:welcome()}
  ${rd.length?`<div><h2>Lendo agora</h2>${rd.map(bookRow).join('')}</div>`:''}
  ${S.habits.length?`<div><h2 style="margin-bottom:14px">Últimos seis meses</h2>${heat(26,score,'var(--ink)',HOLE,'Atividade geral nas últimas 26 semanas')}</div>`:''}</div>`};
const welcome=()=>`<div class="stackv" style="gap:18px"><h2>O que você quer acompanhar?</h2><div class="chips">${PRE.map((p,i)=>`<button data-a="preset" data-v="${i}">${esc(p.name)}</button>`).join('')}</div><button class="btn" data-a="newhabit">Criar hábito</button><button class="txt mut" data-a="demo">Ver com dados de exemplo</button></div>`;
const PRE=[{name:'Ler',type:'time',target:20,color:5},{name:'Correr',type:'check',freq:'week',times:4,color:0},{name:'Beber água',type:'count',target:2000,unit:'ml',parts:[200,300,500],color:4},{name:'Estudar',type:'time',target:50,color:6},{name:'Meditar',type:'time',target:10,color:7},{name:'Dormir antes das 23h',type:'check',color:8}];
function today1(h){const v=val(h,day),d=done(h,day),s=stats(h),c=COL[h.color];
  const lt=h.type==='check'||day!==today()?null:of(h,day)[0],sub=h.type==='check'?'':`${nf(v)} de ${nf(goal(h,day))} ${esc(unit(h))}${lt?' · '+ago(lt.at):''}`,w=h.freq==='week'?`${wk(h,mon(day))} de ${h.times} na semana`:s.cur?streakTxt(h,s):'';
  return `<div class="hab" style="--c:${c}">${em(h)}<button class="nm" data-a="habit" data-v="${h.id}"><b>${esc(h.name)}</b><span class="mut">${sub||w||esc(freqTxt(h))}</span></button><button data-a="${h.type==='check'?'toggle':'editday'}" data-v="${h.id}" data-k="${day}" aria-label="${d?'Feito':'Registrar'}: ${esc(h.name)}" style="color:${d?'#fff':c}">${d?`<span class="rg" style="--s:44px;background:${c}">${I(CHECK,'style="stroke-width:2.2"')}</span>`:ring(v/goal(h,day),c,h.type==='check'?'':I(PLUS),44)}</button></div>`}
V.habitos=()=>{const hs=live(),ar=S.habits.filter(h=>h.arch);
  return head('Hábitos','',addBtn('newhabit','Novo hábito'))+`<div class="stackv gap">${hs.map(h=>{const s=stats(h);return`<button class="hb" data-a="habit" data-v="${h.id}"><span class="row"><b class="grow">${h.icon?esc(h.icon)+' ':''}${esc(h.name)}</b><span class="mut">${streakTxt(h,s)}</span></span>${heat(26,k=>val(h,k)/goal(h,k),COL[h.color],HOLE,'Últimas 26 semanas de '+h.name)}</button>`}).join('')||welcome()}
  ${ar.length?`<div class="list"><h2>Arquivados</h2>${ar.map(h=>`<button class="hab" data-a="habit" data-v="${h.id}">${em(h)}<span class="nm"><b>${esc(h.name)}</b></span></button>`).join('')}</div>`:''}</div>`};
// foco
const R=2*Math.PI*92;
const T0=()=>S.t||={mode:'pomo',phase:'focus',dur:S.set.focus,acc:0,run:null,link:''};
const el=t=>t.acc+(t.run?Math.max(0,Date.now()-t.run):0);
const clock=ms=>{const s=Math.floor(ms/1e3);return s>=3600?Math.floor(s/3600)+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60):p2(Math.floor(s/60))+':'+p2(s%60)};
const face=t=>t.dur?clock(Math.ceil((t.dur*6e4-el(t))/1e3)*1e3):clock(el(t));
const linkName=l=>l?((l[0]==='h'?H(l.slice(2))?.name:B(l.slice(2))?.title)||'Item removido'):'Sem vínculo';
V.foco=()=>{roll();const t=T0(),e=el(t),T=today(),on=!!t.run,beg=on||e>0,br=t.phase==='break';
  const days=[...Array(7)].map((_,i)=>{const k=add(T,i-6);return[k,S.sessions.filter(s=>s.d===k).reduce((a,s)=>a+s.min,0)]}),mx=Math.max(1,...days.map(d=>d[1])),ss=S.sessions.filter(s=>s.d===T).reverse(),wt=days.reduce((a,d)=>a+d[1],0);
  const by={};for(const s of S.sessions)if(s.d>=add(T,-29))by[s.link]=(by[s.link]||0)+s.min;const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return head('Foco','',on||beg?'':`<button class="round" data-a="settings" aria-label="Ajustar tempos">${I('M4 8h9M18.5 8H20M4 16h1.5M11 16h9M15.75 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8.25 13.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z')}</button>`)+`<div class="seg"><button data-a="mode" data-v="pomo" aria-pressed="${t.mode==='pomo'}">Pomodoro</button><button data-a="mode" data-v="free" aria-pressed="${t.mode==='free'}">Cronômetro</button></div>
  <div class="dial"><svg viewBox="0 0 200 200" fill="none" stroke-width="2.5"><circle cx="100" cy="100" r="92" stroke="var(--hole)"/><circle id="arc" cx="100" cy="100" r="92" stroke="${br?'var(--mut)':'var(--ink)'}" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="${R}" stroke-dashoffset="${off(t)}"/></svg><div>${t.mode==='free'?'':'<button data-a="times" aria-label="Editar tempos">'}<b id="clk"${e>=36e5||t.dur>=100?' style="font-size:52px"':''}>${face(t)}</b><span class="mut" style="margin-top:12px;display:block">${br?isLong()?'Pausa longa':'Pausa':t.mode==='free'?'Tempo livre':S.round?`Pomodoro ${S.round+1} de hoje`:'Primeiro de hoje'}</span>${t.mode==='free'?'':'<span class="edt">Editar tempo</span></button>'}</div></div>
  <div class="row" style="justify-content:center">${beg||br||S.round&&t.mode==='pomo'?`<button class="round" style="width:52px;height:52px" data-a="rst" aria-label="${beg&&!br?'Zerar o timer':'Zerar a contagem de hoje'}">${I(BACKP)}</button>`:''}<button class="btn" style="min-width:150px" data-a="play">${on?'Pausar':beg?'Continuar':br?'Iniciar pausa':'Iniciar'}</button>${beg||br?`<button class="btn2" style="min-height:52px" data-a="stop">${br?'Pular pausa':'Concluir'}</button>`:''}</div>${beg&&!br?'<p class="mut" style="text-align:center;margin-top:12px">Concluir salva o tempo feito, mesmo antes do fim.</p>':''}
  <p class="mut" style="margin:32px 0 8px">Som ambiente</p><div class="sndr" id="snd">${SND.map(x=>`<button data-a="snd" data-v="${x[0]}" aria-pressed="${S.set.sound===x[0]}">${x[1]}</button>`).join('')}</div>
  <label style="margin:22px 0 44px">Contar para<select id="flink"><option value="">Sem vínculo</option><optgroup label="Hábitos">${live().map(h=>`<option value="h:${h.id}"${t.link==='h:'+h.id?' selected':''}>${esc(h.name)}</option>`).join('')}</optgroup><optgroup label="Livros">${S.books.filter(b=>b.status==='reading').map(b=>`<option value="b:${b.id}"${t.link==='b:'+b.id?' selected':''}>${esc(b.title)}</option>`).join('')}</optgroup></select></label>
  <div class="stackv gap"><div><div class="row"><h2 class="grow">Últimos 7 dias</h2><span class="mut">${hm(wt)}</span></div><div class="bars" style="margin-top:10px">${days.map(d=>`<div>${d[1]?Math.round(d[1]):''}<i style="height:${d[1]/mx*62}%${d[1]?'':';background:var(--hole)'}"></i>${DL[dow(d[0])]}</div>`).join('')}</div></div>
  ${ss.length?`<div class="list"><h2>Sessões de hoje</h2>${ss.map(s=>`<div class="hab" style="padding:8px 0">${isLive(s.id)?`<span class="grow">${esc(linkName(s.link))}</span>`:`<button class="grow" style="text-align:left" data-a="edses" data-v="${s.id}" aria-label="Ajustar sessão de ${esc(linkName(s.link))}">${esc(linkName(s.link))}</button>`}<span class="mut">${hm(s.min)}</span>${isLive(s.id)?'<span class="mut" style="font-size:13px;min-height:44px;display:grid;place-items:center">em andamento</span>':`<button data-a="delses" data-v="${s.id}" class="mut" aria-label="Excluir sessão" style="width:44px;display:grid;place-items:center">${I(X)}</button>`}</div>`).join('')}</div>`:''}
  ${top.length?`<div class="stackv"><h2>Onde foi seu foco em 30 dias</h2>${top.map(x=>`<div><div class="row"><span class="grow">${esc(linkName(x[0]))}</span><span class="mut">${hm(x[1])}</span></div><div class="bar"><i style="width:${x[1]/top[0][1]*100}%"></i></div></div>`).join('')}</div>`:''}</div>`};
const off=t=>t.dur?R*(1-Math.max(0,1-el(t)/(t.dur*6e4))):R*(1-(el(t)/36e5%1));
let AC,wake;
const beep=()=>{try{AC||=new(window.AudioContext||window.webkitAudioContext)();AC.resume();[0,.25,.5].forEach((o,i)=>{const s=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+o;s.frequency.value=[660,830,990][i];g.gain.setValueAtTime(.25,n);g.gain.exponentialRampToValueAtTime(.001,n+.45);s.connect(g).connect(AC.destination);s.start(n);s.stop(n+.5)})}catch(e){}};
// Som contínuo: cada arquivo emenda em si mesmo em quadros inteiros de MP3. Repetido dentro de um
// só Blob, o tocador vê uma faixa de 1 hora sem cortes, que também segue com a tela bloqueada.
const au=new Audio();au.preload='auto';let sample=0,now='',link=null;const mp3={};
const file=s=>s==='sino'?'sons/sino.mp3':'sons/'+s+'-2.mp3';
const grab1=s=>mp3[s]||=fetch(file(s)).then(x=>{if(!x.ok)throw 0;return x.blob()}).then(b=>mp3[s]=new Blob([b],{type:'audio/mpeg'})).catch(()=>{delete mp3[s]});
let pre=null;const preload=()=>pre||=(async()=>{for(const s of[S.set.sound,'sino',...SND.map(x=>x[0])])if(s)await grab1(s);pre=null})();
function load(s,times){now=s;const b=mp3[s],ok=b instanceof Blob;if(link)URL.revokeObjectURL(link);link=ok?URL.createObjectURL(times>1?new Blob(Array(times).fill(b),{type:'audio/mpeg'}):b):null;au.src=link||file(s);au.loop=ok&&times>1;au.dataset.s=s;au.dataset.ok=ok?1:''}
au.addEventListener('ended',()=>{if(now&&now!=='sino'){const s=now;now='';ambient(s)}});
function sound(){ // toca só durante o foco
  clearTimeout(sample);const t=S.t,s=S.set.sound,on=t?.run&&t.phase==='focus'&&s;
  if(!on){if(now!=='sino')au.pause();return}
  ambient(s)}
function ambient(s){if(now!==s)load(s,24);
  if(au.paused)au.play().then(()=>{try{navigator.mediaSession.metadata=new MediaMetadata({title:SND.find(x=>x[0]===s)[1],artist:'Central, foco',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(e){}}).catch(e=>{if(e.name==='NotSupportedError'){now='';toast('Não consegui carregar o som. Confira a internet.')}else if(e.name==='NotAllowedError')toast('Toque no som para voltar a tocar.')})}
function chime(){if(S.set.sound){load('sino',1);au.play().catch(beep)}else beep()}
try{navigator.mediaSession.setActionHandler('pause',()=>{if(S.t?.run)A.play()});navigator.mediaSession.setActionHandler('play',()=>{if(S.t&&!S.t.run)A.play()})}catch(e){}
async function awake(){try{if(S.t?.run&&document.visibilityState==='visible'){if(!wake||wake.released)wake=await navigator.wakeLock.request('screen')}else{await wake?.release();wake=null}}catch(e){}}
// a sessão em andamento já entra nos totais: a cada minuto é regravada com o mesmo id
const isLive=id=>!!S.t?.sid&&S.t.sid===id;
function unlive(){const t=S.t;if(!t?.sid)return;if(S.sessions.some(s=>s.id===t.sid))unput(t.sid);t.sid=''}
function flow(force){const t=S.t;if(!t||t.phase!=='focus')return false;const m=Math.min(t.dur||240,Math.floor(el(t)/6e4)),s=t.sid&&S.sessions.find(x=>x.id===t.sid);
  if(s?s.min===m&&!force:m<1)return false;if(s)unput(t.sid);const id=t.sid||uid();t.sid=id;if(m>0)logFocus(m,t.link,today(),Date.now(),id);save(1);return true}
function logFocus(min,link,d,at=Date.now(),lid=''){
  min=Math.round(min*10)/10;if(min<=0)return;let hid='',h=link[0]==='h'?H(link.slice(2)):link[0]==='b'?H(S.set.rh):null;
  const id=lid||uid();if(h&&h.type==='time'){put(h,d,min,id,at);hid=h.id}else if(!lid&&h&&h.type==='check'&&!done(h,d))put(h,d,1,id,at);
  S.sessions.push({id,d,min,link,hid,at})}
// a contagem é do dia: recomeça sozinha e não obriga a fechar nenhum ciclo
const isLong=()=>S.set.every>0&&S.round>0&&S.round%S.set.every===0;
function roll(){if(S.rd===today())return;S.rd=today();S.round=0;const t=S.t;if(t&&t.phase==='break'&&!t.run)reset()}
function next(t){if(t.phase==='focus'){roll();S.round++;t.phase='break';t.dur=isLong()?S.set.long:S.set.short}else{t.phase='focus';t.dur=S.set.focus}t.acc=0;t.run=null}
function tick(){
  const t=S.t;if(!t?.run)return;
  if(!(t.dur&&el(t)>=t.dur*6e4)&&flow()&&!D.open&&(tab==='foco'||tab==='hoje')&&document.activeElement?.tagName!=='SELECT'){const x=$('#snd')?.scrollLeft;render();if(x!=null)$('#snd').scrollLeft=x}
  if(t.dur&&el(t)>=t.dur*6e4){const end=new Date(t.run+t.dur*6e4-t.acc),f=t.phase==='focus',m=t.dur;if(f){unlive();logFocus(m,t.link,ymd(end),+end)};const bk=f&&t.link[0]==='b'?B(t.link.slice(2)):null;next(t);save();awake();if(Date.now()-end<6e4)chime();else sound();toast(f?hm(m)+' de foco registrados. Hora da pausa.':'Pausa encerrada. Pronto para o próximo ciclo.');if(!$('#dlg').open){render();if(bk?.status==='reading')pageForm(bk.id)}return}
  const c=$('#clk');if(c){c.textContent=face(t);$('#arc').setAttribute('stroke-dashoffset',off(t))}}
// leituras
const cov=(b,st='')=>`<span class="cov" style="--c:${COL[b.color]};${st}"><span>${esc(b.title)}</span>${b.cover?`<img src="${esc(b.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}</span>`;
const pc=b=>b.pages?Math.min(100,Math.round(b.page/b.pages*100)):0;
const prog=(p,n)=>n?`${nf(p)} pág / ${nf(n)} pág (${Math.min(100,Math.floor(p/n*100))}%)`:p?`Página ${nf(p)}, falta o total do livro`:'Falta o total de páginas';
const bookRow=b=>`<div class="book"><button class="row grow" style="gap:16px;text-align:left" data-a="book" data-v="${b.id}">${cov(b)}<span class="grow"><b style="display:block">${esc(b.title)}</b><span class="mut" style="display:block;margin-top:2px">${esc(b.author)}</span><div class="bar" style="margin:12px 0 6px"><i style="width:${pc(b)}%"></i></div><span class="mut">${prog(b.page,b.pages)}</span></span></button><button class="round" data-a="page" data-v="${b.id}" aria-label="Atualizar página de ${esc(b.title)}">${I(PLUS)}</button></div>`;
const bookTile=b=>`<button data-a="book" data-v="${b.id}" aria-label="${esc(b.title)}">${cov(b)}<small>${b.status==='done'?(b.rating?'★'.repeat(b.rating):b.finished?esc(fmt(b.finished,{month:'short',year:'numeric'})):'Lido'):b.pages?b.pages+' páginas':esc(b.author)}</small></button>`;
V.livros=()=>{const Y=today().slice(0,4),dn=S.books.filter(b=>b.status==='done'&&b.finished.startsWith(Y)).length,pg=Math.max(0,S.pages.filter(p=>p.d.startsWith(Y)).reduce((a,p)=>a+p.n,0)),L=S.books.filter(b=>b.status===shelf);if(shelf==='done')L.sort((a,b)=>b.finished<a.finished?-1:1);
  const T=[['reading','Lendo'],['want','Quero ler'],['done','Lidos']];
  return head('Leituras','',addBtn('newbook','Adicionar livro'))+`<div class="row" style="align-items:flex-end"><span class="big">${dn}</span><span class="mut grow" style="padding-bottom:4px">de ${S.set.goal} livros<br>na meta de ${Y}</span><span class="mut" style="text-align:right;padding-bottom:4px">${nf(pg)}<br>páginas lidas</span></div><div class="bar" style="margin:16px 0 28px"><i style="width:${Math.min(100,dn/S.set.goal*100)}%"></i></div>
  <div class="seg" style="margin-bottom:22px">${T.map(t=>`<button data-a="shelf" data-v="${t[0]}" aria-pressed="${shelf===t[0]}">${t[1]}</button>`).join('')}</div>${L.length?shelf==='reading'?L.map(bookRow).join(''):`<div class="shelf">${L.map(bookTile).join('')}</div>`:`<p class="mut" style="text-align:center;padding:36px 20px">${{reading:'Nenhum livro em andamento.',want:'Guarde aqui os próximos livros.',done:'Os livros terminados aparecem aqui.'}[shelf]}</p>`}`};

// ---------- painéis ----------
let cur=null,scan=null,ret=null;const camOff=()=>{const s=scan;scan=null;try{s?.stop?.()}catch(e){}};
const D=$('#dlg');
function sheet(title,html,again,from){camOff();cur=again||null;ret=from||null;$('#sheet').innerHTML=`<header><h2>${esc(title)}</h2>${ret?`<button class="round" data-a="goback" aria-label="Voltar">${I(CHEV)}</button>`:`<button class="round" data-a="close" aria-label="Fechar">${I(X)}</button>`}</header>${html}`;if(!D.open)D.showModal();D.scrollTop=0}
D.addEventListener('close',()=>{camOff();document.body.append($('#toast'));cur=null;render()});
D.addEventListener('click',e=>{if(e.target===D)D.close()});
const ml=h=>h.unit.trim().toLowerCase()==='ml';
function habitSheet(id){const h=H(id);if(!h)return D.close();const s=stats(h),T=today(),c=COL[h.color],[y,m]=calM.split('-').map(Number),n=new Date(y,m,0).getDate(),lead=dow(calM+'-01');
  const wd=DN.map((d,i)=>{let a=0;for(const k in S.log[id]||{})if(dow(k)===i&&done(h,k))a++;return[d,a]}),mx=Math.max(1,...wd.map(x=>x[1]));
  sheet(h.name,`<div class="stackv" style="--c:${c};gap:28px"><p class="mut" style="margin-top:-14px">${esc(goalTxt(h))}</p>
  <div class="stats"><div><b>${s.cur}</b><span>sequência atual</span></div><div><b>${s.best}</b><span>melhor sequência</span></div><div><b>${s.rate}%</b><span>em 30 dias</span></div><div><b>${h.type==='check'?s.total:nf(h.type==='time'?s.sum/60:ml(h)?Math.round(s.sum/1e3):s.sum)}</b><span>${h.type==='check'?'vezes feitas':h.type==='time'?'horas no total':ml(h)?'litros no total':esc(h.unit||'no total')}</span></div></div>
  <div class="scroll" id="yr" style="overflow-x:auto"><div style="width:760px">${heat(53,k=>val(h,k)/goal(h,k),c,HOLE,'Último ano')}</div></div>
  <div><div class="row" style="margin-bottom:8px"><button class="round" data-a="cal" data-v="-1" data-id="${id}" aria-label="Mês anterior">‹</button><h3 class="grow" style="text-align:center">${esc(new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))}</h3><button class="round" data-a="cal" data-v="1" data-id="${id}" aria-label="Próximo mês">›</button></div>
  <div class="cal">${DL.map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat(lead)}${[...Array(n)].map((_,i)=>{const k=calM+'-'+p2(i+1),v=val(h,k),d=done(h,k);return`<button data-a="${h.type==='check'?'toggle':'editday'}" data-v="${id}" data-k="${k}"${k>T?' disabled':''} aria-label="${i+1}${d?', feito':''}" style="${d?'background:'+c+';color:#fff':v?`box-shadow:inset 0 0 0 1.5px ${c}`:''}">${i+1}</button>`}).join('')}</div><p class="mut" style="margin-top:8px">Toque num dia para corrigir o registro.</p></div>
  <div><h3>Dias em que você mais cumpre</h3><div class="bars" style="margin-top:8px">${wd.map(x=>`<div>${x[1]||''}<i style="height:${x[1]/mx*70}%"></i>${x[0]}</div>`).join('')}</div></div>
  <div class="row"><button class="btn2 grow" data-a="edithabit" data-v="${id}">Editar</button><button class="btn2 grow" data-a="arch" data-v="${id}">${h.arch?'Reativar':'Arquivar'}</button></div><button class="btn2" style="margin-top:-16px" data-a="share" data-v="grade" data-id="${id}">Compartilhar grade</button></div>`,()=>habitSheet(id));$('#yr').scrollLeft=9999}
let F=null;
function habitForm(h){F=h;const press=(a,v,on,t)=>`<button type="button" data-a="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`,neu=!H(h.id);
  sheet(neu?'Novo hábito':'Editar hábito',`<form id="hf" class="stackv"><div style="display:grid;grid-template-columns:1fr 86px;gap:12px"><label>Nome<input id="hn" value="${esc(h.name)}" maxlength="60" required autocomplete="off"></label><label>Emoji<input id="hi" value="${esc(h.icon)}" maxlength="8" placeholder="🙂" autocomplete="off"></label></div>
  <div class="sw">${COL.map((c,i)=>`<button type="button" style="--c:${c}" data-a="fcol" data-v="${i}" aria-pressed="${i===h.color}" aria-label="Cor ${i+1}"></button>`).join('')}</div>
  <div><p class="mut" style="margin-bottom:6px">Como medir</p><div class="seg">${press('ftype','check',h.type==='check','Sim ou não')}${press('ftype','count',h.type==='count','Quantidade')}${press('ftype','time',h.type==='time','Tempo')}</div></div>
  ${h.type==='check'?'':h.type==='time'?`<label>Minutos por dia<input id="ht" type="number" inputmode="numeric" min="1" step="any" value="${h.target}" required></label>`:`<div class="two"><label>Meta por dia<input id="ht" type="number" inputmode="decimal" min="0.1" step="any" value="${h.target}" required></label><label>Unidade<input id="hu" value="${esc(h.unit)}" maxlength="20" placeholder="ml, km, vezes" autocapitalize="off"></label></div><div><p class="mut" style="margin-bottom:6px">Porções para somar com um toque</p><div class="three">${[0,1,2].map(i=>`<input id="hs${i}" type="number" inputmode="decimal" min="0" step="any" value="${h.parts[i]||''}" aria-label="Porção ${i+1}">`).join('')}</div></div>`}
  <div><p class="mut" style="margin-bottom:6px">Frequência</p><div class="seg">${press('ffreq','days',h.freq==='days','Dias fixos')}${press('ffreq','week',h.freq==='week','Vezes por semana')}</div></div>
  <div class="chips days">${h.freq==='days'?DN.map((d,i)=>press('fday',i,h.days.includes(i),d)).join(''):[1,2,3,4,5,6,7].map(n=>press('ftimes',n,h.times===n,n+'x')).join('')}</div>
  <button class="btn">Salvar</button>${neu?'':`<div class="row"><button type="button" class="btn2 grow" data-a="up" data-v="${h.id}">Mover para cima</button><button type="button" class="btn2 grow danger" data-a="delhabit" data-v="${h.id}">Excluir</button></div>`}</form>`)}
function grab(){if($('#hn')){F.name=$('#hn').value.trim();F.icon=$('#hi').value.trim();if($('#ht'))F.target=num($('#ht').value,1,.1);if($('#hu'))F.unit=$('#hu').value.trim();if($('#hs0'))F.parts=[0,1,2].map(i=>num($('#hs'+i).value)).filter(x=>x>0)}}
const fresh=o=>({id:uid(),name:'',icon:'',color:S.habits.length%COL.length,type:'check',target:1,unit:'',parts:[],freq:'days',days:[0,1,2,3,4,5,6],times:3,created:today(),arch:false,hist:[],...o});
let back=null;
const line=(t,name,qty,id,note='')=>`<div class="hab ent"><span class="tm">${esc(t)}</span><span class="grow">${esc(name)}${note?`<span class="mut" style="display:block">${esc(note)}</span>`:''}</span><b>${esc(qty)}</b>${id?`<button data-a="delent" data-v="${id}" aria-label="Excluir ${esc(name)} ${esc(qty)}">${I(X)}</button>`:'<span style="width:36px"></span>'}</div>`;
const why=e=>e.adj?'Ajuste do total':S.sessions.some(s=>s.id===e.g)?'Foco':S.pages.some(p=>p.id===e.g)?'Leitura':'Lançamento';
const lastTxt=(h,k)=>{const e=of(h,k)[0];return e?`<p class="last"><b>${sg(e.n)} ${esc(unit(h))}</b> ${ago(e.at)}, às ${clk(e.at)}</p>`:val(h,k)?'':`<p class="last mut">Nada lançado ${k===today()?'hoje':'neste dia'}</p>`};
function dayList(h,k){const L=of(h,k),rest=Math.round((val(h,k)-L.reduce((a,e)=>a+e.n,0))*10)/10;if(!L.length&&!rest)return'';
  return `<div class="list"><h3>Lançamentos ${k===today()?'de hoje':'do dia'}</h3>${L.map(e=>{const same=ymd(new Date(e.at))===k;return line(same?clk(e.at):'—',why(e),sg(e.n)+' '+unit(h),isLive(e.g)?'':e.id,isLive(e.g)?'Em andamento':same?'':when(e.at,k))}).join('')}${rest>0?line('—','Sem horário',sg(rest)+' '+unit(h),'','Lançado antes de existir o histórico'):''}</div>`}
let hn=7;
function history(){
  const it=[...S.ent.filter(e=>!e.g).map(e=>{const h=H(e.h);return h&&{id:e.id,at:e.at,d:e.d,t:h.name,q:h.type==='check'?'Feito':sg(e.n)+' '+unit(h),c:COL[h.color],o:e.adj?'Ajuste do total':''}}),
    ...S.sessions.filter(s=>s.at).map(s=>({id:isLive(s.id)?'':s.id,at:s.at,d:s.d,t:s.link?linkName(s.link):'Foco',q:'+'+hm(s.min),o:isLive(s.id)?'Em andamento':s.link?'Foco':''})),
    ...S.pages.filter(p=>p.at).map(p=>({id:p.id,at:p.at,d:p.d,t:B(p.b)?.title||'Livro removido',q:sg(p.n)+' pág',o:'Leitura'}))].filter(Boolean).sort((a,b)=>b.at-a.at);
  const by={};for(const x of it)(by[ymd(new Date(x.at))]||=[]).push(x);const ks=Object.keys(by),T=today();
  sheet('Histórico',ks.length?`<div class="stackv" style="gap:28px">${ks.slice(0,hn).map(k=>`<div class="list"><h3>${k===T?'Hoje':k===add(T,-1)?'Ontem':esc(fmt(k,{weekday:'long',day:'numeric',month:'long'}))}</h3>${by[k].map(x=>line(clk(x.at),x.t,x.q,x.id,[x.o,x.d!==k?'Para '+fmt(x.d):''].filter(Boolean).join(' · '))).join('')}</div>`).join('')}${ks.length>hn?'<button class="btn2" data-a="more">Mostrar mais dias</button>':''}</div>`:'<p class="mut" style="padding:24px 0;text-wrap:wrap">Os próximos lançamentos aparecem aqui com a hora. O que você registrou antes desta versão conta nos totais, mas não tem horário.</p>',history)}

const QUICK=h=>h.type==='time'?[10,15,30]:h.parts;
function dayForm(id,k){const h=H(id),v=val(h,k),u=esc(unit(h));const b=back;
  sheet(h.name,`<div class="stackv" style="--c:${COL[h.color]};gap:22px"><div><p><span class="big">${nf(v)}</span> <span class="mut">de ${nf(goal(h,k))} ${u}${k===today()?'':' em '+esc(fmt(k))}</span></p><div class="bar" style="margin-top:14px;height:4px"><i style="width:${Math.min(100,v/goal(h,k)*100)}%"></i></div></div>
  ${lastTxt(h,k)}
  ${QUICK(h).length?`<div class="three">${QUICK(h).map(n=>`<button class="add" data-a="plus" data-v="${n}" data-id="${id}" data-k="${k}">+${nf(n)}<span>${u}</span></button>`).join('')}</div>`:''}
  <form id="af" class="row" data-id="${id}" data-k="${k}"><input id="av" type="number" inputmode="decimal" min="0" step="any" placeholder="Outro valor${u?' em '+u:''}" aria-label="Outro valor"><button class="btn">Somar</button></form>
  ${h.type==='time'&&k===today()?`<button class="btn2" data-a="focush" data-v="${id}">Iniciar foco</button>`:''}
  ${dayList(h,k)}
  <details><summary>Corrigir total do dia</summary><form id="df" class="row" data-id="${id}" data-k="${k}"><input id="dv" type="number" inputmode="decimal" min="0" step="any" value="${v||''}" placeholder="0" aria-label="Total do dia"><button class="btn2">Salvar</button></form></details></div>`,()=>dayForm(id,k));back=b}
const leave=()=>{const b=back;back=null;if(b)b();else D.close()};
function sum(id,k,n){if(!(n>0))return;const s=mark(),h=H(id),was=done(h,k);put(h,k,n);save();leave();toast(!was&&done(h,k)?`Meta de ${h.name} cumprida`:`+${nf(n)} ${unit(h)}, total ${nf(val(h,k))}`,s)}
function timesForm(){const s=S.set,n=(i,l,v,m)=>`<label>${l}<input id="${i}" type="number" inputmode="numeric" min="1" max="${m}" value="${v}" required></label>`;
  sheet('Tempos do pomodoro',`<form id="tf" class="stackv" style="gap:22px"><div><p class="mut" style="margin-bottom:8px">Foco, em minutos</p><div class="three">${[15,25,30,45,50,60].map(m=>`<button type="button" class="add" data-a="tpick" data-v="${m}" aria-pressed="${s.focus===m}">${m}<span>min</span></button>`).join('')}</div></div><div class="three">${n('tfocus','Foco',s.focus,180)}${n('tshort','Pausa',s.short,60)}${n('tlong','Pausa longa',s.long,90)}</div><label>Pausa longa<select id="tevery">${[0,2,3,4,5,6].map(k=>`<option value="${k}"${k===s.every?' selected':''}>${k?`A cada ${k} pomodoros`:'Nunca'}</option>`).join('')}</select></label><button class="btn">Salvar</button></form>`)}
const phaseDur=t=>t.phase==='focus'?S.set.focus:isLong()?S.set.long:S.set.short;
// muda também o ciclo em andamento, se ainda couber o tempo já feito
function setTimes(f,s,l){Object.assign(S.set,{focus:f,short:s,long:l});const t=S.t;if(t?.mode!=='pomo')return true;const d=phaseDur(t);if(el(t)>=d*6e4&&t.dur!==d)return false;t.dur=d;return true}
function bookSheet(id){const b=B(id);if(!b)return D.close();const T=today(),rec=Math.max(0,S.pages.filter(p=>p.b===id&&p.d>add(T,-14)).reduce((a,p)=>a+p.n,0)),pace=rec/14,fm=S.sessions.filter(s=>s.link==='b:'+id).reduce((a,s)=>a+s.min,0),left=b.pages-b.page;
  sheet(b.title,`<form id="bf" data-id="${id}" class="stackv"><div class="row" style="gap:18px">${cov(b,'width:96px')}<div class="grow"><p>${esc(b.author||'Autor não informado')}</p><p class="mut">${esc([b.publisher,b.year,b.pages?b.pages+' páginas':'',fm?hm(fm)+' de foco':''].filter(Boolean).join(' · '))}</p>${b.status==='reading'&&pace&&left>0?`<p class="mut">No ritmo atual, termina em cerca de ${pl(Math.ceil(left/pace),'dia','dias')}</p>`:''}</div></div>
  <div class="seg">${[['want','Quero ler'],['reading','Lendo'],['done','Lido']].map(s=>`<button type="button" data-a="bst" data-v="${s[0]}" aria-pressed="${b.status===s[0]}">${s[1]}</button>`).join('')}</div>
  ${b.status==='reading'?`<label>Página em que parou${b.pages?' (de '+b.pages+')':''}<input id="bp" type="number" inputmode="numeric" min="0"${b.pages?` max="${b.pages}"`:''} value="${b.page||''}" placeholder="0"></label><div><div class="bar" style="margin:0 0 8px;height:4px"><i id="bb" style="width:${pc(b)}%"></i></div><p class="mut" id="bq">${prog(b.page,b.pages)}</p></div><button type="button" class="btn2" data-a="focusb" data-v="${id}">Ler agora com o timer</button>`:''}
  ${b.status==='done'?`<div class="stars" role="group" aria-label="Nota">${[1,2,3,4,5].map(n=>`<button type="button" data-a="rate" data-v="${n}" class="${n<=b.rating?'on':''}" aria-label="${n} de 5">★</button>`).join('')}</div><button type="button" class="btn2" data-a="share" data-v="livro" data-id="${id}">Compartilhar leitura</button>`:''}
  ${b.synopsis?`<details><summary>Sinopse</summary><p style="white-space:pre-line;text-wrap:wrap">${esc(b.synopsis)}</p></details>`:''}
  <label>Anotações<textarea id="bn">${esc(b.notes)}</textarea></label>
  <details><summary style="min-height:44px;padding:10px 0;cursor:pointer">Editar dados do livro</summary><div class="stackv"><label>Título<input id="bt" value="${esc(b.title)}" required></label><label>Autor<input id="ba" value="${esc(b.author)}"></label><div class="two"><label>Total de páginas<input id="bg" type="number" inputmode="numeric" min="0" value="${b.pages||''}"></label><label>ISBN<input id="bi" inputmode="numeric" value="${esc(b.isbn)}"></label></div><button type="button" class="btn2" data-a="fillbook">Completar dados pelo ISBN</button><label>Foto da capa<input id="bc" type="file" accept="image/*"></label><div class="two"><label>Início<input id="bs" type="date" max="${T}" value="${b.started}"></label><label>Término<input id="be" type="date" max="${T}" value="${b.finished}"></label></div><button type="button" class="btn2 danger" data-a="delbook" data-v="${id}">Excluir livro</button></div></details>
  <button class="btn">Salvar</button></form>`)}
function pageForm(id){const b=B(id);if(!b)return;sheet(b.title,`<div class="stackv" style="gap:22px"><div><p><span class="big" id="pn">${nf(b.page)}</span> <span class="mut" id="pt2">${b.pages?`de ${nf(b.pages)} páginas (${pc(b)}%)`:'páginas lidas'}</span></p><div class="bar" style="margin-top:14px;height:4px"><i id="pb" style="width:${pc(b)}%"></i></div></div>
  <div class="three">${[5,10,20].map(n=>`<button class="add" data-a="pgadd" data-v="${n}" data-id="${id}">+${n}<span>páginas</span></button>`).join('')}</div>
  <form id="gf" data-id="${id}" class="stackv"><div class="${b.pages?'':'two'}"><label>Parei na página<input id="gp" type="number" inputmode="numeric" min="0" placeholder="${b.page}"></label>${b.pages?'':'<label>Total de páginas<input id="gt" type="number" inputmode="numeric" min="1"></label>'}</div><button class="btn">Salvar</button></form></div>`)}
function readTo(b,p,total){const s=mark();if(total)b.pages=total;if(b.pages)p=Math.min(b.pages,p);setPage(b,p);
  if(b.pages&&b.page>=b.pages){setStatus(b,'done');shelf='done';save();bookSheet(b.id);toast('Livro terminado. Dê sua nota.',s);return}
  save();D.close();toast(prog(b.page,b.pages),s)}
function setPage(b,p){const d=p-b.page;if(!d)return;b.page=p;const id=uid();S.pages.push({id,b:b.id,d:today(),n:d,at:Date.now()});const h=H(S.set.rh);if(h&&d>0){if(h.type==='check'){if(!done(h,today()))put(h,today(),1,id)}else if(h.type==='count')put(h,today(),d,id)}}
function grabBook(b){if(!$('#bt'))return;b.title=$('#bt').value.trim()||b.title;b.author=$('#ba').value.trim();b.pages=num($('#bg').value)|0;b.notes=$('#bn').value;b.isbn=$('#bi').value.replace(/[^\dX]/gi,'').slice(0,13);b.started=$('#bs').value;b.finished=$('#be').value;if($('#bp')&&$('#bp').value!=='')setPage(b,b.pages?Math.min(b.pages,num($('#bp').value)|0):num($('#bp').value)|0)}
function setStatus(b,s){if(s===b.status)return;const T=today();if(s==='reading'){b.started||=T;b.finished='';if(b.status==='done'){b.page=0}}if(s==='done'){if(b.status==='reading'&&b.pages)setPage(b,b.pages);b.finished||=T;if(b.pages)b.page=b.pages}if(s==='want'){b.finished=''}b.status=s}
let found=[],pick=null,GK='';try{GK=localStorage.getItem('central.gbooks')||''}catch(e){}
const OFF='A busca não funciona nesta prévia, só no app instalado.';
function bookNew(){found=[];sheet('Adicionar livro',`<div class="stackv" style="gap:18px"><form id="sf" class="row"><input id="sq" type="search" enterkeyhint="search" placeholder="ISBN, título ou autor" aria-label="Buscar livro" autocomplete="off"><button class="btn">Buscar</button></form><button class="btn2" data-a="scan">Escanear código de barras</button><div id="sr"></div><details${host?' open':''}><summary>Cadastrar à mão</summary><form id="mf" class="stackv"><label>Título<input id="mt" required autocomplete="off"></label><div class="two"><label>Autor<input id="ma" autocomplete="off"></label><label>Páginas<input id="mp" type="number" inputmode="numeric" min="0"></label></div><button class="btn">Adicionar</button></form></details></div>`)}
// ISBN: valida o dígito e converte 10 -> 13
function isbn13(q){let s=String(q).replace(/[\s-]/g,'').toUpperCase();
  if(/^\d{9}[\dX]$/.test(s)){let t=0;for(let i=0;i<10;i++)t+=(10-i)*(s[i]==='X'?10:+s[i]);if(t%11)return'';s='978'+s.slice(0,9);let c=0;for(let i=0;i<12;i++)c+=s[i]*(i%2?3:1);return s+(10-c%10)%10}
  if(!/^97[89]\d{10}$/.test(s))return'';let c=0;for(let i=0;i<13;i++)c+=s[i]*(i%2?3:1);return c%10?'':s}
async function get(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const x=await fetch(u,{signal:c.signal});if(!x.ok)throw Error(x.status);return await x.json()}finally{clearTimeout(t)}}
const https=u=>cvr(String(u||'').replace(/^http:/,'https:').replace('&edge=curl',''));
const nice=s=>{s=String(s||'').trim();return s.length>3&&s===s.toUpperCase()?s.toLowerCase().replace(/(^|[\s(-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (De|Da|Do|Das|Dos|E|A|O|Em|No|Na|Para|Com|Um|Uma) (?=\S)/g,m=>m.toLowerCase()):s};
const yr=s=>(String(s||'').match(/\d{4}/)||[''])[0];
const GB=q=>get('https://www.googleapis.com/books/v1/volumes?country=BR&maxResults=12&q='+q+(GK?'&key='+encodeURIComponent(GK):''));
const gv=v=>{const id=(v.industryIdentifiers||[]).find(x=>x.type==='ISBN_13');return{title:nice(v.title)+(v.subtitle?': '+nice(v.subtitle):''),author:(v.authors||[]).slice(0,2).join(', '),pages:num(v.pageCount)|0,publisher:v.publisher||'',year:yr(v.publishedDate),synopsis:v.description||'',isbn:id?.identifier||'',covers:[https(v.imageLinks?.thumbnail||v.imageLinks?.smallThumbnail)]}};
const SRC=[
 async i=>{const b=await get('https://brasilapi.com.br/api/isbn/v1/'+i);return{title:nice(b.title)+(b.subtitle?': '+nice(b.subtitle):''),author:(b.authors||[]).slice(0,2).map(nice).join(', '),pages:num(b.page_count)|0,publisher:nice(b.publisher),year:yr(b.year),synopsis:b.synopsis||'',covers:[https(b.cover_url)]}},
 async i=>{const j=await GB('isbn:'+i),x=(j.items||[]).map(y=>y.volumeInfo||{}).find(v=>(v.industryIdentifiers||[]).some(z=>isbn13(z.identifier)===i));if(!x)throw 0;return gv(x)},
 async i=>{const b=(await get('https://openlibrary.org/api/books?format=json&jscmd=data&bibkeys=ISBN:'+i))['ISBN:'+i];if(!b)throw 0;return{title:nice(b.title),author:(b.authors||[]).slice(0,2).map(a=>a.name).join(', '),pages:num(b.number_of_pages)|0,publisher:b.publishers?.[0]?.name||'',year:yr(b.publish_date),synopsis:'',covers:[https(b.cover?.large)]}}];
const loads=u=>new Promise(k=>{const i=new Image(),t=setTimeout(()=>k(false),7000);i.referrerPolicy='no-referrer';i.onload=()=>{clearTimeout(t);k(i.naturalWidth>40)};i.onerror=()=>{clearTimeout(t);k(false)};i.src=u});
async function best(list){list=[...new Set(list.filter(Boolean))];const ok=await Promise.all(list.map(loads));return list[ok.indexOf(true)]||''}
async function lookup(i){const rs=await Promise.allSettled(SRC.map(f=>f(i))),ok=rs.filter(x=>x.status==='fulfilled'&&x.value.title).map(x=>x.value);
  if(!ok.length){if(rs.every(x=>x.reason instanceof TypeError||x.reason?.name==='AbortError'))throw Error('rede');return null}
  const one=k=>ok.map(o=>o[k]).find(Boolean)||'';
  return{title:one('title'),author:one('author'),pages:one('pages')||0,publisher:one('publisher'),year:one('year'),synopsis:ok.map(o=>o.synopsis).sort((a,b)=>b.length-a.length)[0]||'',isbn:i,cover:await best([...ok.flatMap(o=>o.covers),'https://covers.openlibrary.org/b/isbn/'+i+'-L.jpg?default=false'])}}
const say=t=>{const e=$('#sr');if(e)e.innerHTML=`<p class="mut" style="text-align:center;padding:8px">${esc(t)}</p>`};
function show(b){pick={color:Math.random()*COL.length|0,...b};sheet('É este?',`<div class="stackv" style="gap:20px;text-align:center;justify-items:center">${cov(pick,'width:150px;text-align:left')}<div><h2>${esc(pick.title)}</h2><p style="margin-top:4px">${esc(pick.author)}</p><p class="mut" style="margin-top:4px">${esc([pick.publisher,pick.year,pick.pages?pick.pages+' páginas':''].filter(Boolean).join(' · '))}</p></div>${pick.synopsis?`<p class="mut" style="text-align:left;text-wrap:wrap;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(pick.synopsis)}</p>`:''}<div class="three" style="width:100%"><button class="btn2" data-a="addas" data-v="want">Quero ler</button><button class="btn" style="padding:0 8px" data-a="addas" data-v="reading">Lendo</button><button class="btn2" data-a="addas" data-v="done">Já li</button></div></div>`)}
async function byIsbn(i){say('Buscando o livro...');const e=$('#sr');try{const b=await lookup(i);if(!e.isConnected)return;if(b)show(b);else{say('Não encontrei esse ISBN nas bases gratuitas. Busque pelo título ou cadastre à mão.')}}catch(x){if(e.isConnected)say('Sem resposta. Confira a internet e tente de novo.')}}
async function search(q){
  if(host)return say(OFF);
  const i=isbn13(q);if(i)return byIsbn(i);
  if(/^[\d\s-]{9,}X?$/i.test(q))return say('Esse número não é um ISBN válido. Confira os dígitos.');
  say('Buscando...');const r=$('#sr'),Q=encodeURIComponent(q);
  const rs=await Promise.allSettled([GB(Q+'&langRestrict=pt').then(j=>(j.items||[]).map(x=>gv(x.volumeInfo||{}))),
    get('https://openlibrary.org/search.json?limit=12&lang=pt&fields=title,author_name,number_of_pages_median,cover_i,editions,editions.title,editions.cover_i&q='+Q).then(j=>(j.docs||[]).map(d=>{const e=d.editions?.docs?.[0],c=num(e?.cover_i||d.cover_i,0,0,1e12);return{title:String(e?.title||d.title||''),author:String(d.author_name?.[0]||''),pages:num(d.number_of_pages_median)|0,covers:[c?OLID(c):'']}}))]);
  if(!r.isConnected)return;if(rs.every(x=>x.status==='rejected'))return say('Sem resposta. Confira a internet e tente de novo.');
  const seen=new Set();found=rs.flatMap(x=>x.value||[]).filter(b=>{const k=(b.title+b.author).toLowerCase();if(!b.title||seen.has(k))return false;seen.add(k);return true}).slice(0,16).map((b,n)=>({...b,cover:b.covers[0]||'',color:n%COL.length}));
  if(!found.length)return say('Nada encontrado. Tente o ISBN ou cadastre à mão.');
  r.innerHTML=found.map((b,n)=>`<button class="book" data-a="pick" data-v="${n}">${cov(b)}<span class="grow"><b style="display:block">${esc(b.title)}</b><span class="mut">${esc([b.author,b.year,b.pages?b.pages+' páginas':''].filter(Boolean).join(' · '))}</span></span></button>`).join('')}
const lib=()=>window.ZXingBrowser?Promise.resolve():new Promise((k,n)=>{const s=document.createElement('script');s.src='zxing-browser.min.js';s.onload=k;s.onerror=n;document.head.append(s)});
async function camera(){
  if(host)return say('A câmera e a busca não funcionam nesta prévia, só no app instalado.');
  sheet('Escanear ISBN',`<div class="stackv"><div class="cam"><video id="cv" playsinline muted></video></div><p class="mut" style="text-align:center">Aponte para o código de barras na contracapa.</p><div id="sr"></div><button class="btn2" data-a="newbook">Digitar o ISBN</button></div>`);
  const v=$('#cv');let hit=false;
  try{await lib();const c=await new ZXingBrowser.BrowserMultiFormatOneDReader().decodeFromConstraints({audio:false,video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}}},v,(x,_,ctl)=>{if(hit||!x)return;const i=isbn13(x.getText());if(!i)return;hit=true;ctl.stop();byIsbn(i)});if(!v.isConnected)c.stop();else if(!hit)scan=c}
  catch(e){if(v.isConnected)say(e?.name==='NotAllowedError'?'A câmera foi bloqueada. Libere em Ajustes ou digite o ISBN.':'Não consegui abrir a câmera. Digite o ISBN.')}}
async function shrink(f){const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const w=Math.min(320,i.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=Math.min(640,Math.round(w*i.naturalHeight/i.naturalWidth));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return cvr(c.toDataURL('image/jpeg',.72))}finally{URL.revokeObjectURL(u)}}
function addBook(o){const b={id:uid(),title:'',author:'',pages:0,page:0,status:shelf==='done'?'want':shelf,rating:0,notes:'',cover:'',isbn:'',publisher:'',year:'',synopsis:'',started:'',finished:'',color:S.books.length*2%COL.length,...o};delete b.covers;b.cover=cvr(b.cover);if(b.status==='reading')b.started=today();if(b.status==='done')b.page=b.pages;shelf=b.status;tab='livros';S.books.push(b);save();bookSheet(b.id)}
function settings(){const s=S.set,n=(i,l,v)=>`<label>${l}<input id="${i}" data-set="${i.slice(1)}" type="number" inputmode="numeric" min="1" value="${v}"></label>`;
  sheet('Ajustes',`<div class="stackv" style="gap:18px"><h3>Aparência</h3><div class="seg">${[['auto','Automático'],['light','Claro'],['dark','Escuro']].map(x=>`<button data-a="theme" data-v="${x[0]}" aria-pressed="${s.theme===x[0]}">${x[1]}</button>`).join('')}</div><h3>Pomodoro, em minutos</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${n('sfocus','Foco',s.focus)}${n('sshort','Pausa',s.short)}${n('slong','Pausa longa',s.long)}</div>
  <h3>Leituras</h3>${n('sgoal','Meta de livros no ano',s.goal)}<label>Hábito marcado quando você lê<select id="srh" data-set="rh"><option value="">Nenhum</option>${live().map(h=>`<option value="${h.id}"${h.id===s.rh?' selected':''}>${esc(h.name)}</option>`).join('')}</select></label>
  <details><summary>Chave do Google Books (opcional)</summary><div class="stackv"><p class="mut" style="text-wrap:wrap">A busca já funciona sem isso. Uma chave gratuita do Google melhora as chances de achar capa e sinopse. Ela fica só neste aparelho e não entra no backup.</p><input id="gk" value="${esc(GK)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Chave do Google Books"></div></details>
  <h3>Backup automático</h3>${cloudBox()}
  <h3>Backup em arquivo</h3><p class="mut">Guarde uma cópia no iCloud de vez em quando. ${S.backup?'Último backup: '+esc(fmt(S.backup,{day:'numeric',month:'long'}))+'.':'Nenhum backup feito ainda.'}</p><div class="row">${host?'':'<button class="btn grow" data-a="export">Salvar arquivo</button>'}<button class="btn2 grow" data-a="copy">Copiar dados</button></div>
  <label>Restaurar de um arquivo<input id="imp" type="file" accept=".json,application/json,text/plain"></label><form id="pf" class="stackv"><label>Ou cole os dados copiados<textarea id="pt"></textarea></label><button class="btn2">Restaurar texto colado</button></form>
  <button class="btn2 danger" data-a="wipe">Apagar tudo</button></div>`,settings)}
function restore(txt){try{const snap=mark(),n=clean(JSON.parse(txt));n.t=null;S=n;save();sound();D.close();render();toast('Backup restaurado.',snap)}catch(e){const p=$('#pt');if(p){p.value='';p.placeholder='Esse conteúdo não é um backup do Central.'}toast('Esse conteúdo não é um backup do Central.')}}
async function exportFile(){const f=new File([mark()],'central-backup-'+today()+'.json',{type:'application/json'});try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}S.backup=today();save();settings()}catch(e){}}
function demo(){const T=today(),s=blank();s.demo=true;s.me=S.me;s.set.theme=S.set.theme;s.set.rh='d0';let x=7;const rnd=()=>(x=x*16807%2147483647)/2147483647;
  s.habits=PRE.slice(0,5).map((p,i)=>fresh({...p,id:'d'+i,created:add(T,-182)}));
  s.habits.forEach((h,i)=>{const L=s.log[h.id]={};for(let n=182;n>=1;n--){const k=add(T,-n),q=[.82,.58,.72,.6,.45][i]*(n>120?.7:1);if(rnd()<q)L[k]=h.type==='check'?1:h.target;else if(h.type!=='check'&&rnd()<.6)L[k]=h.type==='count'?100*Math.ceil(19*rnd()):Math.max(1,Math.round(h.target*rnd()))}});s.log.d2[T]=1300;const n0=Date.now(),d0=+new Date(new Date().setHours(0,1));[[300,250],[500,130],[500,12]].forEach((q,i)=>s.ent.push({id:'e'+i,h:'d2',d:T,n:q[0],at:Math.max(d0+i*6e4,n0-q[1]*6e4),g:'',adj:false}));s.ent.push({id:'e9',h:'d1',d:T,n:1,at:Math.max(d0,n0-3e7),g:'',adj:false});s.log.d1[T]=1;
  s.books=[['Dom Casmurro','Machado de Assis',256,148,'reading'],['Grande sertão: veredas','João Guimarães Rosa',560,0,'want'],['Memórias póstumas de Brás Cubas','Machado de Assis',240,240,'done'],['Vidas secas','Graciliano Ramos',176,176,'done']].map((b,i)=>({id:'b'+i,title:b[0],author:b[1],pages:b[2],page:b[3],status:b[4],rating:i>1?5-i%2:0,notes:'',cover:'',isbn:'',publisher:'',year:'',synopsis:'',started:i===1?'':add(T,-20-i*30),finished:i>1?add(T,-i*25):'',color:[4,1,6,2][i]}));
  for(let n=9;n>0;n--){s.pages.push({b:'b0',d:add(T,-n),n:16});if(n<8)s.sessions.push({id:'s'+n,d:add(T,-n),min:25*(1+n%3),link:['h:d3','b:b0','h:d0'][n%3],hid:''})}
  S=s;save();render();scrollTo(0,0)}

// ---------- jornada: pontos, conquistas e trilhas ----------
const FLAG='M6 21V4.5M6 5c4-2 7 2 12 0v8.5c-5 2-8-2-12 0',BOOK='M12 6.5c-2-1.6-5-2-8-2v13.5c3 0 6 .4 8 2 2-1.6 5-2 8-2V4.5c-3 0-6 .4-8 2zM12 6.5V20',CLOCK='M12 20.5a8 8 0 100-16 8 8 0 000 16zM12 8.5v4.2l2.6 1.8M9.5 2h5',GOALP='M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 16a4 4 0 100-8 4 4 0 000 8z',DAYP='M4 12.5l4 4 7.5-8.5M11.5 16l.6.6L20 8',BACKP='M4.5 5v5h5M5.2 10A8 8 0 1112 20',CHEV='M14.5 5.5L8 12l6.5 6.5',SHARE='M12 15V4M8 7.5L12 3.5l4 4M6 11.5H5v9h14v-9h-1';
const LV=[['Primeiro passo',0],['Ritmo',300],['Constância',1000],['Disciplina',3000],['Referência',7000],['Maestria',12000],['Excelência',20000],['Lenda',35000]];
const wins=h=>{let n=0;for(const k in S.log[h.id]||{})if(done(h,k))n++;return n};
function parts(from=''){ // pontos por origem, desde um dia
  const o={hab:from?0:S.xb,foco:0,pag:0,livros:0,trilhas:from?0:S.tw*50};for(const h of S.habits)for(const k in S.log[h.id]||{})if(k>=from&&done(h,k))o.hab+=10;
  o.foco=Math.floor(S.sessions.reduce((x,s)=>x+(s.d>=from?s.min:0),0)/5);o.pag=Math.floor(Math.max(0,S.pages.reduce((x,p)=>x+(p.d>=from?p.n:0),0))/10)*2;o.livros=S.books.filter(b=>b.status==='done'&&b.finished&&b.finished>=from).length*100;return o}
const xp=()=>Object.values(parts()).reduce((x,y)=>x+y,0);
function level(){const x=xp();let i=LV.length-1;while(LV[i][1]>x)i--;const n=LV[i+1];return{x,i,name:LV[i][0],next:n,p:n?(x-LV[i][1])/(n[1]-LV[i][1]):1}}
function active(from='',to='9'){ // dias com algum hábito cumprido
  const d=new Set();for(const h of S.habits)for(const k in S.log[h.id]||{})if(k>=from&&k<=to&&!d.has(k)&&done(h,k))d.add(k);
  const L=[...d].sort();let best=0,run=0,gap=0,prev='';for(const k of L){const g=prev?Math.round((dt(k)-dt(prev))/864e5):0;run=g===1?run+1:1;best=Math.max(best,run);gap=Math.max(gap,g-1);prev=k}
  return{n:L.length,best,gap}}
function perfect(){ // maior sequência de dias com tudo cumprido
  const hs=live().map(h=>[h,first(h)]);if(hs.length<2)return 0;const all=[...new Set(hs.flatMap(([h])=>Object.keys(S.log[h.id]||{})))].sort();let best=0,run=0,prev='';
  for(const k of all){let a=0,b=0;for(const[h,f]of hs){if(k<f)continue;const d=done(h,k);if(h.freq==='week'?d:due(h,k)){b++;if(d)a++}}if(b>1&&a===b){run=prev&&add(prev,1)===k?run+1:1;prev=k;best=Math.max(best,run)}}return best}
const most=o=>Math.max(0,...Object.values(o));
function body(){let km=0,kd=0,l=0;for(const h of S.habits){const u=h.unit.trim();if(h.type!=='count')continue;const v=Object.values(S.log[h.id]||{});if(TR.corrida.u.test(u)){for(const x of v){km+=x;kd=Math.max(kd,x)}}else if(TR.agua.u.test(u))for(const x of v)l+=x/1e3}
  const pd={};for(const p of S.pages)pd[p.d]=(pd[p.d]||0)+p.n;const e=new Set();for(const x of S.ent)if(x.n>0&&!x.adj){const d=new Date(x.at);if(ymd(d)===x.d&&d.getHours()>3&&d.getHours()<6)e.add(x.d)}
  return{km,kd,l,pd:most(pd),cedo:e.size}}
function facts(){const ss=S.sessions.filter(s=>!isLive(s.id));const a=active(),by=(L,f)=>{const o={};for(const x of L){const k=f(x);o[k]=(o[k]||0)+1}return o},fin=S.books.filter(b=>b.status==='done'&&b.finished),yr=by(fin,b=>b.finished.slice(0,4));
  return{a,fin:fin.length,yr:most(yr),pg:Math.max(0,S.pages.reduce((x,p)=>x+p.n,0)),ho:ss.reduce((x,s)=>x+s.min,0)/60,ses:ss.length,sd:most(by(ss,s=>s.d)),tr:S.trd.length,trs:new Set(S.trd.map(t=>t.id)).size,rec:S.ent.length||ss.length||a.n?1:0,pf:perfect(),...body()}}
const G4=['Constância','Leitura','Foco','Corrida','Trilhas e extras'];
// id, grupo, unidade, nome, como ganhar, [marca atual, meta]
const DD=['dia','dias'],LL=['livro','livros'],PG=['página','páginas'],HH=['hora','horas'],KM=['km','km'],TT=['trilha','trilhas'];
const ACH=[
 ['primeiro',0,['registro','registros'],'Primeiro registro','Registre qualquer coisa no app.',f=>[f.rec,1]],
 ...[7,30,50,100,365].map(n=>['s'+n,0,DD,n===365?'Um ano seguido':n+' dias seguidos',`Cumpra pelo menos um hábito por ${n} dias seguidos.`,f=>[f.a.best,n]]),
 ['livro',1,LL,'Primeiro livro','Termine um livro.',f=>[f.fin,1]],
 ['livros5',1,LL,'5 livros no ano','Termine 5 livros no mesmo ano.',f=>[f.yr,5]],
 ...[10,20,50,100].map(n=>['livros'+n,1,LL,n+' livros',`Termine ${n} livros, somando todos os anos.`,f=>[f.fin,n]]),
 ['meta',1,LL,'Meta do ano','Alcance sua meta de livros no ano.',f=>[f.yr,S.set.goal]],
 ['paginas',1,PG,'1.000 páginas','Registre 1.000 páginas lidas.',f=>[f.pg,1000]],
 ['paginas10k',1,PG,'10 mil páginas','Registre 10 mil páginas lidas.',f=>[f.pg,1e4]],
 ['maratona',1,PG,'Maratona de leitura','Leia 100 páginas num só dia.',f=>[f.pd,100]],
 ['foco',2,['sessão','sessões'],'Primeira sessão','Complete uma sessão de foco.',f=>[f.ses,1]],
 ...[1,5,10,24,50,100].map(n=>['foco'+n,2,HH,n===1?'1 hora de foco':n+' horas de foco',n===24?'Some 24 horas de foco: um dia inteiro.':`Some ${n===1?'1 hora':n+' horas'} de foco.`,f=>[f.ho,n]]),
 ['ciclos',2,['sessão','sessões'],'4 sessões num dia','Faça 4 sessões de foco no mesmo dia.',f=>[f.sd,4]],
 ...[10,21,50].map(n=>['c'+n,3,KM,n===50?'Ultra: 50 km':n+' km num dia',`Registre ${n} km num só dia, num hábito em km.`,f=>[f.kd,n]]),
 ...[42,100,500].map(n=>['km'+n,3,KM,n===42?'Uma maratona':n+' km somados',n===42?'Some 42 km, a distância de uma maratona, em quantos dias precisar.':`Some ${n} km nos seus hábitos em km.`,f=>[f.km,n]]),
 ['trilha',4,TT,'Primeira trilha','Conclua uma trilha.',f=>[f.tr,1]],
 ['trilhas3',4,TT,'Três trilhas','Conclua três trilhas diferentes.',f=>[f.trs,3]],
 ['trilhas6',4,TT,'Todas as trilhas','Conclua as seis trilhas.',f=>[f.trs,6]],
 ['perfeito',4,DD,'Dia perfeito','Cumpra todos os hábitos previstos num dia, com pelo menos dois.',f=>[f.pf,1]],
 ['semana',4,DD,'Semana perfeita','Tenha 7 dias perfeitos seguidos.',f=>[f.pf,7]],
 ['recomeco',4,DD,'Recomeço','Volte a cumprir um hábito depois de 7 dias parado.',f=>[Math.min(7,f.a.gap),7]],
 ['cedo',4,DD,'Antes do sol','Registre um hábito entre 4h e 6h da manhã, em 5 dias.',f=>[f.cedo,5]],
 ['agua100',4,['litro','litros'],'100 litros','Some 100 litros nos seus hábitos em ml.',f=>[f.l,100]]];
const news=[];
function check(){ // roda depois de cada mudança e na virada do dia
  if(S.demo)return;const b4=mark(),neu=!S.g0,quiet=neu||S.av<2;trTick();const f=facts();let n=0;
  for(const[id,,,name,,t]of ACH){if(S.ach[id])continue;const[a,b]=t(f);if(a>=b){S.ach[id]=Date.now();n++;if(!quiet)news.push(['Conquista: '+name,'badge',id])}}
  const L=level().i;if(L>S.lv){if(!quiet)news.push([`Nível ${L+1}: ${LV[L][0]}`,'levels',''])}S.lv=Math.max(L,S.lv);
  if(quiet&&worth()){S.g0=true;S.av=2;if(n)news.push([neu?`Você já tem ${pl(n,'conquista','conquistas')}`:pl(n,'conquista nova','conquistas novas')+' para você','profile',''])}
  if(mark()!==b4){save();if(!D.open)render()}}
function tell(){const e=$('#toast');if(!news.length||D.open||onbOn()||e.className||document.visibilityState!=='visible')return;const[m,a,v]=news.shift();toast(m);if(a==='badge')e.insertAdjacentHTML('afterbegin',medal(v));e.insertAdjacentHTML('beforeend',`<button data-a="${a}" data-v="${v}">Ver</button>`)}

const lerDias=(h,ws)=>[...Array(7)].map((_,i)=>val(h,add(ws,i)));
const TR={
 ler:{name:'Voltar a ler',sub:'4 semanas, de 10 a 20 minutos por dia',type:'time',new:{name:'Ler',type:'time',color:5,freq:'week',times:5},
  w:[{t:10,n:5,m:'Escolher o livro',f:()=>S.books.some(b=>b.status==='reading')},{t:15,n:5,m:'Uma sessão no timer',f:(h,ws)=>S.sessions.some(s=>s.hid===h.id&&s.d>=ws&&s.d<add(ws,7))},{t:20,n:5,m:'Um dia de 40 minutos',f:(h,ws)=>lerDias(h,ws).some(v=>v>=40)},{t:20,n:6,m:'Terminar um livro ou passar da metade',f:(h,ws)=>S.books.some(b=>b.status==='done'?b.finished>=ws:b.status==='reading'&&b.pages&&b.page>=b.pages/2)}],
  say:w=>`${w.t} min em ${w.n} dias`},
 corrida:{name:'Dos 5 aos 10 km',sub:'8 semanas, 3 corridas leves por semana',type:'count',u:/^(km|quil[oô]metros?)$/i,new:{name:'Corrida',type:'count',unit:'km',parts:[3,5,8],color:0,freq:'week',times:3},
  w:[5,6,7,5,8,9,6,10].map(l=>({t:3,n:3,long:l})),say:w=>`2 corridas de 3 a 5 km e uma de ${w.long} km`,
  pre:'Para quem já corre 5 km sem parar.',note:'Corra em ritmo de conversa e deixe um dia de descanso entre as corridas. Com dor, tontura ou falta de ar fora do normal, pare e procure um profissional. Este é um plano geral: se você está começando, voltando de lesão ou tem alguma condição de saúde, converse antes com um médico ou educador físico.'},
 agua:{name:'Água em dia',sub:'3 semanas até chegar à sua meta',type:'count',u:/^ml$/i,new:{name:'Beber água',type:'count',unit:'ml',parts:[200,300,500],color:4},
  w:[.75,.875,1].map(q=>({q,n:7,m:'Primeiro copo antes das 9h, em 3 dias',f:(h,ws)=>{const d=new Set();for(const e of S.ent)if(e.h===h.id&&e.n>0&&e.d>=ws&&e.d<add(ws,7)&&ymd(new Date(e.at))===e.d&&new Date(e.at).getHours()<9)d.add(e.d);return d.size>2}})),
  say:w=>`${nf(w.t)} ml por dia`,note:'Se você tem problema nos rins ou no coração, ou toma remédio que retém líquido, siga a meta do seu médico.'},
 passos:{name:'Primeiros 5 km',sub:'8 semanas, do caminhar ao correr',type:'time',nm:/corr|caminh/i,new:{name:'Caminhada e corrida',type:'time',color:3,freq:'week',times:3},
  w:['correr 1 min e caminhar 2','correr 2 min e caminhar 2','correr 3 min e caminhar 2','correr 5 min e caminhar 2','correr 8 min e caminhar 2','correr 10 min e caminhar 1','correr 15 min e caminhar 1','5 km no seu ritmo'].map((x,i)=>({t:i<4?25:30,n:3,x})),say:w=>`${w.n} dias de ${w.t} min: ${w.x}`,
  pre:'Para quem está começando do zero.',note:'Comece e termine cada treino com 5 minutos de caminhada leve e deixe um dia de descanso entre eles. Com dor no peito, tontura ou falta de ar fora do normal, pare e procure atendimento. Se você tem alguma condição de saúde ou está parado há muito tempo, converse antes com um médico.'},
 foco:{name:'Foco profundo',sub:'3 semanas, de 25 a 90 minutos por dia',type:'time',new:{name:'Trabalho focado',type:'time',color:5,freq:'week',times:5},
  w:[{t:25,n:4,m:'Usar o timer do app',f:(h,ws)=>S.sessions.some(s=>s.hid===h.id&&s.d>=ws&&s.d<add(ws,7))},{t:50,n:4,m:'Duas sessões no mesmo dia',f:(h,ws)=>{const o={};for(const s of S.sessions)if(s.hid===h.id&&s.d>=ws&&s.d<add(ws,7))o[s.d]=(o[s.d]||0)+1;return most(o)>1}},{t:90,n:4,m:'Um dia de 2 horas',f:(h,ws)=>lerDias(h,ws).some(v=>v>=120)}],say:w=>`${w.t} min em ${w.n} dias`},
 sono:{name:'Noites em ordem',sub:'3 semanas para firmar um horário de dormir',type:'check',nm:/dorm|sono|deitar/i,new:{name:'Dormir no horário',type:'check',color:6},
  w:[4,5,6].map(n=>({t:1,n})),say:w=>`${w.n} noites no horário`,pre:'Você escolhe o horário e marca as noites em que cumpriu.',note:'Se você dorme mal com frequência mesmo com horário certo, vale conversar com um médico.'}};

const trWeek=(id,i,goal)=>{const w=TR[id].w[i];return w.q?{...w,t:Math.round(w.q*(goal||2000)/50)*50}:w};
function trScore(tr){const h=H(tr.hid),w=trWeek(tr.id,tr.wk,tr.goal),v=lerDias(h,tr.ws),last=tr.wk===TR[tr.id].w.length-1;
  if(w.long){const r=v.filter(x=>x>=1).length,L=v.some(x=>x>=(last?w.long:w.long*.9));return{w,v,ok:v.map(x=>x>=1),p:Math.min(1,r/3)*.6+(L?.4:0),pass:L&&r>1,full:L&&r>2,txt:`${Math.min(3,r)} de 3 corridas, ${w.long} km ${L?'feitos':'a fazer'}`}}
  const ok=v.map(x=>x>=w.t),c=ok.filter(Boolean).length;return{w,v,ok,p:Math.min(1,c/w.n),pass:c>=Math.ceil(w.n*.8),full:c>=w.n,txt:`${Math.min(c,w.n)} de ${w.n} ${tr.id==='sono'?'noites no horário':`dias com ${nf(w.t)} ${unit(h)}`}`}}
function trTick(){for(let i=0;S.tr&&i<400;i++){const tr=S.tr,h=H(tr.hid);if(!h){S.tr=null;return}
  const s=trScore(tr),last=tr.wk===TR[tr.id].w.length-1,over=today()>=add(tr.ws,7);
  if(last&&(s.full||over&&s.pass)){S.tw++;S.trd.push({id:tr.id,end:today(),st:tr.st||'',hid:tr.hid});S.tr=null;news.push(['Trilha concluída: '+TR[tr.id].name,'trail',tr.id]);return}
  if(!over)return;tr.ws=add(tr.ws,7);
  if(s.pass){S.tw++;tr.wk++;if(h.type!=='check')setGoal(h,trWeek(tr.id,tr.wk,tr.goal).t,tr.ws);news.push([`Trilha: semana ${tr.wk+1} liberada`,'trail',tr.id])}else tr.rep++}}
const trLeft=tr=>{const n=Math.round((dt(add(tr.ws,6))-dt(today()))/864e5);return n<1?'termina hoje':n===1?'falta 1 dia':`faltam ${n} dias`};
const trRow=()=>{if(!S.tr||!H(S.tr.hid))return'';const t=S.tr,s=trScore(t);return`<button class="trl" data-a="trail" data-v="${t.id}">${thumb(t.id)}<span class="grow"><span class="row"><b class="grow">${TR[t.id].name}</b><span class="mut">${t.wk+1} de ${TR[t.id].w.length}</span></span><span class="bar" style="display:block"><i style="width:${s.p*100}%"></i></span><span class="mut">${s.txt} · ${trLeft(t)}</span></span></button>`};

// ---------- arte: medalhas e pôsteres em SVG, usados na tela e nas imagens ----------
let artN=0;
const n1=v=>Math.round(v*10)/10,PI=Math.PI,rep=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const pol=(r,a,cx=100,cy=100)=>[n1(cx+r*Math.sin(a)),n1(cy-r*Math.cos(a))];
const LG=(id,a,b,x2=0,y2=1,m='')=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/>${m?`<stop offset=".5" stop-color="${m}"/>`:''}<stop offset="1" stop-color="${b}"/></linearGradient>`;
const ptxt=(t,x,y,z,c)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="-apple-system,system-ui,Inter,sans-serif" font-weight="800" font-size="${z}" letter-spacing="-1.5" fill="${c}">${t}</text>`;
const arc=(r,a0,a1,cx=100,cy=100)=>{const[x0,y0]=pol(r,a0,cx,cy),[x1,y1]=pol(r,a1,cx,cy);return`M${x0} ${y0}A${r} ${r} 0 ${a1-a0>PI?1:0} 1 ${x1} ${y1}`};
const SHP=[ // uma forma por família
 'M100 6a94 94 0 1 1 0 188a94 94 0 1 1 0-188z',
 'M22 176V94a78 78 0 0 1 156 0v82a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z',
 'M62 10h76a52 52 0 0 1 52 52v76a52 52 0 0 1-52 52H62a52 52 0 0 1-52-52V62a52 52 0 0 1 52-52z',
 'M86 10.5a28 28 0 0 1 28 0l54.5 31.5a28 28 0 0 1 14 24.2v67.6a28 28 0 0 1-14 24.2L114 189.5a28 28 0 0 1-28 0L31.5 158a28 28 0 0 1-14-24.2V66.2A28 28 0 0 1 31.5 42z'];
const sprk=(x,y,r,c,o=1)=>`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}z" fill="${c}" opacity="${o}"/>`;
const ART={ // cor de cima, cor de baixo, desenho
 primeiro:['#ffd9a0','#ee7f4b',()=>rep(5,i=>`<circle cx="100" cy="112" r="${24+i*21}" fill="none" stroke="#fff6e6" stroke-width="${7-i}" opacity="${.95-i*.18}"/>`)+'<circle cx="100" cy="112" r="11" fill="#fff6e6"/>'],
 s7:['#ffb45e','#d8432f',()=>rep(7,i=>`<path transform="rotate(${i*360/7} 100 100)" d="M100 96C70 74 74 34 100 16c26 18 30 58 0 80z" fill="${i%2?'#ffe3ad':'#fff3d6'}" opacity=".93"/>`)+rep(7,i=>`<path transform="rotate(${(i+.5)*360/7} 100 100)" d="M100 92C88 78 88 54 100 40c12 14 12 38 0 52z" fill="#a8261f" opacity=".5"/>`)+'<circle cx="100" cy="100" r="30" fill="#a8261f"/>'+ptxt('7',99,115,43,'#fff3d6')],
 s30:['#e2543a','#701a2c',()=>rep(30,i=>`<path transform="rotate(${i*12} 100 100)" d="M95.5 58L100 ${i%2?14:27}L104.5 58z" fill="${i%2?'#ffc86b':'#ff8f5a'}"/>`)+'<circle cx="100" cy="100" r="45" fill="#ffc86b"/><circle cx="100" cy="100" r="38" fill="#701a2c"/>'+ptxt('30',99,115,43,'#ffe7ba')],
 s100:['#34302f','#0e0c0d',()=>rep(100,i=>{const a=i*2.39996,r=35+5.05*Math.sqrt(i),[x,y]=pol(r,a);return`<circle cx="${x}" cy="${y}" r="${n1(1.7+i*.022)}" fill="${['#fff0c2','#f6cf74','#e0a640','#c9832b'][i%4]}"/>`})+ptxt('100',98,113,37,'#f6cf74')],
 livro:['#4aa38b','#17504d',()=>rep(9,i=>`<path transform="rotate(${-60+i*15} 100 128)" d="M97.5 104L93 24h14l-4.5 80z" fill="#ffe9b8" opacity="${i%2?.2:.42}"/>`)+'<path d="M100 98C82 82 58 80 38 86v64c20-6 44-4 62 12z" fill="#fff8e8"/><path d="M100 98c18-16 42-18 62-12v64c-20-6-44-4-62 12z" fill="#f4e3c1"/>'+rep(4,i=>`<path d="M48 ${100+i*12}q24-4 42 7M152 ${100+i*12}q-24-4-42 7" stroke="#17504d" stroke-width="3" fill="none" stroke-linecap="round" opacity=".38"/>`)+sprk(100,54,17,'#fff8e8')],
 livros5:['#2f7f86','#123741',()=>[['#f0b35b',31,48,88],['#f6e7c8',56,34,102],['#df6148',84,56,80],['#8fc6b4',111,40,96],['#f3cf8a',137,60,76]].map(([c,x,y,h],i)=>`<rect x="${x}" y="${y}" width="${i%2?26:23}" height="${h}" rx="3" fill="${c}"/><path d="M${x} ${y+13}h${i%2?26:23}M${x} ${y+h-14}h${i%2?26:23}" stroke="#123741" stroke-width="3" opacity=".4"/>`).join('')+'<rect x="10" y="136" width="180" height="10" fill="#f6e7c8"/><rect x="10" y="146" width="180" height="60" fill="#0c2831"/>'+ptxt('5',100,181,31,'#f6e7c8')],
 paginas:['#1e5e58','#0a2a2c',()=>rep(17,i=>`<path transform="rotate(${-76+i*9.5} 100 176)" d="M86 60h28v116H86z" fill="${['#fff6df','#f1d9a6','#e8b96c'][i%3]}" stroke="#0a2a2c" stroke-width="2"/>`)+'<circle cx="100" cy="182" r="42" fill="#0a2a2c"/>'+ptxt('1.000',99,180,24,'#f1d9a6')],
 meta:['#2a2b2c','#0c0d0e',()=>[['#8a5a22',36,128],['#c98a35',48,104],['#e7b65a',60,80],['#f6d58c',73,54]].map(([c,x,w],i)=>`<rect x="${x}" y="${156-i*21}" width="${w}" height="18" rx="4" fill="${c}"/><rect x="${x+w-14}" y="${159-i*21}" width="14" height="12" fill="#fff4d6" opacity=".85"/>`).join('')+'<path d="M100 93V38" stroke="#fff4d6" stroke-width="4.5" stroke-linecap="round"/><path d="M102 40c15-8 24 7 40 0v25c-16 7-25-8-40 0z" fill="#df6148"/>'+sprk(56,64,8,'#f6d58c')+sprk(146,92,6,'#f6d58c',.8)+sprk(70,38,5,'#f6d58c',.7)],
 foco:['#7fb2e6','#2c5aa8',()=>rep(60,i=>{const[a,b]=pol(76,i*PI/30),[c,d]=pol(i%5?70:64,i*PI/30);return`<path d="M${a} ${b}L${c} ${d}" stroke="#eef6ff" stroke-width="${i%5?1.6:3.4}" stroke-linecap="round"/>`})+'<circle cx="100" cy="100" r="54" fill="#eef6ff"/><path d="M100 100V46a54 54 0 0 1 27 100.8z" fill="#ff7a59"/><circle cx="100" cy="100" r="6" fill="#1d3f7c"/>'],
 foco10:['#3767b8','#152a5e',()=>rep(10,i=>`<path d="${arc(18+i*6.9,0,PI*(.5+i*.14))}" fill="none" stroke="${['#ff7a59','#ffb27a','#ffe0b0','#d5e6ff','#9cc3f5'][i/2|0]}" stroke-width="4.8" stroke-linecap="round"/>`)],
 foco50:['#1d2b52','#090d1e',()=>rep(50,i=>{const a=i*PI/25,h=22+15*Math.sin(i*PI/5)+9*Math.cos(i*PI/12.5);const[x,y]=pol(42,a),[u,v]=pol(42+h,a);return`<path d="M${x} ${y}L${u} ${v}" stroke="${i%5?'#8fb8f0':'#f6cf74'}" stroke-width="3.6" stroke-linecap="round"/>`})+ptxt('50h',98,111,32,'#f6cf74')],
 ciclos:['#4a86cf','#1b3777',()=>[[74,74,'#ff8a66'],[126,74,'#ffd08a'],[126,126,'#d9e9ff'],[74,126,'#7fc0c9']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="38" fill="${c}" opacity=".88"/>`).join('')+[[74,74],[126,74],[126,126],[74,126]].map(([x,y],i)=>`<path d="M${x} ${y}L${pol(38,i*PI/2,x,y)}A38 38 0 0 1 ${pol(38,(i+1)*PI/2,x,y)}z" fill="#142a5c" opacity=".55"/>`).join('')+sprk(100,100,24,'#fff')],
 trilha:['#ffd7a3','#f08f6a',()=>'<circle cx="122" cy="68" r="25" fill="#fff4d8"/><path d="M0 118L46 62l26 32 22-24 44 50 24-22 40 34v80H0z" fill="#c9635a"/><path d="M0 142q50-34 104-10t96-10v90H0z" fill="#7d3b55"/><path d="M0 168q60-26 200 0v40H0z" fill="#4a2540"/><path d="M84 200c-6-22 46-26 40-42s-44-10-34-26c6-9 14-9 17-14l6 1c-2 9-10 10-11 17-2 10 40 10 38 28s-34 20-22 36z" fill="#ffe3b3"/><path d="M110 119V92" stroke="#fff4d8" stroke-width="3.5" stroke-linecap="round"/><path d="M111 92l19 7-19 7z" fill="#fff4d8"/>'],
 trilhas3:['#26365f','#0d1226',()=>rep(18,i=>`<circle cx="${n1(20+i*.754878*160%160)}" cy="${n1(16+i*.56984*66%66)}" r="${1+i%3*.6}" fill="#fff" opacity="${.5+i%3*.2}"/>`)+'<circle cx="146" cy="50" r="13" fill="#f6cf74"/><path d="M-6 170L44 78l50 92z" fill="#4f6aa8"/><path d="M106 170l50-84 52 84z" fill="#4f6aa8"/><path d="M34 172L100 46l66 126z" fill="#7f9bd6"/><path d="M100 46l66 126h-52z" fill="#5a77b8"/><path d="M100 46l20 38-11-6-9 10-9-10-11 6zM44 78l11 20-11-4-11 4zM156 86l12 20-12-4-12 4z" fill="#fff"/><path d="M-4 164q104-22 208 0v44H-4z" fill="#0d1226"/>'],
 perfeito:['#ffcf7a','#f2784b',()=>rep(24,i=>`<path transform="rotate(${i*15} 100 104)" d="M97 48l3-${i%2?16:28} 3 ${i%2?16:28}z" fill="#fff2cf"/>`)+'<circle cx="100" cy="104" r="50" fill="#fff2cf"/><path d="M0 116h200v90H0z" fill="#b13f45"/>'+rep(6,i=>`<rect x="${52+i*7}" y="${122+i*11}" width="${96-i*14}" height="6" rx="3" fill="#ffd894" opacity="${1-i*.1}"/>`)],
 recomeco:['#cfe6c0','#5e9e6a',()=>'<circle cx="100" cy="132" r="56" fill="#fff6d2"/><path d="M0 134q100-18 200 0v80H0z" fill="#3c5a3a"/><path d="M0 152q100-16 200 0v60H0z" fill="#2a4230"/><path d="M100 140C100 112 99 100 101 78" stroke="#2f7a46" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M100 104C70 104 54 86 52 62c28 0 46 14 48 42z" fill="#4fa65c"/><path d="M101 88c2-28 20-44 48-44 0 28-18 44-48 44z" fill="#2f7a46"/><path d="M100 104C86 88 72 76 60 69M101 88c12-15 24-27 38-36" stroke="#e5f4d8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>']};
const grey=s=>s.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b(?!\))/gi,(m,h)=>{if(h.length===3)h=[...h].map(c=>c+c).join('');const v=n=>parseInt(h.slice(n,n+2),16),l=Math.round(150+(v(0)*.3+v(2)*.59+v(4)*.11)*.36).toString(16).padStart(2,'0');return'#'+l+l+l});
function medal(id,on=true,px=0){const u='m'+ ++artN,[a,b,f]=ART[id],s=SHP[/^n\d$/.test(id)?5:[0,1,2,4,3][ACH.find(x=>x[0]===id)[1]]];
  let o=`<g clip-path="url(#${u}c)"><rect width="200" height="200" fill="url(#${u}b)"/>${f()}<path d="M-20 -20H190L-20 150z" fill="url(#${u}g)"/></g><path d="${s}" fill="none" stroke="#ffffff" stroke-width="7" opacity=".32"/><path d="${s}" transform="translate(100 100) scale(.925) translate(-100 -100)" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".55"/>`,d=LG(u+'b',a,b,.35,1);
  if(!on){o=grey(o);d=grey(d)}
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${px?` width="${px}" height="${px}"`:' class="md"'} aria-hidden="true"${on?'':' opacity=".5"'}><defs>${d}<linearGradient id="${u}g" x1="0" y1="0" x2=".5" y2=".5"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${u}c"><path d="${s}"/></clipPath></defs>${o}</svg>`}
// pôsteres 1080x1920; a faixa central (y 700 a 1400) também serve de capa e miniatura
const wave=(y,h,n,ph,c,o=1)=>{const w=1080/n;let d=`M${n1(-w+ph)} ${y}`;for(let i=0;i<n+2;i++)d+=`q${n1(w/4)} ${-h} ${n1(w/2)} 0t${n1(w/2)} 0`;return`<path d="${d}V1920H-400z" fill="${c}" opacity="${o}"/>`};
const ScnBox={ler:['270 760 640 640','0 760 1080 660'],corrida:['350 720 620 620','0 640 1080 660'],agua:['90 690 640 640','0 640 1080 660']},ScnInk={ler:'#fff8e8',corrida:'#4d2440',agua:'#0e3e5b'};
const SCN={
 ler:['#0f3d43','#e9a262','#2f7f7a',u=>rep(54,i=>`<circle cx="${n1((i*.754878*1080+90)%1080)}" cy="${n1((i*.56984*960+40)%960)}" r="${2+i%3*1.5}" fill="#fff4d6" opacity="${.3+i%4*.15}"/>`)+`<path d="M700 717A150 150 0 1 1 640 966A130 130 0 1 0 700 717z" fill="#fff0cc"/>`+
  [[470,1150,-24,74],[560,1040,14,62],[420,960,30,54],[600,900,-32,48],[500,820,12,42],[330,1060,-8,46]].map(([x,y,r,z])=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0q${-z*.6} ${-z*.75} ${-z*1.25} ${-z*.3}q${z*.7} ${-z*.05} ${z*1.25} ${z*.66}z" fill="#fffaf0"/><path d="M0 0q${z*.6} ${-z*.75} ${z*1.25} ${-z*.3}q${-z*.7} ${-z*.05} ${-z*1.25} ${z*.66}z" fill="#f3dcb2"/></g>`).join('')+
  '<path d="M0 1395q270-70 540 60 270-130 540-60v525H0z" fill="#123236"/><path d="M540 1330C400 1220 180 1200 -20 1262v250c200-50 420-30 560 80z" fill="#fff8e8"/><path d="M540 1330c140-110 360-130 560-68v250c-200-50-420-30-560 80z" fill="#f2ddb3"/>'+rep(5,i=>`<path d="M40 ${1318+i*42}q250-34 440 62M1040 ${1318+i*42}q-250-34-440 62" stroke="#123236" stroke-width="7" fill="none" stroke-linecap="round" opacity=".22"/>`)+'<path d="M-20 1512c200-50 420-30 560 80 140-110 360-130 560-80v408H-20z" fill="#0b2529"/>'],
 corrida:['#f6b58a','#ffe6bd','#ffcf9c',u=>'<circle cx="700" cy="900" r="170" fill="#fff6dd"/><circle cx="700" cy="900" r="232" fill="#fff6dd" opacity=".28"/><path d="M0 1060L170 900l130 110 150-190 210 230 150-120 270 190v740H0z" fill="#e98a6d"/><path d="M0 1150q210-150 470-40t610-60v870H0z" fill="#c4584f"/><path d="M0 1262q330-130 640-20t440-40v718H0z" fill="#8a3a4c"/><path d="M0 1420q420-150 1080 10v490H0z" fill="#4d2440"/>'+
  '<path d="M330 1920C300 1690 900 1640 850 1480S370 1400 470 1270c50-64 160-54 190-112l34 6c-14 88-124 84-140 140-26 92 470 60 480 222 10 170-380 190-300 394z" fill="#ffe9c6"/><path d="M520 1890C520 1700 930 1660 930 1500S430 1390 520 1270c40-52 120-52 152-92" fill="none" stroke="#c4584f" stroke-width="7" stroke-dasharray="34 30" stroke-linecap="round"/>'+[[668,1160,.62],[455,1290,.85],[905,1440,1.1]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-118" stroke="#fff6dd" stroke-width="10" stroke-linecap="round"/><path d="M4-118c30-16 46 14 78 0v48c-32 14-48-16-78 0z" fill="#fff6dd"/></g>`).join('')],
 agua:['#bfe3e6','#fff1d6','#e4f1e6',u=>'<circle cx="370" cy="900" r="160" fill="#ff9d76"/><circle cx="370" cy="900" r="222" fill="#ff9d76" opacity=".2"/>'+wave(1010,46,2,0,'#8fd0d6')+wave(1085,54,2,-180,'#57b3c2')+wave(1170,58,1.5,60,'#3493ad')+wave(1265,62,1.5,-260,'#1f7395')+wave(1370,66,1,40,'#155677')+wave(1490,60,1.5,-120,'#0e3e5b')+wave(1620,50,1,-300,'#0a2c44')+[[300,1040,150],[330,1112,120],[290,1200,170],[360,1296,110]].map(([x,y,w],i)=>`<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" fill="#ffd3b8" opacity="${.8-i*.14}"/>`).join('')+[[770,810,74],[905,915,40],[655,760,30]].map(([x,y,z])=>`<path d="M${x} ${y-z*1.35}C${x+z*.4} ${y-z*.6} ${x+z} ${y-z*.2} ${x+z} ${y+z*.35}A${z} ${z} 0 0 1 ${x-z} ${y+z*.35}C${x-z} ${y-z*.2} ${x-z*.4} ${y-z*.6} ${x} ${y-z*1.35}z" fill="#3493ad"/><path d="M${x-z*.52} ${y+z*.4}a${n1(z*.52)} ${n1(z*.52)} 0 0 0 ${n1(z*.4)} ${n1(z*.48)}" stroke="#fff" stroke-width="${n1(z*.14)}" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')]};
function scene(id,box='0 0 1080 1920',size=''){const u='s'+ ++artN,[a,b,m,f]=SCN[id];return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${size||'class="scn" preserveAspectRatio="xMidYMid slice"'} aria-hidden="true"><defs>${LG(u,a,b,0,1,m)}</defs><rect width="1080" height="1920" fill="url(#${u})"/>${f(u)}</svg>`}
const thumb=id=>`<span class="thb">${scene(id,ScnBox[id][0])}</span>`;
const banner=id=>`<div class="bnr">${scene(id,ScnBox[id][1])}</div>`;
// quantidade real de livros nas prateleiras
const shelf5=(rows,per,cols,wood)=>{const h=110/rows,w=140/per;return rep(rows,r=>rep(per,i=>{const k=r*per+i,q=h*(.62+((k*37)%29)/100)-2;return`<rect x="${n1(30+i*w)}" y="${n1(36+(r+1)*h-q-1.5)}" width="${n1(w*.86)}" height="${n1(q)}" rx="${n1(Math.min(2.5,w*.14))}" fill="${cols[(k*3+r)%cols.length]}"/>`})+`<rect x="10" y="${n1(36+(r+1)*h-2)}" width="180" height="${n1(Math.max(1.6,4-rows*.25))}" fill="${wood}"/>`)};
const plate=(t,bg,c)=>`<rect x="0" y="146" width="200" height="60" fill="${bg}"/>`+ptxt(t,99,180,t.length>2?28:31,c);
const ticks=(n,r0,r1,c,w,o=1)=>`<path d="${rep(n,i=>{const a=i*2*PI/n;return'M'+pol(r0,a)+'L'+pol(typeof r1==='function'?r1(i):r1,a)})}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const hill=(y,h,c)=>`<path d="M0 ${y}q50 ${-h} 100 0t100 0V200H0z" fill="${c}"/>`;
SHP.push('M100 7c28 17 56 22 84 22v70c0 48-36 78-84 94C52 177 16 147 16 99V29c28 0 56-5 84-22z',
 (()=>{let d='';for(let i=0;i<=72;i++){const a=i*PI/36,[x,y]=pol(88+6*Math.cos(12*a),a);d+=(i?'L':'M')+x+' '+y}return d+'z'})());
Object.assign(ART,{
 s50:['#cf4a63','#4b1538',()=>rep(5,r=>rep(10,i=>{const[x,y]=pol(42+r*10.5,(i+r*.5)*PI/5);return`<rect x="${n1(x-4-r*.7)}" y="${n1(y-4-r*.7)}" width="${n1(8+r*1.4)}" height="${n1(8+r*1.4)}" rx="1.8" transform="rotate(${n1((i+r*.5)*36+45)} ${x} ${y})" fill="${['#ffe9c4','#ffc98a','#ff9d7a','#f2777a','#d9607f'][r]}"/>`}))+'<circle cx="100" cy="100" r="32" fill="#4b1538"/>'+ptxt('50',99,114,38,'#ffe9c4')],
 s365:['#3a2417','#120a07',()=>`<path d="${rep(365,i=>{const a=i*2*PI/365*4,r=45+i*.115;return'M'+pol(r,a)+'L'+pol(r+7,a)})}" stroke="#f0b866" stroke-width="1.5" stroke-linecap="round"/>`+rep(12,i=>{const[x,y]=pol(41,i*PI/6);return`<circle cx="${x}" cy="${y}" r="2.6" fill="#fff0cf"/>`})+ptxt('365',99,112,33,'#ffdf9f')],
 livros10:['#5c9a63','#1c4430',()=>shelf5(2,5,['#f6e7c8','#e9734f','#f0b35b','#bfe0b4','#2b6a4a'],'#f6e7c8')+plate('10','#143324','#f6e7c8')],
 livros20:['#c07a4c','#4a2118',()=>shelf5(4,5,['#ffe7c2','#f0a35b','#7fb3a4','#d9553f','#6b2f22'],'#ffe7c2')+plate('20','#35160f','#ffe7c2')],
 livros50:['#3d6d8f','#102a40',()=>shelf5(5,10,['#ffe3b0','#ef8a5c','#9fd0d6','#5b93b8','#f6f0df','#c9533f'],'#e8dcc0')+plate('50','#0b1e2f','#ffe3b0')],
 livros100:['#353132','#0d0b0c',()=>shelf5(10,10,['#f6cf74','#c9832b','#fff0c2','#e0a640','#8f5c1f'],'#5a4320')+plate('100','#0d0b0c','#f6cf74')],
 paginas10k:['#3a3420','#100e08',()=>rep(30,i=>`<path transform="rotate(${i*12} 100 104)" d="M91 26h18v60H91z" fill="${['#fff4d6','#f0cf85','#cf9a3f'][i%3]}" stroke="#1a160b" stroke-width="1.4"/>`)+'<circle cx="100" cy="104" r="38" fill="#100e08"/>'+ptxt('10 mil',99,111,20,'#f6d58c')],
 maratona:['#e58a4e','#7a2a2c',()=>'<path d="M112 22L74 92h26l-12 54 46-76h-28z" fill="#ffe9b8"/>'+'<path d="M100 128c-16-14-38-16-58-11v46c20-5 42-3 58 11z" fill="#fff8e8"/><path d="M100 128c16-14 38-16 58-11v46c-20-5-42-3-58 11z" fill="#f4dcb0"/>'],
 foco1:['#8cc4e8','#2f6ab2',()=>ticks(60,70,78,'#eef6ff',2.2)+'<circle cx="100" cy="100" r="58" fill="#ff7a59"/><circle cx="100" cy="100" r="44" fill="#eef6ff"/>'+ptxt('1h',99,115,42,'#24508f')],
 foco5:['#5c97dc','#24489a',()=>rep(5,i=>{const[x,y]=pol(48,i*PI*.4);return`<circle cx="${x}" cy="${y}" r="26" fill="${['#ff8a66','#ffd08a','#eef6ff','#a9d3f5','#7fc0c9'][i]}" opacity=".94"/><path d="M${x} ${n1(y-16)}V${y}h11" fill="none" stroke="#1b3777" stroke-width="4" stroke-linecap="round"/>`})+ptxt('5h',99,111,30,'#ffffff')],
 foco24:['#f7b267','#f4845f',()=>'<path d="M100 0h100v200H100z" fill="#16224a"/>'+rep(12,i=>`<path transform="rotate(${-172+i*15} 100 100)" d="M96 38L100 18l4 20z" fill="#fff2cf"/>`)+rep(16,i=>`<circle cx="${n1(112+i*.754878*76%76)}" cy="${n1(18+i*.56984*164%164)}" r="${1.2+i%3*.6}" fill="#fff" opacity=".85"/>`)+'<path d="M100 46a54 54 0 0 0 0 108z" fill="#fff2cf"/><path d="M100 46a54 54 0 0 1 0 108z" fill="#cdd9f5"/>'+ptxt('24h',99,113,38,'#16224a')],
 foco100:['#2c2f3a','#0a0b10',()=>ticks(100,44,i=>56+26*Math.abs(Math.sin(i*PI/20)),'#f6cf74',2.6)+ticks(20,44,50,'#fff0c2',3)+ptxt('100h',98,110,28,'#f6cf74')],
 c10:['#cfe06a','#5d8f35',()=>rep(5,i=>`<rect x="${28+i*9}" y="${42+i*9}" width="${144-i*18}" height="${104-i*18}" rx="${52-i*9}" fill="${i===4?'#5d8f35':'none'}" stroke="#fbffe6" stroke-width="3.4"/>`)+ptxt('10',99,107,34,'#fbffe6')],
 c21:['#a9cf5c','#2f6b3f',()=>'<circle cx="100" cy="66" r="26" fill="#fff6c9"/>'+hill(104,26,'#5da04f')+hill(118,-22,'#2f7a47')+'<path d="M94 106h12l46 100H48z" fill="#f4ffe0"/><path d="M100 116v80" stroke="#2f6b3f" stroke-width="5" stroke-dasharray="13 10"/>'+'<circle cx="100" cy="66" r="0" fill="#fff"/>'+ptxt('21',99,77,30,'#2f6b3f')],
 c50:['#2f3d2c','#0c120c',()=>'<circle cx="138" cy="56" r="16" fill="#f6cf74"/><path d="M0 150L40 92l22 24 38-66 44 74 18-20 40 48v60H0z" fill="#5f7d4c"/><path d="M100 50l44 74-22-10-14 20-8-28z" fill="#8fae6a"/><path d="M100 50l12 20-7-3-6 8-9-7z" fill="#fff6d2"/><path d="M0 158q50-22 100-4t100-6v60H0z" fill="#0c120c"/>'+ptxt('50 km',99,178,22,'#f6cf74')],
 km42:['#e3e27a','#7a9a2e',()=>'<g transform="translate(8 25) scale(.9)"><path d="M44 150C30 118 84 122 78 92S34 70 60 48s60 12 84-6" fill="none" stroke="#fbffe6" stroke-width="13" stroke-linecap="round"/><path d="M44 150C30 118 84 122 78 92S34 70 60 48s60 12 84-6" fill="none" stroke="#7a9a2e" stroke-width="3" stroke-dasharray="9 8"/><path d="M144 58c-15-17-19-23-19-31a19 19 0 0 1 38 0c0 8-4 14-19 31z" fill="#e9583f"/><circle cx="144" cy="28" r="7" fill="#fff"/></g>'+ptxt('42',128,144,46,'#3f5716')],
 km100:['#8fc25a','#1e5a3a',()=>rep(5,i=>`<path d="M${46+i*2} ${62+i*22}L100 ${34+i*22}l${54-i*2} 28v14L100 ${49+i*22}l${-54+i*2} 27z" fill="${['#fbffe6','#e6f3a8','#c9e07a','#a5cc5e','#7fb551'][i]}"/>`)+'<circle cx="100" cy="112" r="35" fill="#1e5a3a"/>'+ptxt('100',98,122,29,'#fbffe6')],
 km500:['#33502c','#0d1a10',()=>'<circle cx="100" cy="94" r="58" fill="#5e8a48"/><path d="M42 94h116M100 36v116M54 62q46 24 92 0M54 126q46-24 92 0M100 36q-52 58 0 116M100 36q52 58 0 116" fill="none" stroke="#c9e07a" stroke-width="2" opacity=".55"/><path d="M58 116C76 74 92 128 112 92s28-10 34-28" fill="none" stroke="#f6cf74" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 10"/><circle cx="58" cy="116" r="6" fill="#fff6d2"/><circle cx="146" cy="64" r="6" fill="#fff6d2"/><rect x="58" y="136" width="84" height="32" rx="16" fill="#0d1a10"/>'+ptxt('500',98,161,25,'#f6cf74')],
 semana:['#ffe0a0','#e58b52',()=>rep(7,i=>{const a=-1.35+i*.45,[x,y]=pol(66,a,100,122);return`<circle cx="${x}" cy="${y}" r="${i===3?17:13}" fill="${i===3?'#d8432f':'#fff8e4'}"/>`})+'<path d="M0 132q100-34 200 0v70H0z" fill="#b5503f"/><path d="M0 152q100-26 200 0v50H0z" fill="#7d2f36"/>'+sprk(100,104,17,'#fff8e4')],
 cedo:['#3a4a7c','#f0a07c',()=>rep(16,i=>`<circle cx="${n1(16+i*.754878*168%168)}" cy="${n1(14+i*.56984*70%70)}" r="${1.1+i%3*.6}" fill="#fff" opacity=".85"/>`)+ticks(1,0,0,'#fff',0)+'<circle cx="100" cy="134" r="40" fill="#ffe6b0"/>'+rep(9,i=>`<path transform="rotate(${-80+i*20} 100 134)" d="M97 86L100 ${i%2?70:60}l3 ${i%2?16:26}z" fill="#ffe6b0"/>`)+'<path d="M0 134q100-16 200 0v70H0z" fill="#3b2a4e"/><path d="M0 154q100-14 200 0v50H0z" fill="#241a38"/>'],
 agua100:['#bfe6ea','#3b9bb4',()=>'<path d="M100 26c26 36 44 56 44 80a44 44 0 0 1-88 0c0-24 18-44 44-80z" fill="#ffffff"/><path d="M57 100q22-14 43 0t43 0a44 44 0 0 1-86 6z" fill="#2a86a6"/>'+hill(158,14,'#1f6f90')+hill(172,-12,'#134f6e')+ptxt('100 L',99,128,22,'#ffffff')],
 trilhas6:['#3c3a44','#0f0e14',()=>'<circle cx="100" cy="100" r="62" fill="none" stroke="#f6cf74" stroke-width="3"/>'+ticks(24,54,59,'#f6cf74',2.4)+rep(4,i=>`<path transform="rotate(${45+i*90} 100 100)" d="M100 60l7 33h-14z" fill="#9a7a3a"/>`)+rep(4,i=>`<path transform="rotate(${i*90} 100 100)" d="M100 40l11 49-11 11z" fill="#c9923b"/><path transform="rotate(${i*90} 100 100)" d="M100 40L89 89l11 11z" fill="#ffe9b0"/>`)+'<circle cx="100" cy="100" r="7" fill="#0f0e14"/>']});
[['#f3dcc0','#d9a06c'],['#ffb48a','#d9583f'],['#9ed3bf','#2c7f70'],['#8fbdf0','#2a56a8'],['#f28fa0','#8a2450'],['#6f7f95','#1f2a3a'],['#4b3a2a','#150e08'],['#2b2b2e','#060607']].forEach(([a,b],i)=>{const k=i+3,c=i>5?['#f6cf74','#c9832b','#fff0c2']:['#ffffff','#ffffff','#ffffff'];ART['n'+(i+1)]=[a,b,()=>rep(3,j=>`<path d="${rep(k*2,q=>(q?'L':'M')+pol(q%2?(44-j*4)*(.62+i*.03):78-j*15,q*PI/k+j*PI/k))}z" fill="${c[j]}" opacity="${[.2,.34,.95][j]}"/>`)+ptxt(i+1,99.5,115,42,i>5?'#1a1206':b)]});
Object.assign(SCN,{
 foco:['#0c1a3a','#3f77a8','#1d3f74',u=>rep(60,i=>`<circle cx="${n1((i*.754878*1080+50)%1080)}" cy="${n1((i*.56984*1000+30)%1000)}" r="${1.8+i%3*1.4}" fill="#eaf3ff" opacity="${.3+i%4*.16}"/>`)+'<path d="M650 868L-200 640v330z" fill="#ffe9ad" opacity=".34"/><path d="M700 868l700-150v300z" fill="#ffe9ad" opacity=".2"/><path d="M632 900h86l34 420H598z" fill="#fff6e4"/><path d="M675 900h43l34 420h-77z" fill="#e6d3b8"/><path d="M625.5 984h99l7 84H618.5zM611.7 1152h126.6l7 84H604.7z" fill="#e2573f"/><rect x="612" y="886" width="126" height="18" rx="5" fill="#2a2140"/><rect x="636" y="826" width="78" height="62" rx="6" fill="#ffe9ad"/><path d="M626 828q49-70 98 0z" fill="#e2573f"/><path d="M420 1400q60-110 190-112h150q130 10 200 120z" fill="#2a2140"/>'+wave(1370,34,2,0,'#2f6592')+wave(1450,42,1.5,-140,'#1f4a74')+wave(1550,46,1.5,60,'#143459')+wave(1680,46,1,-200,'#0b2140')],
 sono:['#1b1740','#c98a9c','#5a4a86',u=>rep(60,i=>`<circle cx="${n1((i*.754878*1080+20)%1080)}" cy="${n1((i*.56984*980+30)%980)}" r="${1.8+i%3*1.5}" fill="#fff4dc" opacity="${.3+i%4*.16}"/>`)+'<circle cx="760" cy="880" r="150" fill="#fff0cf"/><circle cx="712" cy="838" r="22" fill="#ecd6ae"/><circle cx="800" cy="912" r="34" fill="#ecd6ae"/><circle cx="744" cy="952" r="16" fill="#ecd6ae"/><path d="M0 1130q260-170 560-50t520-60v900H0z" fill="#6b4f8a"/><path d="M0 1240q330-140 640-10t440-50v740H0z" fill="#46356e"/><path d="M250 1310v-120l90-78 90 78v120z" fill="#2a1f4c"/><path d="M232 1200l108-94 108 94" fill="none" stroke="#1b1438" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><rect x="314" y="1206" width="52" height="58" rx="5" fill="#ffd98a"/><path d="M340 1206v58M314 1235h52" stroke="#2a1f4c" stroke-width="5"/><path d="M0 1330q420-120 1080 20v570H0z" fill="#2a1f4c"/><path d="M0 1500q540-90 1080 30v390H0z" fill="#191233"/>'],
 passos:['#cfe9dc','#fff3d2','#eaf3d8',u=>'<circle cx="330" cy="890" r="140" fill="#ffd27a"/><circle cx="330" cy="890" r="200" fill="#ffd27a" opacity=".25"/><path d="M0 1080q240-150 520-50t560-70v960H0z" fill="#a9cf8e"/><path d="M0 1200q300-130 640-10t440-50v780H0z" fill="#6fae6c"/>'+[[800,1090,1],[930,1130,.8],[140,1190,.9],[690,1140,.6]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 70V-40" stroke="#5a4030" stroke-width="18" stroke-linecap="round"/><circle cx="0" cy="-110" r="92" fill="#2f7a4a"/><circle cx="-28" cy="-138" r="50" fill="#4a9a5a"/></g>`).join('')+'<path d="M0 1340q420-120 1080 10v570H0z" fill="#3f8a57"/><path d="M0 1520q500-90 1080 20v380H0z" fill="#1f5a3c"/><path d="M560 1920C620 1700 330 1650 360 1500s330-120 300-250c-8-40-50-54-60-92l26 0c14 30 78 44 92 96 40 150-210 150-190 262 22 130 330 150 330 404z" fill="#fff6e0"/>']});
Object.assign(ScnBox,{foco:['330 720 640 640','0 700 1080 660'],sono:['230 740 640 640','0 740 1080 660'],passos:['130 700 660 660','0 700 1080 660']});
Object.assign(ScnInk,{foco:'#eef6ff',sono:'#fff4dc',passos:'#1f4a32'});

const svgImg=s=>pull('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s));

// ---------- perfil ----------
const lvBtn=()=>{const l=level();return`<button class="lvb" data-a="profile" aria-label="Perfil, nível ${l.i+1}">${ring(l.p,'var(--ink)',S.me.photo?`<img class="ava" src="${S.me.photo}" alt="" style="width:35px">`:`<b>${l.i+1}</b>`,44,2.5)}</button>`};
let MD=null;
function meForm(){sheet('Seus dados',`<form id="mef" class="stackv" style="gap:18px"><label class="pick"><span class="ph">${MD.photo?`<img class="ava" src="${MD.photo}" alt="Sua foto">`:I('M12 12.500a4 4 0 100-8 4 4 0 000 8zM4.500 20.500c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500'.replace(/(\.\d)00/g,'$1'))}</span><span class="txt" style="color:var(--ink)">${MD.photo?'Trocar foto':'Escolher foto'}</span><input id="mph" type="file" accept="image/*"></label>${MD.photo?'<button type="button" class="txt mut" data-a="nophoto">Remover foto</button>':''}
  <label>Nome<input id="mna" maxlength="40" autocomplete="name" value="${esc(MD.name)}"></label><label>Nome de usuário<input id="mus" maxlength="31" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="@seunome" value="${MD.user?'@'+esc(MD.user):''}"></label><p class="mut" style="text-wrap:wrap">Fica só neste aparelho e no seu backup. Nas imagens, só aparece se você ligar.</p><button class="btn">Salvar</button></form>`,null,profile)}
const meGrab=()=>{MD.name=$('#mna').value.trim();MD.user=nick($('#mus').value)};
async function square(f){const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const m=Math.min(i.naturalWidth,i.naturalHeight),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(i,(i.naturalWidth-m)/2,(i.naturalHeight-m)/2,m,m,0,0,256,256);return cvr(c.toDataURL('image/jpeg',.82))}finally{URL.revokeObjectURL(u)}}
function profile(){const l=level(),f=facts(),got=ACH.filter(a=>S.ach[a[0]]).length;
  sheet('Perfil',`<div class="stackv" style="gap:34px"><button class="row" style="gap:20px;text-align:left" data-a="levels" aria-label="Ver detalhes do nível"><span class="avw">${ring(l.p,'var(--ink)',S.me.photo?`<img class="ava" src="${S.me.photo}" alt="Sua foto" style="width:88px">`:`<span class="big" style="font-size:44px">${l.i+1}</span>`,104,4)}<span class="lvm">${medal('n'+(l.i+1))}</span></span><div class="grow">${S.me.name||S.me.user?`<h2 style="font-size:23px;overflow-wrap:anywhere">${esc(S.me.name||'@'+S.me.user)}</h2>${S.me.name&&S.me.user?`<p class="mut">@${esc(S.me.user)}</p>`:''}<p style="margin-top:6px">Nível ${l.i+1}, ${l.name}</p>`:`<h2 style="font-size:23px">${l.name}</h2>`}<p${S.me.name||S.me.user?' class="mut"':' style="margin-top:3px"'}>${nf(l.x)} pontos</p><p class="mut">${l.next?`Faltam ${nf(l.next[1]-l.x)} para ${l.next[0]}`:'Nível máximo'}</p></div><span class="mut">›</span></button><button class="btn2" style="margin-top:-14px" data-a="me">${S.me.name||S.me.user||S.me.photo?'Editar perfil':'Adicionar nome e foto'}</button>
  <div><h2 style="margin-bottom:6px">Trilhas</h2>${trRow()}<div class="list">${Object.entries(TR).filter(([k])=>S.tr?.id!==k).map(([k,t])=>`<button class="hab" data-a="trail" data-v="${k}">${thumb(k)}<span class="nm"><b>${t.name}</b><span class="mut">${t.sub}</span></span><span class="mut">${S.trd.some(x=>x.id===k)?'Concluída':'›'}</span></button>`).join('')}</div></div>
  <div class="stackv" style="gap:22px"><div class="row"><h2 class="grow">Conquistas</h2><span class="mut">${got} de ${ACH.length}</span></div>${G4.map((g,i)=>`<div><div class="row mut" style="margin-bottom:12px"><span class="grow">${g}</span><span>${ACH.filter(a=>a[1]===i&&S.ach[a[0]]).length} de ${ACH.filter(a=>a[1]===i).length}</span></div><div class="bdg">${ACH.filter(a=>a[1]===i).map(a=>{const[x,y]=a[5](f),on=S.ach[a[0]];return`<button data-a="badge" data-v="${a[0]}" class="${on?'on':''}">${medal(a[0],!!on)}<small>${a[3]}</small>${on||!x?'':`<span class="bar"><i style="width:${Math.min(100,x/y*100)}%"></i></span>`}</button>`}).join('')}</div></div>`).join('')}</div>
  <div><h2 style="margin-bottom:6px">Compartilhar</h2><div class="list">${got?`<button class="hab" data-a="share" data-v="colecao"><span class="nm"><b>Minhas conquistas</b></span>${I(SHARE)}</button>`:''}<button class="hab" data-a="share" data-v="mes"><span class="nm"><b>Resumo do mês</b></span>${I(SHARE)}</button><button class="hab" data-a="share" data-v="ano"><span class="nm"><b>Retrospectiva de ${today().slice(0,4)}</b></span>${I(SHARE)}</button></div></div></div>`,()=>{const y=D.scrollTop;profile();D.scrollTop=y})}
const qty=(v,u)=>pl(Math.floor(v*10)/10,u[0],u[1]);
function badge(id){const a=ACH.find(x=>x[0]===id),on=S.ach[id],[x,y]=a[5](facts()),fam=ACH.filter(q=>q[1]===a[1]),L=Object.entries(S.ach).sort((p,q)=>p[1]-q[1]),nth=L.findIndex(q=>q[0]===id)+1;
  const row=(k,v)=>`<div class="hab ent"><span class="grow mut">${k}</span><b>${v}</b></div>`;
  sheet(a[3],`<div class="stackv" style="gap:22px;justify-items:center;text-align:center"><div class="bigm ${on?'pop':''}">${medal(id,!!on)}</div><p style="text-wrap:balance;font-size:17px">${a[4]}</p>${on?'':`<div class="bar" style="width:70%;height:5px;margin:0"><i style="width:${Math.min(100,x/y*100)}%"></i></div>`}
  <div class="list" style="width:100%">${on?row('Conquistada em',esc(fmt(ymd(new Date(on)),{day:'numeric',month:'long',year:'numeric'}))):row('Falta',esc(qty(Math.max(.1,Math.ceil((y-x)*10)/10),a[2])))}${row(on?'Sua marca hoje':'Você está em',esc(qty(x,a[2])))}${row('Meta',esc(qty(y,a[2])))}${on?row('Na sua coleção',nth+'ª de '+L.length):''}</div>
  ${on?`<button class="btn" style="width:100%" data-a="share" data-v="conquista" data-id="${id}">Compartilhar</button>`:''}
  <div style="width:100%;text-align:left"><p class="mut" style="margin-bottom:10px">${G4[a[1]]}</p><div class="fam" id="fam">${fam.map(q=>`<button data-a="badge" data-v="${q[0]}" aria-label="${q[3]}" aria-current="${q[0]===id}">${medal(q[0],!!S.ach[q[0]])}</button>`).join('')}</div></div></div>`,null,profile);const c=$('#fam [aria-current=true]');$('#fam').scrollLeft=c.offsetLeft-$('#fam').offsetWidth/2}
function levels(){const l=level(),p=parts(),from=agoY(13),w=Object.values(parts(from)).reduce((x,y)=>x+y,0)/14,mx=Math.max(1,...Object.values(p)),id='n'+(l.i+1);
  sheet('Nível '+(l.i+1),`<div class="stackv" style="gap:30px"><div class="stackv" style="gap:14px;justify-items:center;text-align:center"><div class="bigm pop" style="width:min(50vw,200px)">${medal(id)}</div><h2 style="font-size:26px">${l.name}</h2><p>${nf(l.x)} pontos</p>${l.next?`<div class="bar" style="width:80%;height:5px;margin:0"><i style="width:${l.p*100}%"></i></div><p class="mut" style="text-wrap:balance">Faltam ${nf(l.next[1]-l.x)} para ${l.next[0]}.${w>=1?` No ritmo das últimas duas semanas, cerca de ${pl(Math.ceil((l.next[1]-l.x)/w),'dia','dias')}.`:''}</p>`:'<p class="mut">Você chegou ao topo.</p>'}</div>
  <button class="btn" data-a="share" data-v="nivel" data-id="${id}">Compartilhar nível</button>
  <div class="stackv"><h2>De onde vieram seus pontos</h2>${[['Hábitos cumpridos',p.hab],['Tempo de foco',p.foco],['Páginas lidas',p.pag],['Livros terminados',p.livros],['Semanas de trilha',p.trilhas]].sort((x,y)=>y[1]-x[1]).map(q=>`<div><div class="row"><span class="grow">${q[0]}</span><span class="mut">${nf(q[1])}</span></div><div class="bar"><i style="width:${q[1]/mx*100}%"></i></div></div>`).join('')}</div>
  <div class="list"><h2 style="margin-bottom:6px">Todos os níveis</h2>${LV.map((q,i)=>`<div class="hab"><span style="width:46px;flex:none">${medal('n'+(i+1),i<=l.i)}</span><span class="nm"><b>${q[0]}</b><span class="mut">${q[1]?'A partir de '+nf(q[1])+' pontos':'O começo'}</span></span><span class="mut">${i===l.i?'Você':i<l.i?'✓':''}</span></div>`).join('')}</div>
  <div class="stackv" style="gap:6px"><h2>Como ganhar pontos</h2><p class="mut" style="text-wrap:wrap">Hábito cumprido: 10. Cada 5 minutos de foco: 1. Cada 10 páginas: 2. Livro terminado: 100. Semana de trilha: 50. Falhar um dia nunca tira pontos nem conquistas.</p></div></div>`,null,profile)}
function trail(id){const t=TR[id],on=S.tr?.id===id,s=on&&trScore(S.tr),fin=S.trd.filter(x=>x.id===id).pop(),g=on?S.tr.goal:2000;
  const rows=t.w.map((_,i)=>{const w=trWeek(id,i,g),st=on?i<S.tr.wk?'✓':i===S.tr.wk?'agora':'':'';return`<div class="hab ent"${on&&i<S.tr.wk?' style="opacity:.5"':''}><span class="tm" style="width:22px">${i+1}</span><span class="grow">${t.say(w)}${w.m&&(id!=='agua'||!i)?`<span class="mut" style="display:block">Missão extra: ${w.m.toLowerCase()}</span>`:''}</span><span class="mut">${st}</span></div>`}).join('');
  const fit=live().filter(h=>h.type===t.type&&(!t.u||t.u.test(h.unit.trim()))&&(!t.nm||t.nm.test(h.name)));
  sheet(t.name,`<div class="stackv" style="gap:26px">${banner(id)}${on?`<div><p class="mut">Semana ${S.tr.wk+1} de ${t.w.length}, ${trLeft(S.tr)}</p><p style="margin:4px 0 12px;font-size:18px;font-weight:600">${s.txt}</p><div class="bar" style="height:4px"><i style="width:${s.p*100}%"></i></div><div class="wkd">${s.ok.map((o,i)=>`<span class="${o?'on':''}">${DL[dow(add(S.tr.ws,i))]}</span>`).join('')}</div>${s.w.m?`<p class="row" style="margin-top:16px"><span class="rg tick ${s.w.f(H(S.tr.hid),S.tr.ws)?'on':''}" style="--s:24px">${s.w.f(H(S.tr.hid),S.tr.ws)?I(CHECK):''}</span><span class="grow">${s.w.m}</span></p>`:''}</div>`:`<p style="text-wrap:wrap">${t.sub}. ${t.pre||''}${fin?` Você concluiu em ${esc(fmt(fin.end,{day:'numeric',month:'long',year:'numeric'}))}.`:''}</p>`}
  <div class="list">${rows}</div><p class="mut" style="text-wrap:wrap">Cumprir 80% da semana já faz você avançar${id==='corrida'?', o que aqui é a corrida longa e mais uma':''}. Se não der, a semana se repete, sem voltar ao começo.</p>${t.note?`<p class="mut" style="text-wrap:wrap">${t.note}</p>`:''}
  ${fin&&!on?`<button class="btn2" data-a="share" data-v="trilha" data-id="${id}">Compartilhar pôster da trilha</button>`:''}
  ${on?`<button class="btn2 danger" data-a="trstop">Encerrar trilha</button>`:S.tr?`<p class="last">Você está na trilha ${TR[S.tr.id].name}. Encerre a atual para começar esta.</p>`:`<form id="tg" data-id="${id}" class="stackv">${id==='agua'?'<label>Meta final por dia, em ml<input id="tgg" type="number" inputmode="numeric" min="1000" max="4000" step="50" value="2000" required></label>':''}<label>Registrar em<select id="tgh">${fit.map(h=>`<option value="${h.id}">${esc(h.name)}</option>`).join('')}<option value="">Criar o hábito ${t.new.name}</option></select></label><button class="btn">Começar hoje</button></form>`}</div>`,()=>trail(id),profile)}
function trStart(id,hid,goal){const s=mark(),t=TR[id];let h=H(hid);if(!h){h=fresh({...t.new,target:trWeek(id,0,goal).t});S.habits.push(h)}else if(h.type!=='check')setGoal(h,trWeek(id,0,goal).t,today());
  if(id==='ler'&&!H(S.set.rh))S.set.rh=h.id;S.tr={id,hid:h.id,wk:0,ws:today(),st:today(),rep:0,goal};save();tab='hoje';day=today();D.close();scrollTo(0,0);toast('Trilha iniciada.',s)}

// ---------- boas-vindas ----------
const UA=navigator.userAgent,isIOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),inApp=/Instagram|FBAN|FBAV|Line\/|TikTok|musical_ly/i.test(UA),isApp=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let ON={s:'intro',h:new Set(),t:''},instEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;if(onbOn()&&ON.s==='instalar')render()});
const onbOn=()=>!S.ob&&!S.demo;
const canInst=()=>!isApp&&!host&&(isIOS||/Android/.test(UA)||!!instEv);
const PTR={ler:0,agua:2,foco:3,sono:5}; // trilha -> hábito sugerido que ela aproveita
const DOTS=()=>{const L=['habitos','trilha','pronto'],i=L.indexOf(ON.s);return i<0?'':`<div class="dots" role="img" aria-label="Passo ${i+1} de 3">${L.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div>`};
const page=(body,foot,back)=>`<div class="onb"><div class="top">${back?`<button class="round" data-a="onb" data-v="${back}" aria-label="Voltar">${I(CHEV)}</button>`:'<span style="width:44px"></span>'}${DOTS()}<span style="width:44px"></span></div><div class="mid">${body}</div><div class="foot">${foot}</div></div>`;
const OB={
 intro:()=>`<div class="onb"><div class="art">${scene('passos','60 640 960 760')}<div class="fan">${medal('livros10')}${medal('s30')}${medal('foco1')}</div></div><div class="mid" style="text-align:center"><h1>Sua rotina num lugar só</h1><p>Hábitos, foco e leituras juntos, com trilhas para começar e medalhas para continuar.</p><p class="mut">Grátis e sem cadastro. Seus dados ficam no seu aparelho.</p></div><div class="foot"><button class="btn" data-a="onb" data-v="${canInst()?'instalar':'habitos'}">Começar</button><div class="row" style="justify-content:center;gap:22px"><button class="txt mut" data-a="demo">Ver um exemplo</button>${host?'':'<button class="txt mut" data-a="nhave">Já tenho um backup</button>'}</div></div></div>`,
 instalar(){const st=(n,h,x='')=>`<div class="stp"><span class="rg num" style="--s:34px">${n}</span><span class="grow">${h}${x?`<span class="mut" style="display:block;margin-top:2px">${x}</span>`:''}</span></div>`;
  const b=inApp?['Abra no Safari primeiro',`Você está no navegador de outro app, que não instala o Central.${isIOS?'':' No Android, use o Chrome.'}`,st(1,'Copie o link aqui embaixo')+st(2,isIOS?'Abra o <b>Safari</b> e cole na barra de endereço':'Abra o <b>Chrome</b> e cole na barra de endereço')+st(3,'Continue por lá'),'<button class="btn" data-a="cplink">Copiar link</button>']
   :instEv?['Instale o app','Ele abre em tela cheia, funciona sem internet e guarda seus dados com mais segurança.',st(1,'Toque em <b>Instalar</b>')+st(2,'Abra o Central pelo ícone novo'),'<button class="btn" data-a="inst">Instalar</button>']
   :isIOS?['Instale antes de começar','O que você registra nesta aba não vai junto para o app instalado. Leva menos de um minuto.',st(1,`Toque em <b>Compartilhar</b> <span class="shr">${I(SHARE)}</span>`,'Se não aparecer, toque antes nos três pontos')+st(2,'Escolha <b>Adicionar à Tela de Início</b>','Pode ser preciso rolar a lista')+st(3,'Abra o Central pelo <b>ícone novo</b>'),'']
   :['Instale o app','Ele abre em tela cheia e funciona sem internet.',st(1,'Abra o <b>menu</b> do navegador, nos três pontos')+st(2,'Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>')+st(3,'Abra o Central pelo <b>ícone novo</b>'),''];
  return page(`<h1>${b[0]}</h1><p class="mut" style="font-size:16px">${b[1]}</p><div class="stps">${b[2]}</div>`,`${b[3]}<button class="txt mut" data-a="onb" data-v="habitos">Continuar no navegador mesmo</button>`,'intro')},
 habitos:()=>page(`<h1>O que você quer acompanhar?</h1><p class="mut" style="font-size:16px">Dois ou três já bastam para começar. Metas e nomes você muda depois.</p><div class="opts">${PRE.map((p,i)=>`<button class="opt" data-a="onh" data-v="${i}" aria-pressed="${ON.h.has(i)}"><i style="background:${COL[p.color]}"></i><span class="grow"><b>${esc(p.name)}</b><span class="mut">${esc(goalTxt(fresh({...p})))}</span></span><span class="rg tick ${ON.h.has(i)?'on':''}" style="--s:26px">${ON.h.has(i)?I(CHECK):''}</span></button>`).join('')}</div>`,`<button class="btn" data-a="onb" data-v="trilha">${ON.h.size?`Continuar com ${ON.h.size}`:'Pular, eu crio depois'}</button>`,'intro'),
 trilha:()=>page(`<h1>Quer seguir uma trilha?</h1><p class="mut" style="font-size:16px">A meta começa leve e sobe a cada semana. É opcional, e dá para sair quando quiser.</p><div class="opts">${Object.entries(TR).map(([k,t])=>`<button class="opt" data-a="ont" data-v="${k}" aria-pressed="${ON.t===k}">${thumb(k)}<span class="grow"><b>${t.name}</b><span class="mut">${t.sub}</span></span><span class="rg tick ${ON.t===k?'on':''}" style="--s:26px">${ON.t===k?I(CHECK):''}</span></button>${ON.t===k&&(t.pre||t.note)?`<p class="mut" style="text-wrap:wrap;padding:0 4px 6px">${[t.pre,t.note].filter(Boolean).join(' ')}</p>`:''}`).join('')}</div>`,`<button class="btn" data-a="onfim">${ON.t?'Começar esta trilha':'Agora não'}</button>`,'habitos'),
 pronto:()=>page(`<div class="bigm pop" style="margin:0 auto 6px">${medal('primeiro')}</div><h1 style="text-align:center">Tudo pronto</h1><p style="text-align:center">Toque no círculo de um hábito para registrar. Seu primeiro registro já vale esta medalha.</p>${host?'':'<div class="last" style="text-align:left"><b>Proteja o que você registrar</b><br><span class="mut">O backup automático guarda uma cópia criptografada, que só abre com o seu código. Sem ele, perder o celular é perder tudo.</span></div>'}`,host?'<button class="btn" data-a="onok">Ir para o app</button>':'<button class="btn" data-a="onbk">Ligar backup automático</button><button class="txt mut" data-a="onok">Depois, em Ajustes</button>')};
function onbMake(){ // cria os hábitos escolhidos e a trilha
  const mk={};for(const i of[...ON.h].sort()){const h=fresh({...PRE[i]});h.parts=[...(h.parts||[])];S.habits.push(h);mk[i]=h.id}
  if(mk[0])S.set.rh=mk[0];if(ON.t)trStart(ON.t,mk[PTR[ON.t]]||'',2000);$('#toast').className='';undo=null;ON.s='pronto';save();render();scrollTo(0,0)}
const tip=()=>S.habits.length&&!S.ent.length&&!S.sessions.length&&!S.pages.length&&!S.habits.some(h=>Object.keys(S.log[h.id]||{}).length)?'<p class="tip">Toque no círculo à direita para fazer seu primeiro registro.</p>':'';

// ---------- imagens para compartilhar ----------
const CW=1080,CH=1920;let SH=null;
const FNT=(s,w=400)=>`${w} ${s}px -apple-system,system-ui,"SF Pro Display",Inter,sans-serif`;
const pull=u=>new Promise(k=>{const i=new Image(),t=setTimeout(()=>k(null),6e3);if(!u.startsWith('data:')){i.crossOrigin='anonymous';u+=(u.includes('?')?'&':'?')+'img=1'}i.onload=()=>{clearTimeout(t);k(i.naturalWidth>40?i:null)};i.onerror=()=>{clearTimeout(t);k(null)};i.src=u});
const agoY=n=>add(today(),-n);
async function paint(o){const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const x=cv.getContext('2d'),C=o.dark?{bg:'#0b0b0c',ink:'#f5f5f7',mut:'#98989f',hole:'#222226',inv:'#0b0b0c'}:{bg:'#ffffff',ink:'#111113',mut:'#6e6e73',hole:'#ececf0',inv:'#ffffff'},P=100,W=CW-2*P;
  x.fillStyle=C.bg;x.fillRect(0,0,CW,CH);x.textBaseline='alphabetic';
  const T=(s,X,y,z,w,c,al='left')=>{x.font=FNT(z,w);x.fillStyle=c||C.ink;x.textAlign=al;x.fillText(s,X,y)};
  const wrap=(s,X,y,z,w,max,lines,al='left',c)=>{x.font=FNT(z,w);const out=[];let l='';for(const q of String(s).split(/\s+/)){const n=l?l+' '+q:q;if(l&&x.measureText(n).width>max){out.push(l);l=q}else l=n}out.push(l);
    const L=out.slice(0,lines);if(out.length>lines)L[lines-1]+='…';L.forEach((q,i)=>{while(x.measureText(q).width>max&&q.length>2)q=q.slice(0,-2)+'…';T(q,X,y+i*z*1.12,z,w,c,al)});return y+(L.length-1)*z*1.12};
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
  const icon=(p,cx,cy,z,c,w=1.6)=>{x.save();x.translate(cx-z/2,cy-z/2);x.scale(z/24,z/24);x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(p));x.restore()};
  const cells=(s,weeks,y,f,c,end)=>{const g=W/weeks,z=g*.82;for(let i=0;i<weeks*7;i++){const k=add(s,i);if(end&&k>end[1]||end&&k<end[0])continue;const v=k>today()?0:Math.min(1,f(k));x.globalAlpha=1;x.fillStyle=C.hole;const X=P+(i/7|0)*g,Y=y+i%7*g;rr(X,Y,z,z,z*.28);if(v>0){x.globalAlpha=v>=1?1:v>.66?.78:v>.33?.56:.36;x.fillStyle=c;rr(X,Y,z,z,z*.28)}}x.globalAlpha=1;return y+7*g};
  const figs=(L,y,n=2)=>{L=L.filter(q=>q[2]!==0);L.forEach((q,i)=>{const X=P+(i%n)*(W/n+10),Y=y+(i/n|0)*190;T(q[0],X,Y,88,650);T(q[1],X,Y+50,34,400,C.mut)});return y+Math.ceil(L.length/n)*190};
  const any=(s,n,f)=>{for(let i=0;i<n*7;i++){const k=add(s,i);if(k<=today()&&f(k)>0)return true}return false};
  const top=(k,t,z=100)=>{T(k,P,330,40,450,C.mut);return wrap(t,P,330+z*1.15,z,700,W,2)};
  if(o.kind==='grade'){const h=H(o.id),c=COL[h.color],s0=add(mon(today()),-7*51),v=k=>val(h,k)/goal(h,k),s=stats(h);let n=0;for(let i=0;i<364;i++)if(done(h,add(s0,i)))n++;
    const y=top(any(s0,26,v)?'Últimos 12 meses':'Últimos 6 meses',(h.icon?h.icon+' ':'')+h.name);T(nf(n),P,y+330,290,700,c);T(n===1?'dia cumprido':'dias cumpridos',P,y+400,46,450);const e=any(s0,26,v)?cells(s0,26,y+490,v,c)+30:y+490;const f=cells(add(s0,182),26,e,v,c);if(s.best>1)T(`Melhor sequência: ${h.freq==='week'?pl(s.best,'semana','semanas'):pl(s.best,'dia','dias')}`,P,f+70,40,450,C.mut)}
  if(o.kind==='conquista'||o.kind==='nivel'){const nv=o.kind==='nivel',m=nv?[0,0,0,level().name]:ACH.find(q=>q[0]===o.id),[c1,c2]=ART[o.id];
    if(o.cor){x.fillStyle=c2;x.fillRect(0,0,CW,CH);const g=x.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#00000038');g.addColorStop(1,'#000000a8');x.fillStyle=g;x.fillRect(0,0,CW,CH);const l=x.createRadialGradient(CW/2,800,80,CW/2,800,780);l.addColorStop(0,c1+'99');l.addColorStop(1,c1+'00');x.fillStyle=l;x.fillRect(0,0,CW,CH);Object.assign(C,{ink:'#ffffff',mut:'#ffffffd0'})}
    const im=await svgImg(medal(o.id,true,1320));x.save();x.shadowColor='#00000066';x.shadowBlur=90;x.shadowOffsetY=36;x.drawImage(im,CW/2-330,470,660,660);x.restore();
    T(nv?'Nível '+o.id.slice(1):'Conquista',CW/2,400,42,500,C.mut,'center');const y=wrap(m[3],CW/2,1295,100,750,W,2,'center');T(nv?nf(xp())+' pontos':fmt(ymd(new Date(S.ach[o.id])),{day:'numeric',month:'long',year:'numeric'}),CW/2,y+82,42,450,C.mut,'center')}
  if(o.kind==='trilha'){const tr=TR[o.id],d=S.trd.filter(q=>q.id===o.id).pop(),c=ScnInk[o.id];x.drawImage(await svgImg(scene(o.id,'0 0 1080 1920','width="1080" height="1920"')),0,0,CW,CH);C.ink=c;C.mut=c;
    T('Trilha concluída',P,330,42,550,c);let z=116;do x.font=FNT(z-=2,800);while(x.measureText(tr.name).width>W);T(tr.name,P,452,z,800,c);const y=452;const L=[[tr.w.length,'semanas']],h=d.st&&H(d.hid);
    if(h){let n=0,t=0;for(const k in S.log[h.id]||{})if(k>=d.st&&k<=d.end){n++;t+=val(h,k)}L.push([nf(n),o.id==='corrida'?pl(n,'corrida','corridas').replace(/^\S+ /,''):o.id==='sono'?n===1?'noite':'noites':n===1?'dia':'dias']);if(h.type!=='check')L.push(h.type==='time'?t<60?[nf(t),'minutos']:[nf(Math.round(t/60))+'h',o.id==='ler'?'de leitura':o.id==='foco'?'de foco':'de treino']:o.id==='corrida'?[nf(Math.round(t)),'km no total']:[nf(Math.round(t/1e3)),'litros'])}
    L.forEach((q,i)=>{T(String(q[0]),P+i*293,y+125,84,750,c);T(q[1],P+i*293,y+172,34,500,c)});C.ink=C.mut='#ffffff'}
  if(o.kind==='colecao'){const L=ACH.filter(q=>S.ach[q[0]]).length,g=W/6,z=g*.86;const y=top('Minhas conquistas',L+' de '+ACH.length,150);const im=await Promise.all(ACH.map(q=>svgImg(medal(q[0],!!S.ach[q[0]],320))));im.forEach((q,i)=>{if(q)x.drawImage(q,P+(i%6)*g+(g-z)/2,y+60+(i/6|0)*(g-3),z,z)})}
  if(o.kind==='livro'){const b=B(o.id),im=b.cover?await pull(b.cover):null,h=690,w=im?Math.min(560,h*im.naturalWidth/im.naturalHeight):460,X=(CW-w)/2,Y=350;x.save();x.shadowColor='#0005';x.shadowBlur=70;x.shadowOffsetY=30;x.fillStyle=COL[b.color];rr(X,Y,w,h,14);x.restore();
    if(im){x.save();x.beginPath();x.roundRect(X,Y,w,h,14);x.clip();x.drawImage(im,X,Y,w,h);x.restore()}else wrap(b.title,X+44,Y+430,58,700,w-88,4,'left','#fff');
    const days=b.started&&b.finished?Math.max(1,Math.round((dt(b.finished)-dt(b.started))/864e5)+1):0;let y=wrap(b.title,CW/2,1160,68,700,W,2,'center');if(b.author)T(b.author,CW/2,y+=66,42,400,C.mut,'center');if(b.rating){x.font=FNT(64,400);T('★'.repeat(b.rating),CW/2,y+=100,64,400,C.ink,'center')}const m=[b.pages?nf(b.pages)+' páginas':'',days>1?'lido em '+pl(days,'dia','dias'):''].filter(Boolean).join(', ');if(m)T(m,CW/2,y+80,42,450,C.ink,'center')}
  const sum=(a,b)=>{const f=S.sessions.filter(s=>s.d>=a&&s.d<=b).reduce((q,s)=>q+s.min,0),pg=Math.max(0,S.pages.filter(p=>p.d>=a&&p.d<=b).reduce((q,p)=>q+p.n,0)),bk=S.books.filter(q=>q.status==='done'&&q.finished>=a&&q.finished<=b).length;let n=0;for(const h of S.habits)for(const k in S.log[h.id]||{})if(k>=a&&k<=b&&done(h,k))n++;return{f,pg,bk,n,a:active(a,b)}};
  const foc=m=>m<60?[Math.round(m)+' min','de foco',m]:[nf(Math.round(m/60))+'h','de foco',m];
  if(o.kind==='mes'){const[y0,m]=o.mo.split('-').map(Number),n=new Date(y0,m,0).getDate(),a=o.mo+'-01',b=o.mo+'-'+p2(n),q=sum(a,b),nm=new Date(y0,m-1,1).toLocaleDateString('pt-BR',{month:'long'});const y=top('Resumo do mês, '+y0,nm[0].toUpperCase()+nm.slice(1),120);
    const g=W/7,z=g*.74,l=dow(a);for(let i=0;i<n;i++){const k=o.mo+'-'+p2(i+1),c=(l+i)%7,rw=(l+i)/7|0,X=P+c*g+z/2,Y=y+110+rw*(g*.86)+z/2-20,v=k>today()?0:score(k);x.fillStyle=C.hole;x.beginPath();x.arc(X,Y,z/2,0,7);x.fill();if(v>0){x.globalAlpha=v>=1?1:v>.66?.78:v>.33?.5:.28;x.fillStyle=C.ink;x.beginPath();x.arc(X,Y,z/2,0,7);x.fill();x.globalAlpha=1}}
    const yy=y+110+Math.ceil((l+n)/7)*g*.86+80;figs([[nf(q.n),q.n===1?'hábito cumprido':'hábitos cumpridos',q.n],[nf(q.a.best),q.a.best===1?'dia seguido':'dias seguidos',q.a.best],foc(q.f),[nf(q.pg),'páginas',q.pg]],yy)}
  if(o.kind==='ano'){const Y=today().slice(0,4),a=Y+'-01-01',b=Y+'-12-31',q=sum(a,b),s0=mon(a),hh=H(o.hi);T('Minha retrospectiva',P,330,42,450,C.mut);T(Y,P-8,560,250,700);const e=any(s0,27,score)?cells(s0,27,640,score,C.ink,[a,b])+24:640,f=cells(add(s0,189),27,e,score,C.ink,[a,b]);
    const g=figs([[nf(q.a.n),q.a.n===1?'dia ativo':'dias ativos',q.a.n],[nf(q.a.best),q.a.best===1?'dia seguido':'dias seguidos',q.a.best],foc(q.f),[nf(q.pg),'páginas',q.pg],[nf(q.bk),q.bk===1?'livro':'livros',q.bk]],f+130,3);if(hh){let n=0;for(const k in S.log[hh.id]||{})if(k>=a&&k<=b&&done(hh,k))n++;T(`${hh.name}: ${pl(n,'dia','dias')}`,P,g-50,46,600,COL[hh.color])}}
  if(o.sig){const n=S.me.name||'@'+S.me.user,u=S.me.name&&S.me.user?'@'+S.me.user:'',im=S.me.photo?await pull(S.me.photo):null,z=im?76:0,mid=['conquista','nivel','livro'].includes(o.kind);x.font=FNT(36,650);let nw=Math.min(560,x.measureText(n).width);x.font=FNT(30,400);const w=z+(z?22:0)+Math.max(nw,u?x.measureText(u).width:0),X=mid?(CW-w)/2:P,cy=205;
    if(im){x.save();x.beginPath();x.arc(X+z/2,cy,z/2,0,7);x.clip();x.drawImage(im,X,cy-z/2,z,z);x.restore()}const tx=X+z+(z?22:0);wrap(n,tx,u?cy-3:cy+13,36,650,560,1);if(u)T(u,tx,cy+34,30,400,C.mut)}
  const pt=o.kind==='trilha',fy=pt?1580:1660,fx=pt?o.id==='passos'?640:P:CW/2-172;[[0,.35],[1,.65],[2,1]].forEach(([i,al])=>{x.globalAlpha=al;x.fillStyle=C.ink;rr(fx+i*24,fy-24,18,18,5)});x.globalAlpha=1;T('feito no Central',fx+84,fy-6,34,500,C.mut);
  return new Promise(k=>cv.toBlob(k,'image/png'))}
function shareSheet(kind,id,ret){SH={kind,id,dark:SH?SH.dark:matchMedia('(prefers-color-scheme:dark)').matches,mo:today().slice(0,7),hi:'',sig:SH?SH.sig:false,cor:kind==='conquista'||kind==='nivel',ret,url:'',blob:null};shareDraw()}
function shareDraw(){const o=SH,mo=o.kind==='mes';sheet('Compartilhar',`<div class="stackv" style="gap:18px">${mo?`<div class="row"><button class="round" data-a="shmo" data-v="-1" aria-label="Mês anterior">‹</button><h3 class="grow" style="text-align:center">${esc(fmt(o.mo+'-01',{month:'long',year:'numeric'}))}</h3><button class="round" data-a="shmo" data-v="1" aria-label="Próximo mês">›</button></div>`:''}<div class="shot"><img id="shi" alt="Prévia da imagem"></div>${o.kind==='trilha'?'':`<div class="seg">${o.kind==='conquista'||o.kind==='nivel'?`<button data-a="shbg" data-v="cor" aria-pressed="${o.cor}">Colorido</button>`:''}<button data-a="shbg" data-v="" aria-pressed="${!o.cor&&!o.dark}">Claro</button><button data-a="shbg" data-v="1" aria-pressed="${!o.cor&&o.dark}">Escuro</button></div>`}${S.me.name||S.me.user?`<div class="seg"><button data-a="shme" data-v="" aria-pressed="${!o.sig}">Sem meu nome</button><button data-a="shme" data-v="1" aria-pressed="${!!o.sig}">Com meu nome</button></div>`:''}${o.kind==='ano'?`<label>Hábito em destaque<select id="shh"><option value="">Nenhum</option>${live().map(h=>`<option value="${h.id}"${o.hi===h.id?' selected':''}>${esc(h.name)}</option>`).join('')}</select></label>`:''}<button class="btn" id="shb" data-a="shgo" disabled>Preparando...</button>${host?'<p class="mut" style="text-align:center">Na prévia, segure a imagem para salvar.</p>':''}</div>`,null,o.ret);
  paint(o).then(b=>{if(SH!==o||!$('#shi')||!b)return;if(o.url)URL.revokeObjectURL(o.url);o.blob=b;o.url=URL.createObjectURL(b);$('#shi').src=o.url;const e=$('#shb');e.disabled=false;e.textContent='Compartilhar imagem'}).catch(()=>{const e=$('#shb');if(e)e.textContent='Não consegui criar a imagem'})}
async function shareGo(){const f=new File([SH.blob],'central-'+SH.kind+'.png',{type:'image/png'});try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=SH.url;a.download=f.name;a.click();toast(host?'Segure a imagem para salvar.':'Imagem salva.')}}catch(e){if(e.name!=='AbortError')toast('Não consegui compartilhar. Segure a imagem para salvar.')}}

try{const raw=localStorage.getItem(KEY);if(raw){try{S=clean(JSON.parse(raw))}catch(e){localStorage.setItem(KEY+'.corrompido',raw)}}}catch(e){broken=true}
check();
// ---------- ações ----------
function start(link){const t=T0();if(t.run||el(t)>0){t.link=link;flow(1);toast('O timer em andamento agora conta para '+linkName(link)+'.')}else{S.t={mode:t.mode,phase:'focus',dur:t.mode==='free'?0:S.set.focus,acc:0,run:Date.now(),link}}tab='foco';beepReady();save();awake();sound();if(D.open)D.close();else render();scrollTo(0,0)}
const beepReady=()=>{try{AC||=new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
const again=()=>{save();if(cur)cur();else if(!D.open)render()};
const A={
 tab(v){if(v==='foco')preload();tab=v;day=today();render();scrollTo(0,0)},day(v){day=v;render()},shelf(v){shelf=v;render()},close(){D.close()},settings,
 reload(){location.reload()},
 undo(){if(undo){S=clean(JSON.parse(undo));save();$('#toast').className='';undo=null;if(cur)cur();else{if($('#gf'))D.close();render()}}},
 toggle(v,e){const h=H(v),k=e.dataset.k,was=done(h,k);if(was){setv(h,k,0);S.ent=S.ent.filter(e=>e.h!==h.id||e.d!==k)}else put(h,k,1);if(cur){const y=D.scrollTop;again();D.scrollTop=y}else again()},
 editday(v,e){back=cur;dayForm(v,e.dataset.k)},plus(v,e){sum(e.dataset.id,e.dataset.k,+v)},
 habit(v){calM=today().slice(0,7);habitSheet(v)},cal(v,e){const[y,m]=calM.split('-').map(Number),n=ymd(new Date(y,m-1+Number(v),1,12)).slice(0,7);if(n<=today().slice(0,7)){calM=n;const s=D.scrollTop;habitSheet(e.dataset.id);D.scrollTop=s}},
 newhabit(){habitForm(fresh({}))},preset(v){habitForm(fresh({...PRE[v]}))},edithabit(v){habitForm({...H(v),days:[...H(v).days]})},
 fcol(v){grab();F.color=+v;keep()},ftype(v){grab();if(v!==F.type)F.target=v==='time'?20:v==='count'?2000:1;if(v==='count'&&!F.parts.length){F.unit||='ml';F.parts=[200,300,500]}F.type=v;keep()},ffreq(v){grab();F.freq=v;keep()},fday(v){grab();v=+v;F.days=F.days.includes(v)?F.days.filter(d=>d!==v):[...F.days,v];if(!F.days.length)F.days=[v];keep()},ftimes(v){grab();F.times=+v;keep()},
 arch(v){const s=mark(),h=H(v);h.arch=!h.arch;save();D.close();toast(h.arch?'Hábito arquivado. O histórico foi mantido.':'Hábito reativado.',s)},
 up(v){const i=S.habits.findIndex(h=>h.id===v);if(i>0){[S.habits[i-1],S.habits[i]]=[S.habits[i],S.habits[i-1]];save()}D.close()},
 delhabit(v){const s=mark();S.xb+=wins(H(v))*10;if(S.tr?.hid===v)S.tr=null;S.habits=S.habits.filter(h=>h.id!==v);delete S.log[v];S.ent=S.ent.filter(e=>e.h!==v);if(S.set.rh===v)S.set.rh='';if(S.t?.link==='h:'+v)S.t.link='';save();D.close();toast('Hábito excluído.',s)},
 focush(v){start('h:'+v)},focusb(v){grabBook(B(v));start('b:'+v)},
 mode(v){const t=T0();if(el(t)>0){toast('Encerre a sessão atual antes de trocar.');return}S.t={mode:v,phase:'focus',dur:v==='free'?0:S.set.focus,acc:0,run:null,link:t.link};again()},
 profile,levels,badge,trail,me(){MD={...S.me};meForm()},nophoto(){meGrab();MD.photo='';meForm()},shme(v){SH={...SH,sig:!!v,url:'',blob:null};shareDraw()},goback(){const f=ret;f?f():D.close()},
 share(v,e){const id=e.dataset.id||'';if(v==='livro'){grabBook(B(id));save()}shareSheet(v,id,v==='grade'?()=>habitSheet(id):v==='livro'?()=>bookSheet(id):v==='conquista'?()=>badge(id):v==='nivel'?levels:v==='trilha'?()=>trail(id):profile)},
 shbg(v){SH={...SH,cor:v==='cor',dark:v==='cor'?SH.dark:!!v,url:'',blob:null};shareDraw()},shmo(v){const[y,m]=SH.mo.split('-').map(Number),n=ymd(new Date(y,m-1+Number(v),1,12)).slice(0,7);if(n<=today().slice(0,7)){SH={...SH,mo:n,url:'',blob:null};shareDraw()}},shgo:shareGo,
 trstop(v,e){if(e.dataset.sure!=='1'){e.dataset.sure='1';e.textContent='Toque de novo para confirmar';return}const s=mark();S.tr=null;save();D.close();toast('Trilha encerrada. O hábito e os registros ficam.',s)},
 times:timesForm,tpick(v){$('#tfocus').value=v;document.querySelectorAll('[data-a=tpick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))},
 history(){hn=7;history()},more(){hn+=14;const y=D.scrollTop;history();D.scrollTop=y},delent(v){const s=mark(),y=D.scrollTop;unput(v);save();if(cur)cur();D.scrollTop=y;toast('Lançamento excluído.',s)},
 snd(v){S.set.sound=v;save();const x=$('#snd').scrollLeft;if(S.t?.run&&S.t.phase==='focus')sound();else{clearTimeout(sample);if(v){ambient(v);sample=setTimeout(()=>{if(!S.t?.run)au.pause()},8e3)}else au.pause()}render();$('#snd').scrollLeft=x},
 theme(v){S.set.theme=v;save();theme();const y=D.scrollTop;settings();D.scrollTop=y},
 play(){const t=T0();beepReady();if(t.run){t.acc=el(t);t.run=null;flow()}else t.run=Date.now();again();awake();sound()},
 stop(){const t=T0();if(t.phase==='break'){next(t);again();awake();sound();return}
  t.acc=el(t);t.run=null;flow();awake();sound();const m=Math.min(t.dur||1440,Math.floor(t.acc/6e4));
  if(m<1){reset();save();render();toast('Menos de 1 minuto não entra na conta.');return}
  if(m>180&&!t.dur){save();sheet('Quanto foi foco?',`<form id="ef" class="stackv"><p class="mut" style="text-wrap:wrap">O cronômetro ficou ligado por ${hm(m)}. Ajuste, se você esqueceu dele ligado.</p><label>Minutos para salvar em ${esc(linkName(t.link))}<input id="em" type="number" inputmode="numeric" min="0" max="1440" value="${m}"></label><button class="btn">Salvar</button></form>`);return}
  finish(m)},
 rst(){const t=T0(),e=el(t);if(t.phase==='focus'&&e>0){t.acc=e;t.run=null;flow();const s=mark(),m=Math.floor(e/6e4);unlive();reset();save();awake();sound();render();toast(m?`Timer zerado. ${hm(m)} não ${m===1?'contado':'contados'}.`:'Timer zerado.',m?s:null);return}
  const s=mark();S.round=0;reset();save();awake();sound();render();toast('Contagem de hoje zerada. Seus minutos continuam salvos.',s)},
 edses(v){const x=S.sessions.find(q=>q.id===v);if(x)sheet('Ajustar sessão',`<form id="es" data-id="${v}" class="stackv"><label>Minutos em ${esc(linkName(x.link))}<input id="esm" type="number" inputmode="numeric" min="1" max="1440" value="${Math.round(x.min)}" required></label><button class="btn">Salvar</button></form>`)},
 delses(v){const s=mark();unput(v);again();toast('Sessão excluída.',s)},
 book:bookSheet,page:pageForm,pgadd(v,e){const b=B(e.dataset.id);readTo(b,b.page+Number(v))},newbook:bookNew,pick(v){show(found[v])},addas(v){addBook({...pick,status:v})},scan:camera,
 async fillbook(){const b=B($('#bf').dataset.id),i=isbn13($('#bi').value);if(host){toast(OFF);return}if(!i){toast('Digite um ISBN válido.');return}grabBook(b);b.isbn=i;save();toast('Buscando...');try{const n=await lookup(i);if(!n){toast('Não encontrei esse ISBN.');return}for(const k of['author','pages','publisher','year','synopsis','cover'])if(!b[k])b[k]=n[k];save();if($('#bf')?.dataset.id===b.id)bookSheet(b.id);toast('Dados atualizados.')}catch(e){toast('Sem resposta. Tente de novo.')}},
 bst(v){const b=B($('#bf').dataset.id);grabBook(b);setStatus(b,v);shelf=v;save();bookSheet(b.id)},rate(v){const b=B($('#bf').dataset.id);grabBook(b);b.rating=b.rating===+v?0:+v;save();bookSheet(b.id)},
 delbook(v){const s=mark();S.books=S.books.filter(b=>b.id!==v);S.pages=S.pages.filter(p=>p.b!==v);if(S.t?.link==='b:'+v)S.t.link='';save();D.close();toast('Livro excluído.',s)},
 non(){draft=newCode();codeSheet(true)},nhave:codeForm,ncode(){codeSheet(false)},
 async ncopy(){try{await navigator.clipboard.writeText(pretty(N?N.code:draft));toast('Código copiado.')}catch(e){toast('Copie o código manualmente.')}},
 onb(v){ON.s=v;render();scrollTo(0,0)},onh(v){v=+v;ON.h.has(v)?ON.h.delete(v):ON.h.add(v);const y=scrollY;render();scrollTo(0,y)},ont(v){ON.t=ON.t===v?'':v;const y=scrollY;render();scrollTo(0,y)},onfim:onbMake,
 onok(){S.ob=true;save();render();scrollTo(0,0)},onbk(){S.ob=true;save();ON.bk=true;draft=newCode();codeSheet(true)},
 async inst(){const e=instEv;if(!e)return;instEv=null;e.prompt();const c=await e.userChoice.catch(()=>({}));if(c.outcome==='accepted'){ON.s='instalar';$('#view').innerHTML=page('<h1>Instalado</h1><p class="mut" style="font-size:16px">Abra o Central pelo ícone novo na sua tela inicial e continue por lá.</p>','<button class="txt mut" data-a="onb" data-v="habitos">Continuar no navegador mesmo</button>','')}else render()},
 async cplink(){const u=location.origin+location.pathname;try{await navigator.clipboard.writeText(u);toast('Link copiado.')}catch(e){toast(u)}},
 async nok(v,e){e.disabled=true;e.textContent='Ligando...';N={code:draft,at:0,sent:'',slim:false};nSave();if(worth())await cloudNow();if(ON.bk){ON.bk=false;D.close()}else settings();toast(nErr&&worth()?nErr+' O app tenta de novo sozinho.':N.at?'Backup automático ligado.':'Ligado. A primeira cópia sai quando você registrar algo.')},
 async ncopies(v,e){e.disabled=true;const c=N.code;sheet('Restaurar cópia','<p class="mut" id="nm" role="status"></p>');copies(c)},
 async nload(v){const m=$('#nm');m.textContent='Abrindo...';try{const k=await keys(rc),d=await rpc('backup_ler',{p_id:k.id,p_dia:v});if(!d)throw Error('vazio');const x=clean(JSON.parse(await unseal(d,k.key))),s=mark();x.t=null;S=x;if(!N||N.code!==rc)N={code:rc,at:0,sent:'',slim:false};nSave();save();sound();D.close();render();toast('Cópia restaurada.',s)}catch(e){if(m.isConnected)m.textContent=e.name==='OperationError'?'Essa cópia não abriu com o seu código.':why2(e)+' Tente de novo.'}},
 async noff(v,e){if(e.dataset.sure!=='1'){e.dataset.sure='1';e.textContent='Toque de novo para confirmar';return}e.disabled=true;try{await rpc('backup_apagar',{p_id:(await keys(N.code)).id});clearTimeout(nTimer);N=null;nErr='';nSave();settings();toast('Backup desligado e cópias online apagadas.')}catch(x){e.disabled=false;toast(why2(x)+' O backup continua ligado.')}},
 export:exportFile,async copy(){try{await navigator.clipboard.writeText(mark());S.backup=today();save();toast('Dados copiados. Cole numa nota para guardar.');settings()}catch(e){const p=$('#pt');p.value=mark();p.select();toast('Selecione e copie o texto abaixo.')}},
 demo,wipe(){const s=mark(),d=S.demo;S={...blank(),ob:!d,set:{...blank().set,theme:S.set.theme}};if(d)ON={s:canInst()?'instalar':'habitos',h:new Set(),t:''};save();awake();sound();D.close();render();scrollTo(0,0);toast(d?'Exemplo removido.':'Tudo apagado.',s)}
};
function finish(m){const t=S.t,s=mark(),n=t.link?' em '+linkName(t.link):'',bk=t.link[0]==='b'?B(t.link.slice(2)):null;unlive();logFocus(m,t.link,today());reset();save();
  if(bk?.status==='reading')pageForm(bk.id);else if(D.open)D.close();else render();toast(`${hm(m)} salvos${n}.`,s)}
const reset=()=>{const t=S.t;S.t={mode:t.mode,phase:'focus',dur:t.mode==='free'?0:S.set.focus,acc:0,run:null,link:t.link}};
const keep=()=>{const y=D.scrollTop;habitForm(F);D.scrollTop=y};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=f.id;
 if(i==='hf'){grab();if(!F.name)return;const o=S.habits.findIndex(h=>h.id===F.id);if(o<0)S.habits.push(F);else{const p=S.habits[o];if(p.type!==F.type||p.unit!==F.unit)F.hist=[];else if(p.target!==F.target){const t=F.target;F.target=p.target;setGoal(F,t,today())}S.habits[o]=F}save();D.close()}
 if(i==='af')sum(f.dataset.id,f.dataset.k,num($('#av').value));
 if(i==='df'){const h=H(f.dataset.id),k=f.dataset.k;put(h,k,Math.round((num($('#dv').value)-val(h,k))*10)/10,'',Date.now(),true);save();leave()}
 if(i==='ef'){const m=num($('#em').value,0,0,1440)|0;if(m)finish(m);else{unlive();reset();save();D.close()}}
 if(i==='es'){const x=S.sessions.find(q=>q.id===f.dataset.id),s=mark(),m=num($('#esm').value,0,1,1440)|0;if(x&&m!==x.min){unput(x.id);logFocus(m,x.link,x.d,x.at||Date.now());save()}D.close();toast('Sessão ajustada.',s)}
 if(i==='mef'){meGrab();S.me={...MD};save();profile();toast('Perfil salvo.')}
 if(i==='tg')trStart(f.dataset.id,$('#tgh').value,Math.round(num($('#tgg')?.value,2000,1000,4000)));
 if(i==='tf'){S.set.every=num($('#tevery').value,4,0,12)|0;const now1=setTimes(num($('#tfocus').value,25,1,180),num($('#tshort').value,5,1,60),num($('#tlong').value,15,1,90));save();D.close();if(!now1)toast('Você já passou desse tempo. Vale a partir do próximo ciclo.')}
 if(i==='gf'){const b=B(f.dataset.id),v=$('#gp').value,n=num($('#gt')?.value)|0;readTo(b,v===''?b.page:num(v)|0,n)}
 if(i==='bf'){const b=B(f.dataset.id);grabBook(b);if(b.status==='reading'&&b.pages&&b.page>=b.pages){setStatus(b,'done');shelf='done';save();bookSheet(b.id);toast('Livro terminado. Dê sua nota.');return}save();D.close()}
 if(i==='sf'&&$('#sq').value.trim()){$('#sq').blur();search($('#sq').value.trim())}
 if(i==='mf'&&$('#mt').value.trim())addBook({title:$('#mt').value.trim(),author:$('#ma').value.trim(),pages:num($('#mp').value)|0});
 if(i==='nf'){const c=norm($('#ni').value);if(c)copies(c);else $('#nm').textContent='O código tem 20 letras e números. Confira o que digitou.'}
 if(i==='pf'&&$('#pt').value.trim())restore($('#pt').value)});
document.addEventListener('change',async e=>{const x=e.target;
 if(x.id==='mph'&&x.files[0]){meGrab();try{const p=await square(x.files[0]);if(!p)throw 0;MD.photo=p;if($('#mef'))meForm()}catch(e){toast('Não consegui usar essa imagem.')}}
 if(x.id==='shh'){SH={...SH,hi:x.value,url:'',blob:null};shareDraw()}
 if(x.id==='flink'){T0().link=x.value;flow(1);save();x.blur();render()}
 if(x.id==='gk'){GK=x.value.trim();try{GK?localStorage.setItem('central.gbooks',GK):localStorage.removeItem('central.gbooks')}catch(e){}}
 if(x.id==='bc'&&x.files[0]){const b=B($('#bf').dataset.id);try{const c=await shrink(x.files[0]);if(!c)throw 0;grabBook(b);b.cover=c;save();bookSheet(b.id)}catch(e){toast('Não consegui usar essa imagem.')}}
 if(x.id==='imp'&&x.files[0])restore(await x.files[0].text());
 if(x.dataset.set){const k=x.dataset.set;S.set[k]=k==='rh'?x.value:num(x.value,S.set[k],1,{goal:999,focus:180,short:60,long:90}[k]);setTimes(S.set.focus,S.set.short,S.set.long);save()}});
document.addEventListener('input',e=>{const i=e.target.id; // barra acompanha a digitação
 if(i==='gp'||i==='gt'){const b=B($('#gf').dataset.id),p=$('#gp').value===''?b.page:num($('#gp').value)|0,n=b.pages||num($('#gt')?.value)|0;$('#pn').textContent=nf(p);const w=n?Math.min(100,Math.floor(p/n*100)):0;$('#pt2').textContent=n?`de ${nf(n)} páginas (${w}%)`:'páginas lidas';$('#pb').style.width=w+'%'}
 if((i==='bp'||i==='bg')&&$('#bb')){const p=num($('#bp').value)|0,n=num($('#bg').value)|0;$('#bq').textContent=prog(p,n);$('#bb').style.width=(n?Math.min(100,p/n*100):0)+'%'}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
let seen=today(),reg=null;
const wakeUp=()=>{if(document.visibilityState!=='visible')return;tick();awake();reg?.update().catch(()=>{});if(seen!==today()){if(day===seen)day=today();seen=today();check();if(!D.open)render()}};
document.addEventListener('visibilitychange',wakeUp);setInterval(()=>{if(tab==='hoje'&&!D.open&&document.visibilityState==='visible')render()},6e4);
setInterval(()=>{tick();tell();if(seen!==today())wakeUp()},500);
flow();render();awake();
addEventListener('online',()=>cloudNow());
document.addEventListener('visibilitychange',()=>cloudNow());setTimeout(cloudNow,1500);
// sem zoom por pinça ou toque duplo
for(const g of['gesturestart','gesturechange'])document.addEventListener(g,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
if(S.set.sound)addEventListener('load',()=>grab1(S.set.sound));
if('serviceWorker'in navigator&&!host&&/^https?:/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(x=>reg=x).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;const e=$('#toast');clearTimeout(tt);undo=null;(D.open?D:document.body).append(e);e.innerHTML='<span>Nova versão disponível</span><button data-a="reload">Atualizar</button>';e.className='on'})}
}
