const KEY2="studyhub.v2";
const KEY1="studyhub.v1";
const PALETTE=["#7c9cff","#5eead4","#ffb86b","#ff6b8b","#c792ff","#9be564","#ffd866","#6bd5ff"];
const FONT='Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const DAYS="일월화수목금토";
let HOUR=3;
const NOISES=[{id:"rain",name:"빗소리"},{id:"white",name:"화이트"},{id:"brown",name:"브라운"}];
const THEMES=[
  {name:"밤",a:"#12172b",b:"#2b2f5c",text:"#f3f5ff",sub:"#9aa3d6"},
  {name:"민트",a:"#0f3b3a",b:"#1c7a6e",text:"#f0fffb",sub:"#a6ece0"},
  {name:"페이퍼",a:"#f6f1e7",b:"#e8dfcf",text:"#2b2a33",sub:"#8a8372"},
  {name:"크림",a:"#fbf3e4",b:"#f1dfbf",text:"#3b2f2a",sub:"#9b8672"},
  {name:"핑크",a:"#ffe6ee",b:"#ffc6da",text:"#5a2a3d",sub:"#b5748f"},
  {name:"노을",a:"#ffb88c",b:"#b06ad6",text:"#ffffff",sub:"rgba(255,255,255,.82)"},
  {name:"흑백",a:"#101010",b:"#2c2c2c",text:"#ffffff",sub:"#a3a3a3"},
  {name:"필름",a:"#2b2118",b:"#4d3a28",text:"#f4e7cf",sub:"#c4a97d"}
];

function freshStore(){
  return {subjects:[{id:"s1",name:"국어",color:0},{id:"s2",name:"수학",color:1},{id:"s3",name:"영어",color:2}],log:{},records:{},todos:[],ddays:[],theme:"",seq:10,accent:"",goal:0,homeMode:"card",pomo:0,quests:{},wclaim:{},bonus:0,challenge:null,lastLevel:null,timetable:{periods:7,cells:{}}};
}
function migrate(old){
  const s=freshStore();
  if(Array.isArray(old.subjects)&&old.subjects.length){
    s.subjects=old.subjects.map((n,i)=>({id:"s"+(i+1),name:String(n),color:i}));
  }
  const idOf={};
  s.subjects.forEach(x=>{idOf[x.name]=x.id;});
  if(old.log&&typeof old.log==="object"){
    for(const k in old.log){
      const day={};
      for(const n in old.log[k]){
        const id=idOf[n]||"x";
        day[id]=(day[id]||0)+old.log[k][n];
      }
      s.log[k]=day;
    }
  }
  if(Array.isArray(old.todos)){
    s.todos=old.todos.filter(t=>t&&t.text).map((t,i)=>({id:"t"+(i+1),s:s.subjects[0]?s.subjects[0].id:"",text:String(t.text),rep:[],done:!!t.done,days:{}}));
  }
  if(Array.isArray(old.ddays)){
    s.ddays=old.ddays.filter(d=>d&&d.date).map(d=>({name:String(d.name||"디데이"),date:String(d.date)}));
  }
  s.theme=old.theme||"";
  return s;
}
function load(){
  try{
    const raw=localStorage.getItem(KEY2);
    if(raw)return Object.assign(freshStore(),JSON.parse(raw));
    const old=localStorage.getItem(KEY1);
    if(old)return migrate(JSON.parse(old));
  }catch(e){}
  return freshStore();
}
function save(){
  store.run=R.subj?{s:R.subj,t:R.last}:null;
  try{localStorage.setItem(KEY2,JSON.stringify(store));}
  catch(e){
    if(!saveWarned){
      saveWarned=true;
      toast("저장 공간이 부족하거나 막혀 있어요. 파일로 저장해 두세요",4500);
    }
  }
}
let saveWarned=false;

const store=load();

const $=id=>document.getElementById(id);
const el={};
["hDate","hTotal","hSub","ddPill","slist","planPrev","planNext","planLabel","planTotal","planAdd","tl","tli","statSeg","statPrev","statNext","statLabel","statTotal","statChart","statList","todoAdd","todoClear","todoProg","todoBox","ddList","ddForm","ddName","ddDate","noiseGrid","vol","toolsGrid","exportBtn","importBtn","importFile","dataMsg","themeGrid","accentGrid","homeSeg","goalSel","homeBox","goalRow","goalFill","goalTxt","miniBar","ttModal","ttGrid","ttPeriods","ttCellModal","cellForm","cellTitle","cellText","cellColors","cellDel","calcModal","calcExpr","calcDisp","calcKeys","cdModal","cdClock","cdPresets","cdMin","cdStart","cdReset","swModal","swClock","swStart","swLap","swReset","swLaps","dictModal","dictQ","dictNaver","dictGoogle","subjModal","subjForm","subjTitle","subjName","subjColors","subjDel","recModal","recForm","recTitle","recSubj","recStart","recEnd","recDel","recMsg","todoModal","todoForm","todoSubj","todoText","todoRep","cardModal","cardCanvas","cardThemes","saveBtn","shareBtn","toast","nav","pomoSel","badgeGrid","lastBk","subjGoal","cardPeriod","installBtn","quickModal","quickForm","qSubj","qMin","introModal","introIc","introTt","introDs","introDots","introSkip","introNext","awayModal","awayMsg","awayKeep","awaySkip","awayStop","cardTag","hPlant","lvPill","gardenModal","gLv","gXpFill","gXp","gTabs","gBody","cardChalBtn","lvModal","lvIc","lvTt","lvDs","lvClose","lvShare","cardFmt","capBtn","cardStyle","cardQuote","quoteDice","shPill"].forEach(id=>{el[id]=$(id);});
const cx=el.cardCanvas.getContext("2d");
artCanvas(cx);
const tabs=document.querySelectorAll(".tab");
const navBtns=el.nav.querySelectorAll("button");

const pad=n=>(n<10?"0":"")+n;
function dateKey(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function parseKey(k){const p=k.split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
function shiftKey(k,n){const d=parseKey(k);d.setDate(d.getDate()+n);return dateKey(d);}
function dayStart(k){const d=parseKey(k);d.setHours(5,0,0,0);return d.getTime();}
function keyOf(ms){return dateKey(new Date(ms-18e6));}
function labelOf(k){const d=parseKey(k);return (d.getMonth()+1)+"월 "+d.getDate()+"일 ("+DAYS[d.getDay()]+")";}
function fmtClock(sec){
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  return pad(h)+":"+pad(m)+":"+pad(s);
}
function fmtHM(sec){
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);
  return h>0?h+"시간 "+m+"분":m+"분";
}
function fmtShort(sec){
  if(sec<=0)return "";
  const h=sec/3600;
  return h>=10?String(Math.round(h)):h.toFixed(1);
}
function uid(){return "i"+(++store.seq);}
function subjOf(id){return store.subjects.find(s=>s.id===id)||{id:"x",name:"삭제된 과목",color:7};}
function colorOf(s){return PALETTE[s.color%PALETTE.length];}
function daySec(k){
  const d=store.log[k];
  if(!d)return 0;
  let s=0;
  for(const id in d)s+=d[id];
  return s;
}
function addSecKey(k,sid,s){
  const day=store.log[k]||(store.log[k]={});
  day[sid]=(day[sid]||0)+s;
}
function addToLog(k,sid,s){
  const day=store.log[k]||(store.log[k]={});
  const v=(day[sid]||0)+s;
  if(v>0)day[sid]=v;
  else delete day[sid];
}
function streak(){
  let k=curKey,n=0;
  if(!daySec(k))k=shiftKey(k,-1);
  while(daySec(k)>0){n++;k=shiftKey(k,-1);}
  return n;
}
function remPx(){return parseFloat(getComputedStyle(document.documentElement).fontSize);}

let curKey="";
let curEnd=0;
function setDay(ms){
  curKey=keyOf(ms);
  curEnd=dayStart(curKey)+864e5;
}
setDay(Date.now());

let curTab="home";
let planKey=curKey;
let statMode="day";
let statKey=curKey;
let liveEls={};
let liveBars={};
let lastTitle="";
let toastT=0;
let cardTheme=0;
let cardPeriod="day";

function toast(msg,ms,label,fn){
  el.toast.textContent=msg;
  el.toast.classList.toggle("act",!!fn);
  if(fn){
    const b=document.createElement("button");
    b.type="button";
    b.textContent=label;
    b.addEventListener("click",()=>{
      el.toast.classList.remove("on","act");
      fn();
    });
    el.toast.appendChild(b);
  }
  el.toast.classList.add("on");
  clearTimeout(toastT);
  toastT=setTimeout(()=>el.toast.classList.remove("on","act"),ms||1800);
}

const R={subj:null,rec:null,last:0,acc:0,id:0,saveAt:0,pomoAcc:0};

let actx=null,master=null,noiseSrc=null,noiseType="";
const bufs={};
function getCtx(){
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)return null;
  if(!actx){
    actx=new C();
    master=actx.createGain();
    master.gain.value=+el.vol.value;
    master.connect(actx.destination);
  }
  if(actx.state==="suspended")actx.resume();
  return actx;
}
function makeBuffer(c,type){
  const len=c.sampleRate*4;
  const buf=c.createBuffer(1,len,c.sampleRate);
  const d=buf.getChannelData(0);
  if(type==="brown"){
    let last=0;
    for(let i=0;i<len;i++){
      const w=Math.random()*2-1;
      last=(last+0.02*w)/1.02;
      d[i]=last*3.5;
    }
  }else if(type==="pink"){
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for(let i=0;i<len;i++){
      const w=Math.random()*2-1;
      b0=0.99886*b0+w*0.0555179;
      b1=0.99332*b1+w*0.0750759;
      b2=0.969*b2+w*0.153852;
      b3=0.8665*b3+w*0.3104856;
      b4=0.55*b4+w*0.5329522;
      b5=-0.7616*b5-w*0.016898;
      d[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11;
      b6=w*0.115926;
    }
  }else{
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*0.5;
  }
  return buf;
}
function stopNoise(){
  if(noiseSrc){
    noiseSrc.stop();
    noiseSrc.disconnect();
    noiseSrc=null;
  }
  noiseType="";
}
function playNoise(type){
  const c=getCtx();
  if(!c)return;
  const key=type==="rain"?"pink":type;
  if(!bufs[key])bufs[key]=makeBuffer(c,key);
  const s=c.createBufferSource();
  s.buffer=bufs[key];
  s.loop=true;
  if(type==="rain"){
    const f=c.createBiquadFilter();
    f.type="highpass";
    f.frequency.value=600;
    s.connect(f);
    f.connect(master);
  }else{
    s.connect(master);
  }
  s.start();
  noiseSrc=s;
  noiseType=type;
}
function renderNoise(){
  const btns=el.noiseGrid.children;
  for(let i=0;i<btns.length;i++)btns[i].classList.toggle("on",btns[i].dataset.id===noiseType);
}

let wakeLock=null;
async function holdScreen(){
  if(!("wakeLock" in navigator)||wakeLock)return;
  try{
    wakeLock=await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release",()=>{wakeLock=null;});
  }catch(e){}
}
function freeScreen(){
  if(wakeLock){
    wakeLock.release();
    wakeLock=null;
  }
}

function setBar(id,sec){
  const b=liveBars[id];
  if(b)b.fill.style.width=Math.min(100,sec/b.g*100)+"%";
}
function renderLive(){
  const day=store.log[curKey];
  let total=0;
  if(day)for(const id in day)total+=day[id];
  el.hTotal.textContent=fmtClock(total);
  const pl=plantOf(total);
  if(pl!==lastPlant){
    lastPlant=pl;
    el.hPlant.textContent=pl;
  }
  if(store.goal>0){
    const g=store.goal*60;
    const p=Math.min(1,total/g);
    el.goalFill.style.width=(p*100)+"%";
    el.goalTxt.textContent=total>=g?"목표 달성 🎉":"목표 "+fmtHM(g)+" · "+Math.floor(p*100)+"%";
  }
  if(R.subj){
    const sec=day?day[R.subj]||0:0;
    const clock=fmtClock(sec);
    if(liveEls[R.subj])liveEls[R.subj].textContent=clock;
    setBar(R.subj,sec);
    const title=subjOf(R.subj).name+" "+clock;
    if(title!==lastTitle){
      lastTitle=title;
      document.title=title;
    }
  }
}
function renderHome(){
  el.hDate.textContent=labelOf(curKey);
  el.homeBox.className="home "+(store.homeMode||"card");
  el.goalRow.style.display=store.goal>0?"flex":"none";
  el.slist.textContent="";
  liveEls={};
  liveBars={};
  const frag=document.createDocumentFragment();
  store.subjects.forEach(s=>{
    const card=document.createElement("div");
    card.className="scard"+(R.subj===s.id?" run":"");
    card.style.setProperty("--c",colorOf(s));
    const info=document.createElement("div");
    info.className="sinfo";
    const nm=document.createElement("div");
    nm.className="sname";
    nm.textContent=s.name;
    const tm=document.createElement("div");
    tm.className="stime";
    tm.textContent=fmtClock((store.log[curKey]&&store.log[curKey][s.id])||0);
    info.append(nm,tm);
    liveEls[s.id]=tm;
    if(s.goal>0){
      const bar=document.createElement("div");
      bar.className="sbar";
      const fill=document.createElement("i");
      bar.appendChild(fill);
      info.appendChild(bar);
      liveBars[s.id]={fill,g:s.goal*60};
      setBar(s.id,(store.log[curKey]&&store.log[curKey][s.id])||0);
    }
    const more=document.createElement("button");
    more.type="button";
    more.className="smore";
    more.textContent="⋮";
    more.setAttribute("aria-label","과목 수정");
    more.addEventListener("click",e=>{
      e.stopPropagation();
      openSubj(s.id);
    });
    card.append(info,more);
    card.addEventListener("click",()=>toggleSubject(s.id));
    frag.appendChild(card);
  });
  const add=document.createElement("div");
  add.className="scard add";
  add.textContent="+ 과목 추가";
  add.addEventListener("click",()=>openSubj(null));
  frag.appendChild(add);
  el.slist.appendChild(frag);
  if(R.subj){
    el.hSub.textContent="공부 중 · "+subjOf(R.subj).name;
    el.hSub.classList.add("live");
  }else{
    el.hSub.textContent="🔥 "+streak()+"일 연속";
    el.hSub.classList.remove("live");
  }
  renderDdPill();
  renderMini();
  renderLive();
  checkProgress();
}
function renderDdPill(){
  const n=nearestDday();
  el.ddPill.textContent=n?ddLabel(n.diff)+" "+n.name:"+ 디데이 등록";
}

function rollDay(ms){
  const boundary=curEnd;
  R.rec.b=boundary;
  const old=curKey;
  setDay(ms);
  if(planKey===old)planKey=curKey;
  if(statKey===old)statKey=curKey;
  R.rec={id:uid(),s:R.subj,a:boundary,b:ms};
  (store.records[curKey]||(store.records[curKey]=[])).push(R.rec);
  renderHome();
}
const AWAY_MS=300000;
let away=null;
function addSpan(sid,a,b){
  while(a<b){
    const k=keyOf(a);
    const end=Math.min(b,dayStart(k)+864e5);
    const arr=store.records[k]||(store.records[k]=[]);
    arr.push({id:uid(),s:sid,a,b:end});
    addToLog(k,sid,Math.round((end-a)/1000));
    a=end;
  }
}
function awayDetected(from,to){
  const sid=R.subj;
  stopSubject(false,from);
  checkDay();
  away={sid,from,to};
  el.awayMsg.textContent=subjOf(sid).name+" 공부 중 "+fmtHM(Math.round((to-from)/1000))+" 동안("+hhmm(from)+" ~ "+hhmm(to)+") 화면이 멈춰 있었어요. 이 시간을 공부로 칠까요?";
  openModal(el.awayModal);
}
function tick(){
  const ms=Date.now();
  if(ms-R.last>=AWAY_MS){
    awayDetected(R.last,ms);
    return;
  }
  const dt=Math.max(0,(ms-R.last)/1000);
  R.last=ms;
  R.acc+=dt;
  if(ms>=curEnd){
    const before=Math.floor(Math.max(0,Math.min(R.acc,(curEnd-(ms-dt*1000))/1000)));
    if(before>0){
      addSecKey(curKey,R.subj,before);
      R.acc-=before;
    }
    rollDay(ms);
  }
  if(R.acc>=1){
    const s=Math.floor(R.acc);
    R.acc-=s;
    addSecKey(curKey,R.subj,s);
  }
  if(store.pomo>0){
    R.pomoAcc+=dt;
    const unit=store.pomo*60;
    if(R.pomoAcc>=unit){
      const n=Math.floor(R.pomoAcc/unit);
      R.pomoAcc-=n*unit;
      beep();
      toast(n>1?store.pomo+"분 집중을 "+n+"번 채웠어요! 잠깐 쉬어 가요":store.pomo+"분 집중 완료! 잠깐 쉬어 가요",4000);
    }
  }
  R.rec.b=ms;
  renderLive();
  if(ms-R.saveAt>5000){
    R.saveAt=ms;
    save();
    checkProgress();
    if(curTab==="plan"&&planKey===curKey)renderPlan(true);
    if(curTab==="home")renderMini();
  }
}
function startSubject(id){
  if(R.subj)stopSubject(true);
  const ms=Date.now();
  if(ms>=curEnd){
    const old=curKey;
    setDay(ms);
    if(planKey===old)planKey=curKey;
    if(statKey===old)statKey=curKey;
  }
  const rec={id:uid(),s:id,a:ms,b:ms};
  (store.records[curKey]||(store.records[curKey]=[])).push(rec);
  R.subj=id;
  R.rec=rec;
  R.last=ms;
  R.acc=0;
  R.pomoAcc=0;
  R.saveAt=ms;
  if(store.pomo>0)getCtx();
  R.id=setInterval(tick,250);
  holdScreen();
  save();
  renderHome();
}
function stopSubject(silent,endMs){
  if(!R.subj)return;
  clearInterval(R.id);
  const ms=endMs||Date.now();
  R.rec.b=Math.min(ms,curEnd);
  if(R.rec.b-R.rec.a<1000){
    const arr=store.records[curKey];
    const i=arr?arr.indexOf(R.rec):-1;
    if(i>=0)arr.splice(i,1);
  }
  R.subj=null;
  R.rec=null;
  R.acc=0;
  freeScreen();
  save();
  lastTitle="";
  document.title="STUDY HUB";
  if(!silent){
    renderHome();
    if(curTab!=="home")renderTab();
  }
}
function toggleSubject(id){
  if(R.subj===id)stopSubject(false);
  else startSubject(id);
}

function openModal(m){m.classList.add("on");}
function closeModals(){
  document.querySelectorAll(".modal.on").forEach(m=>m.classList.remove("on"));
}
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest(".modal").classList.remove("on")));
document.querySelectorAll(".modal").forEach(m=>m.addEventListener("click",e=>{
  if(e.target===m&&m!==el.awayModal)m.classList.remove("on");
}));

