const tg=window.Telegram&&Telegram.WebApp;if(tg){try{tg.ready();tg.expand();tg.setHeaderColor('#f4ecdc');tg.setBackgroundColor('#f4ecdc')}catch(e){}}
const hap=t=>{try{tg&&tg.HapticFeedback&&(t=='ok'?tg.HapticFeedback.notificationOccurred('success'):t=='no'?tg.HapticFeedback.notificationOccurred('error'):tg.HapticFeedback.impactOccurred('light'))}catch(e){}};
const user=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;if(user)document.getElementById('hi').textContent='नमस्ते, '+user.first_name+' 👋';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let D=DAYS[0];
/* ===== सुरक्षा: डेटा कभी कोड की तरह न चले ===== */
const esc=x=>String(x).replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const ytid=x=>/^[\w-]{11}$/.test(x)?x:'';
const pdfp=x=>/^pdf\/[\w-]+\.pdf$/.test(x)?x:'#';
const imgp=x=>/^[\w-]+\.(jpg|png)$/.test(x)||/^thumbs\/[\w-]{11}\.jpg$/.test(x)?x:'logo.png';
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const k=a.dataset.act;
 if(k=='dayquiz'){window._qsrc=1;startQuiz(D);go('quiz')}else if(k=='again')startQuiz(QD);else if(k=='pdf')openPdf(e,a);else if(k=='none')e.preventDefault()});
const inTG=!!(tg&&tg.initData),isMob=/android|iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
/* PDF: Telegram के अंदर बाहर के ब्राउज़र में, बाकी जगह नए टैब में */
function openPdf(e,a){if(inTG&&tg.openLink){e.preventDefault();tg.openLink(new URL(a.getAttribute('href'),location.href).href)}}
/* स्ट्रीक: लगातार कैलेंडर दिन; एक दिन छूटा तो फिर से शुरू */
const dkey=o=>{const d=new Date();d.setDate(d.getDate()-o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function getStreak(){const s=store.get('streak',{n:0,last:''})||{};return s.last==dkey(0)||s.last==dkey(1)?Math.min(9999,Math.max(0,parseInt(s.n)||0)):0}
function addStreak(){const s=store.get('streak',{n:0,last:''})||{};if(s.last!=dkey(0))store.set('streak',{n:getStreak()+1,last:dkey(0)})}
function go(v){document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id=='v-'+v));document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));window.scrollTo(0,0);hap();
 if(v!='quiz')clearInterval(timer);else if(!window._qsrc){if(QD&&qi<QD.quiz.length&&(QD===D||QD.isPart))runTimer();else startQuiz(D)}window._qsrc=null;if(v=='pdf'){const f=document.getElementById('pdfv');if(isMob||inTG){f.style.display='none';document.getElementById('pdfm').style.display='block';document.getElementById('pdfimg').src=imgp(D.thumb);document.getElementById('pdfopen').href=pdfp(D.pdf)}else f.src=pdfp(D.pdf);document.getElementById('pdfdl').href=pdfp(D.pdf);document.getElementById('plabel').textContent=D.label}}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>go(b.dataset.v));
const COL=['#1864ab','#2b8a3e','#e8590c','#862e9c'];
function renderDay(){
 document.getElementById('days').innerHTML=DAYS.map(d=>`<button class="${d==D?'on':''}" data-id="${esc(d.id)}"><span>${esc(d.label.split(' ')[0])}</span>${esc(d.label.split(' ')[1])}</button>`).join('');
 document.querySelectorAll('#days button').forEach(b=>b.onclick=()=>{D=DAYS.find(d=>d.id==b.dataset.id);renderDay();hap()});
 document.getElementById('dlabel').textContent=D.label+' • '+D.wd;
 document.getElementById('vid').innerHTML=`<img src="${imgp(D.thumb)}" alt=""><div class="play"><i></i><b>सेलिएंट समाचार • ${esc(D.label)}</b></div>`;
 document.querySelector('#vid .play').onclick=()=>{hap();document.getElementById('vid').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${ytid(D.yt)}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`};
 document.getElementById('pdfbtn').onclick=()=>go('pdf');
 document.getElementById('ncount').textContent=D.news.length+' खबरें';
 document.getElementById('news').innerHTML=D.news.map((n,i)=>`<div><b>${String(i+1).padStart(2,'0')}</b><span>${esc(n[0])} <span class="tag" style="background:${n[1]=='अंतर्राष्ट्रीय'?'#1864ab':n[1]=='राज्य'?'#a61e4d':n[1]=='निधन'?'#495057':'#2b8a3e'}">${esc(n[1])}</span></span></div>`).join('');
 document.getElementById('arc').innerHTML=DAYS.map(d=>`<a href="#" data-id="${esc(d.id)}"><img src="${imgp(d.thumb)}" alt=""><div>${esc(d.label)}<small>${d.news.length} खबरें • वीडियो • PDF • क्विज़</small></div></a>`).join('');
 document.querySelectorAll('#arc a').forEach(a=>a.onclick=e=>{e.preventDefault();D=DAYS.find(d=>d.id==a.dataset.id);renderDay();go('home')});
 document.getElementById('stk').textContent=getStreak()}
/* ===== क्विज़ ===== */
let qi=0,sc=0,timer=null,tl=0,done=false;const TQ=20;let QD=null;
function startQuiz(src){QD=src||QD||D;if(!src&&QD.parts===undefined&&QD!==D&&!QD.isPart)QD=D;qi=0;sc=0;document.getElementById('qh').innerHTML=QD===D?`🎯 डेली क्विज़ <small id="qlabel">${esc(D.label)}</small>`:`🎯 क्विज़ <small id="qlabel">${esc(QD.t)}</small>`;drawQ()}
function ring(f){const C=2*Math.PI*22;return `<svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="#fff" stroke="#e2d6bd" stroke-width="5"/><circle id="arcq" cx="27" cy="27" r="22" fill="none" stroke="#a3221b" stroke-width="5" stroke-linecap="round" transform="rotate(-90 27 27)" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}"/><text id="tq" x="27" y="33" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="16">${TQ}</text></svg>`}
function drawQ(){clearInterval(timer);const box=document.getElementById('qbox'),Q=QD.quiz;
 if(qi>=Q.length){const m=sc==Q.length?'शानदार! पूरे नंबर 🎉':sc>=Q.length*.6?'बहुत बढ़िया! 👏':'थोड़ा और रिवीज़न करें 📖';
  if(!QD.isPart)addStreak();const st={n:getStreak()};
  box.innerHTML=`<div class="res"><div class="m">${m}</div><div class="sc">${sc}/${Q.length}</div><div class="qn">🔥 स्ट्रीक: ${st.n} दिन</div><div class="row"><button class="btn" data-act="again">↻ दोबारा</button><button class="btn r" id="shr">📤 शेयर करें</button></div></div>`;
  document.getElementById('shr').onclick=()=>{const t=`मैंने Salient Study का ${QD.label||QD.t} क्विज़ ${sc}/${Q.length} से पास किया! 🎯 आप भी आज़माएँ 👉 t.me/salientstudy`;if(tg&&tg.openTelegramLink)tg.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent('https://t.me/salientstudy')+'&text='+encodeURIComponent(t));else if(navigator.share)navigator.share({text:t})};
  if(sc>=Q.length*.8)confetti();document.getElementById('stk').textContent=st.n;return}
 const q=Q[qi];box.innerHTML=`<div class="qtop">${ring(1)}<div><div class="qn">प्रश्न ${qi+1}/${Q.length}</div><div class="qn" style="color:#1d1d1d">⏱ ${TQ} सेकंड</div></div><div class="qs">स्कोर ${sc}</div></div><div class="bar"><i style="width:${qi/Q.length*100}%"></i></div>
 <div class="q">${esc(q.q)}</div>${q.o.map((o,k)=>`<button class="op" data-k="${k}"><i style="background:${COL[k]}">${'ABCD'[k]}</i>${esc(o)}</button>`).join('')}<div class="ex"></div><button class="btn k next">${qi<Q.length-1?'अगला प्रश्न →':'रिज़ल्ट देखें →'}</button>`;
 tl=TQ;done=false;runTimer();
 box.querySelectorAll('.op').forEach(b=>b.onclick=()=>answer(+b.dataset.k))}
