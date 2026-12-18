// 심심풀이 마을 공통: 건물마다 배경음악 + 처음 들어온 게임마다 한 번 보여 주는 안내 카드
(function(){
const me=document.currentScript,game=me&&me.dataset.game;if(!game)return;
// ---- 배경음악 엔진: 끊김 없는 반복 + 잘할수록 커지는 음악 + 노래 조성에 맞춘 효과음 ----
const TR={"theme":{"f":"a/theme.mp3","bpm":112.16,"t0":0.695,"ls":9.415,"le":165.925,"key":4,"min":0},"village":{"f":"a/village.mp3","bpm":103.48,"t0":0.027,"ls":9.183,"le":54.892,"key":10,"min":1},"liar":{"f":"a/bgm_police.mp3","bpm":110.0,"t0":0.166,"ls":8.859,"le":122.308,"key":1,"min":1},"alchemy":{"f":"a/bgm_alchemy.mp3","bpm":95.0,"t0":0.048,"ls":10.113,"le":131.351,"key":1,"min":1},"photo":{"f":"a/bgm_photo.mp3","bpm":117.85,"t0":0.766,"ls":4.86,"le":125.109,"key":11,"min":0},"mill":{"f":"a/bgm_mill.mp3","bpm":103.48,"t0":1.175,"ls":8.035,"le":145.188,"key":4,"min":0},"rhythm150":{"f":"a/rhythm150.mp3","bpm":151.95,"t0":0.065,"ls":9.497,"le":53.731,"key":3,"min":1},"rhythm135":{"f":"a/rhythm135.mp3","bpm":151.98,"t0":1.455,"ls":17.206,"le":162.47,"key":8,"min":1},"rhythm170":{"f":"a/rhythm170.mp3","bpm":171.79,"t0":0.063,"ls":11.348,"le":135.573,"key":7,"min":0},"song_spring":{"f":"a/song_spring.mp3","bpm":129.66,"t0":0.477,"ls":2.309,"le":134.371,"key":8,"min":1},"song_summer":{"f":"a/song_summer.mp3","bpm":142.91,"t0":0.087,"ls":1.773,"le":137.795,"key":8,"min":1},"song_winter":{"f":"a/song_winter.mp3","bpm":162.39,"t0":0.048,"ls":12.046,"le":180.001,"key":8,"min":1}};
const JUKE=[['theme','마을 테마',0],['village','마을 산책',0],['liar','사건 수첩',150],['alchemy','연금술 공방',150],['photo','기억 사진관',150],['mill','물레방아',150],['rhythm150','달빛 떡방아',200],['rhythm135','풍년 대축제',200],['rhythm170','질주 장단',250],['song_spring','벚꽃 장단',250],['song_summer','여름 축제',250],['song_winter','설날 질주',300]];
const ls_=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const pickHub=()=>{const s=ls_('bv_jsel',TR.theme?'theme':'village');return TR[s]?s:'village'};
let SONGK=game==='hub'?pickHub():(TR[game]?game:null);
let ac=null,master=null;
const ctx=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=1;master.connect(ac.destination)}catch(e){ac=null}}return ac};
const BUF={};
const load=k=>BUF[k]||(BUF[k]=fetch(TR[k].f).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ctx().decodeAudioData(b,ok,no))));
const BGM=(()=>{
 let src=null,filt=null,gain=null,on=false,want=false,ref=0,refPos=0,rate=1,lvl=game==='hub'?1:0,drumT=null,next16=0,stepN=0,duckT=0;
 const S=()=>TR[SONGK];
 const ok=()=>ls_('bv_bgm','1')!=='0';
 const VOL=()=>game==='hub'?.55:.42;
 // 지금 노래가 몇 초 지점인지(반복 구간 감안)
 const pos=()=>{if(!src)return 0;const s=S();let p=refPos+(ac.currentTime-ref)*rate;if(p>s.le)p=s.ls+(p-s.ls)%(s.le-s.ls);return p};
 // 강도: 0 잔잔(필터) 1 보통 2 박수·셰이커 추가 3 반짝이 아르페지오까지
 const CUT=[1400,6000,20000,20000];
 function setLvl(n){n=Math.max(0,Math.min(3,n));lvl=n;if(!filt)return;const t=ac.currentTime;filt.frequency.cancelScheduledValues(t);filt.frequency.setTargetAtTime(CUT[n],t,.25);gain.gain.setTargetAtTime(VOL()*(n===0?.85:1),t,.3)}
 async function start(){want=true;if(on||!ok()||window.BV_NOBGM||!SONGK)return;if(!ctx())return;if(ac.state==='suspended')ac.resume().catch(()=>{});
  on=true;let b;try{b=await load(SONGK)}catch(e){on=false;return}
  if(!want||src){return}
  const s=S();src=ac.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=s.ls;src.loopEnd=Math.min(s.le,b.duration);
  filt=ac.createBiquadFilter();filt.type='lowpass';filt.frequency.value=CUT[lvl];filt.Q.value=.7;
  gain=ac.createGain();gain.gain.setValueAtTime(.0001,ac.currentTime);gain.gain.exponentialRampToValueAtTime(VOL(),ac.currentTime+1.2);
  src.connect(filt).connect(gain).connect(master);rate=1;ref=ac.currentTime+.05;refPos=0;src.start(ref,0);
  next16=0;drumT=setInterval(drums,50)}
 function stop(){want=false;if(!on)return;on=false;clearInterval(drumT);if(src){const g=gain,s=src;try{g.gain.setTargetAtTime(.0001,ac.currentTime,.15)}catch(e){}setTimeout(()=>{try{s.stop();s.disconnect();g.disconnect()}catch(e){}},700);src=null}}
 // 콤보 레이어: 노래 박자에 맞춰 직접 연주
 function drums(){if(!src||lvl<2||document.hidden)return;const s=S(),sp=60/s.bpm/4;
  const p=pos(),n=Math.ceil((p-s.t0)/sp);let tt=ac.currentTime+(s.t0+n*sp-p)/rate;
  for(let k=0;k<3;k++){const step=(n+k)%16,t=tt+k*sp/rate;if(t<next16-1e-3)continue;next16=t+sp/rate*.5;
   if(step%2===0)FX.shaker(t,step%4===0?.05:.03);
   if(step===4||step===12)FX.clap(t);
   if(lvl>=3&&step%2===0){const d=[0,2,4,2,1,3,5,3][(step/2)%8];FX.pluck(t,FX.deg(d+5),.05,.25)}}}
 // 박자 격자: 다음 n분음표 시각
 function grid(div){if(!src)return ac?ac.currentTime:0;const s=S(),sp=60/s.bpm/div,p=pos(),n=Math.ceil((p-s.t0)/sp-.05);return ac.currentTime+Math.max(0,(s.t0+n*sp-p)/rate)}
 function hurry(h){if(!src)return;const r2=h?1.08:1;if(r2===rate)return;refPos=pos();ref=ac.currentTime;rate=r2;src.playbackRate.setValueAtTime(r2,ac.currentTime)}
 function duck(){if(!filt)return;const t=ac.currentTime;filt.frequency.cancelScheduledValues(t);filt.frequency.setValueAtTime(450,t);filt.frequency.setTargetAtTime(CUT[lvl],t+.5,.35);gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(VOL()*.55,t);gain.gain.setTargetAtTime(VOL(),t+.5,.35)}
 function dip(d){if(!gain)return;const t=ac.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(VOL()*.35,t,.05);gain.gain.setTargetAtTime(VOL(),t+d,.3)}
 function swap(k){if(k===SONGK)return;const was=on||want;stop();SONGK=k;if(was)setTimeout(start,250)}
 document.addEventListener('pointerdown',()=>{ctx();if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});start()},true);document.addEventListener('keydown',start,true);
 document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
 addEventListener('message',e=>{const d=e.data;if(d&&d.type==='bgm')d.on?start():stop()});
 if(SONGK)setTimeout(()=>{try{ctx();load(SONGK).catch(()=>{})}catch(e){}},300);
 return{start,stop,swap,setLvl,hurry,duck,dip,grid,get lvl(){return lvl},get on(){return on},get song(){return SONGK},get key(){const s=S();return s?{root:s.key,min:s.min}:{root:0,min:0}}};
})();
window.BVBGM=BGM;
// ---- 효과음: 지금 노래 조성의 5음계로 맞춰서, 박자에 맞춰 울려요 ----
const FX=(()=>{
 const sfxOk=()=>ls_('bv_sfx','1')!=='0';
 const mf=m=>440*Math.pow(2,(m-69)/12);
 // 단조면 나란한 장조의 5음계를 써서 테마 가락이 어느 노래에도 어울리게
 const base=()=>{const k=BGM.key;return 60+((k.root+(k.min?3:0))%12)};
 const PEN=[0,2,4,7,9];
 const deg=d=>{const o=Math.floor(d/5),i=((d%5)+5)%5;return mf(base()+12*o+PEN[i])};
 const env=(t,v,a,d)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(master);return g};
 const osc=(ty,f,t,d)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+d+.05);return o};
 let NB=null;const noise=()=>{if(!NB){NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB};
 const nz=(t,d,ty,f,q,v)=>{const s=ac.createBufferSource();s.buffer=noise();const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(env(t,v,.002,d));s.start(t,Math.random()*.5);s.stop(t+d+.05)};
 // 마림바+종 소리
 const pluck=(t,f,v=.16,d=.5)=>{osc('sine',f,t,d).connect(env(t,v,.003,d));osc('sine',f*4,t,.12).connect(env(t,v*.25,.001,.12));osc('triangle',f*2,t,d*.5).connect(env(t,v*.12,.002,d*.5))};
 const bell=(t,f,v=.12,d=1.2)=>{osc('sine',f,t,d).connect(env(t,v,.002,d));osc('sine',f*2.76,t,d*.4).connect(env(t,v*.3,.001,d*.4));osc('sine',f*5.4,t,.2).connect(env(t,v*.12,.001,.2))};
 const shaker=(t,v)=>nz(t,.05,'bandpass',7000,1.2,v);
 const clap=t=>{for(let i=0;i<3;i++)nz(t+i*.011,.08,'bandpass',1500,1.5,.09)};
 const ready=()=>sfxOk()&&ctx()&&(ac.state!=='suspended'||(ac.resume().catch(()=>{}),true));
 // 테마 가락(솔라도레|미레도라|솔라도미|레~)을 5음계 번호로: 솔=3 라=4 도=5 레=6 미=7
 const MOTIF=[[3,.5],[4,.5],[5,.5],[6,.5],[7,.5],[6,.5],[5,.5],[4,.5],[3,.5],[4,.5],[5,.5],[7,.5],[6,2]];
 let combo=0,lastStep=0;
 setInterval(()=>{if(game!=='hub'&&BGM.lvl>0&&performance.now()-lastStep>9000){BGM.setLvl(BGM.lvl-1);lastStep=performance.now()-6000}},1000);
 return{deg,pluck,shaker,clap,
  // 연속 정답: 한 칸씩 음이 올라가요 (8분음표 박자에 맞춰)
  step(){if(!ready())return;const now=performance.now();if(now-lastStep>5000)combo=0;lastStep=now;
   const t=BGM.on?BGM.grid(4):ac.currentTime;const d=combo%10;pluck(t,deg(d+3),.17);if(d>=5)pluck(t,deg(d+3-2),.07);combo++;
   BGM.setLvl(combo>=6?3:combo>=3?2:Math.max(1,BGM.lvl))},
  tap(i=0){if(!ready())return;const t=BGM.on?BGM.grid(4):ac.currentTime;pluck(t,deg(3+(i%7)),.09,.3)},
  bad(){if(!ready())return;combo=0;const t=ac.currentTime;osc('triangle',deg(-2),t,.25).connect(env(t,.14,.004,.25));osc('sine',deg(-3),t+.09,.3).connect(env(t+.09,.12,.004,.3));BGM.duck();BGM.setLvl(0)},
  // 보상 소리
  jingle(kind){if(!ready())return;const sp=BGM.on?60/(TR[BGM.song]||{bpm:110}).bpm/2:.18;let t=BGM.on?BGM.grid(2):ac.currentTime+.02;
   if(kind==='coin'){pluck(t,deg(9),.12,.25);pluck(t+.07,deg(12),.12,.4);return}
   if(kind==='stamp'){nz(t,.12,'lowpass',300,1,.4);osc('sine',90,t,.2).connect(env(t,.35,.003,.2));[5,7,10].forEach(d=>bell(t+.06,deg(d),.07,.9));return}
   const m=kind==='rank'?MOTIF:kind==='big'?MOTIF.slice(0,8).concat([[5,1.5]]):MOTIF.slice(0,4).concat([[7,1.2]]);
   BGM.dip(m.reduce((a,x)=>a+x[1],0)*sp+.3);
   for(const[d,l]of m){bell(t,deg(d+5),.13,Math.max(.4,l*sp*1.6));if(l>=1){[0,2,4].forEach(k=>pluck(t,deg(d+k),.05,l*sp*2))}t+=l*sp}
   if(kind!=='win'){[0,2,4].forEach(k=>bell(t,deg(5+k),.08,1.6))}},
  reset(){combo=0}};
})();