let subjEditId=null;
let subjColor=0;
function renderSubjColors(){
  el.subjColors.textContent="";
  PALETTE.forEach((c,i)=>{
    const b=document.createElement("button");
    b.type="button";
    b.style.setProperty("--c",c);
    b.className=i===subjColor?"on":"";
    b.setAttribute("aria-label","색상 "+(i+1));
    b.addEventListener("click",()=>{
      subjColor=i;
      renderSubjColors();
    });
    el.subjColors.appendChild(b);
  });
}
function openSubj(id){
  subjEditId=id;
  const s=id?store.subjects.find(x=>x.id===id):null;
  el.subjTitle.textContent=s?"과목 수정":"과목 추가";
  el.subjName.value=s?s.name:"";
  el.subjGoal.value=String(s&&s.goal||0);
  subjColor=s?s.color:store.subjects.length%PALETTE.length;
  el.subjDel.style.display=s?"":"none";
  renderSubjColors();
  openModal(el.subjModal);
}
el.subjForm.addEventListener("submit",e=>{
  e.preventDefault();
  const name=el.subjName.value.trim();
  if(!name){
    toast("과목 이름을 입력해 주세요");
    return;
  }
  if(store.subjects.some(s=>s.name===name&&s.id!==subjEditId)){
    toast("이미 있는 과목이에요");
    return;
  }
  if(subjEditId){
    const s=store.subjects.find(x=>x.id===subjEditId);
    s.name=name;
    s.color=subjColor;
    s.goal=+el.subjGoal.value;
  }else{
    if(store.subjects.length>=12){
      toast("과목은 12개까지 만들 수 있어요");
      return;
    }
    store.subjects.push({id:uid(),name,color:subjColor,goal:+el.subjGoal.value});
  }
  save();
  closeModals();
  renderHome();
});
el.subjDel.addEventListener("click",()=>{
  if(!confirm("과목을 삭제할까요? 지난 기록은 '삭제된 과목'으로 남아요."))return;
  if(R.subj===subjEditId)stopSubject(true);
  store.todos=store.todos.filter(t=>t.s!==subjEditId);
  store.subjects=store.subjects.filter(s=>s.id!==subjEditId);
  save();
  closeModals();
  renderHome();
});

function renderPlan(keep){
  const prev=keep?el.tl.scrollTop:-1;
  el.planLabel.textContent=labelOf(planKey)+(planKey===curKey?" · 오늘":"");
  el.planTotal.textContent=fmtHM(daySec(planKey));
  el.planNext.style.visibility=planKey>=curKey?"hidden":"visible";
  el.tli.textContent="";
  HOUR=Math.max(1,Math.min(3,(el.tl.clientHeight-2)/remPx()/24));
  el.tli.style.height=(24*HOUR)+"rem";
  const frag=document.createDocumentFragment();
  for(let i=0;i<24;i++){
    const ln=document.createElement("div");
    ln.className="hln";
    ln.style.top=(i*HOUR)+"rem";
    const lb=document.createElement("div");
    lb.className="hlb";
    lb.style.top=(i*HOUR)+"rem";
    lb.textContent=((5+i)%24)+"시";
    frag.append(ln,lb);
  }
  const base=dayStart(planKey);
  const recs=store.records[planKey]||[];
  let first=Infinity;
  recs.forEach(r=>{
    const sj=subjOf(r.s);
    const sec=Math.round((r.b-r.a)/1000);
    const h=Math.max(.6,(r.b-r.a)/36e5*HOUR);
    const top=(r.a-base)/36e5*HOUR;
    if(top<first)first=top;
    const blk=document.createElement("div");
    blk.className="blk";
    blk.style.setProperty("--c",colorOf(sj));
    blk.style.top=top+"rem";
    blk.style.height=h+"rem";
    blk.textContent=sj.name;
    if(h>=2.2){
      const sm=document.createElement("small");
      sm.textContent=fmtHM(sec);
      blk.appendChild(sm);
    }
    blk.addEventListener("click",()=>openRec(r));
    frag.appendChild(blk);
  });
  el.tli.appendChild(frag);
  if(prev>=0){
    el.tl.scrollTop=prev;
  }else{
    let target=0;
    if(first<Infinity)target=Math.max(0,first-HOUR);
    else if(planKey===curKey)target=Math.max(0,((Date.now()-base)/36e5-1)*HOUR);
    el.tl.scrollTop=target*remPx();
  }
}
el.planPrev.addEventListener("click",()=>{
  planKey=shiftKey(planKey,-1);
  renderPlan(false);
});
el.planNext.addEventListener("click",()=>{
  if(planKey>=curKey)return;
  planKey=shiftKey(planKey,1);
  renderPlan(false);
});

let recEdit=null;
function hhmm(ms){
  const d=new Date(ms);
  return pad(d.getHours())+":"+pad(d.getMinutes());
}
function tsOf(k,str){
  const p=str.split(":");
  const d=parseKey(k);
  d.setHours(+p[0],+p[1],0,0);
  let ts=d.getTime();
  if(ts<dayStart(k))ts+=864e5;
  return ts;
}
function fillSubjSelect(sel,val){
  sel.textContent="";
  store.subjects.forEach(s=>{
    const o=document.createElement("option");
    o.value=s.id;
    o.textContent=s.name;
    sel.appendChild(o);
  });
  if(val)sel.value=val;
}
function openRec(r){
  if(r&&r===R.rec){
    toast("공부 중인 기록은 멈춘 뒤에 수정할 수 있어요");
    return;
  }
  if(!store.subjects.length){
    toast("먼저 과목을 추가해 주세요");
    return;
  }
  recEdit=r;
  el.recMsg.textContent="";
  el.recTitle.textContent=r?"기록 수정":"기록 추가";
  fillSubjSelect(el.recSubj,r?r.s:null);
  el.recStart.value=r?hhmm(r.a):"09:00";
  el.recEnd.value=r?hhmm(r.b):"10:00";
  el.recDel.style.display=r?"":"none";
  openModal(el.recModal);
}
el.planAdd.addEventListener("click",()=>openRec(null));
el.recForm.addEventListener("submit",e=>{
  e.preventDefault();
  const sid=el.recSubj.value;
  if(!sid){
    el.recMsg.textContent="먼저 과목을 추가해 주세요";
    return;
  }
  const base=dayStart(planKey);
  const a=tsOf(planKey,el.recStart.value);
  const b=tsOf(planKey,el.recEnd.value);
  if(!(b>a)){
    el.recMsg.textContent="종료 시간이 시작보다 늦어야 해요";
    return;
  }
  if(b>base+864e5){
    el.recMsg.textContent="오전 5시부터 다음날 오전 5시 사이로 입력해 주세요";
    return;
  }
  if(recEdit){
    addToLog(planKey,recEdit.s,-Math.round((recEdit.b-recEdit.a)/1000));
    recEdit.s=sid;
    recEdit.a=a;
    recEdit.b=b;
  }else{
    (store.records[planKey]||(store.records[planKey]=[])).push({id:uid(),s:sid,a,b});
  }
  addToLog(planKey,sid,Math.round((b-a)/1000));
  save();
  closeModals();
  renderPlan(true);
  if(curTab==="home")renderHome();
});
el.recDel.addEventListener("click",()=>{
  if(!recEdit)return;
  addToLog(planKey,recEdit.s,-Math.round((recEdit.b-recEdit.a)/1000));
  const key=planKey;
  const rec=recEdit;
  const arr=store.records[key];
  const i=arr.indexOf(rec);
  if(i>=0)arr.splice(i,1);
  save();
  closeModals();
  renderPlan(true);
  toast("기록을 지웠어요",5000,"되돌리기",()=>{
    (store.records[key]||(store.records[key]=[])).push(rec);
    addToLog(key,rec.s,Math.round((rec.b-rec.a)/1000));
    save();
    renderTab();
  });
});

