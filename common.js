// 심심풀이 마을 공통: 건물마다 배경음악 + 처음 들어온 게임마다 한 번 보여 주는 안내 카드
(function(){
const me=document.currentScript,game=me&&me.dataset.game;if(!game)return;
// ---- 배경음악: 건물마다 직접 작곡한 곡 ----
// 가락 한 마디 = 16칸, 숫자 = 5음계 몇 번째 음, '-' 늘이기, '.' 쉼
// 레이어: K 킥, S 스네어(snap이면 손가락 튕김), H 하이햇('s' 셰이커, 'o' 열린 햇), B 베이스('x' 으뜸·'5' 딸림·'o' 옥타브), W 걷는 베이스, A 아르페지오, P 패드, L 가락
const SONGS={
 hub:{file:'a/village.mp3',bpm:100,sw:.12,root:60,major:1,prog:[0,5,-3,-5],maj:[0,5,-5],lead:'flute',arp:'gaya',bass:'sine',vol:.3,
  K:'x.......x.......',S:'....x.......x...',snap:1,H:'..x...x...x...x.',B:'x.....5.x...5...',
  mel:{A:['5-.4.5.7-.5.4-2.','4---2-..0-......','5-.4.5.7-.8.7-5.','4---5-..2-......'],B:['7.7.8.7.5-..4-5.','7.7.8.9-..8-7...','7.7.8.7.5-..4-2.','4---.---0-......']},
  form:[['A',4,'KHBL','A'],['A',4,'KSHBLA','A'],['B',4,'KSHBLAP','B'],['B',4,'KSHBLAP','B'],['쉼',2,'KHBA',null]]},
 liar:{file:'a/bgm_police.mp3',bpm:96,sw:.33,root:57,prog:[0,5,0,7],maj:[7],lead:'vib',arp:'mari',bass:'pizz',vol:.32,
  K:'x.........x.....',S:'....x.......x...',snap:1,H:'x.x.x.x.x.x.x.x.',B:'',
  mel:{A:['0.0.3.5..3.0....','7-..6.5.3-......','0.0.3.5..3.0..2.','3---0-..........'],B:['5.5.7.8-..7.5...','6.5.3.5-........','5.5.7.8-..9.8.7.','5-------........']},
  form:[['A',4,'KSWH','A'],['A',4,'KSWHL','A'],['B',4,'KSWHLP','B'],['A',4,'KSWHLA','A'],['쉼',2,'SWH',null]]},
 alchemy:{file:'a/bgm_alchemy.mp3',bpm:80,sw:.15,root:50,prog:[0,-2,-4,-2],maj:[-2,-4],lead:'bell',arp:'mari',bass:'sine',vol:.34,
  K:'x.........x.....',S:'....x.......x...',H:'s.s.s.s.s.s.s.s.',B:'x.......x.......',
  mel:{A:['7-..5-..6-..4-..','5---------......','7-..5-..6-..8-..','7---------......'],B:['9-8-7-5-6---4---','5-------........','9-8-7-5-6---8---','7-------........']},
  form:[['A',4,'APB','A'],['A',4,'KHAPBL','A'],['B',4,'KSHAPBL','B'],['B',4,'KSHAPBL','B'],['쉼',2,'AP',null]]},
 mill:{file:'a/bgm_mill.mp3',bpm:92,sw:.2,root:55,major:1,prog:[0,-5,-3,-7],maj:[0,-5,-7],lead:'flute',arp:'mari',bass:'sine',vol:.3,
  K:'x.......x.......',S:'....x.......x...',H:'s.s.s.s.s.s.s.s.',B:'x.....5.x.....5.',
  mel:{A:['4-5-7-5-4---2---','0---2-4-2-------','4-5-7-5-8---7---','5---4-2-4-------'],B:['7-7-8-9-8---7---','5-4-5-7-5-------','7-7-8-9-a---9---','8-7-5-4-5-------']},
  form:[['A',4,'AHB','A'],['A',4,'KHABL','A'],['B',4,'KSHABLP','B'],['A',4,'KSHABLP','A'],['쉼',2,'AH',null]]},
 photo:{file:'a/bgm_photo.mp3',bpm:116,sw:0,root:52,major:1,prog:[0,-3,5,7],maj:[0,5,7],lead:'square',arp:'mari',bass:'square',vol:.26,
  K:'x...x...x...x...',S:'....x.......x...',H:'..x...x...x...x.',B:'x.o.x.o.x.o.x.o.',
  mel:{A:['5.5.4.5-.7.5-4.2','4-2-0-..........','5.5.4.5-.7.8-7.5','7-8-7-..........'],B:['8.7.5.7.8-..9-8.','7-5-4-..........','8.7.5.7.8-..9.a.','9-8-7-5-........']},
  form:[['A',4,'KHBL','A'],['A',4,'KSHBLA','A'],['B',4,'KSHBLP','B'],['B',4,'KSHBLAP','B'],['쉼',2,'KHB',null]]}};
const SONG=SONGS[game];
const BGM=SONG?(()=>{
 const SC=SONG.major?[0,2,4,7,9]:[0,3,5,7,10],mf=m=>440*Math.pow(2,(m-69)/12),dg=(d,b)=>b+12*Math.floor(d/5)+SC[d%5];
 const MEL={};for(const k in SONG.mel)MEL[k]=SONG.mel[k].map(b=>{const ev={};for(let s=0;s<16;s++){const c=b[s];if(c==='-'||c==='.')continue;let l=1;while(s+l<16&&b[s+l]==='-')l++;ev[s]={d:parseInt(c,36),l}}return ev});
 let ac,M,NB,AU=null,timer=null,nextT=0,st=0,bar=0,sec=0,on=false;
 const env=(t,v,a,d)=>{const n=ac.createGain();n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(v,t+a);n.gain.exponentialRampToValueAtTime(.0001,t+d);return n};
 const osc=(ty,f,t,d,f2)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.5);o.start(t);o.stop(t+d+.05);return o};
 const noi=(t,d,ft,ff,q,v)=>{const s=ac.createBufferSource();s.buffer=NB;const f=ac.createBiquadFilter();f.type=ft;f.frequency.value=ff;f.Q.value=q;s.connect(f).connect(env(t,v,.002,d)).connect(M);s.start(t,Math.random()*.5);s.stop(t+d+.05)};
 const lp=(f)=>{const n=ac.createBiquadFilter();n.type='lowpass';n.frequency.value=f;return n};
 const I={
  kick:t=>osc('sine',150,t,.25,45).connect(env(t,.6,.003,.25)).connect(M),
  snare:t=>{noi(t,.16,'bandpass',1900,.8,.18);osc('triangle',220,t,.08,160).connect(env(t,.08,.002,.08)).connect(M)},
  snap:t=>{noi(t,.03,'bandpass',2600,4,.5);noi(t+.012,.04,'bandpass',2000,3,.3)},
  hat:(t,c)=>c==='s'?noi(t,.06,'bandpass',6000,1,.06):noi(t,c==='o'?.2:.035,'highpass',8000,.7,c==='o'?.06:.05),
  bass:(t,f,d)=>{const ty=SONG.bass;if(ty==='pizz'){osc('triangle',f,t,.3).connect(lp(900)).connect(env(t,.35,.004,.3)).connect(M);return}
   if(ty==='square'){osc('square',f,t,d).connect(lp(700)).connect(env(t,.12,.005,d)).connect(M);return}
   osc('sine',f,t,d).connect(env(t,.32,.01,d)).connect(M);osc('sawtooth',f,t,d).connect(lp(300)).connect(env(t,.05,.01,d)).connect(M)},
  arp:(t,f)=>{if(SONG.arp==='gaya'){const o=osc('sawtooth',f,t,.6),n=ac.createBiquadFilter();n.type='lowpass';n.frequency.setValueAtTime(3000,t);n.frequency.exponentialRampToValueAtTime(400,t+.4);o.connect(n).connect(env(t,.05,.003,.6)).connect(M);return}
   osc('sine',f,t,.35).connect(env(t,.09,.002,.35)).connect(M);osc('sine',f*4,t,.08).connect(env(t,.025,.001,.08)).connect(M)},
  pad:(t,fs,d)=>{const n=lp(800),e=ac.createGain();e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(.03,t+.4);e.gain.setValueAtTime(.03,t+d*.8);e.gain.exponentialRampToValueAtTime(.0001,t+d);
   fs.forEach(f=>[.996,1.004].forEach(k=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f*k;o.connect(n);o.start(t);o.stop(t+d+.05)}));n.connect(e).connect(M)},
  lead:(t,f,d)=>{const ty=SONG.lead;
   if(ty==='vib'||ty==='bell'){const k=ty==='bell'?2.76:4;osc('sine',f,t,d+.8).connect(env(t,.13,.004,d+.8)).connect(M);osc('sine',f*k,t,.4).connect(env(t,.035,.002,.4)).connect(M);return}
   const o=ac.createOscillator();o.type=ty==='square'?'square':'triangle';o.frequency.setValueAtTime(f,t);
   const l=ac.createOscillator(),g=ac.createGain();l.frequency.value=5.5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(f*(ty==='square'?.006:.014),t+Math.min(d,.35));l.connect(g).connect(o.frequency);
   const v=ty==='square'?.05:.14,e=ac.createGain();e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v,t+.02);e.gain.setValueAtTime(v,t+d*.8);e.gain.exponentialRampToValueAtTime(.0001,t+d+.1);
   o.connect(lp(ty==='square'?2600:2200)).connect(e).connect(M);o.start(t);o.stop(t+d+.15);l.start(t);l.stop(t+d+.15)}};
 function play(t0){
  const F=SONG.form[sec],L=F[2],s=st,sd=60/SONG.bpm/4,t=t0+(s%2?SONG.sw*sd:0);
  const pr=SONG.prog[bar%SONG.prog.length],ch=SONG.root+pr,tri=SONG.maj.includes(pr)?[0,4,7]:[0,3,7];
  if(L.includes('K')&&SONG.K[s]==='x')I.kick(t);
  if(L.includes('S')&&SONG.S[s]==='x')SONG.snap?I.snap(t):I.snare(t);
  if(L.includes('H')&&SONG.H[s]!=='.')I.hat(t,SONG.H[s]);
  if(L.includes('B')){const c=SONG.B[s];if(c&&c!=='.')I.bass(t,mf(ch-12+(c==='5'?7:c==='o'?12:0)),sd*(SONG.bass==='square'?1.6:3))}
  if(L.includes('W')&&s%4===0)I.bass(t,mf(ch-12+[0,tri[1],7,10][s/4]),sd*3);
  if(L.includes('A')&&s%2===0)I.arp(t,mf(ch+12+[0,tri[1],7,12,7,tri[1]+12,12,7][s/2]));
  if(L.includes('P')&&s===0)I.pad(t,tri.map(x=>mf(ch+x)),sd*16);
  if(L.includes('L')&&F[3]){const e=MEL[F[3]][bar%4][s];if(e)I.lead(t,mf(dg(e.d,SONG.root+12)),Math.min(e.l*sd,1.2))}
  st++;if(st===16){st=0;bar++;if(bar>=F[1]){bar=0;sec=(sec+1)%SONG.form.length}}
 }
 function tick(){if(!on)return;while(nextT<ac.currentTime+.3){play(nextT);nextT+=60/SONG.bpm/4}}
 const ok=()=>{try{return localStorage.getItem('bv_bgm')!=='0'}catch(e){return true}};
 function start(){if(on||!ok()||window.BV_NOBGM)return;
  if(SONG.file){if(!AU){AU=new Audio(SONG.file);AU.loop=true;AU.volume=game==='hub'?.5:.38}on=true;AU.play().catch(()=>{on=false});return}try{ac=ac||new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  if(!NB){NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  on=true;M=ac.createGain();M.gain.setValueAtTime(.0001,ac.currentTime);M.gain.exponentialRampToValueAtTime(SONG.vol,ac.currentTime+1.2);M.connect(ac.destination);
  nextT=ac.currentTime+.15;st=0;bar=0;sec=0;timer=setInterval(tick,40)}
 function stop(){if(!on)return;on=false;if(SONG.file){AU&&AU.pause();return}clearInterval(timer);const m=M;try{m.gain.setTargetAtTime(.0001,ac.currentTime,.15)}catch(e){}setTimeout(()=>{try{m.disconnect()}catch(e){}},900)}
 document.addEventListener('pointerdown',start,true);document.addEventListener('keydown',start,true);
 document.addEventListener('visibilitychange',()=>{if(AU){document.hidden?AU.pause():on&&AU.play().catch(()=>{})}if(!ac)return;document.hidden?ac.suspend().catch(()=>{}):on&&ac.resume().catch(()=>{})});
 addEventListener('message',e=>{const d=e.data;if(d&&d.type==='bgm')d.on?start():stop()});
 return{start,stop,get on(){return on}};
})():null;
window.BVBGM=BGM;
// ---- 공통 손맛: 누를 때 살짝 눌리는 느낌, 짧은 진동, 성공 축하 꽃가루 ----
const BV=window.BV=window.BV||{};
const calm=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
BV.vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
(()=>{const s=document.createElement('style');s.textContent='button{transition:transform .08s ease,filter .08s}button:not(:disabled):active{transform:translateY(2px) scale(.97);filter:brightness(.96)}';document.head.appendChild(s)})();
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button,[role=button],.t,.orb,.cell,.sus,.slot,.card,.bld'))BV.vib(8)},true);
BV.celebrate=()=>{BV.vib([18,40,18]);if(calm)return;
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