// ---- 미니멀 모던 테마: 모든 게임을 먹색 무대 + 주황 포인트 하나로 ----
if(game!=='hub'&&game!=='tteok'){try{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap';document.head.appendChild(l);
 const s=document.createElement('style');s.textContent=':root{--acc:#ff5a2c;--gold:#ffb08f;--cu:#ff5a2c;--cu2:#ffb08f;--water:#ff5a2c;--bg:#1b1b1a;--deep:#121211}body{background:#161615!important}*{font-family:"Noto Sans KR",system-ui,sans-serif!important;letter-spacing:-.01em}h1,h2,h3{font-weight:900!important;letter-spacing:-.03em}h1{color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important}button{font-weight:700}';document.head.appendChild(s)}catch(e){}}
// ---- 공통 손맛: 누를 때 살짝 눌리는 느낌, 짧은 진동, 성공 축하 꽃가루 ----
const BV=window.BV=window.BV||{};
const calm=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
BV.music=BGM;BV.step=()=>FX.step();BV.tap=i=>FX.tap(i);BV.bad=()=>FX.bad();BV.jingle=k=>FX.jingle(k);BV.hurry=h=>BGM.hurry(h);BV.JUKE=JUKE;BV.TR=TR;
BV.vib=p=>{try{if(localStorage.getItem('bv_vib')==='0')return;navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
(()=>{const s=document.createElement('style');s.textContent='button{transition:transform .08s ease,filter .08s}button:not(:disabled):active{transform:translateY(2px) scale(.97);filter:brightness(.96)}';document.head.appendChild(s)})();
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button,[role=button],.t,.orb,.cell,.sus,.slot,.card,.bld'))BV.vib(8)},true);
BV.celebrate=(j)=>{BV.vib([18,40,18]);if(j!==false)FX.jingle(j||'win');if(calm)return;
 const cv=document.createElement('canvas'),x=cv.getContext('2d'),d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;
 cv.width=W*d;cv.height=H*d;cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70';document.body.appendChild(cv);x.scale(d,d);
 const C=['#ff6b6b','#ffd25a','#5bb36a','#4f86e8','#f08a3a','#b46be0','#ffffff'],ps=[];
 for(let i=0;i<110;i++){const left=i%2===0,a=(left?-60:-120)*Math.PI/180+(Math.random()-.5)*.9,v=500+Math.random()*450;
  ps.push({x:left?-10:W+10,y:H*.72,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6,vr:(Math.random()-.5)*12,w:6+Math.random()*6,h:8+Math.random()*8,c:C[i%C.length],star:i%9===0})}
 let t0=performance.now(),last=t0;
 (function f(tm){const dt=Math.min(.04,(tm-last)/1000);last=tm;x.clearRect(0,0,W,H);
  for(const p of ps){p.vy+=900*dt;p.vx*=.985;p.vy*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;
   if(p.star){x.beginPath();for(let k=0;k<10;k++){const q=k*Math.PI/5,rr=k%2?4:10;x.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}x.fill()}else x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));x.restore()}
  tm-t0<2200?requestAnimationFrame(f):cv.remove()})(t0)};