function weekStartKey(k){
  const dow=parseKey(k).getDay();
  return shiftKey(k,-((dow+6)%7));
}
function statKeys(){
  if(statMode==="day")return [statKey];
  if(statMode==="week"){
    const w=weekStartKey(statKey);
    const a=[];
    for(let i=0;i<7;i++)a.push(shiftKey(w,i));
    return a;
  }
  const d=parseKey(statKey);
  const y=d.getFullYear(),mo=d.getMonth();
  const n=new Date(y,mo+1,0).getDate();
  const a=[];
  for(let i=1;i<=n;i++)a.push(dateKey(new Date(y,mo,i)));
  return a;
}
function totalsFor(keys){
  const m={};
  let total=0;
  for(const k of keys){
    const d=store.log[k];
    if(!d)continue;
    for(const id in d){
      m[id]=(m[id]||0)+d[id];
      total+=d[id];
    }
  }
  return {m,total};
}
function level(sec){
  if(sec<=0)return 0;
  if(sec<3600)return 1;
  if(sec<10800)return 2;
  if(sec<18000)return 3;
  return 4;
}
function renderBreakdown(box,m,total){
  box.textContent="";
  const ids=Object.keys(m).filter(id=>m[id]>0).sort((a,b)=>m[b]-m[a]);
  if(!ids.length){
    const e=document.createElement("div");
    e.className="empty";
    e.textContent="이 기간에는 기록이 없어요";
    box.appendChild(e);
    return;
  }
  const wrap=document.createElement("div");
  wrap.className="brk";
  ids.forEach(id=>{
    const sj=subjOf(id);
    const row=document.createElement("div");
    row.className="brow";
    row.style.setProperty("--c",colorOf(sj));
    const dot=document.createElement("i");
    const nm=document.createElement("span");
    nm.className="nm";
    nm.textContent=sj.name;
    const tm=document.createElement("span");
    tm.className="tm";
    tm.textContent=fmtHM(m[id])+" · "+Math.round(m[id]/total*100)+"%";
    const tr=document.createElement("div");
    tr.className="tr";
    const fill=document.createElement("div");
    fill.style.width=(m[id]/total*100)+"%";
    tr.appendChild(fill);
    row.append(dot,nm,tm,tr);
    wrap.appendChild(row);
  });
  box.appendChild(wrap);
}
function goDay(k){
  statMode="day";
  statKey=k;
  renderStat();
}
function renderStat(){
  [...el.statSeg.children].forEach(b=>b.classList.toggle("on",b.dataset.m===statMode));
  const keys=statKeys();
  const t=totalsFor(keys);
  if(statMode==="day"){
    el.statLabel.textContent=labelOf(statKey)+(statKey===curKey?" · 오늘":"");
  }else if(statMode==="week"){
    const a=parseKey(keys[0]),b=parseKey(keys[6]);
    el.statLabel.textContent=(a.getMonth()+1)+"/"+a.getDate()+" ~ "+(b.getMonth()+1)+"/"+b.getDate();
  }else{
    const d=parseKey(statKey);
    el.statLabel.textContent=d.getFullYear()+"년 "+(d.getMonth()+1)+"월";
  }
  el.statTotal.textContent=fmtHM(t.total);
  el.statChart.textContent="";
  if(statMode==="week"){
    const secs=keys.map(daySec);
    const max=Math.max(1,...secs);
    const chart=document.createElement("div");
    chart.className="wchart";
    keys.forEach((k,i)=>{
      const col=document.createElement("div");
      col.className="wcol"+(k===curKey?" today":"");
      const val=document.createElement("div");
      val.className="wval";
      val.textContent=fmtShort(secs[i]);
      const cc=document.createElement("div");
      cc.className="wcc";
      const bar=document.createElement("div");
      bar.className="wbar";
      bar.style.height=(secs[i]/max*100)+"%";
      const day=store.log[k]||{};
      Object.keys(day).filter(id=>day[id]>0).forEach(id=>{
        const seg=document.createElement("div");
        seg.style.height=(day[id]/secs[i]*100)+"%";
        seg.style.background=colorOf(subjOf(id));
        bar.appendChild(seg);
      });
      cc.appendChild(bar);
      const lb=document.createElement("div");
      lb.className="wlb";
      lb.textContent=DAYS[parseKey(k).getDay()];
      col.append(val,cc,lb);
      col.addEventListener("click",()=>goDay(k));
      chart.appendChild(col);
    });
    el.statChart.appendChild(chart);
  }else if(statMode==="month"){
    const cal=document.createElement("div");
    cal.className="cal";
    DAYS.split("").forEach(n=>{
      const h=document.createElement("div");
      h.className="cdh";
      h.textContent=n;
      cal.appendChild(h);
    });
    const first=parseKey(keys[0]).getDay();
    for(let i=0;i<first;i++){
      const b=document.createElement("div");
      b.className="cd blank";
      cal.appendChild(b);
    }
    keys.forEach(k=>{
      const c=document.createElement("div");
      const lv=level(daySec(k));
      c.className="cd"+(lv?" l"+lv:"")+(k===curKey?" today":"");
      c.textContent=parseKey(k).getDate();
      c.addEventListener("click",()=>goDay(k));
      cal.appendChild(c);
    });
    el.statChart.appendChild(cal);
  }
  renderBreakdown(el.statList,t.m,t.total);
  el.statNext.style.visibility="visible";
}
el.statSeg.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  statMode=b.dataset.m;
  renderStat();
});
function statNav(dir){
  let k;
  if(statMode==="day")k=shiftKey(statKey,dir);
  else if(statMode==="week")k=shiftKey(statKey,dir*7);
  else{
    const d=parseKey(statKey);
    d.setMonth(d.getMonth()+dir,1);
    k=dateKey(d);
  }
  const limit=statMode==="week"?weekStartKey(k):k;
  if(dir>0&&limit>curKey)return;
  statKey=k;
  renderStat();
}
el.statPrev.addEventListener("click",()=>statNav(-1));
el.statNext.addEventListener("click",()=>statNav(1));

function todoDone(t){
  return t.rep.length?!!t.days[curKey]:t.done;
}
function renderTodo(){
  el.todoBox.textContent="";
  const wd=parseKey(curKey).getDay();
  let total=0,done=0;
  const frag=document.createDocumentFragment();
  store.subjects.forEach(s=>{
    const items=store.todos.filter(t=>t.s===s.id&&(!t.rep.length||t.rep.includes(wd)));
    if(!items.length)return;
    const sec=document.createElement("div");
    sec.className="tsec";
    const sh=document.createElement("div");
    sh.className="tsh";
    sh.style.setProperty("--c",colorOf(s));
    const dot=document.createElement("i");
    sh.append(dot,document.createTextNode(s.name));
    sec.appendChild(sh);
    items.forEach(t=>{
      total++;
      const d=todoDone(t);
      if(d)done++;
      const row=document.createElement("div");
      row.className="trow"+(d?" done":"");
      const cb=document.createElement("input");
      cb.type="checkbox";
      cb.checked=d;
      cb.addEventListener("change",()=>{
        if(t.rep.length){
          if(cb.checked)t.days[curKey]=1;
          else delete t.days[curKey];
        }else{
          t.done=cb.checked;
        }
        save();
        renderTodo();
      });
      const tx=document.createElement("span");
      tx.className="tx";
      tx.textContent=t.text;
      row.append(cb,tx);
      if(t.rep.length){
        const rp=document.createElement("span");
        rp.className="rp";
        rp.textContent="매주 "+t.rep.map(n=>DAYS[n]).join("");
        row.appendChild(rp);
      }
      const del=document.createElement("button");
      del.type="button";
      del.className="del";
      del.textContent="×";
      del.addEventListener("click",()=>{
        const at=store.todos.indexOf(t);
        store.todos=store.todos.filter(x=>x!==t);
        save();
        renderTodo();
        toast("할 일을 지웠어요",5000,"되돌리기",()=>{
          store.todos.splice(at,0,t);
          save();
          renderTodo();
        });
      });
      row.appendChild(del);
      sec.appendChild(row);
    });
    frag.appendChild(sec);
  });
  if(!total){
    const e=document.createElement("div");
    e.className="empty";
    e.textContent="오늘 할 일이 없어요. + 추가로 과목별 할 일을 만들어 보세요";
    frag.appendChild(e);
  }
  el.todoBox.appendChild(frag);
  el.todoProg.textContent=total?done+"/"+total:"";
}
let repSel=[];
function renderRep(){
  el.todoRep.textContent="";
  DAYS.split("").forEach((n,i)=>{
    const b=document.createElement("button");
    b.type="button";
    b.textContent=n;
    b.className=repSel.includes(i)?"on":"";
    b.addEventListener("click",()=>{
      repSel=repSel.includes(i)?repSel.filter(x=>x!==i):repSel.concat(i);
      renderRep();
    });
    el.todoRep.appendChild(b);
  });
}
el.todoAdd.addEventListener("click",()=>{
  if(!store.subjects.length){
    toast("먼저 과목을 추가해 주세요");
    return;
  }
  fillSubjSelect(el.todoSubj,null);
  el.todoText.value="";
  repSel=[];
  renderRep();
  openModal(el.todoModal);
});
el.todoForm.addEventListener("submit",e=>{
  e.preventDefault();
  const text=el.todoText.value.trim();
  if(!text){
    toast("할 일을 입력해 주세요");
    return;
  }
  store.todos.push({id:uid(),s:el.todoSubj.value,text,rep:repSel.slice().sort(),done:false,days:{}});
  save();
  closeModals();
  renderTodo();
});
el.todoClear.addEventListener("click",()=>{
  store.todos=store.todos.filter(t=>t.rep.length||!t.done);
  save();
  renderTodo();
});

function ddDiff(str){
  return Math.round((parseKey(str)-parseKey(curKey))/864e5);
}
function ddLabel(n){
  return n===0?"D-DAY":n>0?"D-"+n:"D+"+(-n);
}
function nearestDday(){
  let best=null,bd=1e9;
  for(const x of store.ddays){
    const n=ddDiff(x.date);
    if(n>=0&&n<bd){
      bd=n;
      best=x;
    }
  }
  if(best)return {name:best.name,diff:bd};
  const x=store.ddays[0];
  return x?{name:x.name,diff:ddDiff(x.date)}:null;
}
function renderMore(){
  el.ddList.textContent="";
  const items=store.ddays.map((x,i)=>({x,i,n:ddDiff(x.date)}));
  items.sort((a,b)=>{
    if((a.n>=0)!==(b.n>=0))return a.n>=0?-1:1;
    return a.n>=0?a.n-b.n:b.n-a.n;
  });
  if(!items.length){
    const e=document.createElement("div");
    e.className="empty";
    e.textContent="시험일을 등록하면 홈에 D-day가 보여요";
    el.ddList.appendChild(e);
  }
  items.forEach(it=>{
    const row=document.createElement("div");
    row.className="ddrow";
    const sp=document.createElement("span");
    sp.textContent=it.x.name+" · "+it.x.date;
    const b=document.createElement("b");
    b.textContent=ddLabel(it.n);
    const del=document.createElement("button");
    del.type="button";
    del.textContent="×";
    del.addEventListener("click",()=>{
      store.ddays.splice(it.i,1);
      save();
      renderMore();
      renderDdPill();
    });
    row.append(sp,b,del);
    el.ddList.appendChild(row);
  });
  renderThemeUi();
  renderHomeUi();
  el.goalSel.value=String(store.goal||0);
  el.pomoSel.value=String(store.pomo||0);
  renderBadges();
  renderLastBk();
  renderNoise();
}
el.ddForm.addEventListener("submit",e=>{
  e.preventDefault();
  if(!el.ddDate.value)return;
  store.ddays.push({name:el.ddName.value.trim()||"디데이",date:el.ddDate.value});
  el.ddName.value="";
  el.ddDate.value="";
  save();
  renderMore();
  renderDdPill();
});
el.ddPill.addEventListener("click",()=>showTab("more"));

NOISES.forEach(n=>{
  const b=document.createElement("button");
  b.type="button";
  b.dataset.id=n.id;
  b.textContent=n.name;
  b.addEventListener("click",()=>{
    if(noiseType===n.id)stopNoise();
    else{
      stopNoise();
      playNoise(n.id);
    }
    renderNoise();
  });
  el.noiseGrid.appendChild(b);
});
el.vol.addEventListener("input",()=>{
  if(master)master.gain.value=+el.vol.value;
});

const LIGHT_THEMES={light:1,paper:1};
const THEME_LIST=[
  {id:"dark",name:"밤",c:"#0f1220"},
  {id:"light",name:"라이트",c:"#f4f5fb"},
  {id:"forest",name:"숲",c:"#0e1712"},
  {id:"sunset",name:"노을",c:"#1a1214"},
  {id:"ocean",name:"바다",c:"#08141f"},
  {id:"paper",name:"종이",c:"#f6f1e7"}
];
const ACCENTS=["","#7c9cff","#5eead4","#ffb86b","#ff6b8b","#c792ff","#9be564"];
function lumOf(hex){
  const n=parseInt(hex.slice(1),16);
  return (0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))/255;
}
function applyTheme(t){
  if(!THEME_LIST.some(x=>x.id===t))t="dark";
  const h=document.documentElement;
  h.dataset.theme=t;
  h.dataset.mode=LIGHT_THEMES[t]?"light":"dark";
  if(store.accent){
    h.style.setProperty("--accent",store.accent);
    h.style.setProperty("--on",lumOf(store.accent)>0.55?"#0b1030":"#ffffff");
  }else{
    h.style.removeProperty("--accent");
    h.style.removeProperty("--on");
  }
  renderThemeUi();
}
function renderThemeUi(){
  const cur=document.documentElement.dataset.theme;
  el.themeGrid.textContent="";
  THEME_LIST.forEach(t=>{
    const b=document.createElement("button");
    b.type="button";
    b.className="tsw"+(cur===t.id?" on":"");
    b.style.setProperty("--c",t.c);
    b.style.color=lumOf(t.c)>0.55?"#1d2033":"#e8ebf7";
    b.textContent=t.name;
    b.addEventListener("click",()=>{
      store.theme=t.id;
      save();
      applyTheme(t.id);
    });
    el.themeGrid.appendChild(b);
  });
  el.accentGrid.textContent="";
  ACCENTS.forEach(a=>{
    const b=document.createElement("button");
    b.type="button";
    if(a){
      b.className="asw"+(store.accent===a?" on":"");
      b.style.setProperty("--c",a);
      b.setAttribute("aria-label","강조 색상");
    }else{
      b.className="asw def"+(!store.accent?" on":"");
      b.textContent="기본";
    }
    b.addEventListener("click",()=>{
      store.accent=a;
      save();
      applyTheme(cur);
    });
    el.accentGrid.appendChild(b);
  });
}