function runTimer(){clearInterval(timer);if(done)return;const C=2*Math.PI*22;timer=setInterval(()=>{tl-=.1;const a=document.getElementById('arcq');if(!a)return clearInterval(timer);a.style.strokeDashoffset=C*(1-Math.max(0,tl)/TQ);if(tl<6)a.style.stroke='#e8590c';document.getElementById('tq').textContent=Math.max(0,Math.ceil(tl));if(tl<=0){clearInterval(timer);answer(-1)}},100)}
function answer(k){clearInterval(timer);done=true;const q=QD.quiz[qi],box=document.getElementById('qbox');const ok=k==q.a;if(ok)sc++;hap(ok?'ok':'no');
 box.querySelectorAll('.op').forEach(b=>{b.disabled=true;const j=+b.dataset.k;if(j==q.a)b.classList.add('ok');else if(j==k)b.classList.add('no');else b.classList.add('dim')});
 const ex=box.querySelector('.ex');ex.classList.add('on');ex.style.borderColor=ok?'#2b8a3e':'#c92a2a';ex.innerHTML=(ok?'✔ <b>सही!</b> ':k<0?'⏰ <b>समय खत्म!</b> ':'✘ <b>गलत।</b> ')+esc(q.e);
 box.querySelector('.qs').textContent='स्कोर '+sc;if(ok)confetti(40);const n=box.querySelector('.next');n.classList.add('on');n.onclick=()=>{qi++;drawQ()}}
function confetti(N=140){const c=document.getElementById('cf'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const P=[...Array(N)].map((_,i)=>({x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,c:['#a3221b','#1864ab','#2b8a3e','#ffd166','#862e9c'][i%5],r:Math.random()*6}));let f=0;
 (function s(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;x.save();x.translate(p.x,p.y);x.rotate(f/8+p.r);x.fillStyle=p.c;x.fillRect(-5,-3,10,6);x.restore()});if(++f<90)requestAnimationFrame(s);else x.clearRect(0,0,c.width,c.height)})()}
