// Mesin game: fisika, rintangan, dan gambar di <canvas>. Tidak bergantung pada React.
// Pengaturan cepat: cari "360+6.5*lama" untuk mengubah kecepatan awal (360),
// percepatan per detik (6.5), dan batas tertinggi (1150).
import { TOKOH } from './tokoh.js'

export function buatMesin(cv, { namaTokoh, saatHud, saatTamat }) {
  const c = cv.getContext('2d')
  const img = {}
  for (const t of TOKOH) for (const p of ['kepala', 'badan', 'lengan', 'kaki']) {
    const m = new Image()
    m.src = t.gambar[p]
    img[p + t.k] = m
  }

  /* ukuran: 1 satuan dunia = S piksel css */
  let W=0,H=0,S=1,G=0;
  const ukur=()=>{const r=devicePixelRatio||1,w=innerWidth,h=innerHeight;S=Math.min(h/640,w/700);cv.width=w*r;cv.height=h*r;W=w/S;H=h/S;G=H-Math.max(135,H*.23);c.setTransform(r*S,0,0,r*S,0,0)};
  ukur();

  /* suara */
  let ac;
  let bunyi=true;
  const nada=(f,d=.1,t='square',v=.05,ke=f)=>{if(!bunyi)return;try{ac??=new AudioContext;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(ke,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)}catch{}};

  /* keadaan */
  let jamTamat,raf,fase='menu',D,V,y,vy,lompat,jatuh,kebal,tameng,kr,regu,jejak,benda,koin,jurang,teman,terbang,serpih,teks,spawnX,temanX,lama,level,T=0;
  const baru=()=>{lama=0;level=1;D=0;V=360;y=0;vy=0;lompat=0;jatuh=false;kebal=0;tameng=0;kr=0;regu=[0,1,2].map(i=>({i,o:i*84}));jejak=[{d:-999,y:0},{d:0,y:0}];benda=[];koin=[];jurang=[];teman=[];terbang=[];serpih=[];teks=[];spawnX=900;temanX=0};
  baru();
  const X0=()=>Math.max(235,W*.3), acak=(a,b)=>a+Math.random()*(b-a);
  const ucap=(s)=>teks.push({s,t:1.6});
  let hudLama='';
  const hud=()=>{const d={jarak:Math.floor(D/50),kerupuk:kr,laju:Math.round(V/36)/10,regu:regu.map(r=>r.i),tameng:Math.round((1-tameng/8)*20)*5};const t=JSON.stringify(d);if(t!==hudLama){hudLama=t;saatHud(d)}};
  const pimpin=i=>{const p=regu.findIndex(r=>r.i===i);if(fase!=='main'||p<1)return;regu.unshift(regu.splice(p,1)[0]);nada(520,.08,'triangle',.08,780);hud()};

  const loncat=()=>{if(fase!=='main'||jatuh)return;
   if(y===0&&lompat===0){vy=980;lompat=1;nada(300,.16,'square',.04,620)}
   else if(lompat===1&&regu[0].i===0){vy=860;lompat=2;nada(450,.18,'square',.04,900);debu(0,y,'#fff',7)}};
  const lepas=()=>{if(vy>420)vy=420};
  const debu=(dx,yy,w,n=10)=>{for(let k=0;k<n;k++)serpih.push({x:D+dx,y:yy+acak(0,50),vx:acak(-200,260),vy:acak(60,420),t:acak(.4,.8),w,r:acak(5,12)})};

  const kena=(kejeblos)=>{const r=regu.shift();terbang.push({i:r.i,x:D,y:Math.max(y,20),t:0});ucap(namaTokoh(r.i)+' terbang dulu!');nada(340,.4,'sawtooth',.05,110);
   if(kejeblos){y=0;vy=0;lompat=0;for(const j of jejak)j.y=Math.max(0,j.y)}
   jatuh=false;kebal=1.9;temanX=D+V*6;
   if(!regu.length){fase='tamat';clearTimeout(jamTamat);jamTamat=setTimeout(tamat,1100)}hud()};
  const tamat=()=>{if(fase!=='tamat')return;const m=Math.floor(D/50);saatTamat({meter:m,kerupuk:kr,skor:m+kr*5})};

  /* rintangan: lebar, tinggi, kecepatan minimal */
  const JENIS={peti:[60,58,0],kerucut:[44,56,0],pagar:[84,66,0],tumpuk:[60,112,400],gerobak:[124,92,450]};
  const sebar=()=>{while(spawnX<D+W+300){
   const x=spawnX,ada=Object.keys(JENIS).filter(k=>JENIS[k][2]<=V);
   if(x>2200&&Math.random()<.24){const w=V*acak(.28,.4);jurang.push({x,w});for(let k=0;k<5;k++)koin.push({x:x-30+(w+60)*k/4,y:70+150*Math.sin(Math.PI*k/4)});spawnX+=w}
   else{const j=ada[Math.random()*ada.length|0],[w,h]=JENIS[j];benda.push({j,x,w,h});if(Math.random()<.6)for(let k=0;k<5;k++)koin.push({x:x+w/2+(k-2)*52,y:h+40+75*Math.sin(Math.PI*k/4)})}
   const jeda=V*acak(1.2,1.95);
   if(Math.random()<.6)for(let k=0;k<4;k++)koin.push({x:spawnX+jeda*.45+k*48,y:50});
   if(regu.length<3&&!teman.length&&spawnX>temanX){const ada=regu.map(r=>r.i),h=[0,1,2].filter(i=>!ada.includes(i));teman.push({i:h[Math.random()*h.length|0],x:spawnX+jeda*.55,y:70});temanX=spawnX+V*12}
   spawnX+=jeda}};

  const langkah=dt=>{T+=dt;
   for(const p of serpih){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=1300*dt;p.t-=dt}serpih=serpih.filter(p=>p.t>0);
   for(const t of teks)t.t-=dt;teks=teks.filter(t=>t.t>0);
   for(const t of terbang)t.t+=dt;terbang=terbang.filter(t=>t.t<5);
   if(fase==='menu'){D+=70*dt;return}
   if(fase!=='main')return;
   lama+=dt;V=Math.min(1150,360+6.5*lama);D+=V*dt;const lv=1+Math.floor(lama/12);if(lv>level&&V<1150){level=lv;ucap('Makin cepat!');nada(600,.25,'triangle',.08,1200)}sebar();kebal=Math.max(0,kebal-dt);tameng=Math.max(0,tameng-dt);
   const J=jurang.find(j=>D>j.x+8&&D<j.x+j.w-8);
   if(J&&kebal>0)kebal=Math.max(kebal,.1);
   const tanah=!J||kebal>0;
   if(y>0||vy>0||!tanah||jatuh){vy-=2600*dt;y+=vy*dt;
    if(y<=0){if(tanah&&!jatuh){if(vy<-500)debu(0,-20,'#d9c08a',5);y=0;vy=0;lompat=0}else{jatuh=true;if(y<-170)kena(true)}}}
   if(!regu.length)return;
   jejak.push({d:D,y});while(jejak.length>2&&jejak[1].d<D-420)jejak.shift();
   regu.forEach((r,n)=>r.o+=(n*84-r.o)*Math.min(1,dt*7));
   if(!kebal&&!jatuh)for(const b of benda)if(!b.x0&&D+22>b.x+6&&D-22<b.x+b.w-6&&y<b.h-8){
    if(regu[0].i===2&&!tameng){b.x0=1;tameng=8;debu(40,20,'#c98a4b',18);ucap('Hancur!');nada(160,.25,'sawtooth',.07,60)}else{kena(false);if(!regu.length)return}break}
   const mag=regu[0].i===1?250:0;
   for(const k of koin){const dx=D-k.x,dy=y+75-k.y,j=Math.hypot(dx,dy);if(j<mag){k.x+=dx/j*900*dt;k.y+=dy/j*900*dt}if(j<62){k.x0=1;kr++;nada(880,.07,'triangle',.07,1320)}}
   for(const t of teman)if(Math.abs(t.x-D)<55&&y<t.y+130){t.x0=1;regu.push({i:t.i,o:-20});ucap(namaTokoh(t.i)+' kembali!');nada(520,.3,'triangle',.1,1040);hud()}
   const sisa=a=>a.filter(o=>!o.x0&&o.x+(o.w||0)>D-X0()-200);benda=sisa(benda);koin=sisa(koin);jurang=sisa(jurang);teman=sisa(teman);
   hud()};

  /* gambar */
  const kotak=(x,yy,w,h,f,s,t,d=18)=>{c.fillStyle=s;c.beginPath();c.moveTo(x+w,yy);c.lineTo(x+w+d,yy-d*.6);c.lineTo(x+w+d,yy+h-d*.6);c.lineTo(x+w,yy+h);c.fill();c.fillStyle=t;c.beginPath();c.moveTo(x,yy);c.lineTo(x+d,yy-d*.6);c.lineTo(x+w+d,yy-d*.6);c.lineTo(x+w,yy);c.fill();c.fillStyle=f;c.fillRect(x,yy,w,h)};
  const acakTetap=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
  const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const campur=(a,b,t)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t))})`};
  const SUASANA=[ /* atas, bawah, matahari, bukit jauh, bukit dekat */
   ['#f08f8b','#ffd9b0','#fff0cf','#c99ac0','#9a7fb5'],
   ['#4b4796','#e58fa6','#ffd2a8','#7a6bb3','#5b4f94'],
   ['#8ccbe0','#fff0d2','#fffbe6','#a9c0dc','#8aa0c4']];
  const UK=.165;
  const tokoh=(i,x,kaki,p)=>{const k=TOKOH[i].k,s=p.s||1,g=(n,px,py,w,h,ax,ay,r)=>{const m=img[n+k];if(!m.naturalWidth)return;c.save();c.translate(ax,ay);c.rotate(r);c.drawImage(m,px-ax,py-ay,w,h);c.restore()};
   c.save();c.translate(x,kaki);c.scale(UK*s,UK*s);c.rotate(p.miring||0);c.translate(-496,-1206-(p.naik||0));
   const a=p.a||0,u=p.udara;
   g('kaki',335,905,205,310,419,945,u?.5:a*.55);
   c.save();c.translate(154,0);g('kaki',335,905,205,310,419,945,u?-.5:-a*.55);c.restore();
   g('lengan',180,580,200,370,263,640,u?1.9:.12-a*.5);
   c.save();c.translate(466,0);g('lengan',180,580,200,370,263,640,u?-1.9:-.12-a*.5);c.restore();
   g('badan',335,580,360,380,496,900,0);g('kepala',280,175,480,650,496,620,(p.kepala||0));c.restore()};
  const balon=(x,yy)=>{c.strokeStyle='#3a1f2b';c.lineWidth=2;c.beginPath();c.moveTo(x,yy+38);c.quadraticCurveTo(x+8,yy+62,x,yy+90);c.stroke();c.fillStyle='#d3322c';c.beginPath();c.ellipse(x,yy,31,38,0,0,7);c.fill();c.beginPath();c.moveTo(x-7,yy+44);c.lineTo(x+7,yy+44);c.lineTo(x,yy+35);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.ellipse(x-11,yy-13,6,11,.5,0,7);c.fill()};
  const kerupuk=(x,yy)=>{c.save();c.translate(x,yy);c.rotate(Math.sin(T*3+x*.01)*.3);c.fillStyle='#b5622f';c.beginPath();c.arc(1,3,19,0,7);c.fill();c.fillStyle='#fffaf0';c.beginPath();for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,r=18+(k%2?2.4:-1);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.strokeStyle='#eeb183';c.lineWidth=2.6;c.lineCap='round';c.beginPath();for(let k=0;k<3;k++){c.moveTo(-10+k*3,-7+k*6);c.quadraticCurveTo(-3+k*2,-13+k*7,9-k,-6+k*6)}c.stroke();c.restore()};
  const bukit=(dasar,t,lebar,lj,w)=>{c.fillStyle=w;c.beginPath();c.moveTo(0,H);const o=D*lj;for(let x=0;x<=W+30;x+=30){const a=(x+o)/lebar;c.lineTo(x,dasar-t*(.5+.32*Math.sin(a)+.18*Math.sin(a*2.3+1)))}c.lineTo(W+30,H);c.fill()};
  const RUMAH=[['#f5e3cd','#d4b99c','#b5493c','#7f2e28'],['#b9b6e6','#8985c4','#5d4a86','#40335f'],['#f0b5ae','#cb857f','#76612a','#4f3f17']];
  const rumah=(x,n)=>{const[a,b,at,at2]=RUMAH[n%3],h=100+acakTetap(n)*46,w=150,yy=G-h;kotak(x,yy,w,h,a,b,a,40);
   c.fillStyle=at2;c.beginPath();c.moveTo(x+w/2+40,yy-94);c.lineTo(x+w+62,yy-18);c.lineTo(x+w+18,yy+10);c.lineTo(x+w/2,yy-70);c.fill();c.fillStyle=at;c.beginPath();c.moveTo(x-18,yy+10);c.lineTo(x+w/2,yy-70);c.lineTo(x+w+18,yy+10);c.fill();
   c.fillStyle='#4b2c33';c.fillRect(x+18,G-66,36,66);c.fillStyle='#ffe9a8';c.fillRect(x+80,yy+30,48,36);c.fillStyle=at;c.fillRect(x+102,yy+30,4,36);c.fillRect(x+80,yy+46,48,4);
   if(n%2){c.fillStyle='#8d1b1b';c.fillRect(x+66,yy+20,78,5);for(let k=0;k<6;k++){c.fillStyle=k%2?'#fff4e4':'#d3322c';c.fillRect(x+66+k*13,yy+8,13,20)}}};
  const kelapa=(x,n)=>{const h=200+acakTetap(n+9)*90,tx=x+26,ty=G-h;c.lineCap='butt';c.strokeStyle='#8a5a44';c.lineWidth=15;c.beginPath();c.moveTo(x,G);c.quadraticCurveTo(x-6,G-h*.5,tx,ty);c.stroke();c.strokeStyle='#5f3a2c';c.lineWidth=5;c.beginPath();c.moveTo(x+6,G);c.quadraticCurveTo(x,G-h*.5,tx+5,ty);c.stroke();
   for(let k=0;k<7;k++){const a=-Math.PI+k*Math.PI/6+Math.sin(T*1.2+n+k)*.04,ex=tx+Math.cos(a)*98,ey=ty+Math.sin(a)*62+34;c.fillStyle=k%2?'#8f7a35':'#6b5a22';c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+ex)/2,(ty+ey)/2-40,ex,ey);c.quadraticCurveTo((tx+ex)/2,(ty+ey)/2-10,tx,ty);c.fill()}
   c.fillStyle='#5f3a2c';for(const d of[-9,7]){c.beginPath();c.arc(tx+d,ty+9,9,0,7);c.fill()}};
  const rintang=(b,x)=>{const t=G+6,{w,h,j}=b;c.fillStyle='#3a1f2b30';c.beginPath();c.ellipse(x+w/2+12,t+4,w*.7,9,0,0,7);c.fill();
   const peti=yy=>{kotak(x,yy,w,56,'#c98a4b','#8f5a2b','#e4ad6c');c.strokeStyle='#8f5a2b';c.lineWidth=5;c.strokeRect(x+4,yy+4,w-8,48);c.beginPath();c.moveTo(x+6,yy+50);c.lineTo(x+w-6,yy+6);c.stroke()};
   if(j==='peti')peti(t-56);else if(j==='tumpuk'){peti(t-56);peti(t-112)}
   else if(j==='kerucut'){kotak(x-4,t-9,w+4,9,'#b3491f','#7d2f12','#d8632f',10);c.fillStyle='#f0692b';c.beginPath();c.moveTo(x+4,t-9);c.lineTo(x+w/2-5,t-h);c.lineTo(x+w/2+5,t-h);c.lineTo(x+w-6,t-9);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(x+11,t-25);c.lineTo(x+15,t-37);c.lineTo(x+w-17,t-37);c.lineTo(x+w-13,t-25);c.fill()}
   else if(j==='pagar'){for(const yy of[t-50,t-24])kotak(x-4,yy,w+8,9,'#d9b45a','#97762c','#f0d488',8);for(let k=0;k<4;k++)kotak(x+k*23,t-h+(k%2)*6,13,h-(k%2)*6,k%2?'#c9a04a':'#dcb964','#97762c','#f4dd9b',8)}
   else{kotak(x,t-62,w,44,'#5a56a8','#3d3a7d','#8582cf',20);c.fillStyle='#fff4e4';c.font='400 21px "Titan One",Figtree,sans-serif';c.textAlign='center';c.fillText('Bakso',x+w/2,t-33);c.fillStyle='#3a1f2b';for(const k of[8,w-18])c.fillRect(x+k,t-84,6,24);kotak(x-6,t-h-2,w+12,12,'#d3322c','#8d1b1b','#ee6a5f',20);for(const k of[26,w-26]){c.fillStyle='#3a1f2b';c.beginPath();c.arc(x+k,t-13,14,0,7);c.fill();c.fillStyle='#fff4e4';c.beginPath();c.arc(x+k,t-13,6,0,7);c.fill()}}};
  const ulang=(jarak,lj,f)=>{const o=D*lj,a=Math.floor((o-260)/jarak);for(let n=a;n*jarak-o<W+60;n++)f(n*jarak-o,n+50)};

  const gambar=()=>{const q=D/50/450,n=Math.floor(q)%3,p=Math.min(1,Math.max(0,(q%1-.8)*5)),w=k=>campur(SUASANA[n][k],SUASANA[(n+1)%3][k],p);
   const l=c.createLinearGradient(0,0,0,G);l.addColorStop(0,w(0));l.addColorStop(1,w(1));c.fillStyle=l;c.fillRect(0,0,W,H);
   c.fillStyle=w(2);c.beginPath();c.arc(W*.72,G-190,96,0,7);c.fill();
   c.fillStyle='#ffffff77';ulang(430,.05,(x,n)=>{const yy=G-430+acakTetap(n)*150,b=90+acakTetap(n+3)*70;c.fillRect(x,yy,b,24);c.fillRect(x+22,yy-20,b*.5,20);c.fillRect(x-18,yy+24,b*.7,14)});
   bukit(G,200,210,.1,w(3));bukit(G+10,120,150,.2,w(4));
   ulang(330,.45,(x,n)=>{if(acakTetap(n+20)<.68)rumah(x,n);else{kelapa(x+30,n);kelapa(x+120,n+3)}});
   ulang(330,.45,(x,n)=>{if(acakTetap(n+40)<.45)kelapa(x+262,n+7)});
   /* tanah dan sungai */
   const X=X0(),sx=v=>v-D+X;
   c.fillStyle='#7a4234';c.fillRect(0,G-10,W,60);c.fillStyle='#5b4d1e';c.fillRect(0,G-10,W,12);c.fillStyle='#5fa6b8';c.fillRect(0,G+46,W,H);c.fillStyle='#8fcbd2';ulang(90,1,x=>c.fillRect(x,G+62+6*Math.sin(T*2+x*.02),44,4));
   const tanah=(a,b)=>{if(b<a)return;c.fillStyle='#8f7a35';c.fillRect(a,G-14,b-a,34);c.fillStyle='#b39a4a';c.fillRect(a,G-14,b-a,7);c.fillStyle='#6b5a22';c.fillRect(a,G+20,b-a,9);c.fillStyle='#a8604a';c.fillRect(a,G+29,b-a,H);
    c.save();c.beginPath();c.rect(a,G+29,b-a,H);c.clip();c.fillStyle='#8a4a39';const o=D%64;for(let r=0;G+29+r*30<H;r++){c.fillRect(a,G+56+r*30,b-a,3);for(let x=-64-o+(r%2)*32;x<W+64;x+=64)c.fillRect(x+X%64,G+29+r*30,3,28)}c.restore()};
   let a=-10;for(const j of[...jurang].sort((p,q)=>p.x-q.x)){const g=sx(j.x);tanah(a,g);c.fillStyle='#6d3628';c.fillRect(g,G-8,12,H);a=g+j.w}tanah(a,W+10);
   if(fase==='menu')return;
   for(const b of benda)rintang(b,sx(b.x));
   for(const k of koin)kerupuk(sx(k.x),G-k.y);
   for(const t of teman){const g=Math.sin(T*3)*8;balon(sx(t.x),G-t.y-222+g);tokoh(t.i,sx(t.x),G-t.y+20+g,{udara:1,s:.82})}
   const yDi=d=>{for(let k=jejak.length-1;k>=0;k--)if(jejak[k].d<=d)return jejak[k].y;return 0};
   for(const r of[...regu].reverse()){const yy=yDi(D-r.o),x=X-r.o,f=D/36-r.o*.02,u=yy>4;
    if(yy>=0){c.fillStyle='#3a1f2b40';c.beginPath();c.ellipse(x,G+5,Math.max(16,42-yy*.1),8,0,0,7);c.fill()}
    if(kebal>0&&r===regu[0]&&Math.floor(T*12)%2)c.globalAlpha=.45;
    tokoh(r.i,x,G+4-yy,{a:Math.sin(f),naik:u?0:Math.abs(Math.cos(f))*42,udara:u,miring:.06,kepala:Math.sin(f)*.04});c.globalAlpha=1}
   if(regu[0]?.i===2&&!tameng){c.strokeStyle='#fff4e4';c.lineWidth=5;c.setLineDash([20,12]);c.lineDashOffset=-T*40;c.beginPath();c.ellipse(X,G-84-y,78,104,0,0,7);c.stroke();c.setLineDash([])}
   for(const t of terbang){const x=sx(t.x)+(D-t.x)*.75,yy=G-t.y-t.t*150-t.t*t.t*40;balon(x,yy-200);tokoh(t.i,x,yy,{udara:1,s:.85,miring:Math.sin(t.t*4)*.12})}
   for(const p of serpih){c.fillStyle=p.w;c.globalAlpha=Math.min(1,p.t*3);c.fillRect(sx(p.x),G-p.y,p.r,p.r)}c.globalAlpha=1;
   c.textAlign='center';c.font='400 34px "Titan One",Figtree,sans-serif';c.lineJoin='round';teks.slice(-1).forEach(t=>{const yy=Math.max(150,G-330)-(1.6-t.t)*18;c.strokeStyle='#3a1f2b';c.lineWidth=9;c.strokeText(t.s,W/2,yy);c.fillStyle='#fff';c.fillText(t.s,W/2,yy)})};

  let dulu=0;const putar=n=>{const dt=Math.min(.034,(n-dulu)/1000||0);dulu=n;if(fase!=='jeda'){langkah(dt/2);langkah(dt/2)}gambar();raf=requestAnimationFrame(putar)};

  raf = requestAnimationFrame(putar)
  addEventListener('resize', ukur)

  return {
    mulai() { clearTimeout(jamTamat); baru(); fase = 'main'; hudLama = ''; hud(); nada(440, .12, 'triangle', .08, 660) },
    menu() { clearTimeout(jamTamat); baru(); fase = 'menu' },
    jeda() { if (fase === 'main') fase = 'jeda' },
    lanjut() { if (fase === 'jeda') fase = 'main' },
    aturBunyi(v) { bunyi = v },
    loncat, lepas, pimpin,
    hancurkan() { cancelAnimationFrame(raf); clearTimeout(jamTamat); removeEventListener('resize', ukur); ac?.close() },
  }
}