function rr(g,x,y,w,h,r){
  r=Math.min(r,h/2,w/2);
  g.beginPath();
  g.moveTo(x+r,y);
  g.arcTo(x+w,y,x+w,y+h,r);
  g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r);
  g.arcTo(x,y,x+w,y,r);
  g.closePath();
  g.fill();
}
function drawDuration(g,sec,x,y,th){
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);
  const parts=h>0?[[h,"시간"],[m,"분"]]:[[m,"분"]];
  let px=x;
  for(const p of parts){
    const num=String(p[0]);
    g.font="800 180px "+FONT;
    g.fillStyle=th.text;
    g.fillText(num,px,y);
    px+=g.measureText(num).width+10;
    g.font="600 56px "+FONT;
    g.fillStyle=th.sub;
    g.fillText(p[1],px,y);
    px+=g.measureText(p[1]).width+36;
  }
}
function drawTag(g,th){
  if(!store.cardTag)return;
  g.textAlign="center";
  g.fillStyle=th.sub;
  g.font="600 30px "+FONT;
  g.fillText(store.cardTag,540,1052);
  g.textAlign="left";
}
el.cardTag.addEventListener("input",()=>{
  store.cardTag=el.cardTag.value.trim();
  save();
  drawCard();
});
function periodKeys(mode){
  const keys=[];
  const d=parseKey(curKey);
  if(mode==="week"){
    let k=shiftKey(curKey,-((d.getDay()+6)%7));
    for(let i=0;i<7;i++){
      keys.push(k);
      k=shiftKey(k,1);
    }
  }else{
    const n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    for(let i=1;i<=n;i++)keys.push(d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(i));
  }
  return keys;
}
function drawPeriodCard(){
  const g=cx,th=THEMES[cardTheme];
  paintBg(th);
  const week=cardPeriod==="week";
  const keys=periodKeys(cardPeriod);
  const per={};
  let total=0;
  keys.forEach(k=>{
    const day=store.log[k];
    if(!day)return;
    for(const id in day){
      per[id]=(per[id]||0)+day[id];
      total+=day[id];
    }
  });
  const ids=Object.keys(per).filter(id=>per[id]>0).sort((a,b)=>per[b]-per[a]);
  const d=parseKey(curKey);
  g.textBaseline="alphabetic";
  g.textAlign="left";
  g.fillStyle=th.sub;
  g.font="600 38px "+FONT;
  g.fillText(week?"이번 주":d.getFullYear()+". "+(d.getMonth()+1)+"월",90,150);
  g.textAlign="right";
  g.font="700 30px "+FONT;
  g.fillText("STUDY HUB",990,150);
  drawLv(g,th);
  g.textAlign="left";
  g.fillStyle=th.text;
  g.font="700 54px "+FONT;
  g.fillText(week?"주간 공부":"월간 공부",90,235);
  drawDuration(g,total,90,430,th);
  const secs=keys.map(k=>daySec(k));
  const mx=Math.max(1,...secs);
  if(week){
    const top=ids.slice(0,3);
    let lx=90;
    g.font="600 28px "+FONT;
    top.forEach(id=>{
      const sj=subjOf(id);
      g.fillStyle=colorOf(sj);
      g.fillRect(lx,478,22,22);
      g.fillStyle=th.sub;
      g.fillText(sj.name,lx+32,498);
      lx+=32+g.measureText(sj.name).width+40;
    });
    const base=860,ch=280,bw=90,gap=45;
    keys.forEach((k,i)=>{
      const x=90+i*(bw+gap);
      const day=store.log[k]||{};
      let y=base;
      top.forEach(id=>{
        const v=day[id]||0;
        if(v<=0)return;
        const h=ch*v/mx;
        g.fillStyle=colorOf(subjOf(id));
        g.fillRect(x,y-h,bw,h);
        y-=h;
      });
      const rest=secs[i]-top.reduce((s,id)=>s+(day[id]||0),0);
      if(rest>0){
        const h=ch*rest/mx;
        g.fillStyle="rgba(128,128,128,.5)";
        g.fillRect(x,y-h,bw,h);
      }
      if(secs[i]<=0){
        g.fillStyle="rgba(128,128,128,.3)";
        g.fillRect(x,base-4,bw,4);
      }
      g.fillStyle=th.sub;
      g.textAlign="center";
      g.font="600 30px "+FONT;
      g.fillText(DAYS[parseKey(k).getDay()],x+bw/2,base+42);
    });
    g.textAlign="left";
  }else{
    const first=(parseKey(keys[0]).getDay()+6)%7;
    const cell=56,gp=6;
    keys.forEach((k,i)=>{
      const n=first+i;
      const x=90+(n%7)*(cell+gp);
      const y=500+Math.floor(n/7)*(cell+gp);
      g.fillStyle="rgba(128,128,128,.2)";
      rr(g,x,y,cell,cell,10);
      if(secs[i]>0){
        g.globalAlpha=0.2+0.8*secs[i]/mx;
        g.fillStyle=th.text;
        rr(g,x,y,cell,cell,10);
        g.globalAlpha=1;
      }
    });
    let y=540;
    ids.slice(0,5).forEach(id=>{
      const sj=subjOf(id);
      g.textAlign="left";
      g.fillStyle=colorOf(sj);
      g.fillRect(580,y-26,10,34);
      g.fillStyle=th.text;
      g.font="700 34px "+FONT;
      g.fillText(sj.name,606,y);
      g.textAlign="right";
      g.fillStyle=th.sub;
      g.font="600 30px "+FONT;
      g.fillText(fmtHM(per[id]),990,y);
      y+=76;
    });
    g.textAlign="left";
  }
  g.fillStyle="rgba(128,128,128,.35)";
  g.fillRect(90,935,900,2);
  const nd=nearestDday();
  g.fillStyle=th.text;
  g.font="700 42px "+FONT;
  g.fillText(nd?ddLabel(nd.diff)+"  "+nd.name:"",90,1000);
  g.textAlign="right";
  g.fillText("🔥 "+streak()+"일 연속",990,1000);
  g.textAlign="left";
  drawTag(g,th);
}
const FMT={sq:1080,po:1350,st:1920};
const QUOTES=["오늘도 한 걸음","조금씩, 꾸준히","나는 나의 속도로","오늘의 나에게 박수","작은 습관이 큰 변화","지금 이 순간에 집중","어제보다 한 뼘 더","끝까지 가는 사람이 이긴다"];
const MONO='"Courier New","Noto Sans KR",monospace';
const HAND='"Nanum Pen Script","Gaegu","Segoe Script","Comic Sans MS",'+"cursive";
function quoteOf(){
  if(store.cardQuote)return store.cardQuote;
  let h=0;
  for(let i=0;i<curKey.length;i++)h=(h*31+curKey.charCodeAt(i))>>>0;
  return QUOTES[h%QUOTES.length];
}
function drawReceiptCard(){
  const g=cx,th=THEMES[cardTheme];
  paintBg(th);
  const day=store.log[curKey]||{};
  const ids=Object.keys(day).filter(id=>day[id]>0).sort((a,b)=>day[b]-day[a]);
  const total=ids.reduce((s,id)=>s+day[id],0);
  const li=levelInfo(totalXp());
  const d=parseKey(curKey);
  const px=230,pw=620,top=70,bot=1005,ink="#2b2b2b";
  g.save();
  g.shadowColor="rgba(0,0,0,.3)";
  g.shadowBlur=36;
  g.shadowOffsetY=14;
  g.fillStyle="#fffdf6";
  g.beginPath();
  g.moveTo(px,top);
  for(let x=px;x<px+pw;x+=20){
    g.lineTo(x+10,top-12);
    g.lineTo(x+20,top);
  }
  g.lineTo(px+pw,bot);
  for(let x=px+pw;x>px;x-=20){
    g.lineTo(x-10,bot+12);
    g.lineTo(x-20,bot);
  }
  g.closePath();
  g.fill();
  g.restore();
  const dash=y=>{
    g.save();
    g.strokeStyle="#b9b4a6";
    g.lineWidth=2;
    g.setLineDash([10,8]);
    g.beginPath();
    g.moveTo(px+30,y);
    g.lineTo(px+pw-30,y);
    g.stroke();
    g.restore();
  };
  g.textAlign="center";
  g.fillStyle=ink;
  g.font="800 48px "+MONO;
  g.fillText("STUDY HUB",540,160);
  g.font="600 28px "+MONO;
  g.fillText("공부 영수증",540,205);
  g.fillStyle="#7a7a7a";
  g.font="500 26px "+MONO;
  g.fillText(d.getFullYear()+"."+pad(d.getMonth()+1)+"."+pad(d.getDate())+" ("+DAYS[d.getDay()]+") "+hhmm(Date.now()),540,246);
  dash(280);
  const n=Math.max(1,Math.min(6,ids.length));
  const row=(l,r,y,f,c)=>{
    g.fillStyle=c||ink;
    g.font=f;
    g.textAlign="left";
    g.fillText(l,px+40,y);
    g.textAlign="right";
    g.fillText(r,px+pw-40,y);
  };
  if(!ids.length){
    g.textAlign="center";
    g.fillStyle="#7a7a7a";
    g.font="600 30px "+MONO;
    g.fillText("기록 없음",540,335);
  }
  ids.slice(0,6).forEach((id,i)=>row(subjOf(id).name,fmtHM(day[id]),335+i*54,"700 32px "+MONO));
  const ry=335+n*54;
  dash(ry-14);
  row("합 계",fmtHM(total),ry+42,"800 40px "+MONO);
  let y=ry+96;
  row("연속 공부",streak()+"일",y,"600 28px "+MONO,"#555");
  y+=44;
  row("레벨","Lv."+li.lv+" "+li.title,y,"600 28px "+MONO,"#555");
  if(store.goal>0){
    y+=44;
    row("목표 달성",Math.min(100,Math.floor(total/(store.goal*60)*100))+"%",y,"600 28px "+MONO,"#555");
  }
  dash(y+24);
  let seed=(total+li.lv*7+1)>>>0;
  const bx=px+60,bw=pw-120,by=y+44;
  let x=bx;
  g.fillStyle=ink;
  for(;;){
    seed=(seed*1103515245+12345)&0x7fffffff;
    const w=2+(seed%4)*2;
    if(x+w>bx+bw)break;
    g.fillRect(x,by,w,56);
    x+=w+2+((seed>>8)%4)*2;
  }
  g.textAlign="center";
  g.fillStyle="#7a7a7a";
  g.font="600 24px "+MONO;
  g.fillText("THANK YOU · "+quoteOf(),540,by+92);
  g.textAlign="left";
  drawTag(g,th);
}
function drawPolaroidCard(){
  const g=cx,th=THEMES[cardTheme];
  paintBg(th);
  const total=daySec(curKey);
  const li=levelInfo(totalXp());
  const d=parseKey(curKey);
  const ink="#3b3552";
  g.save();
  g.translate(540,540);
  g.rotate(-0.04);
  g.translate(-540,-540);
  g.shadowColor="rgba(0,0,0,.35)";
  g.shadowBlur=44;
  g.shadowOffsetY=22;
  g.fillStyle="#fffefb";
  rr(g,170,90,740,880,10);
  g.shadowColor="transparent";
  g.shadowBlur=0;
  g.shadowOffsetY=0;
  const gr=g.createLinearGradient(210,130,870,770);
  gr.addColorStop(0,"#cde7ff");
  gr.addColorStop(1,"#ffd6e8");
  g.fillStyle=gr;
  rr(g,210,130,660,640,6);
  g.save();
  g.beginPath();
  g.rect(210,130,660,640);
  g.clip();
  g.fillStyle="#a8dfae";
  g.beginPath();
  g.ellipse(540,860,470,180,0,0,Math.PI*2);
  g.fill();
  g.restore();
  g.textAlign="center";
  g.fillStyle=ink;
  g.font="800 80px "+FONT;
  g.fillText(fmtHM(total),540,240);
  g.font="280px "+FONT;
  g.fillText(plantOf(total),540,580);
  g.font="56px "+FONT;
  g.fillText("✨",290,330);
  g.fillText("✨",800,420);
  g.fillStyle=ink;
  g.font="700 30px "+FONT;
  g.textAlign="right";
  g.fillText("Lv."+li.lv+" "+li.title,845,742);
  g.textAlign="center";
  g.fillStyle="#9a96a8";
  g.font="600 32px "+FONT;
  g.fillText(d.getFullYear()+". "+(d.getMonth()+1)+". "+d.getDate()+" ("+DAYS[d.getDay()]+")",540,842);
  const q=quoteOf();
  let fs=54;
  g.font="700 "+fs+"px "+HAND+","+FONT;
  while(g.measureText(q).width>640&&fs>30){
    fs-=2;
    g.font="700 "+fs+"px "+HAND+","+FONT;
  }
  g.fillStyle=ink;
  g.fillText(q,540,920);
  g.fillStyle="rgba(255,226,140,.88)";
  g.save();
  g.translate(250,100);
  g.rotate(-0.5);
  g.fillRect(-65,-20,130,40);
  g.restore();
  g.save();
  g.translate(830,100);
  g.rotate(0.5);
  g.fillRect(-65,-20,130,40);
  g.restore();
  g.restore();
  g.textAlign="left";
  drawTag(g,th);
}
let cardH=1080;
function drawCard(){
  const f=FMT[store.cardFmt]?store.cardFmt:"sq";
  cardH=FMT[f];
  if(el.cardCanvas.height!==cardH)el.cardCanvas.height=cardH;
  el.cardCanvas.dataset.f=f;
  cx.setTransform(1,0,0,1,0,(cardH-1080)/2);
  drawCardBody();
  if(f==="st"){
    const g=cx,th=THEMES[cardTheme];
    const s0=daySec(curKey);
    g.textAlign="center";
    g.fillStyle=th.sub;
    g.font="800 60px "+FONT;
    g.fillText("STUDY HUB",540,-170);
    g.fillStyle=th.text;
    g.font="200px "+FONT;
    g.fillText(plantOf(s0>0?s0:18000),540,1360);
    g.textAlign="left";
  }
  cx.setTransform(1,0,0,1,0,0);
}
function buildCaption(){
  const li=levelInfo(totalXp());
  const tags=["#공부인증","#스터디그램","#공스타그램","#스터디허브"];
  let head="";
  const lines=[];
  if(cardPeriod==="week"||cardPeriod==="month"){
    const keys=periodKeys(cardPeriod);
    let sec=0,days=0;
    keys.forEach(k=>{
      const v=daySec(k);
      sec+=v;
      if(v>0)days++;
    });
    head=cardPeriod==="week"?"📚 이번 주 공부 인증":"📚 "+(parseKey(curKey).getMonth()+1)+"월 공부 인증";
    lines.push("⏱️ 총 "+fmtHM(sec),"📆 공부한 날 "+days+"일");
    tags.push(cardPeriod==="week"?"#주간공부":"#월간공부");
  }else if(cardPeriod==="garden"){
    const mo=monthOf(gardenOff);
    head="🌿 "+(mo.m+1)+"월 나의 공부 정원";
    lines.push("🌳 "+mo.trees+"그루 (하루 1시간 이상)","⏱️ 총 "+fmtHM(mo.total));
    tags.push("#공부정원");
  }else if(cardPeriod==="chal"&&store.challenge){
    const ci=chalInfo();
    head="🔥 "+ci.c.days+"일 공부 챌린지 "+(ci.ended?"결과":"Day "+ci.day);
    lines.push("하루 "+fmtMin(ci.c.min)+" 이상","✅ 성공 "+ci.ok+" / "+ci.c.days+"일");
    tags.push("#공부챌린지");
  }else if(cardPeriod==="level"){
    head="🎉 LEVEL UP! Lv."+li.lv+" "+li.title;
    lines.push("지금까지 총 "+fmtHM(totalSec())+" 공부했어요");
  }else{
    head="📚 오늘의 공부 인증";
    lines.push("⏱️ "+fmtHM(daySec(curKey)),"🔥 "+streak()+"일 연속");
    const nd=nearestDday();
    if(nd)lines.push("📅 "+ddLabel(nd.diff)+" "+nd.name);
  }
  if(cardPeriod!=="level")lines.push("🌱 Lv."+li.lv+" "+li.title);
  return head+"\n"+lines.join("\n")+(store.cardQuote?"\n\n“"+store.cardQuote+"”":"")+(store.cardTag?"\n\n"+store.cardTag:"")+"\n\n"+tags.join(" ");
}
async function copyCaption(){
  const t=buildCaption();
  try{
    await navigator.clipboard.writeText(t);
  }catch(e){
    const ta=document.createElement("textarea");
    ta.value=t;
    ta.style.position="fixed";
    ta.style.opacity="0";
    document.body.appendChild(ta);
    ta.select();
    let ok=false;
    try{ok=document.execCommand("copy");}catch(x){}
    ta.remove();
    if(!ok){
      toast("복사하지 못했어요. 브라우저 권한을 확인해 주세요",3000);
      return;
    }
  }
  toast("인증글을 복사했어요. 인스타에 붙여넣기 하세요",2800);
}
function drawCardBody(){
  if(cardPeriod==="garden"){
    drawGardenCard();
    return;
  }
  if(cardPeriod==="chal"){
    drawChalCard();
    return;
  }
  if(cardPeriod==="level"){
    drawLevelCard();
    return;
  }
  if(cardPeriod!=="day"){
    drawPeriodCard();
    return;
  }
  if(store.cardStyle==="receipt"){
    drawReceiptCard();
    return;
  }
  if(store.cardStyle==="polaroid"){
    drawPolaroidCard();
    return;
  }
  const g=cx,th=THEMES[cardTheme];
  paintBg(th);
  const d=parseKey(curKey);
  const day=store.log[curKey]||{};
  const ids=Object.keys(day).filter(id=>day[id]>0).sort((a,b)=>day[b]-day[a]);
  const total=ids.reduce((s,id)=>s+day[id],0);
  g.textBaseline="alphabetic";
  g.textAlign="left";
  g.fillStyle=th.sub;
  g.font="600 38px "+FONT;
  g.fillText(d.getFullYear()+". "+(d.getMonth()+1)+". "+d.getDate()+" ("+DAYS[d.getDay()]+")",90,150);
  g.textAlign="right";
  g.font="700 30px "+FONT;
  g.fillText("STUDY HUB",990,150);
  drawLv(g,th);
  g.textAlign="left";
  g.fillStyle=th.text;
  g.font="700 54px "+FONT;
  g.fillText("오늘의 공부",90,235);
  drawDuration(g,total,90,430,th);
  g.textAlign="right";
  g.font="130px "+FONT;
  g.fillText(plantOf(total),990,430);
  g.textAlign="left";
  if(!ids.length){
    g.fillStyle=th.sub;
    g.font="600 40px "+FONT;
    g.fillText("아직 기록이 없어요",90,570);
  }
  let y=560;
  ids.slice(0,4).forEach(id=>{
    const sj=subjOf(id);
    g.textAlign="left";
    g.fillStyle=th.text;
    g.font="700 40px "+FONT;
    g.fillText(sj.name,90,y);
    g.textAlign="right";
    g.fillStyle=th.sub;
    g.font="600 36px "+FONT;
    g.fillText(fmtHM(day[id]),990,y);
    g.fillStyle="rgba(128,128,128,.25)";
    rr(g,90,y+18,900,16,8);
    g.fillStyle=colorOf(sj);
    rr(g,90,y+18,Math.max(16,900*day[id]/total),16,8);
    y+=90;
  });
  if(store.cardQuote){
    g.textAlign="left";
    g.fillStyle=th.text;
    g.font="600 38px "+FONT;
    g.fillText("“"+store.cardQuote+"”",90,895);
  }
  g.fillStyle="rgba(128,128,128,.35)";
  g.fillRect(90,935,900,2);
  const nd=nearestDday();
  g.textAlign="left";
  g.fillStyle=th.text;
  g.font="700 42px "+FONT;
  g.fillText(nd?ddLabel(nd.diff)+"  "+nd.name:"",90,1000);
  g.textAlign="right";
  g.fillText("🔥 "+streak()+"일 연속",990,1000);
  g.textAlign="left";
  drawTag(g,th);
}
function cardName(){return "study-"+(cardPeriod==="day"?"":cardPeriod+"-")+curKey+".png";}
function downloadCard(){
  el.cardCanvas.toBlob(b=>{
    if(!b)return;
    const a=document.createElement("a");
    a.href=URL.createObjectURL(b);
    a.download=cardName();
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  },"image/png");
}
function shareCard(){
  el.cardCanvas.toBlob(b=>{
    if(!b)return;
    const f=new File([b],cardName(),{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      navigator.share({files:[f],text:buildCaption()}).catch(()=>{});
    }else{
      downloadCard();
      copyCaption();
    }
  },"image/png");
}
THEMES.forEach((th,i)=>{
  const b=document.createElement("button");
  b.type="button";
  b.textContent=th.name;
  if(i===cardTheme)b.classList.add("on");
  b.addEventListener("click",()=>{
    cardTheme=i;
    [...el.cardThemes.children].forEach((x,j)=>x.classList.toggle("on",j===i));
    drawCard();
  });
  el.cardThemes.appendChild(b);
});
el.toolsGrid.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  const t=b.dataset.tool;
  if(t==="garden"){
    openGarden();
  }else if(t==="tt"){
    renderTT();
    openModal(el.ttModal);
  }else if(t==="calc"){
    renderCalc();
    openModal(el.calcModal);
  }else if(t==="cd"){
    renderCd();
    openModal(el.cdModal);
  }else if(t==="sw"){
    renderSw();
    openModal(el.swModal);
  }else if(t==="dict"){
    openModal(el.dictModal);
  }else if(t==="card"){
    openCard();
  }else if(t==="quick"){
    openQuick();
  }else if(t==="help"){
    openIntro();
  }
});
el.saveBtn.addEventListener("click",downloadCard);
el.shareBtn.addEventListener("click",shareCard);