renderDay();
function renderTopics(){document.getElementById('tp').innerHTML='';
 document.getElementById('ser').style.display='grid';
 document.getElementById('ser').innerHTML=`<a href="#" data-t="ca"><div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:56px;background:#1864ab;border-bottom:2px solid #1d1d1d">📰</div><div>दैनिक करंट अफेयर्स<small>${DAYS.length} दिन • वीडियो • PDF • क्विज़</small></div></a>`+
 TOPICS.map(x=>`<a href="#" data-t="${esc(x.id)}"><div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:56px;background:${esc(x.c)};border-bottom:2px solid #1d1d1d">${esc(x.e)}</div><div>${esc(x.t)}<small>${x.parts.length} भाग • ${esc(x.s)}</small></div></a>`).join('')+
 `<a href="#" style="border-style:dashed;opacity:.65" data-act="none"><div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:48px;border-bottom:2px dashed #1d1d1d">➕</div><div>नए विषय<small>जल्द आ रहे हैं</small></div></a>`;
 document.querySelectorAll('#ser a[data-t]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();if(a.dataset.t=='ca')return go('arc');openTopic(TOPICS.find(x=>x.id==a.dataset.t))})}
function openTopic(T){if(T&&T.type=='course')return openCourse(T);document.getElementById('ser').style.display='none';
 document.getElementById('tp').innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← सभी विषय</button><div class="h">${esc(T.e)} ${esc(T.t)}</div>`+T.parts.map((p,k)=>`<div class="qbox" style="margin-bottom:14px"><div style="font:700 19px Hind">${esc(p.t)}</div><div class="qn" style="margin:4px 0 10px">${esc(p.s)}</div>
 ${p.yt?`<div class="vid" style="max-height:52vh"><iframe src="https://www.youtube-nocookie.com/embed/${ytid(p.yt)}?playsinline=1&rel=0" allowfullscreen></iframe></div>`:`<div class="streak" style="margin:0 0 10px">🎬 <div>वीडियो जल्द जुड़ेगा</div></div>`}
 ${(()=>{const hq=Array.isArray(p.quiz)&&p.quiz.length,B=[];if(p.pdf)B.push(`<a class="btn" href="${pdfp(p.pdf)}" target="_blank" rel="noopener" data-act="pdf">📄 नोट्स PDF</a>`);if(p.fs)B.push(`<a class="btn" style="background:#fff3c4" href="${pdfp(p.fs)}" target="_blank" rel="noopener" data-act="pdf">📋 फ़ैक्ट शीट</a>`);if(hq)B.push(`<button class="btn r" data-k="${k}">🎯 क्विज़ (${p.quiz.length})</button>`);if(!B.length)return'';if(B.length==3)B[2]=B[2].replace('class="btn r"','class="btn r" style="grid-column:1/-1"');return `<div class="row"${B.length==1?' style="grid-template-columns:1fr"':''}>${B.join('')}</div>`})()}</div>`).join('');
 document.getElementById('tback').onclick=()=>{hap();renderTopics()};
 document.querySelectorAll('#tp button[data-k]').forEach(b=>b.onclick=()=>{const p=T.parts[+b.dataset.k];p.isPart=1;p.label=T.t+' • '+p.t;window._qsrc=1;startQuiz(p);go('quiz')})}
let VIDS={},PLS=[],MHPL=null;
renderTopics();
/* ===== YouTube प्लेलिस्ट: GitHub रोबोट हर घंटे playlists.json, videos.json और thumbs/ बनाता है ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#ser .plc{position:relative;display:block;border:2px solid var(--ink);border-radius:16px;overflow:hidden;aspect-ratio:3/4;background:linear-gradient(150deg,var(--g1),var(--g2));box-shadow:4px 4px 0 rgba(0,0,0,.15);text-decoration:none;color:#fff}
#ser .plc div{padding:0;font:inherit}
#ser .plc img{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;object-fit:cover;border:0;transition:transform .4s}#ser .plc:active img{transform:scale(1.05)}
#ser .plc .ic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:54px;padding-bottom:30%}
#ser .plc .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 28%,rgba(0,0,0,.55) 58%,rgba(0,0,0,.93))}
#ser .plc .nm{position:absolute;left:10px;right:10px;bottom:10px;font:700 16px/1.2 Hind;text-shadow:0 2px 6px rgba(0,0,0,.6)}
#ser .plc .nm small{display:block;font:600 12px Hind;color:#ffd166;margin-top:3px;padding:0}
#ser .plc .bd{position:absolute;top:8px;right:8px;background:rgba(0,0,0,.65);color:#fff;font:800 11px Poppins;border-radius:20px;padding:3px 9px;backdrop-filter:blur(4px)}
#ser .plc .pl{position:absolute;top:8px;left:8px;width:30px;height:30px;border-radius:50%;background:var(--red);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.4)}
#ser .plc .pl:after{content:"";border-left:10px solid #fff;border-top:6px solid transparent;border-bottom:6px solid transparent;margin-left:3px}
.vrow{display:flex;gap:12px;align-items:center;background:var(--card);border:2px solid var(--ink);border-radius:14px;padding:8px;margin-bottom:10px;box-shadow:3px 3px 0 rgba(0,0,0,.1)}
.vrow .th{position:relative;width:74px;flex:none;aspect-ratio:9/14;border-radius:10px;overflow:hidden;background:linear-gradient(150deg,#a3221b,#1d1d1d)}
.vrow .th img{width:100%;height:100%;object-fit:cover;display:block}
.vrow .th i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.vrow .th i:after{content:"";width:0;height:0;border-left:14px solid #fff;border-top:9px solid transparent;border-bottom:9px solid transparent;filter:drop-shadow(0 1px 3px #000);margin-left:4px}
.vrow b{display:block;font:700 15px/1.35 Hind}.vrow small{font:600 12px Hind;color:var(--mut)}
.vrow .no{font:800 13px Poppins;color:var(--red)}
.vplay{margin:-4px 0 12px}
.nv{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 2px 8px}
.nv::-webkit-scrollbar{display:none}
.nv a{flex:none;width:42%;scroll-snap-align:start;position:relative;aspect-ratio:9/14;border-radius:14px;overflow:hidden;border:2px solid var(--ink);background:linear-gradient(150deg,#1864ab,#1d1d1d);color:#fff;text-decoration:none;box-shadow:3px 3px 0 rgba(0,0,0,.12)}
.nv img{width:100%;height:100%;object-fit:cover;display:block}
.nv .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.88))}
.nv b{position:absolute;left:8px;right:8px;bottom:8px;font:700 13px/1.25 Hind;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.nv span{position:absolute;top:7px;left:7px;background:var(--red);font:700 11px Hind;border-radius:6px;padding:1px 7px}
.dots{display:flex;gap:5px;justify-content:center;margin-top:2px}.dots i{width:6px;height:6px;border-radius:3px;background:#cbbd9f;transition:all .3s}.dots i.on{width:16px;background:var(--red)}
</style>`);
const thumbp=v=>ytid(v)?'thumbs/'+v+'.jpg':'';
const GR=[['#a3221b','#5c0f0a'],['#1864ab','#0b2f55'],['#2b8a3e','#0f3d1b'],['#862e9c','#3b0f47'],['#e8590c','#7a2b02'],['#0b7285','#033a44'],['#5f3dc4','#26145e']];
const ICON=t=>/map|मैप|mapping/i.test(t)?'🗺️':/river|नदी/i.test(t)?'🏞️':/environment|पर्यावरण/i.test(t)?'🌿':/history|इतिहास/i.test(t)?'📜':/bihar|बिहार/i.test(t)?'🏯':/up |up$|उत्तर प्रदेश|यूपी/i.test(t)?'🏛️':/prelims|booster/i.test(t)?'🎯':/mains|paper/i.test(t)?'📝':/science|साइंस|sure shot/i.test(t)?'🔬':'🎬';
const vt=v=>((VIDS[v]&&VIDS[v].t)||'वीडियो').replace(/#\S+/g,'').trim();
function fixImgs(root){root.querySelectorAll('img[data-f]').forEach(i=>i.addEventListener('error',()=>i.remove(),{once:true}))}
function plCard(p,k,mh){const g=GR[(mh?0:k+1)%GR.length],c=p.v[0];
 return `<a href="#" class="plc" ${mh?'data-t="mh"':`data-pl="${k}"`} style="--g1:${g[0]};--g2:${g[1]}"><div class="ic">${ICON(p.t)}</div>${c?`<img data-f src="${thumbp(c)}" alt="" loading="lazy">`:''}<div class="sh"></div><div class="pl"></div><div class="bd">${p.v.length} वीडियो</div><div class="nm">${esc(mh?'आधुनिक भारत का इतिहास':p.t)}<small>${mh?'वीडियो • नोट्स • फ़ैक्ट शीट • क्विज़':'▶ प्लेलिस्ट देखें'}</small></div></a>`}
const _rt=renderTopics;
renderTopics=function(){_rt();const S=document.getElementById('ser'),ca=S.querySelector('a[data-t="ca"]');
 if(ca&&DAYS[0]){ca.outerHTML=`<a href="#" class="plc" data-t="ca" style="--g1:#1864ab;--g2:#0b2f55"><div class="ic">📰</div><img data-f src="${imgp(DAYS[0].thumb)}" alt=""><div class="sh"></div><div class="bd">${DAYS.length} दिन</div><div class="nm">दैनिक करंट अफेयर्स<small>वीडियो • PDF • क्विज़</small></div></a>`;fixImgs(S);
  S.querySelector('a[data-t="ca"]').onclick=e=>{e.preventDefault();hap();go('arc')}}
 if(!PLS.length&&!MHPL)return;
 S.querySelectorAll('a[data-act="none"]').forEach(a=>a.remove());
 if(MHPL){const m=S.querySelector('a[data-t="mh"]');if(m)m.outerHTML=plCard(MHPL,0,1)}
 S.insertAdjacentHTML('beforeend',PLS.map((p,k)=>plCard(p,k)).join(''));fixImgs(S);
 S.querySelectorAll('a[data-t="mh"]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();openTopic(TOPICS.find(x=>x.id=='mh'))});
 S.querySelectorAll('a[data-pl]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();openPl(+a.dataset.pl)})};
function openPl(k,play){const p=PLS[k];if(!p)return;go('ser');document.getElementById('ser').style.display='none';
 const T=document.getElementById('tp');
 T.innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← सभी विषय</button><div class="h">${ICON(p.t)} ${esc(p.t)} <small>${p.v.length} वीडियो</small></div>`+
 p.v.map((v,i)=>`<div class="vrow" data-v="${esc(v)}"><div class="th"><img data-f src="${thumbp(v)}" alt="" loading="lazy"><i></i></div><div style="flex:1"><span class="no">${String(i+1).padStart(2,'0')}</span><b>${esc(vt(v))}</b><small>▶ टैप करके देखें</small></div></div><div class="vplay" id="vp_${esc(v)}"></div>`).join('');
 fixImgs(T);document.getElementById('tback').onclick=()=>{hap();renderTopics()};
 T.querySelectorAll('.vrow').forEach(r=>r.onclick=()=>playIn(r.dataset.v));if(play)playIn(play,1)}
function playIn(v,scroll){if(!ytid(v))return;hap();document.querySelectorAll('.vplay').forEach(x=>x.innerHTML='');const b=document.getElementById('vp_'+v);if(!b)return;
 b.innerHTML=`<div class="vid" style="max-height:62vh"><iframe src="https://www.youtube-nocookie.com/embed/${ytid(v)}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`;
 if(scroll)setTimeout(()=>b.scrollIntoView({behavior:'smooth',block:'center'}),80)}
/* होम पर "नए वीडियो": प्लेलिस्ट के सबसे नए वीडियो, अपने आप खिसकते हैं */
let nvT=null;
function homeNew(){const all=[];PLS.concat(MHPL?[MHPL]:[]).forEach(p=>{const k=PLS.indexOf(p);p.v.forEach((v,i)=>{if(!all.some(x=>x.v==v))all.push({v,k,mh:p===MHPL,d:(VIDS[v]&&VIDS[v].d)||'',i,pt:p.t})})});
 if(!all.length)return;all.sort((a,b)=>b.d.localeCompare(a.d)||a.i-b.i);const L=all.slice(0,8);
 let box=document.getElementById('newv');if(!box){document.querySelector('#v-home .streak').insertAdjacentHTML('beforebegin','<div id="newv"></div>');box=document.getElementById('newv')}
 box.innerHTML=`<div class="h">🆕 नए वीडियो <small>प्लेलिस्ट से</small></div><div class="nv">${L.map((x,j)=>`<a href="#" data-j="${j}"><img data-f src="${thumbp(x.v)}" alt="" loading="lazy"><div class="sh"></div><span>${esc(x.mh?'आधुनिक भारत':x.pt)}</span><b>${esc(vt(x.v))}</b></a>`).join('')}</div><div class="dots">${L.map((_,j)=>`<i class="${j?'':'on'}"></i>`).join('')}</div>`;
 fixImgs(box);const S=box.querySelector('.nv'),D=box.querySelectorAll('.dots i');
 box.querySelectorAll('.nv a').forEach(a=>a.onclick=e=>{e.preventDefault();const x=L[+a.dataset.j];if(x.mh){go('ser');openTopic(TOPICS.find(t=>t.id=='mh'))}else openPl(x.k,x.v)});
 const at=()=>Math.round(S.scrollLeft/(S.firstElementChild.offsetWidth+10));
 S.addEventListener('scroll',()=>{const n=at();D.forEach((d,j)=>d.classList.toggle('on',j==n))},{passive:true});
 clearInterval(nvT);if(L.length>2)nvT=setInterval(()=>{if(document.hidden||!document.getElementById('v-home').classList.contains('on'))return;const n=at()+1,w=S.firstElementChild.offsetWidth+10;S.scrollTo({left:n*w>=S.scrollWidth-S.clientWidth+5?0:n*w,behavior:'smooth'})},3500)}
function mergeMH(p){const T=TOPICS.find(x=>x.id=='mh');if(!T)return;const num=x=>+((x.t.match(/^भाग\s*(\d+)/)||[])[1]||999);
 p.v.forEach((v,i)=>{const t=vt(v),m=t.match(/(?:Modern History\s*)?Part\s*(\d+)/i),n=m?+m[1]:i+1;if(T.parts.some(x=>x.yt==v))return;
  const seg=t.split('|').map(x=>x.replace(/#\S+/g,'').trim()).filter(x=>x&&!/Part\s*\d|Old NCERT/i.test(x));
  const q=T.parts.find(x=>num(x)==n);if(q){if(!q.yt)q.yt=v}else T.parts.push({t:'भाग '+n+': '+(seg[0]||'Modern History'),s:seg[1]||'',yt:v})});
 T.parts.sort((a,b)=>num(a)-num(b))}
const getJ=f=>fetch(f,{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]);
Promise.all([getJ('videos.json'),getJ('playlists.json')]).then(([v,p])=>{
 if(Array.isArray(v))v.forEach(x=>{if(x&&ytid(String(x.id))&&typeof x.t=='string')VIDS[x.id]={t:x.t,d:/^\d{4}-\d\d-\d\d$/.test(x.d)?x.d:''}});
 if(!Array.isArray(p))return;
 p.forEach(x=>{if(!x||typeof x.t!='string'||!Array.isArray(x.v))return;const v=x.v.filter(y=>typeof y=='string'&&ytid(y));if(!v.length)return;const q={t:x.t.slice(0,80),v};
  if(/current affairs|करंट|समाचार/i.test(q.t)){autoDays(q);return}const cr=COURSES().find(T=>(T.match&&new RegExp(T.match,'i').test(q.t)));if(cr){mergeCourse(cr,q);return}if(/modern history|आधुनिक/i.test(q.t)){MHPL=q;mergeMH(q)}else PLS.push(q)});
 if(AUTOADD){const was=D;DAYS.sort((a,b)=>b.id.localeCompare(a.id));if(was===OLD0)D=DAYS[0];renderDay()}homeCourses();if(!PLS.length&&!MHPL)return;if(!document.getElementById('tp').innerHTML)renderTopics();homeNew()});
/* ===== करंट अफेयर्स का नया वीडियो YouTube प्लेलिस्ट से अपने आप होम पर (PDF/क्विज़ बाद में data फ़ाइल से) ===== */
const HM=['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],HW=['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];
let AUTOADD=0;const OLD0=DAYS[0];
function autoDays(q){const have=new Set(DAYS.map(d=>d.yt)),dates=new Set(DAYS.map(d=>d.id)),top=DAYS.map(d=>d.id).sort().pop()||'';
 q.v.map(v=>({v,d:(VIDS[v]&&VIDS[v].d)||''})).filter(x=>x.d&&x.d>top&&!have.has(x.v)).sort((a,b)=>b.d.localeCompare(a.d)).forEach(x=>{
  if(dates.has(x.d))return;dates.add(x.d);const [y,m,dd]=x.d.split('-').map(Number),dt=new Date(y,m-1,dd);
  DAYS.push({auto:1,id:x.d,label:dd+' '+HM[m-1]+' '+y,wd:HW[dt.getDay()],yt:x.v,thumb:'thumbs/'+x.v+'.jpg',pdf:'',news:[],quiz:[]});AUTOADD=1})}
const _rd=renderDay;
renderDay=function(){_rd();const row=document.querySelector('#v-home .row');let n=document.getElementById('autonote');
 if(D.auto){row.style.display='none';if(!n){row.insertAdjacentHTML('afterend','<div id="autonote" class="streak" style="margin-top:12px">⏳ <div>आज की <b>PDF</b> और <b>10 प्रश्नों का क्विज़</b> जल्द जुड़ेंगे<br><small style="font-weight:600;color:#6b5a45">तब तक वीडियो देखें • पिछले दिनों के क्विज़ ऊपर तारीख चुनकर दें</small></div></div>')}
  document.getElementById('ncount').textContent='';document.getElementById('news').innerHTML='<div><b>⏳</b><span>आज की खबरों की सूची जल्द जुड़ेगी</span></div>'}
 else{row.style.display='';if(n)n.remove()}}
const _go=go;
go=function(v){if((v=='quiz'||v=='pdf')&&D&&D.auto){const r=DAYS.find(d=>!d.auto);if(r){D=r;renderDay()}}return _go(v)};
/* ===== कोर्स (जैसे RO/ARO मेन्स 2026): सिलेबस • वीडियो • उत्तर लेखन PDF =====
   data फ़ाइल के TOPICS में {id, type:'course', t, s, e, c, syllabus:'pdf/…pdf', parts:[{t, yt, pdf}]}
   YouTube पर उसी नाम (या RO MAINS) की प्लेलिस्ट हो तो उसके वीडियो अपने आप जुड़ जाते हैं। */
document.head.insertAdjacentHTML('beforeend',`<style>
.crs{border:2px solid var(--ink);border-radius:20px;overflow:hidden;background:linear-gradient(135deg,var(--g1),var(--g2));color:#fff;box-shadow:4px 4px 0 rgba(0,0,0,.15);position:relative}
.crs .in{padding:16px 16px 14px;position:relative}
.crs .tag{display:inline-block;background:#ffd166;color:#1d1d1d;font:800 12px Poppins;border-radius:20px;padding:3px 10px;margin-bottom:6px}
.crs h3{font:700 24px/1.2 Hind;margin:0}.crs p{font:600 14px Hind;opacity:.9;margin:4px 0 0}
.crs .em{position:absolute;right:12px;top:8px;font-size:58px;opacity:.9}
.crs .cnt{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.crs .cnt span{background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:3px 9px;font:700 12px Hind}
a.crs{display:block;text-decoration:none;margin:0 0 14px}
.ctabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.ctabs button{border:2px solid var(--ink);border-radius:14px;background:var(--card);padding:10px 4px;font:700 15px Hind;color:var(--ink)}
.ctabs button.on{background:var(--ink);color:#fff}
.ch{background:var(--card);border:2px solid var(--ink);border-radius:16px;padding:12px;margin-bottom:14px;box-shadow:3px 3px 0 rgba(0,0,0,.1)}
.ch .nt{font:700 17px/1.3 Hind;margin-bottom:8px}.ch .nt small{display:block;font:600 13px Hind;color:var(--mut)}
.ch .no{display:inline-block;background:var(--red);color:#fff;font:800 12px Poppins;border-radius:8px;padding:2px 8px;margin-right:6px}
.cempty{text-align:center;padding:26px 12px;border:2px dashed #cbbd9f;border-radius:16px;font:700 16px Hind;color:var(--mut)}
</style>`);
const COURSES=()=>TOPICS.filter(x=>x&&x.type=='course');
function courseCard(T,big){const n=T.parts.filter(p=>p.yt).length,m=T.parts.filter(p=>p.pdf).length,g=[T.c||'#5f3dc4',T.c2||'#26145e'];
 return `<a href="#" class="crs" data-course="${esc(T.id)}" style="--g1:${esc(g[0])};--g2:${esc(g[1])}"><div class="em">${esc(T.e||'📝')}</div><div class="in"><span class="tag">${big?'🔥 नया कोर्स':'कोर्स'}</span><h3>${esc(T.t)}</h3><p>${esc(T.s||'')}</p><div class="cnt"><span>📋 सिलेबस</span><span>🎬 ${n} वीडियो</span><span>✍️ ${m} उत्तर लेखन PDF</span></div></div></a>`}
function bindCourses(root){root.querySelectorAll('a[data-course]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();openCourse(TOPICS.find(x=>x.id==a.dataset.course))})}
function openCourse(T,tab){if(!T)return;go('ser');document.getElementById('ser').style.display='none';const _sc=document.getElementById('scourse');if(_sc)_sc.innerHTML='';tab=tab||'vid';
 const P=T.parts,el=document.getElementById('tp');
 const vids=P.map((p,i)=>`<div class="ch"><div class="nt"><span class="no">${String(i+1).padStart(2,'0')}</span>${esc(p.t)}${p.s?`<small>${esc(p.s)}</small>`:''}</div>${p.yt?`<div class="vid" style="max-height:58vh"><iframe src="https://www.youtube-nocookie.com/embed/${ytid(p.yt)}?playsinline=1&rel=0" loading="lazy" allowfullscreen></iframe></div>`:`<div class="streak" style="margin:0 0 8px">🎬 <div>वीडियो जल्द जुड़ेगा</div></div>`}${p.pdf?`<a class="btn r" style="display:block;text-align:center;margin-top:10px" href="${pdfp(p.pdf)}" target="_blank" rel="noopener" data-act="pdf">✍️ इस चैप्टर के प्रश्न-उत्तर (PDF)</a>`:''}</div>`).join('')||`<div class="cempty">🎬 पहला वीडियो जल्द आ रहा है</div>`;
 const pdfs=P.filter(p=>p.pdf).map(p=>`<a class="vrow" style="text-decoration:none;color:inherit" href="${pdfp(p.pdf)}" target="_blank" rel="noopener" data-act="pdf"><div class="th" style="width:58px;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:28px">✍️</div><div style="flex:1"><b>${esc(p.t)}</b><small>उत्तर लेखन • प्रश्न + मॉडल उत्तर • PDF</small></div></a>`).join('')||`<div class="cempty">✍️ उत्तर लेखन PDF जल्द आ रही हैं</div>`;
 const syl=T.syllabus?`<div class="ch"><div class="nt">📋 पूरा सिलेबस<small>परीक्षा का पाठ्यक्रम • PDF</small></div><a class="btn r" style="display:block;text-align:center" href="${pdfp(T.syllabus)}" target="_blank" rel="noopener" data-act="pdf">📄 सिलेबस खोलें</a></div>`:`<div class="cempty">📋 सिलेबस जल्द जुड़ेगा</div>`;
 el.innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← सभी विषय</button>${courseCard(T,1).replace('<a href="#" class="crs"','<div class="crs"').replace(/<\/a>$/,'</div>')}
 <div class="ctabs"><button data-ct="syl">📋 सिलेबस</button><button data-ct="vid">🎬 वीडियो</button><button data-ct="pdf">✍️ PDF</button></div><div id="cbody"></div>`;
 const body=document.getElementById('cbody'),show=t=>{body.innerHTML=t=='syl'?syl:t=='pdf'?pdfs:vids;el.querySelectorAll('[data-ct]').forEach(b=>b.classList.toggle('on',b.dataset.ct==t))};
 el.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{hap();show(b.dataset.ct)});show(tab);
 document.getElementById('tback').onclick=()=>{hap();renderTopics()}}
function homeCourses(){const C=COURSES();let b=document.getElementById('hcourse');
 if(!C.length){if(b)b.remove();return}
 if(!b){document.querySelector('#v-home .row').insertAdjacentHTML('afterend','<div id="hcourse" style="margin-top:14px"></div>');b=document.getElementById('hcourse')}
 b.innerHTML=C.map(T=>courseCard(T,1)).join('');bindCourses(b)}
const _rt2=renderTopics;
renderTopics=function(){_rt2();const S=document.getElementById('ser');COURSES().forEach(T=>{const a=S.querySelector(`a[data-t="${T.id}"]`);if(a)a.remove()});
 const C=COURSES();if(C.length){S.insertAdjacentHTML('beforebegin','<div id="scourse"></div>');const old=document.querySelectorAll('#scourse');old.forEach((x,i)=>{if(i<old.length-1)x.remove()});const sc=document.getElementById('scourse');sc.innerHTML=C.map(T=>courseCard(T)).join('');bindCourses(sc)}};
const _op=openTopic;
openTopic=function(T){const sc=document.getElementById('scourse');if(sc)sc.innerHTML='';return _op(T)};
function mergeCourse(T,p){const num=x=>+((x.t.match(/(?:चैप्टर|भाग|Chapter|Part)\s*(\d+)/i)||[])[1]||0);
 p.v.forEach((v,i)=>{if(T.parts.some(x=>x.yt==v))return;const t=vt(v),m=t.match(/(?:Chapter|Part|चैप्टर|भाग)\s*(\d+)/i),n=m?+m[1]:i+1;
  const q=T.parts.find(x=>num(x)==n);if(q){if(!q.yt)q.yt=v}else T.parts.push({t:'चैप्टर '+n+': '+(t.split('|')[0].trim()||'वीडियो'),yt:v})});
 T.parts.sort((a,b)=>(num(a)||999)-(num(b)||999))}
homeCourses();
/* ===== टेस्ट (जैसे नवंबर करंट अफेयर्स टेस्ट) =====
   data फ़ाइल में: const TESTS=[{id:'nov2026', t:'नाम', s:'विवरण', start:'2026-12-20T10:00:00+05:30', mins:30, neg:0, q:[{q,o:[4],a,e}]}]
   सीधा लिंक: https://salientstudy.github.io/?test=nov2026  (Telegram: t.me/SalientstudyBot/app?startapp=test-nov2026) */
document.head.insertAdjacentHTML('beforeend',`<style>
.tcard{display:block;text-decoration:none;color:#fff;border:2px solid var(--ink);border-radius:20px;overflow:hidden;margin:14px 0;background:linear-gradient(135deg,#e8590c,#a3221b 60%,#5c0f0a);box-shadow:4px 4px 0 rgba(0,0,0,.15);position:relative}
.tcard .in{padding:16px}.tcard .tg{display:inline-block;background:#ffd166;color:#1d1d1d;font:800 12px Poppins;border-radius:20px;padding:3px 10px}
.tcard h3{font:700 22px/1.25 Hind;margin:8px 0 2px}.tcard p{font:600 14px Hind;opacity:.92;margin:0}
.tcard .cd{display:flex;gap:8px;margin-top:12px}.tcard .cd div{flex:1;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);border-radius:12px;text-align:center;padding:6px 0;font:800 22px Poppins}
.tcard .cd small{display:block;font:600 11px Hind;opacity:.9}.tcard .go{margin-top:12px;background:#fff;color:#a3221b;border-radius:12px;text-align:center;padding:10px;font:700 17px Hind}
.tcard .em{position:absolute;right:12px;top:6px;font-size:54px}
#tov{position:fixed;inset:0;z-index:40;background:var(--bg);overflow:auto;padding:0 0 30px}
#tov .tb{position:sticky;top:0;z-index:2;background:var(--ink);color:#fff;display:flex;align-items:center;gap:10px;padding:12px 14px}
#tov .tb b{flex:1;font:700 16px/1.2 Hind}#tov .tb .tm{font:800 18px Poppins;background:#a3221b;border-radius:10px;padding:4px 10px}
#tov .tb button{background:none;border:0;color:#fff;font-size:24px}
#tov .bx{max-width:560px;margin:0 auto;padding:16px}
#tov .pal{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}#tov .pal button{width:36px;height:36px;border-radius:10px;border:2px solid var(--ink);background:var(--card);font:800 13px Poppins}
#tov .pal button.an{background:#1864ab;color:#fff}#tov .pal button.cu{outline:3px solid #e8590c}
#tov .tq{background:var(--card);border:2px solid var(--ink);border-radius:16px;padding:14px;font:700 18px/1.45 Hind;box-shadow:3px 3px 0 rgba(0,0,0,.1)}
#tov .to{display:block;width:100%;text-align:left;margin-top:10px;border:2px solid var(--ink);border-radius:14px;background:var(--card);padding:12px;font:600 16px/1.35 Hind}
#tov .to.sel{background:#1864ab;color:#fff}#tov .to.ok{background:#2b8a3e;color:#fff}#tov .to.no{background:#c92a2a;color:#fff}
#tov .nv2{display:flex;gap:10px;margin-top:16px}#tov .nv2 button{flex:1}
#tov input{width:100%;border:2px solid var(--ink);border-radius:12px;padding:12px;font:600 18px Hind;background:#fff;margin:10px 0}
#tov .big{font:800 54px Poppins;text-align:center;color:#a3221b}
#tov .rs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}#tov .rs div{background:var(--card);border:2px solid var(--ink);border-radius:12px;text-align:center;padding:8px;font:800 20px Poppins}#tov .rs small{display:block;font:600 12px Hind}
#tov .tex{font:600 14px/1.45 Hind;color:var(--mut);margin-top:8px}
</style>`);
const TPV=[];const TS=()=>((typeof TESTS!='undefined'&&Array.isArray(TESTS))?TESTS.filter(t=>t&&/^[\w-]+$/.test(t.id)):[]).concat(TPV);
const tget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},tset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const tname=()=>String(tget('t_name','')).replace(/[<>"'`&]/g,'').trim().slice(0,30);
const st=T=>new Date(T.start).getTime();
const fmtD=T=>{if(T.pv)return 'प्रीव्यू • अभी';const d=new Date(st(T)+19800000),h=d.getUTCHours();return HW[d.getUTCDay()]+', '+d.getUTCDate()+' '+HM[d.getUTCMonth()]+' • '+(h%12||12)+':'+String(d.getUTCMinutes()).padStart(2,'0')+(h<12?' AM':' PM')};
let tcdT=null;
function homeTests(){const L=TS().filter(t=>!t.pv);let b=document.getElementById('htest');if(!L.length){if(b)b.remove();return}
 if(!b){document.querySelector('#v-home .row').insertAdjacentHTML('afterend','<div id="htest"></div>');b=document.getElementById('htest')}
 const draw=()=>{const now=Date.now();b.innerHTML=L.map(T=>{const ms=st(T)-now,done=tget('t_res_'+T.id,null);let mid;
  if(ms>0){const s=Math.floor(ms/1000),D2=Math.floor(s/86400),H=Math.floor(s%86400/3600),M=Math.floor(s%3600/60),S=s%60;
   mid=`<div class="cd"><div>${D2}<small>दिन</small></div><div>${H}<small>घंटे</small></div><div>${M}<small>मिनट</small></div><div>${S}<small>सेकंड</small></div></div><div class="go">🔔 नाम दर्ज करें • टेस्ट ${fmtD(T)} पर खुलेगा</div>`}
  else if(!T.q||!T.q.length)mid=`<div class="go">⏳ प्रश्न कुछ ही देर में जुड़ रहे हैं</div>`;
  else mid=done?`<div class="go">✅ आपका स्कोर: ${done.sc}/${done.tot} • परिणाम देखें</div>`:`<div class="go">▶️ टेस्ट शुरू करें • ${T.q.length} प्रश्न • ${T.mins} मिनट</div>`;
  return `<a href="#" class="tcard" data-test="${esc(T.id)}"><div class="em">🏆</div><div class="in"><span class="tg">${ms>0?'📢 जल्द':done?'✅ दिया':'🔴 LIVE'}</span><h3>${esc(T.t)}</h3><p>${esc(T.s||'')} • ${fmtD(T)}</p>${mid}</div></a>`}).join('');
  b.querySelectorAll('[data-test]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();openTest(a.dataset.test)})};
 draw();clearInterval(tcdT);tcdT=setInterval(()=>{if(!document.hidden&&document.getElementById('v-home').classList.contains('on')&&!document.getElementById('tov'))draw()},1000)}
let tT=null,tTick=null;
const tAsk=(m,f)=>{try{if(tg&&tg.showConfirm&&tg.initData)return tg.showConfirm(m,ok=>{if(ok)f()})}catch(e){}if(confirm(m))f()};
const tSay=m=>{try{if(tg&&tg.showAlert&&tg.initData)return tg.showAlert(m)}catch(e){}alert(m)};
function tClose(){clearInterval(tTick);const o=document.getElementById('tov');if(o)o.remove();homeTests();try{history.replaceState(null,'',location.pathname)}catch(e){}}
function tShell(title,tm){let o=document.getElementById('tov');if(!o){document.body.insertAdjacentHTML('beforeend','<div id="tov"></div>');o=document.getElementById('tov')}
 o.innerHTML=`<div class="tb"><button id="tx">✕</button><b>${esc(title)}</b>${tm?`<span class="tm" id="ttm"></span>`:''}</div><div class="bx" id="tbx"></div>`;
 document.getElementById('tx').onclick=()=>{if(tT&&tT.run)return tAsk('टेस्ट बीच में बंद करें? आपके उत्तर सेव रहेंगे, समय चलता रहेगा।',tClose);tClose()};return document.getElementById('tbx')}
function openTest(id){const T=TS().find(x=>x.id==id);if(!T)return;clearInterval(tTick);tT={T};
 const res=tget('t_res_'+T.id,null);if(res)return tResult(T,res);
 const run=tget('t_run_'+T.id,null);if(run&&T.q&&T.q.length&&Date.now()>=st(T))return tRun(T,run);
 const bx=tShell(T.t);const ms=st(T)-Date.now(),ready=ms<=0&&T.q&&T.q.length;
 bx.innerHTML=`<div class="tq" style="font-weight:600">🏆 <b>${esc(T.t)}</b><div class="tex" style="color:var(--ink)">📅 ${fmtD(T)}<br>📝 प्रश्न: ${T.q&&T.q.length?T.q.length:'जल्द'} • ⏱ समय: ${T.mins?T.mins+' मिनट':'जल्द'}<br>✅ सही उत्तर: +1${T.neg?` • ❌ गलत: −${T.neg}`:' • गलत पर कोई कटौती नहीं'}</div></div>
 <div style="font:700 17px Hind;margin-top:16px">✍️ अपना नाम लिखें</div><input id="tnm" maxlength="30" placeholder="जैसे: राहुल कुमार, लखनऊ" value="${esc(tname()||(user&&user.first_name)||'')}">
 <div id="terr" style="color:#c92a2a;font:600 14px Hind;min-height:18px"></div><button class="btn r" style="width:100%" id="tgo">${ready?'▶️ टेस्ट शुरू करें':'✅ नाम सेव करें'}</button>
 <div class="tex" id="tinfo">${ready?'शुरू करते ही समय चलने लगेगा। बीच में ऐप बंद हो जाए तो दोबारा खोलकर वहीं से जारी रखें।':ms>0?'नाम सेव कर लें। टेस्ट तय समय पर इसी जगह खुलेगा।':'प्रश्न कुछ ही देर में जुड़ रहे हैं, थोड़ी देर बाद ऐप दोबारा खोलें।'}</div>`;
 document.getElementById('tgo').onclick=()=>{const n=document.getElementById('tnm').value.replace(/[<>"'`&]/g,'').trim();if(n.length<2){document.getElementById('terr').textContent='कम से कम 2 अक्षर का नाम लिखें';return}
  tset('t_name',n.slice(0,30));hap();if(!(Date.now()>=st(T)&&T.q&&T.q.length)){document.getElementById('terr').style.color='#2b8a3e';document.getElementById('terr').textContent='✅ नाम सेव हो गया: '+tname()+'। तय समय पर यहीं आइए।';return}
  const r={t0:Date.now(),ans:{},cur:0};tset('t_run_'+T.id,r);tRun(T,r)}}
function tRun(T,r){const bx=tShell(T.t,1);tT={T,run:r};const end=r.t0+T.mins*60000;
 const tick=()=>{const l=Math.max(0,end-Date.now()),m=Math.floor(l/60000),s=Math.floor(l%60000/1000),e=document.getElementById('ttm');if(e)e.textContent=m+':'+String(s).padStart(2,'0');if(l<=0)tSubmit(T,r,1)};
 const draw=()=>{const i=r.cur,q=T.q[i];
  bx.innerHTML=`<div style="font:700 14px Hind;color:var(--mut)">👤 ${esc(tname())} • प्रश्न ${i+1}/${T.q.length} • उत्तर दिए: ${Object.keys(r.ans).length}</div>
  <div class="pal">${T.q.map((_,k)=>`<button data-k="${k}" class="${r.ans[k]!=null?'an':''} ${k==i?'cu':''}">${k+1}</button>`).join('')}</div>
  <div class="tq">${i+1}. ${esc(q.q)}</div>${q.o.map((o,k)=>`<button class="to ${r.ans[i]===k?'sel':''}" data-o="${k}"><b>${'ABCD'[k]}.</b> ${esc(o)}</button>`).join('')}
  <div class="nv2"><button class="btn" id="tp" ${i?'':'disabled'}>← पिछला</button>${i<T.q.length-1?`<button class="btn r" id="tn">अगला →</button>`:`<button class="btn r" id="ts">✅ जमा करें</button>`}</div>
  ${r.ans[i]!=null?`<button class="btn" style="width:100%;margin-top:10px" id="tcl">उत्तर हटाएँ</button>`:''}<button class="btn" style="width:100%;margin-top:10px;background:#ffd166" id="ts2">✅ टेस्ट जमा करें</button>`;
  bx.querySelectorAll('.pal button').forEach(b=>b.onclick=()=>{r.cur=+b.dataset.k;tset('t_run_'+T.id,r);draw()});
  bx.querySelectorAll('.to').forEach(b=>b.onclick=()=>{hap();r.ans[i]=+b.dataset.o;tset('t_run_'+T.id,r);draw()});
  const g=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
  g('tp',()=>{r.cur--;tset('t_run_'+T.id,r);draw()});g('tn',()=>{r.cur++;tset('t_run_'+T.id,r);draw();scrollTo(0,0)});g('tcl',()=>{delete r.ans[i];tset('t_run_'+T.id,r);draw()});
  const sub=()=>{const left=T.q.length-Object.keys(r.ans).length;tAsk(left?`अभी ${left} प्रश्न छूटे हैं। फिर भी जमा करें?`:'टेस्ट जमा करें?',()=>tSubmit(T,r))};g('ts',sub);g('ts2',sub)};
 draw();tick();clearInterval(tTick);tTick=setInterval(tick,1000)}
function tSubmit(T,r,auto){clearInterval(tTick);if(tget('t_res_'+T.id,null))return;let sc=0,ok=0,no=0;T.q.forEach((q,i)=>{if(r.ans[i]==null)return;if(r.ans[i]===q.a){ok++;sc+=1}else{no++;sc-=(T.neg||0)}});
 const res={sc:Math.round(sc*100)/100,tot:T.q.length,ok,no,sk:T.q.length-ok-no,ans:r.ans,name:tname(),secs:Math.min(T.mins*60,Math.round((Date.now()-r.t0)/1000)),at:Date.now()};
 tset('t_res_'+T.id,res);try{localStorage.removeItem('t_run_'+T.id)}catch(e){}if(auto)tSay('⏱ समय पूरा! आपका टेस्ट अपने आप जमा हो गया।');if(res.ok/res.tot>=.7)confetti();tResult(T,res)}
function tResult(T,res){const bx=tShell(T.t);tT={T};const pct=Math.round(res.ok/res.tot*100);
 const share=`🏆 ${T.t}\n👤 ${res.name}\n✅ मेरा स्कोर: ${res.sc}/${res.tot} (${pct}%)\n\nआप भी दीजिए 👇\nhttps://salientstudy.github.io/?test=${T.id}`;
 bx.innerHTML=`<div class="tq" style="text-align:center"><div style="font:700 16px Hind;color:var(--mut)">👤 ${esc(res.name)}</div><div class="big">${res.sc}/${res.tot}</div><div style="font:700 18px Hind">${pct>=80?'शानदार! 🔥':pct>=60?'बहुत बढ़िया! 👏':pct>=40?'अच्छी कोशिश 👍':'और मेहनत करें 💪'}</div>
 <div class="tex">${esc(T.t)} • ${Math.floor(res.secs/60)} मिनट ${res.secs%60} सेकंड</div></div>
 <div class="rs"><div style="color:#2b8a3e">${res.ok}<small>सही</small></div><div style="color:#c92a2a">${res.no}<small>गलत</small></div><div>${res.sk}<small>छोड़े</small></div></div>
 <a class="btn r" style="display:block;text-align:center" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent('https://salientstudy.github.io/?test='+T.id)}&text=${encodeURIComponent(share)}">📤 स्कोर शेयर करें</a>
 <div style="font:700 18px Hind;margin:18px 0 6px">📖 उत्तर और व्याख्या</div>`+
 T.q.map((q,i)=>{const u=res.ans[i];return `<div class="tq" style="margin-bottom:10px;font-size:16px">${i+1}. ${esc(q.q)}${q.o.map((o,k)=>`<div class="to ${k===q.a?'ok':u===k?'no':''}" style="margin-top:6px">${'ABCD'[k]}. ${esc(o)}${k===q.a?' ✔':u===k?' ✘':''}</div>`).join('')}${u==null?'<div class="tex">⚪ आपने यह प्रश्न छोड़ा</div>':''}${q.e?`<div class="tex">💡 ${esc(q.e)}</div>`:''}</div>`}).join('')}
function tDeep(){let id='';try{id=new URLSearchParams(location.search).get('test')||''}catch(e){}
 if(!id){try{const sp=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.start_param;if(sp&&/^test-/.test(sp))id=sp.slice(5)}catch(e){}}
 let pv='';try{pv=new URLSearchParams(location.search).get('pv')||''}catch(e){}
 if(id&&pv==='ss'&&/^[\w-]+$/.test(id)){const T=TS().find(t=>t.id==id);if(T){const P=Object.assign({},T,{id:T.id+'_pv',pv:1,start:'2000-01-01T00:00:00+05:30',t:T.t+' • प्रीव्यू'});TPV.push(P);try{localStorage.removeItem('t_res_'+P.id);localStorage.removeItem('t_run_'+P.id)}catch(e){}return openTest(P.id)}}
 if(id&&/^[\w-]+$/.test(id)&&TS().some(t=>t.id==id))openTest(id)}
homeTests();tDeep();
/* ===== टेस्ट सेक्शन: फ़ोल्डर (जैसे करंट अफेयर्स टेस्ट) → टेस्ट =====
   data फ़ाइल में: const TEST_FOLDERS=[{id:'ca', t:'करंट अफेयर्स टेस्ट', s:'विवरण', e:'📰'}]; हर टेस्ट में folder:'ca' */
const TF=()=>{const F=(typeof TEST_FOLDERS!='undefined'&&Array.isArray(TEST_FOLDERS))?TEST_FOLDERS.filter(f=>f&&/^[\w-]+$/.test(f.id)):[];return F.length?F:[{id:'ca',t:'करंट अफेयर्स टेस्ट',s:'हर महीने का करंट अफेयर्स टेस्ट',e:'📰'}]};
const tStatus=T=>{const res=tget('t_res_'+T.id,null);if(res)return `✅ आपका स्कोर ${res.sc}/${res.tot}`;if(Date.now()<st(T))return '📢 '+fmtD(T);if(!T.q||!T.q.length)return '⏳ प्रश्न जल्द';return `🔴 LIVE • ${T.q.length} प्रश्न • ${T.mins} मिनट`};
function testSecCard(){const n=TS().filter(t=>!t.pv).length;return `<a href="#" class="crs" id="tsec" style="--g1:#e8590c;--g2:#7a2b02"><div class="em">🏆</div><div class="in"><span class="tag">🔴 LIVE टेस्ट</span><h3>टेस्ट सीरीज़</h3><p>नाम डालकर टेस्ट दें • स्कोर + व्याख्या</p><div class="cnt">${TF().map(f=>`<span>${esc(f.e||'📁')} ${esc(f.t)}</span>`).join('')}<span>📝 ${n} टेस्ट</span></div></div></a>`}
function openTestSec(fid){go('ser');document.getElementById('ser').style.display='none';const sc=document.getElementById('scourse');if(sc)sc.innerHTML='';
 const el=document.getElementById('tp'),F=TF();
 if(!fid){el.innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← सभी विषय</button><div class="h">🏆 टेस्ट सीरीज़ <small>फ़ोल्डर चुनें</small></div>`+
  F.map(f=>{const L=TS().filter(t=>!t.pv&&(t.folder||'ca')==f.id);return `<a href="#" class="vrow" style="text-decoration:none;color:inherit" data-tf="${esc(f.id)}"><div class="th" style="width:64px;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:32px;background:linear-gradient(150deg,#e8590c,#7a2b02)">${esc(f.e||'📁')}</div><div style="flex:1"><b>${esc(f.t)}</b><small>${esc(f.s||'')} • ${L.length} टेस्ट</small></div><span style="font-size:22px">›</span></a>`}).join('');
  el.querySelectorAll('[data-tf]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();openTestSec(a.dataset.tf)});document.getElementById('tback').onclick=()=>{hap();renderTopics()};return}
 const f=F.find(x=>x.id==fid)||F[0],L=TS().filter(t=>!t.pv&&(t.folder||'ca')==f.id).sort((a,b)=>st(b)-st(a));
 el.innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← टेस्ट सीरीज़</button><div class="h">${esc(f.e||'📁')} ${esc(f.t)} <small>${L.length} टेस्ट</small></div>`+
  (L.map(T=>`<a href="#" class="vrow" style="text-decoration:none;color:inherit" data-tid="${esc(T.id)}"><div class="th" style="width:64px;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:30px;background:linear-gradient(150deg,#a3221b,#1d1d1d)">🏆</div><div style="flex:1"><b>${esc(T.t)}</b><small>${tStatus(T)}</small></div><span style="font-size:22px">›</span></a>`).join('')||'<div class="cempty">📝 पहला टेस्ट जल्द आ रहा है</div>');
 el.querySelectorAll('[data-tid]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();openTest(a.dataset.tid)});document.getElementById('tback').onclick=()=>{hap();openTestSec()}}
const _rt3=renderTopics;
renderTopics=function(){_rt3();let sc=document.getElementById('scourse');if(!sc){document.getElementById('ser').insertAdjacentHTML('beforebegin','<div id="scourse"></div>');sc=document.getElementById('scourse')}
 sc.insertAdjacentHTML('afterbegin',testSecCard());document.getElementById('tsec').onclick=e=>{e.preventDefault();hap();openTestSec()}};
if(!document.getElementById('tp').innerHTML)renderTopics();

/* ===== इंस्टॉल (PWA) ===== */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
let dp=null;const ib=document.getElementById('inst');const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;if(!standalone&&!inTG)ib.style.display='flex'});
document.getElementById('instb').onclick=async()=>{if(dp){dp.prompt();await dp.userChoice;dp=null;ib.style.display='none'}else{document.getElementById('insth').textContent=/iphone|ipad/i.test(navigator.userAgent)?'Safari में ⬆️ Share → "Add to Home Screen" दबाएँ':'ब्राउज़र मेनू ⋮ → "Install app / Add to Home screen" दबाएँ'}};
if(!standalone&&!inTG&&/iphone|ipad/i.test(navigator.userAgent))ib.style.display='flex';
if(location.hash=='#install'&&!standalone)ib.style.display='flex';