// ---- 첫 실행 안내 ----
(function(){
const key='bv_tut_'+game;try{if(localStorage.getItem(key))return}catch(e){}
const HAND='<g transform="translate(0 0)"><path d="M0 0 C0 -6 8 -6 8 0 V18 L10 8 C11 3 18 4 17 9 L15 20 C22 18 26 22 24 28 L20 44 H-2 L-10 26 C-13 20 -6 16 -2 22 L0 25Z" fill="#fff" stroke="#2a2420" stroke-width="2.5" stroke-linejoin="round"/></g>';
const hand=(x,y)=>`<g transform="translate(${x} ${y})" class="bvh">${HAND}</g>`;
const ring=(x,y)=>`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#f08a3a" stroke-width="3" class="bvr"/>`;
const star=(x,y,on)=>`<path transform="translate(${x} ${y}) scale(.7)" d="M25 3l6.5 14 15 1.6-11.3 10 3.3 14.9L25 35.8 11.5 43.5l3.3-14.9L3.5 18.6l15-1.6z" fill="${on?'#ffc94d':'#e6dccd'}" stroke="${on?'#c98a10':'none'}" stroke-width="2"/>`;
const PIC={
 cards:`${[0,1,2].map(i=>`<rect x="${14+i*46}" y="${18+i*8}" width="40" height="30" rx="8" fill="${['#f3f7ff','#fff1d6','#eef8ea'][i]}" stroke="#d8cfb8"/><path d="M${22+i*46} ${28+i*8} h24 M${22+i*46} ${36+i*8} h16" stroke="#9a8f80" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
 tap:`<rect x="30" y="22" width="100" height="34" rx="17" fill="#e8553f"/><path d="M58 39 h44" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${ring(80,39)}${hand(76,44)}`,
 star:`${star(34,22,1)}${star(66,14,1)}${star(98,22,1)}`,
 flask:`<circle cx="80" cy="58" r="30" fill="#dff7f1" stroke="#1fb59a" stroke-width="3"/><rect x="70" y="12" width="20" height="20" fill="#dff7f1" stroke="#1fb59a" stroke-width="3"/><text x="80" y="66" text-anchor="middle" font-family="Jua" font-size="24" fill="#0b5f57">24</text>`,
 orbs:`<circle cx="34" cy="48" r="16" fill="#5fb0ff"/><text x="34" y="54" text-anchor="middle" font-family="Jua" font-size="16" fill="#fff">6</text><text x="62" y="55" text-anchor="middle" font-family="Jua" font-size="22" fill="#b8673a">×</text><circle cx="90" cy="48" r="16" fill="#ff8a5a"/><text x="90" y="54" text-anchor="middle" font-family="Jua" font-size="16" fill="#fff">4</text><path d="M112 48 h12" stroke="#9a8f80" stroke-width="3"/><path d="M120 42 l6 6 -6 6" fill="none" stroke="#9a8f80" stroke-width="3"/><circle cx="142" cy="48" r="16" fill="#7a5fe0"/><text x="142" y="54" text-anchor="middle" font-family="Jua" font-size="15" fill="#fff">24</text>`,
 photo:`<rect x="46" y="8" width="68" height="80" rx="4" fill="#fff" stroke="#d8cfb8" stroke-width="2" transform="rotate(-4 80 48)"/><rect x="52" y="14" width="56" height="54" fill="#cfe7f2" transform="rotate(-4 80 48)"/><circle cx="68" cy="40" r="9" fill="#ef4b4b"/><rect x="84" y="36" width="14" height="16" fill="#3b7ddd"/><path d="M60 62 h40" stroke="#8fcf7a" stroke-width="6"/>`,
 find:`<rect x="46" y="8" width="68" height="80" rx="4" fill="#fff" stroke="#d8cfb8" stroke-width="2"/><rect x="52" y="14" width="56" height="54" fill="#cfe7f2"/><circle cx="68" cy="40" r="9" fill="#3fae6a"/><circle cx="68" cy="40" r="15" fill="none" stroke="#2ea85a" stroke-width="4"/><rect x="84" y="36" width="14" height="16" fill="#3b7ddd"/>${hand(70,44)}`,
 pipe:`<rect x="20" y="18" width="60" height="60" rx="8" fill="#a6d685"/><path d="M50 48 V18 M50 48 H80" stroke="#7a5233" stroke-width="20" stroke-linecap="round"/><path d="M50 48 V18 M50 48 H80" stroke="#3fa9e8" stroke-width="11" stroke-linecap="round"/><rect x="80" y="18" width="60" height="60" rx="8" fill="#a6d685"/><path d="M110 48 H80 M110 48 V78" stroke="#7a5233" stroke-width="20" stroke-linecap="round"/><path d="M110 48 H80 M110 48 V78" stroke="#c49a62" stroke-width="11" stroke-linecap="round"/><path d="M128 26 a14 14 0 1 1 -14 -6" stroke="#f08a3a" stroke-width="3" fill="none"/><path d="M112 16 l4 6 -7 2" fill="none" stroke="#f08a3a" stroke-width="3"/>${hand(106,52)}`,
 paddy:`<rect x="40" y="14" width="80" height="70" rx="10" fill="#7a5233"/><rect x="46" y="20" width="68" height="58" rx="8" fill="#3fa9e8"/>${[58,80,102].map(sx=>[40,62].map(sy=>`<path d="M${sx} ${sy+10} V${sy-8} M${sx} ${sy+10} Q${sx-6} ${sy} ${sx-7} ${sy-6} M${sx} ${sy+10} Q${sx+6} ${sy} ${sx+7} ${sy-6}" stroke="#3f9a3f" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')).join('')}`,
 beat:`<rect x="6" y="34" width="148" height="34" rx="8" fill="#22306a"/><circle cx="34" cy="51" r="13" fill="none" stroke="#ffe36b" stroke-width="3"/><ellipse cx="96" cy="51" rx="11" ry="9" fill="#fff"/><ellipse cx="132" cy="51" rx="11" ry="9" fill="#ffd24a"/><path d="M80 51 h-30" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-dasharray="4 5"/>${hand(30,58)}`};
const STEPS={
 liar:[['cards','사건마다 추리 방식이 달라요','거짓말쟁이, 몽타주, 도착 순서, 금고 비밀번호, 알리바이 표가 번갈아 나와요.'],['tap','단서를 읽고 범인을 골라요','고른 다음 아래 큰 버튼을 누르면 돼요. 막히면 "푸는 요령"을 눌러 보세요.'],['star','실수 없이 풀면 별 3개','사건 목록에서 언제든 이어서 풀 수 있어요.']],
 alchemy:[['flask','플라스크의 숫자를 만들어요','숫자 구슬을 더하고 빼고 곱하고 나눠서 목표 숫자를 만들어요.'],['orbs','구슬 → 기호 → 구슬','구슬 하나, 기호, 다른 구슬 순서로 누르면 두 구슬이 합쳐져요.'],['star','구슬을 다 쓰면 별 3개','막히면 되돌리기나 힌트를 써 보세요.']],
 photo:[['photo','사진을 잘 기억해요','몇 초 동안 보여 주는 장면을 머릿속에 찍어 두세요.'],['find','바뀐 곳을 눌러요','색, 모양, 자리 중 무엇이 바뀌었는지 찾아요. 틀리면 하트가 하나 줄어요.']],
mill:[['pipe','땅을 눌러 물길을 돌려요','누를 때마다 시계 방향으로 90도씩 돌아가요.'],['paddy','샘물을 모든 논까지 보내요','물이 새는 곳 없이 모든 칸이 이어지면 논에 벼가 자라요.'],['star','적게 돌릴수록 별이 많아요','막히면 힌트로 한 칸을 맞춰서 고정할 수 있어요.']],
 tteok:[['beat','떡이 노란 선에 닿을 때 톡!','떡 하나가 가락의 음 하나예요. 칠 때마다 그 음이 울려서 직접 연주하게 돼요.'],['tap','막 누르면 반죽이 줄어요','박자 없이 누르면 "헛방아"! 떡을 놓치거나 헛방아가 쌓여 반죽이 바닥나면 끝나요.'],['star','난이도와 곡을 골라요','쉬움, 보통, 어려움, 지옥 네 단계예요. 끝까지 가면 점점 빨라져요.']]};
const steps=STEPS[game];if(!steps)return;
const css=`.bvt{position:fixed;inset:0;z-index:50;background:rgba(15,20,18,.62);display:flex;align-items:flex-end;justify-content:center;padding:16px;font-family:"Gowun Dodum",sans-serif}
.bvt .c{background:#fffdf6;color:#2a2420;border-radius:24px;max-width:420px;width:100%;padding:18px 18px calc(16px + env(safe-area-inset-bottom));text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:bvu .3s}
@keyframes bvu{from{transform:translateY(40px);opacity:0}}
.bvt svg{width:100%;max-width:260px;height:130px;display:block;margin:0 auto 6px;background:#f4efe3;border-radius:16px}
.bvt h3{margin:4px 0 4px;font:400 22px/1.2 Jua,sans-serif}
.bvt p{margin:0 0 12px;font-size:15px;line-height:1.5;color:#5a5048}
.bvt .d{display:flex;justify-content:center;gap:6px;margin-bottom:12px}.bvt .d i{width:8px;height:8px;border-radius:50%;background:#e2d8c4}.bvt .d i.on{background:#f08a3a;width:20px;border-radius:4px}
.bvt .b{display:flex;gap:8px}.bvt button{flex:1;min-height:50px;border:0;border-radius:16px;font:400 18px Jua,sans-serif;cursor:pointer}
.bvt .n{background:#f08a3a;color:#fff;box-shadow:0 4px 0 #b0581c}.bvt .s{flex:0 0 96px;background:#efe8da;color:#5a5048}
.bvh{animation:bvp 1.1s infinite}@keyframes bvp{50%{transform:translate(var(--x,0),4px)}}
.bvr{animation:bvo 1.1s infinite;transform-box:fill-box;transform-origin:center}@keyframes bvo{from{transform:scale(.4);opacity:1}to{transform:scale(1.8);opacity:0}}
@media (prefers-reduced-motion:reduce){.bvh,.bvr,.bvt .c{animation:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const w=document.createElement('div');w.className='bvt';w.setAttribute('role','dialog');w.setAttribute('aria-label','게임 안내');
let i=0;
function draw(){const [p,t,d]=steps[i];
 w.innerHTML=`<div class="c"><svg viewBox="0 0 160 96" aria-hidden="true">${PIC[p]}</svg><h3>${t}</h3><p>${d}</p><div class="d">${steps.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><div class="b"><button class="s">건너뛰기</button><button class="n">${i===steps.length-1?'시작하기':'다음'}</button></div></div>`;
 w.querySelector('.s').onclick=done;w.querySelector('.n').onclick=()=>{i<steps.length-1?(i++,draw()):done()}}
function done(){try{localStorage.setItem(key,'1')}catch(e){}w.remove()}
w.addEventListener('pointerdown',e=>e.stopPropagation());
const show=()=>{document.body.appendChild(w);draw()};
document.readyState==='loading'?addEventListener('DOMContentLoaded',show):show();

})();
})();