function syncAll(){
  applyTheme(store.theme||document.documentElement.dataset.theme||"dark");
  planKey=curKey;
  statKey=curKey;
  renderTab();
}
el.exportBtn.addEventListener("click",()=>{
  store.lastBackup=Date.now();
  save();
  const blob=new Blob([JSON.stringify(store)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="studyhub-save-"+curKey+".json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  renderLastBk();
  el.dataMsg.textContent="저장했어요";
});
el.importBtn.addEventListener("click",()=>el.importFile.click());
el.importFile.addEventListener("change",async()=>{
  const f=el.importFile.files[0];
  el.importFile.value="";
  if(!f)return;
  try{
    const data=JSON.parse(await f.text());
    if(!data||!data.log||typeof data.log!=="object"||!Array.isArray(data.subjects)||!data.subjects.length)throw new Error("invalid");
    if(!confirm("현재 기록을 불러온 파일 내용으로 덮어쓸까요?"))return;
    stopSubject(true);
    const next=typeof data.subjects[0]==="string"?migrate(data):Object.assign(freshStore(),data);
    for(const k in store)delete store[k];
    Object.assign(store,next);
    store.run=null;
    save();
    syncAll();
    el.dataMsg.textContent="불러왔어요";
  }catch(e){
    el.dataMsg.textContent="올바른 저장 파일이 아니에요";
  }
});

function renderMini(){
  if((store.homeMode||"card")!=="plan")return;
  el.miniBar.textContent="";
  const base=dayStart(curKey);
  const frag=document.createDocumentFragment();
  (store.records[curKey]||[]).forEach(r=>{
    const seg=document.createElement("div");
    seg.className="mseg";
    seg.style.setProperty("--c",colorOf(subjOf(r.s)));
    seg.style.left=((r.a-base)/864e5*100)+"%";
    seg.style.width=Math.max(.3,(r.b-r.a)/864e5*100)+"%";
    frag.appendChild(seg);
  });
  el.miniBar.appendChild(frag);
}
function renderHomeUi(){
  const m=store.homeMode||"card";
  [...el.homeSeg.children].forEach(b=>b.classList.toggle("on",b.dataset.m===m));
}
el.homeSeg.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  store.homeMode=b.dataset.m;
  save();
  renderHomeUi();
});
el.goalSel.addEventListener("change",()=>{
  store.goal=+el.goalSel.value;
  save();
});

const TT_DAYS=["월","화","수","목","금"];
let cellKey="";
let cellColor=-1;
for(let n=4;n<=10;n++){
  const o=document.createElement("option");
  o.value=String(n);
  o.textContent=n+"교시";
  el.ttPeriods.appendChild(o);
}
function renderTT(){
  const tt=store.timetable;
  el.ttPeriods.value=String(tt.periods);
  el.ttGrid.textContent="";
  const frag=document.createDocumentFragment();
  const dow=parseKey(curKey).getDay()-1;
  frag.appendChild(document.createElement("div"));
  TT_DAYS.forEach((d,i)=>{
    const h=document.createElement("div");
    h.className="tth"+(i===dow?" today":"");
    h.textContent=d;
    frag.appendChild(h);
  });
  for(let p=1;p<=tt.periods;p++){
    const pl=document.createElement("div");
    pl.className="ttp";
    pl.textContent=String(p);
    frag.appendChild(pl);
    for(let d=0;d<5;d++){
      const k=d+"-"+p;
      const c=tt.cells[k];
      const cell=document.createElement("div");
      cell.className="tc";
      if(c&&c.t){
        cell.textContent=c.t;
        if(c.c>=0){
          cell.classList.add("set");
          cell.style.setProperty("--c",PALETTE[c.c%PALETTE.length]);
        }
      }
      cell.addEventListener("click",()=>openCell(k));
      frag.appendChild(cell);
    }
  }
  el.ttGrid.appendChild(frag);
}
function renderCellColors(){
  el.cellColors.textContent="";
  [-1].concat(PALETTE.map((c,i)=>i)).forEach(i=>{
    const b=document.createElement("button");
    b.type="button";
    b.style.setProperty("--c",i<0?"var(--panel2)":PALETTE[i]);
    b.className=i===cellColor?"on":"";
    if(i<0)b.textContent="–";
    b.addEventListener("click",()=>{
      cellColor=i;
      renderCellColors();
    });
    el.cellColors.appendChild(b);
  });
}
function openCell(k){
  cellKey=k;
  const c=store.timetable.cells[k];
  const p=k.split("-");
  el.cellTitle.textContent=TT_DAYS[+p[0]]+"요일 "+p[1]+"교시";
  el.cellText.value=c?c.t:"";
  cellColor=c?c.c:-1;
  renderCellColors();
  openModal(el.ttCellModal);
}
el.cellForm.addEventListener("submit",e=>{
  e.preventDefault();
  const text=el.cellText.value.trim();
  const cells=store.timetable.cells;
  if(!text){
    delete cells[cellKey];
  }else{
    let c=cellColor;
    if(c<0){
      const s=store.subjects.find(x=>x.name===text);
      if(s)c=s.color;
    }
    cells[cellKey]={t:text,c};
  }
  save();
  el.ttCellModal.classList.remove("on");
  renderTT();
});
el.cellDel.addEventListener("click",()=>{
  delete store.timetable.cells[cellKey];
  save();
  el.ttCellModal.classList.remove("on");
  renderTT();
});
el.ttPeriods.addEventListener("change",()=>{
  store.timetable.periods=+el.ttPeriods.value;
  save();
  renderTT();
});

const CALC_KEYS=[["AC","fn"],["±","fn"],["%","fn"],["÷","op"],["7"],["8"],["9"],["×","op"],["4"],["5"],["6"],["−","op"],["1"],["2"],["3"],["+","op"],["0"],["."],["⌫","fn"],["=","op"]];
const C={cur:"0",acc:null,op:null,fresh:true};
function fmtNum(n){
  return isFinite(n)?String(parseFloat(n.toPrecision(12))):"오류";
}
function applyOp(a,op,b){
  if(op==="+")return a+b;
  if(op==="−")return a-b;
  if(op==="×")return a*b;
  return b===0?NaN:a/b;
}
function calcError(){
  C.cur="오류";
  C.acc=null;
  C.op=null;
  C.fresh=true;
}
function calcPress(k){
  if(k==="AC"){
    C.cur="0";
    C.acc=null;
    C.op=null;
    C.fresh=true;
    return;
  }
  if(C.cur==="오류")return;
  if(k>="0"&&k<="9"&&k.length===1){
    if(C.fresh){
      C.cur=k;
      C.fresh=false;
    }else{
      C.cur=C.cur==="0"?k:C.cur+k;
    }
  }else if(k==="."){
    if(C.fresh){
      C.cur="0.";
      C.fresh=false;
    }else if(!C.cur.includes(".")){
      C.cur+=".";
    }
  }else if(k==="⌫"){
    if(!C.fresh){
      C.cur=C.cur.length>1?C.cur.slice(0,-1):"0";
      if(C.cur==="-")C.cur="0";
    }
  }else if(k==="±"){
    if(C.cur!=="0")C.cur=C.cur.startsWith("-")?C.cur.slice(1):"-"+C.cur;
  }else if(k==="%"){
    C.cur=fmtNum(parseFloat(C.cur)/100);
    C.fresh=true;
  }else if(k==="="){
    if(C.op===null)return;
    const r=applyOp(C.acc,C.op,parseFloat(C.cur));
    if(!isFinite(r)){
      calcError();
      return;
    }
    C.cur=fmtNum(r);
    C.acc=null;
    C.op=null;
    C.fresh=true;
  }else{
    const v=parseFloat(C.cur);
    if(C.op!==null&&!C.fresh){
      const r=applyOp(C.acc,C.op,v);
      if(!isFinite(r)){
        calcError();
        return;
      }
      C.acc=r;
      C.cur=fmtNum(r);
    }else if(C.op===null){
      C.acc=v;
    }
    C.op=k;
    C.fresh=true;
  }
}
function renderCalc(){
  el.calcDisp.textContent=C.cur;
  el.calcDisp.style.fontSize=C.cur.length>12?"1.3rem":C.cur.length>9?"1.6rem":"2rem";
  el.calcExpr.textContent=C.acc!==null&&C.op!==null?fmtNum(C.acc)+" "+C.op:"";
}
CALC_KEYS.forEach(k=>{
  const b=document.createElement("button");
  b.type="button";
  b.textContent=k[0];
  if(k[1])b.className=k[1];
  b.addEventListener("click",()=>{
    calcPress(k[0]);
    renderCalc();
  });
  el.calcKeys.appendChild(b);
});

function beep(){
  if(navigator.vibrate)navigator.vibrate([200,100,200]);
  const c=getCtx();
  if(!c)return;
  const t=c.currentTime;
  for(let i=0;i<3;i++){
    const o=c.createOscillator(),g=c.createGain();
    const s=t+i*0.3;
    o.frequency.value=880;
    g.gain.setValueAtTime(0,s);
    g.gain.linearRampToValueAtTime(0.25,s+0.02);
    g.gain.linearRampToValueAtTime(0,s+0.22);
    o.connect(g);
    g.connect(c.destination);
    o.start(s);
    o.stop(s+0.25);
  }
}
const CD={total:600,remain:600,running:false,end:0,id:0};
function mmss(sec){
  const s=Math.ceil(sec);
  return pad(Math.floor(s/60))+":"+pad(s%60);
}
function renderCd(){
  el.cdClock.textContent=mmss(CD.remain);
  el.cdStart.textContent=CD.running?"일시정지":"시작";
}
function cdFinish(){
  clearInterval(CD.id);
  CD.running=false;
  CD.remain=0;
  renderCd();
  beep();
  toast("타이머가 끝났어요");
  try{
    if("Notification" in window&&Notification.permission==="granted")new Notification("STUDY HUB",{body:"타이머가 끝났어요"});
  }catch(e){}
}
function cdTick(){
  CD.remain=Math.max(0,(CD.end-Date.now())/1000);
  if(CD.remain<=0)cdFinish();
  else renderCd();
}
function cdSet(min){
  clearInterval(CD.id);
  CD.running=false;
  CD.total=min*60;
  CD.remain=CD.total;
  renderCd();
}
[5,10,25,50].forEach(m=>{
  const b=document.createElement("button");
  b.type="button";
  b.textContent=m+"분";
  b.addEventListener("click",()=>{
    el.cdMin.value="";
    cdSet(m);
  });
  el.cdPresets.appendChild(b);
});
el.cdMin.addEventListener("change",()=>{
  let v=Math.round(+el.cdMin.value);
  if(!(v>=1))v=1;
  if(v>600)v=600;
  el.cdMin.value=v;
  cdSet(v);
});
el.cdStart.addEventListener("click",()=>{
  if(CD.running){
    clearInterval(CD.id);
    CD.running=false;
    CD.remain=Math.max(0,(CD.end-Date.now())/1000);
    renderCd();
    return;
  }
  if(CD.remain<=0)CD.remain=CD.total;
  if(CD.remain<=0){
    toast("시간을 정해 주세요");
    return;
  }
  getCtx();
  try{
    if("Notification" in window&&Notification.permission==="default")Notification.requestPermission();
  }catch(e){}
  CD.end=Date.now()+CD.remain*1000;
  CD.running=true;
  CD.id=setInterval(cdTick,250);
  renderCd();
});
el.cdReset.addEventListener("click",()=>cdSet(CD.total/60));

const SW={running:false,base:0,t0:0,id:0,laps:[]};
function swMs(){
  return SW.base+(SW.running?Date.now()-SW.t0:0);
}
function fmtSw(ms){
  const t=Math.floor(ms/100);
  return pad(Math.floor(t/600))+":"+pad(Math.floor(t/10)%60)+"."+(t%10);
}
function renderSw(){
  el.swClock.textContent=fmtSw(swMs());
  el.swStart.textContent=SW.running?"정지":"시작";
  el.swLaps.textContent="";
  const frag=document.createDocumentFragment();
  for(let i=SW.laps.length-1;i>=0;i--){
    const l=SW.laps[i];
    const row=document.createElement("div");
    row.className="lap";
    const a=document.createElement("span");
    a.textContent="랩 "+(i+1)+" · "+fmtSw(l.split);
    const b=document.createElement("span");
    b.textContent=fmtSw(l.total);
    row.append(a,b);
    frag.appendChild(row);
  }
  el.swLaps.appendChild(frag);
}
function swTick(){
  el.swClock.textContent=fmtSw(swMs());
}
el.swStart.addEventListener("click",()=>{
  if(SW.running){
    SW.base=swMs();
    SW.running=false;
    clearInterval(SW.id);
  }else{
    SW.t0=Date.now();
    SW.running=true;
    SW.id=setInterval(swTick,100);
  }
  renderSw();
});
el.swLap.addEventListener("click",()=>{
  if(!SW.running)return;
  const total=swMs();
  const prev=SW.laps.length?SW.laps[SW.laps.length-1].total:0;
  SW.laps.push({total,split:total-prev});
  renderSw();
});
el.swReset.addEventListener("click",()=>{
  clearInterval(SW.id);
  SW.running=false;
  SW.base=0;
  SW.laps=[];
  renderSw();
});

function openDict(url){
  const q=el.dictQ.value.trim();
  if(!q){
    toast("단어를 입력해 주세요");
    return;
  }
  window.open(url+encodeURIComponent(q+" 뜻"),"_blank","noopener");
}
el.dictNaver.addEventListener("click",()=>openDict("https://search.naver.com/search.naver?query="));
el.dictGoogle.addEventListener("click",()=>openDict("https://www.google.com/search?q="));

el.capBtn.addEventListener("click",copyCaption);
el.cardFmt.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  store.cardFmt=b.dataset.f;
  save();
  syncFmt();
  drawCard();
});
function syncFmt(){
  const f=FMT[store.cardFmt]?store.cardFmt:"sq";
  [...el.cardFmt.children].forEach(x=>x.classList.toggle("on",x.dataset.f===f));
}
el.cardPeriod.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  cardPeriod=b.dataset.p;
  [...el.cardPeriod.children].forEach(x=>x.classList.toggle("on",x===b));
  syncStyle();
  drawCard();
});
el.cardStyle.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  store.cardStyle=b.dataset.s;
  save();
  syncStyle();
  drawCard();
});
el.cardQuote.addEventListener("input",()=>{
  store.cardQuote=el.cardQuote.value.trim();
  save();
  drawCard();
});
el.quoteDice.addEventListener("click",()=>{
  let q=QUOTES[Math.floor(Math.random()*QUOTES.length)];
  if(q===store.cardQuote)q=QUOTES[(QUOTES.indexOf(q)+1)%QUOTES.length];
  store.cardQuote=q;
  el.cardQuote.value=q;
  save();
  drawCard();
});
function syncStyle(){
  const st=store.cardStyle==="receipt"||store.cardStyle==="polaroid"?store.cardStyle:"basic";
  [...el.cardStyle.children].forEach(x=>x.classList.toggle("on",x.dataset.s===st));
  el.cardStyle.style.display=cardPeriod==="day"?"":"none";
}
el.pomoSel.addEventListener("change",()=>{
  store.pomo=+el.pomoSel.value;
  save();
  if(store.pomo>0)getCtx();
});

const BADGES=[
  {n:"첫 기록",i:"🌱",f:s=>s.total>0},
  {n:"3일 연속",i:"🔥",f:s=>s.best>=3},
  {n:"7일 연속",i:"⚡",f:s=>s.best>=7},
  {n:"30일 연속",i:"👑",f:s=>s.best>=30},
  {n:"10시간",i:"⏱️",f:s=>s.total>=36000},
  {n:"50시간",i:"📚",f:s=>s.total>=180000},
  {n:"100시간",i:"🏆",f:s=>s.total>=360000},
  {n:"하루 5시간",i:"💪",f:s=>s.max>=18000}
];
function renderBadges(){
  const st={total:0,max:0,best:0};
  let run=0,prev="";
  Object.keys(store.log).sort().forEach(k=>{
    const v=daySec(k);
    if(v<=0)return;
    st.total+=v;
    if(v>st.max)st.max=v;
    run=prev&&shiftKey(prev,1)===k?run+1:1;
    if(run>st.best)st.best=run;
    prev=k;
  });
  el.badgeGrid.textContent="";
  const frag=document.createDocumentFragment();
  BADGES.forEach(b=>{
    const d=document.createElement("div");
    d.className="bdg"+(b.f(st)?" on":"");
    const ic=document.createElement("span");
    ic.textContent=b.i;
    d.append(ic,document.createTextNode(b.n));
    frag.appendChild(d);
  });
  el.badgeGrid.appendChild(frag);
}
function renderLastBk(){
  el.lastBk.textContent=store.lastBackup?"마지막 저장: "+labelOf(keyOf(store.lastBackup)):"아직 파일로 저장한 적이 없어요";
}
function checkBackup(){
  let days=0;
  for(const k in store.log)if(daySec(k)>0)days++;
  if(days<3)return;
  const base=store.lastBackup||store.created||Date.now();
  if(Date.now()-base>=6048e5)toast("백업한 지 일주일이 지났어요. 더보기에서 저장해 두세요",4500);
}
function pruneRecords(){
  const lim=shiftKey(curKey,-120);
  let ch=false;
  for(const k in store.records){
    if(k<lim){
      delete store.records[k];
      ch=true;
    }
  }
  for(const k in store.quests){
    if(k<lim){
      delete store.quests[k];
      ch=true;
    }
  }
  for(const k in store.wclaim){
    if(k<lim){
      delete store.wclaim[k];
      ch=true;
    }
  }
  if(ch)save();
}
document.querySelectorAll("#tab-more .box").forEach(box=>{
  const h=box.firstElementChild;
  if(!h||h.tagName!=="H3")return;
  h.classList.add("acc");
  if(!/도구|디데이/.test(h.textContent))box.classList.add("closed");
  h.addEventListener("click",()=>{
    const open=box.classList.contains("closed");
    if(open)document.querySelectorAll("#tab-more .box h3.acc").forEach(x=>x.parentElement.classList.add("closed"));
    box.classList.toggle("closed",!open);
  });
});
(function(){
  const SEL=".scroll,.slist,.tl,.sright,.sleft,.mbox,.laps";
  let box=null,sy=0,st=0,drag=false;
  document.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="mouse"||e.button!==0)return;
    if(e.target.closest("input,select,textarea,canvas"))return;
    let n=e.target.closest(SEL);
    while(n&&n.scrollHeight<=n.clientHeight+1)n=n.parentElement?n.parentElement.closest(SEL):null;
    box=n;
    sy=e.clientY;
    st=n?n.scrollTop:0;
    drag=false;
  });
  document.addEventListener("pointermove",e=>{
    if(!box)return;
    const dy=e.clientY-sy;
    if(!drag&&Math.abs(dy)>6)drag=true;
    if(drag)box.scrollTop=st-dy;
  });
  const end=()=>{
    box=null;
    setTimeout(()=>{drag=false;},0);
  };
  document.addEventListener("pointerup",end);
  document.addEventListener("pointercancel",end);
  document.addEventListener("click",e=>{
    if(drag){
      e.stopPropagation();
      e.preventDefault();
    }
  },true);
})();
let resizeT=0;
window.addEventListener("resize",()=>{
  clearTimeout(resizeT);
  resizeT=setTimeout(()=>{if(curTab==="plan")renderPlan(false);},150);
});

function awayDone(keep,cont){
  const a=away;
  away=null;
  el.awayModal.classList.remove("on");
  if(!a)return;
  if(keep){
    addSpan(a.sid,a.from,a.to);
    save();
  }
  if(cont&&!R.subj&&store.subjects.some(s=>s.id===a.sid))startSubject(a.sid);
  else renderTab();
}
el.awayKeep.addEventListener("click",()=>awayDone(true,true));
el.awaySkip.addEventListener("click",()=>awayDone(false,true));
el.awayStop.addEventListener("click",()=>awayDone(false,false));
function openQuick(){
  if(R.subj){
    toast("공부 중에는 추가할 수 없어요. 먼저 멈춰 주세요");
    return;
  }
  if(!store.subjects.length){
    toast("먼저 과목을 추가해 주세요");
    return;
  }
  fillSubjSelect(el.qSubj,null);
  openModal(el.quickModal);
}
el.quickForm.addEventListener("submit",e=>{
  e.preventDefault();
  if(R.subj||!el.qSubj.value)return;
  checkDay();
  const b=Date.now();
  const start=dayStart(curKey);
  let a=b-(+el.qMin.value)*60000;
  let clipped=false;
  if(a<start){
    a=start;
    clipped=true;
  }
  if(b-a<1000){
    toast("추가할 시간이 없어요");
    return;
  }
  const sid=el.qSubj.value;
  (store.records[curKey]||(store.records[curKey]=[])).push({id:uid(),s:sid,a,b});
  addToLog(curKey,sid,Math.round((b-a)/1000));
  save();
  closeModals();
  renderTab();
  toast(clipped?"오전 5시 이후 시간만 추가했어요":"기록을 추가했어요");
});

const INTRO=[
  {i:"⏱️",t:"과목을 눌러 시작해요",d:"홈에서 과목 카드를 누르면 공부 시간이 흐르고, 다시 누르면 멈춰요. 하루는 오전 5시에 바뀌어요."},
  {i:"🌱",t:"공부할수록 정원이 자라요",d:"오늘 공부한 만큼 식물이 자라고, 레벨과 일일 퀘스트, 챌린지로 매일 공부할 이유가 생겨요. 홈의 식물을 눌러 보세요."},
  {i:"🗓️",t:"플래너와 통계로 돌아봐요",d:"공부한 시간대가 플래너에 쌓이고, 통계에서 일·주·월 단위로 볼 수 있어요. 잊은 시간은 빠른기록으로 채울 수 있어요."},
  {i:"💾",t:"기록은 이 기기에만 저장돼요",d:"더보기에서 가끔 파일로 저장해 두세요. 인증카드로 오늘의 공부를 인스타에 공유할 수도 있어요."}
];
let introAt=0;
function renderIntro(){
  const s=INTRO[introAt];
  el.introIc.textContent=s.i;
  el.introTt.textContent=s.t;
  el.introDs.textContent=s.d;
  el.introNext.textContent=introAt===INTRO.length-1?"시작하기":"다음";
  el.introDots.textContent="";
  INTRO.forEach((x,i)=>{
    const d=document.createElement("i");
    if(i===introAt)d.className="on";
    el.introDots.appendChild(d);
  });
}
function openIntro(){
  introAt=0;
  renderIntro();
  openModal(el.introModal);
}
el.introNext.addEventListener("click",()=>{
  if(introAt>=INTRO.length-1){
    el.introModal.classList.remove("on");
    return;
  }
  introAt++;
  renderIntro();
});
el.introSkip.addEventListener("click",()=>el.introModal.classList.remove("on"));

let installEv=null;
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();
  installEv=e;
  el.installBtn.style.display="";
});
window.addEventListener("appinstalled",()=>{
  installEv=null;
  el.installBtn.style.display="none";
});
el.installBtn.addEventListener("click",async()=>{
  if(!installEv)return;
  installEv.prompt();
  try{await installEv.userChoice;}catch(x){}
  installEv=null;
  el.installBtn.style.display="none";
});
function setupPwa(){
  if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
}

let lastPlant="";
let lvQueue=null;
let lvToasted=false;
let gTab="garden";
let gardenOff=0;
let chalDays=7;
let chalMin=60;
const qSeen={};
const TITLES=[[1,"씨앗"],[3,"새싹"],[6,"풀잎"],[10,"묘목"],[15,"푸른 나무"],[22,"숲 지기"],[30,"정원 마스터"]];
const QPOOL=[
  {t:"1시간 공부하기",p:d=>d.sec/60,g:60,u:"분"},
  {t:"2시간 공부하기",p:d=>d.sec/60,g:120,u:"분"},
  {t:"3시간 공부하기",p:d=>d.sec/60,g:180,u:"분"},
  {t:"25분 이상 이어서 집중하기",p:d=>d.longest/60,g:25,u:"분"},
  {t:"50분 이상 이어서 집중하기",p:d=>d.longest/60,g:50,u:"분"},
  {t:"2과목 공부하기",p:d=>d.subjs,g:2,u:"과목"},
  {t:"3과목 공부하기",p:d=>d.subjs,g:3,u:"과목"},
  {t:"오전 8시 전에 공부 시작하기",p:d=>d.early?1:0,g:1,u:""},
  {t:"밤 9시 이후에 공부하기",p:d=>d.late?1:0,g:1,u:""},
  {t:"10분만 공부해 보기",p:d=>d.sec/60,g:10,u:"분"},
  {t:"4시간 공부하기",p:d=>d.sec/60,g:240,u:"분"},
  {t:"한 과목 1시간 이상 파고들기",p:d=>d.maxSubj/60,g:60,u:"분"},
  {t:"5분 넘게 3번 나눠 공부하기",p:d=>d.sessions,g:3,u:"번"},
  {t:"오전 6시 전에 공부 시작하기",p:d=>d.early6?1:0,g:1,u:""}
];
const QGROUPS=[[0,1,2,9,10],[3,4,5,6,11,12],[7,8,13]];
const QXP=20;
const WPOOL=[
  {t:"이번 주 4일 공부하기",p:w=>w.days,g:4,u:"일"},
  {t:"이번 주 6일 공부하기",p:w=>w.days,g:6,u:"일"},
  {t:"이번 주 10시간 공부하기",p:w=>w.sec/3600,g:10,u:"시간"},
  {t:"이번 주 20시간 공부하기",p:w=>w.sec/3600,g:20,u:"시간"},
  {t:"이번 주 3일 연속 공부하기",p:w=>w.run,g:3,u:"일"}
];
const WXP=60;
function gel(tag,cls,txt){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(txt!=null)e.textContent=txt;
  return e;
}
function plantOf(sec){
  if(sec<=0)return "🌰";
  if(sec<1800)return "🌱";
  if(sec<3600)return "🌿";
  if(sec<7200)return "🌲";
  if(sec<14400)return "🌳";
  return "🌸";
}
function totalXp(){
  let s=0;
  for(const k in store.log)s+=daySec(k);
  return Math.floor(s/60)+(store.bonus||0);
}
function levelInfo(xp){
  const lv=Math.floor(Math.sqrt(xp/20))+1;
  let title=TITLES[0][1];
  for(const t of TITLES)if(lv>=t[0])title=t[1];
  return {lv,title,xp,base:20*(lv-1)*(lv-1),next:20*lv*lv};
}
function dayStats(key){
  const base=dayStart(key);
  let longest=0,early=false,early6=false,late=false,sessions=0;
  (store.records[key]||[]).forEach(r=>{
    const len=(r.b-r.a)/1000;
    if(len>longest)longest=len;
    if(len>=300)sessions++;
    if(len>=300&&r.a-base<108e5)early=true;
    if(len>=300&&r.a-base<36e5)early6=true;
    if(Math.min(r.b,base+864e5)-Math.max(r.a,base+576e5)>=300000)late=true;
  });
  let subjs=0,maxSubj=0;
  const day=store.log[key]||{};
  for(const id in day){
    if(day[id]>0)subjs++;
    if(day[id]>maxSubj)maxSubj=day[id];
  }
  return {sec:daySec(key),longest,early,early6,late,subjs,maxSubj,sessions};
}
function pickQuests(key){
  let h=0;
  for(let i=0;i<key.length;i++)h=(h*31+key.charCodeAt(i))>>>0;
  return QGROUPS.map((g,i)=>g[(h>>>(i*3))%g.length]);
}
function questList(){
  const st=dayStats(curKey);
  const claimed=(store.quests&&store.quests[curKey])||[];
  return pickQuests(curKey).map((qi,slot)=>{
    const q=QPOOL[qi];
    const val=q.p(st);
    return {slot,q,val,done:val>=q.g,claimed:claimed.indexOf(slot)>=0};
  });
}
function weekQuest(){
  const wk=weekStartKey(curKey);
  let h=0;
  for(let i=0;i<wk.length;i++)h=(h*31+wk.charCodeAt(i))>>>0;
  const q=WPOOL[h%WPOOL.length];
  let days=0,sec=0,run=0,best=0;
  for(let i=0;i<7;i++){
    const k=shiftKey(wk,i);
    if(k>curKey)break;
    const s=daySec(k);
    sec+=s;
    if(s>0){
      days++;
      run++;
      if(run>best)best=run;
    }else run=0;
  }
  const val=q.p({days,sec,run:best});
  return {wk,q,val,done:val>=q.g,claimed:!!(store.wclaim&&store.wclaim[wk])};
}
function checkProgress(){
  const li=levelInfo(totalXp());
  if(store.lastLevel==null||li.lv<store.lastLevel){
    store.lastLevel=li.lv;
  }else if(li.lv>store.lastLevel){
    store.lastLevel=li.lv;
    save();
    lvQueue=li;
  }
  if(lvQueue&&!R.subj){
    const q=lvQueue;
    lvQueue=null;
    showLevelUp(q);
  }else if(lvQueue&&!lvToasted){
    lvToasted=true;
    toast("레벨 업! 공부를 멈추면 알려 드려요",3500);
  }
  el.lvPill.textContent="Lv."+li.lv+" "+li.title;
  questList().forEach(q=>{
    const id=curKey+q.slot;
    if(q.done&&!q.claimed&&!qSeen[id]){
      qSeen[id]=1;
      toast("퀘스트 완료! 정원에서 보상을 받아요",3500);
    }
  });
  const wq=weekQuest();
  if(wq.done&&!wq.claimed&&!qSeen[wq.wk]){
    qSeen[wq.wk]=1;
    toast("주간 퀘스트 완료! 정원에서 보상을 받아요",3500);
  }
}
function chalInfo(){
  const c=store.challenge;
  if(!c)return null;
  const keys=[];
  for(let i=0;i<c.days;i++)keys.push(shiftKey(c.start,i));
  let ok=0;
  const st=keys.map(k=>{
    const done=daySec(k)>=c.min*60;
    if(done)ok++;
    if(k>curKey)return "future";
    if(k===curKey)return done?"ok":"today";
    return done?"ok":"miss";
  });
  const ended=curKey>keys[keys.length-1];
  const idx=keys.indexOf(curKey);
  return {c,keys,st,ok,ended,day:ended?c.days:Math.max(1,idx+1)};
}
function fmtMin(m){
  return m>=60?(m%60?Math.floor(m/60)+"시간 "+m%60+"분":Math.floor(m/60)+"시간"):m+"분";
}
function monthOf(off){
  const b=parseKey(curKey);
  const d=new Date(b.getFullYear(),b.getMonth()+off,1);
  const y=d.getFullYear(),m=d.getMonth();
  const n=new Date(y,m+1,0).getDate();
  const keys=[];
  for(let i=1;i<=n;i++)keys.push(y+"-"+pad(m+1)+"-"+pad(i));
  let total=0,trees=0;
  keys.forEach(k=>{
    const s=daySec(k);
    total+=s;
    if(s>=3600)trees++;
  });
  return {y,m,keys,first:(d.getDay()+6)%7,total,trees};
}
const WK=["월","화","수","목","금","토","일"];

function openGarden(){
  gTab="garden";
  gardenOff=0;
  renderGarden();
  openModal(el.gardenModal);
}
function renderGarden(){
  const li=levelInfo(totalXp());
  el.gLv.textContent="Lv."+li.lv+" · "+li.title+"  "+plantOf(daySec(curKey));
  el.gXpFill.style.width=Math.min(100,(li.xp-li.base)/(li.next-li.base)*100)+"%";
  el.gXp.textContent="다음 레벨까지 "+(li.next-li.xp)+" XP · 1분 공부 = 1 XP";
  [...el.gTabs.children].forEach(b=>b.classList.toggle("on",b.dataset.g===gTab));
  el.gBody.textContent="";
  if(gTab==="garden")renderGardenPane();
  else if(gTab==="quest")renderQuestPane();
  else renderChalPane();
}
function renderGardenPane(){
  const mo=monthOf(gardenOff);
  const nav=gel("div","gnav");
  const prev=gel("button","icon sm","◀");
  prev.type="button";
  prev.addEventListener("click",()=>{
    gardenOff--;
    renderGarden();
  });
  const next=gel("button","icon sm","▶");
  next.type="button";
  next.style.visibility=gardenOff>=0?"hidden":"visible";
  next.addEventListener("click",()=>{
    gardenOff++;
    renderGarden();
  });
  nav.append(prev,gel("span",null,mo.y+"년 "+(mo.m+1)+"월"),next);
  const grid=gel("div","ggrid");
  WK.forEach(w=>grid.appendChild(gel("div","gw",w)));
  for(let i=0;i<mo.first;i++)grid.appendChild(gel("div","gc off"));
  mo.keys.forEach((k,i)=>{
    const s=daySec(k);
    const c=gel("div","gc"+(k===curKey?" today":""),s>0?plantOf(s):"");
    c.appendChild(gel("small",null,String(i+1)));
    grid.appendChild(c);
  });
  const sum=gel("div","note","🌳 "+mo.trees+"그루 (하루 1시간 이상) · 총 "+fmtHM(mo.total));
  sum.style.marginBottom=".5rem";
  const btn=gel("button","btn primary","정원 카드 만들기");
  btn.type="button";
  btn.style.width="100%";
  btn.addEventListener("click",()=>openCard("garden"));
  el.gBody.append(nav,grid,sum,btn);
}
function renderQuestPane(){
  const note=gel("div","note","매일 새 퀘스트가 열려요 · 완료할 때마다 +"+QXP+" XP");
  el.gBody.appendChild(note);
  questList().forEach(q=>{
    const row=gel("div","qrow"+(q.done?" done":""));
    const t=gel("div","qt");
    const shown=Math.min(q.q.g,Math.floor(q.val));
    t.append(gel("b",null,(q.claimed?"✅ ":q.done?"🎉 ":"")+q.q.t),gel("span",null,q.q.u?shown+" / "+q.q.g+q.q.u:q.done?"완료":"미완료"));
    row.appendChild(t);
    if(q.claimed){
      row.appendChild(gel("span","note","받음"));
    }else if(q.done){
      const b=gel("button","btn sm primary","+"+QXP+" XP");
      b.type="button";
      b.addEventListener("click",()=>{
        const arr=store.quests[curKey]||(store.quests[curKey]=[]);
        if(arr.indexOf(q.slot)<0){
          arr.push(q.slot);
          store.bonus=(store.bonus||0)+QXP;
          save();
          checkProgress();
        }
        renderGarden();
      });
      row.appendChild(b);
    }
    el.gBody.appendChild(row);
  });
  const wq=weekQuest();
  const wr=gel("div","qrow"+(wq.done?" done":""));
  const wt=gel("div","qt");
  const wshown=Math.min(wq.q.g,Math.floor(wq.val));
  wt.append(gel("b",null,(wq.claimed?"✅ ":wq.done?"🎉 ":"📅 ")+wq.q.t),gel("span",null,"주간 · "+wshown+" / "+wq.q.g+wq.q.u));
  wr.appendChild(wt);
  if(wq.claimed){
    wr.appendChild(gel("span","note","받음"));
  }else if(wq.done){
    const b=gel("button","btn sm primary","+"+WXP+" XP");
    b.type="button";
    b.addEventListener("click",()=>{
      if(!store.wclaim)store.wclaim={};
      if(!store.wclaim[wq.wk]){
        store.wclaim[wq.wk]=true;
        store.bonus=(store.bonus||0)+WXP;
        save();
        checkProgress();
      }
      renderGarden();
    });
    wr.appendChild(b);
  }
  el.gBody.appendChild(wr);
}
function renderChalPane(){
  const ci=chalInfo();
  if(!ci){
    const f=gel("div","cform");
    f.appendChild(gel("div","note","기간과 하루 목표를 정하고 시작해요. 매일 인증카드를 인스타에 올려 보세요."));
    const seg=gel("div","seg");
    [7,14,30].forEach(n=>{
      const b=gel("button",n===chalDays?"on":"",n+"일");
      b.type="button";
      b.addEventListener("click",()=>{
        chalDays=n;
        renderGarden();
      });
      seg.appendChild(b);
    });
    const sel=gel("select");
    [30,60,120,180,240].forEach(m=>{
      const o=gel("option",null,"하루 "+fmtMin(m)+" 이상");
      o.value=String(m);
      sel.appendChild(o);
    });
    sel.value=String(chalMin);
    sel.addEventListener("change",()=>{chalMin=+sel.value;});
    const go=gel("button","btn primary","오늘부터 시작");
    go.type="button";
    go.addEventListener("click",()=>{
      store.challenge={start:curKey,days:chalDays,min:chalMin};
      save();
      renderGarden();
    });
    f.append(seg,sel,go);
    el.gBody.appendChild(f);
    return;
  }
  const head=ci.ended?(ci.ok>=ci.c.days?"🏆 챌린지 완주!":"챌린지 종료"):"Day "+ci.day+" / "+ci.c.days;
  el.gBody.appendChild(gel("div","glvt",head));
  el.gBody.appendChild(gel("div","note","하루 "+fmtMin(ci.c.min)+" 이상 · 성공 "+ci.ok+"일"));
  const dots=gel("div","cdots");
  ci.st.forEach((s,i)=>{
    dots.appendChild(gel("div","cdot "+(s==="ok"?"ok":s==="miss"?"miss":s==="today"?"today":""),s==="ok"?"✓":s==="miss"?"✕":String(i+1)));
  });
  el.gBody.appendChild(dots);
  const row=gel("div","btnrow");
  const card=gel("button","btn primary","인증카드");
  card.type="button";
  card.addEventListener("click",()=>openCard("chal"));
  const quit=gel("button","btn",ci.ended?"새 챌린지":"그만두기");
  quit.type="button";
  quit.addEventListener("click",()=>{
    if(!ci.ended&&!confirm("챌린지를 그만둘까요?"))return;
    store.challenge=null;
    save();
    renderGarden();
  });
  row.append(card,quit);
  el.gBody.appendChild(row);
}
el.gTabs.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  gTab=b.dataset.g;
  renderGarden();
});
el.lvPill.addEventListener("click",openGarden);
el.shPill.addEventListener("click",()=>openCard());
el.hPlant.addEventListener("click",openGarden);

function openCard(p){
  if(p)cardPeriod=p;
  else if(cardPeriod==="level")cardPeriod="day";
  if(cardPeriod==="chal"&&!store.challenge)cardPeriod="day";
  el.cardChalBtn.style.display=store.challenge?"":"none";
  [...el.cardPeriod.children].forEach(x=>x.classList.toggle("on",x.dataset.p===cardPeriod));
  el.cardTag.value=store.cardTag||"";
  el.cardQuote.value=store.cardQuote||"";
  syncStyle();
  syncFmt();
  openModal(el.cardModal);
  drawCard();
}
function drawLv(g,th){
  const li=levelInfo(totalXp());
  g.textAlign="right";
  g.fillStyle=th.sub;
  g.font="600 28px "+FONT;
  g.fillText("Lv."+li.lv+" "+li.title,990,196);
  g.textAlign="left";
}
function paintBg(th){
  const g=cx;
  g.save();
  g.setTransform(1,0,0,1,0,0);
  const grad=g.createLinearGradient(0,0,1080,cardH);
  grad.addColorStop(0,th.a);
  grad.addColorStop(1,th.b);
  g.fillStyle=grad;
  g.fillRect(0,0,1080,cardH);
  g.restore();
  g.textBaseline="alphabetic";
  g.textAlign="left";
}
function cardBg(th){
  paintBg(th);
}
function cardHead(g,th,left,title){
  g.fillStyle=th.sub;
  g.font="600 38px "+FONT;
  g.fillText(left,90,150);
  g.textAlign="right";
  g.font="700 30px "+FONT;
  g.fillText("STUDY HUB",990,150);
  drawLv(g,th);
  g.textAlign="left";
  g.fillStyle=th.text;
  g.font="700 54px "+FONT;
  g.fillText(title,90,235);
}
function cardFoot(g,th){
  const nd=nearestDday();
  g.textAlign="left";
  g.fillStyle=th.text;
  g.font="700 42px "+FONT;
  g.fillText(nd?ddLabel(nd.diff)+"  "+nd.name:"",90,1000);
  g.textAlign="right";
  g.fillText("🔥 "+streak()+"일 연속",990,1000);
  g.textAlign="left";
  drawTag(g,th);
}
function drawGardenCard(){
  const g=cx,th=THEMES[cardTheme];
  cardBg(th);
  const mo=monthOf(gardenOff);
  cardHead(g,th,mo.y+". "+(mo.m+1)+"월","나의 공부 정원");
  g.fillStyle=th.sub;
  g.font="600 36px "+FONT;
  g.fillText("🌳 "+mo.trees+"그루  ·  총 "+fmtHM(mo.total),90,300);
  const pitch=92,cell=84;
  const x0=(1080-(7*pitch-8))/2;
  g.textAlign="center";
  g.font="600 22px "+FONT;
  g.fillStyle=th.sub;
  WK.forEach((w,i)=>g.fillText(w,x0+i*pitch+cell/2,368));
  mo.keys.forEach((k,i)=>{
    const n=mo.first+i;
    const x=x0+(n%7)*pitch;
    const y=388+Math.floor(n/7)*pitch;
    if(k===curKey){
      g.fillStyle=th.text;
      rr(g,x-4,y-4,cell+8,cell+8,18);
    }
    g.fillStyle="rgba(128,128,128,.22)";
    rr(g,x,y,cell,cell,14);
    const s=daySec(k);
    if(s>0){
      g.font="46px "+FONT;
      g.fillStyle=th.text;
      g.fillText(plantOf(s),x+cell/2,y+cell/2+16);
    }
    g.font="600 18px "+FONT;
    g.fillStyle=th.sub;
    g.textAlign="left";
    g.fillText(String(i+1),x+8,y+22);
    g.textAlign="center";
  });
  g.textAlign="left";
  cardFoot(g,th);
}
function totalSec(){
  let s=0;
  for(const k in store.log)s+=daySec(k);
  return s;
}
function drawLevelCard(){
  const g=cx,th=THEMES[cardTheme];
  cardBg(th);
  const li=levelInfo(totalXp());
  cardHead(g,th,"축하해요!","LEVEL UP");
  g.textAlign="center";
  g.fillStyle=th.text;
  g.font="240px "+FONT;
  g.fillText(plantOf(daySec(curKey)>0?daySec(curKey):18000),540,560);
  g.font="800 190px "+FONT;
  g.fillText("Lv."+li.lv,540,790);
  g.fillStyle=th.sub;
  g.font="700 64px "+FONT;
  g.fillText(li.title,540,872);
  g.font="600 34px "+FONT;
  g.fillText("지금까지 총 "+fmtHM(totalSec())+" 공부했어요",540,930);
  cardFoot(g,th);
}
function showLevelUp(li){
  lvToasted=false;
  el.lvIc.textContent=plantOf(18000);
  el.lvTt.textContent="Lv."+li.lv+" "+li.title;
  el.lvDs.textContent="레벨 업! 지금까지 총 "+fmtHM(totalSec())+" 공부했어요.";
  const box=el.lvIc.parentElement;
  box.querySelectorAll(".conf").forEach(x=>x.remove());
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    const E=["✨","🎉","🌸","🍃","⭐"];
    for(let i=0;i<22;i++){
      const c=gel("span","conf",E[i%E.length]);
      c.style.left=(Math.random()*100)+"%";
      c.style.animationDelay=(Math.random()*0.6)+"s";
      c.style.fontSize=(0.9+Math.random()*0.9)+"rem";
      box.appendChild(c);
    }
    setTimeout(()=>box.querySelectorAll(".conf").forEach(x=>x.remove()),2600);
  }
  openModal(el.lvModal);
}
el.lvClose.addEventListener("click",()=>el.lvModal.classList.remove("on"));
el.lvShare.addEventListener("click",()=>{
  el.lvModal.classList.remove("on");
  openCard("level");
});
function drawChalCard(){
  const g=cx,th=THEMES[cardTheme];
  cardBg(th);
  const ci=chalInfo();
  if(!ci){
    cardHead(g,th,"","챌린지");
    return;
  }
  cardHead(g,th,ci.c.start.replace(/-/g,". ")+" 시작",ci.c.days+"일 공부 챌린지");
  g.fillStyle=th.sub;
  g.font="600 36px "+FONT;
  g.fillText("하루 "+fmtMin(ci.c.min)+" 이상",90,298);
  g.fillStyle=th.text;
  g.font="800 180px "+FONT;
  g.fillText(String(ci.ok),90,500);
  const w=g.measureText(String(ci.ok)).width;
  g.fillStyle=th.sub;
  g.font="600 56px "+FONT;
  g.fillText("/ "+ci.c.days+"일 성공",90+w+24,500);
  const cols=ci.c.days<=7?ci.c.days:ci.c.days<=14?7:10;
  const pitch=Math.min(128,900/cols);
  const r=Math.min(40,pitch/2-10);
  ci.st.forEach((s,i)=>{
    const cxp=90+(i%cols)*pitch+pitch/2;
    const cyp=610+Math.floor(i/cols)*pitch;
    g.beginPath();
    g.arc(cxp,cyp,r,0,Math.PI*2);
    if(s==="ok"){
      g.fillStyle="#34d399";
      g.fill();
      g.fillStyle="#06281d";
      g.font="800 "+Math.round(r)+"px "+FONT;
      g.textAlign="center";
      g.fillText("✓",cxp,cyp+r*0.35);
      g.textAlign="left";
    }else if(s==="miss"){
      g.fillStyle="rgba(128,128,128,.35)";
      g.fill();
      g.strokeStyle=th.sub;
      g.lineWidth=5;
      g.lineCap="round";
      const o=r*0.35;
      g.beginPath();
      g.moveTo(cxp-o,cyp-o);
      g.lineTo(cxp+o,cyp+o);
      g.moveTo(cxp+o,cyp-o);
      g.lineTo(cxp-o,cyp+o);
      g.stroke();
    }else{
      g.lineWidth=5;
      g.strokeStyle=s==="today"?th.text:"rgba(128,128,128,.5)";
      g.stroke();
    }
  });
  g.fillStyle=th.text;
  g.font="700 34px "+FONT;
  g.fillText("#스터디허브 #공부챌린지 #공부인증",90,1000);
  g.textAlign="right";
  g.fillText(ci.ended?(ci.ok>=ci.c.days?"완주 🏆":"종료"):"Day "+ci.day,990,1000);
  g.textAlign="left";
  drawTag(g,th);
}

function renderTab(){
  if(curTab==="home")renderHome();
  else if(curTab==="plan")renderPlan(false);
  else if(curTab==="stat")renderStat();
  else if(curTab==="todo")renderTodo();
  else renderMore();
}
function showTab(t){
  curTab=t;
  navBtns.forEach(b=>b.classList.toggle("on",b.dataset.t===t));
  tabs.forEach(x=>x.classList.toggle("on",x.id==="tab-"+t));
  if(t==="plan")planKey=curKey;
  if(t==="stat")statKey=curKey;
  renderTab();
}
el.nav.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(b)showTab(b.dataset.t);
});

function checkDay(){
  const ms=Date.now();
  if(ms<curEnd||R.subj)return;
  const old=curKey;
  setDay(ms);
  if(planKey===old)planKey=curKey;
  if(statKey===old)statKey=curKey;
  renderTab();
}
setInterval(checkDay,30000);
document.addEventListener("keydown",e=>{
  if(e.code==="Escape"&&!away)closeModals();
});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)save();
  else{
    if(R.subj){
      holdScreen();
      tick();
    }
    checkDay();
  }
});
window.addEventListener("pagehide",()=>{
  if(R.subj)tick();
  save();
});
const RUN_MAX=432e5;
function restoreRun(run){
  if(!run||!store.subjects.some(s=>s.id===run.s))return;
  const now=Date.now();
  const gap=now-run.t;
  if(!(gap>=0)||gap>RUN_MAX)return;
  if(gap<AWAY_MS){
    if(gap>=1000)addSpan(run.s,run.t,now);
    startSubject(run.s);
    toast(subjOf(run.s).name+" 공부를 이어서 재고 있어요",3000);
    return;
  }
  away={sid:run.s,from:run.t,to:now};
  el.awayMsg.textContent=subjOf(run.s).name+" 공부 중에 앱이 닫혔어요. 닫혀 있던 "+fmtHM(Math.round(gap/1000))+"("+hhmm(run.t)+" ~ "+hhmm(now)+")을 공부로 칠까요?";
  openModal(el.awayModal);
}
const lastRun=store.run;

applyTheme(store.theme||document.documentElement.dataset.theme||"dark");
if(!store.created){
  store.created=Date.now();
  save();
}
pruneRecords();
renderHome();
restoreRun(lastRun);
setTimeout(checkBackup,1500);
setTimeout(setupPwa,500);
if(!store.onboarded&&!Object.keys(store.log).length){
  store.onboarded=true;
  save();
  openIntro();
}
