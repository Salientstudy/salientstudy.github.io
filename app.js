const tg=window.Telegram&&Telegram.WebApp;if(tg){try{tg.ready();tg.expand();tg.setHeaderColor('#f4ecdc');tg.setBackgroundColor('#f4ecdc')}catch(e){}}
const hap=t=>{try{tg&&tg.HapticFeedback&&(t=='ok'?tg.HapticFeedback.notificationOccurred('success'):t=='no'?tg.HapticFeedback.notificationOccurred('error'):tg.HapticFeedback.impactOccurred('light'))}catch(e){}};
const user=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;if(user)document.getElementById('hi').textContent='नमस्ते, '+user.first_name+' 👋';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let D=DAYS[0];
/* ===== सुरक्षा: डेटा कभी कोड की तरह न चले ===== */
const esc=x=>String(x).replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const ytid=x=>/^[\w-]{11}$/.test(x)?x:'';
const pdfp=x=>/^pdf\/[\w-]+\.pdf$/.test(x)?x:'#';
const imgp=x=>/^[\w-]+\.(jpg|png)$/.test(x)?x:'logo.png';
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
 if(VIDS.length)document.getElementById('ser').insertAdjacentHTML('afterbegin',`<a href="#" data-t="vids"><div style="aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:56px;background:#c92a2a;border-bottom:2px solid #1d1d1d">📺</div><div>सारे वीडियो<small>${VIDS.length} वीडियो • YouTube</small></div></a>`);
 document.querySelectorAll('#ser a[data-t]').forEach(a=>a.onclick=e=>{e.preventDefault();hap();if(a.dataset.t=='ca')return go('arc');if(a.dataset.t=='vids')return openVids();openTopic(TOPICS.find(x=>x.id==a.dataset.t))})}
function openTopic(T){document.getElementById('ser').style.display='none';
 document.getElementById('tp').innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← सभी विषय</button><div class="h">${esc(T.e)} ${esc(T.t)}</div>`+T.parts.map((p,k)=>`<div class="qbox" style="margin-bottom:14px"><div style="font:700 19px Hind">${esc(p.t)}</div><div class="qn" style="margin:4px 0 10px">${esc(p.s)}</div>
 ${p.yt?`<div class="vid" style="max-height:52vh"><iframe src="https://www.youtube-nocookie.com/embed/${ytid(p.yt)}?playsinline=1&rel=0" allowfullscreen></iframe></div>`:`<div class="streak" style="margin:0 0 10px">🎬 <div>वीडियो जल्द जुड़ेगा</div></div>`}
 ${(()=>{const hq=Array.isArray(p.quiz)&&p.quiz.length,B=[];if(p.pdf)B.push(`<a class="btn" href="${pdfp(p.pdf)}" target="_blank" rel="noopener" data-act="pdf">📄 नोट्स PDF</a>`);if(p.fs)B.push(`<a class="btn" style="background:#fff3c4" href="${pdfp(p.fs)}" target="_blank" rel="noopener" data-act="pdf">📋 फ़ैक्ट शीट</a>`);if(hq)B.push(`<button class="btn r" data-k="${k}">🎯 क्विज़ (${p.quiz.length})</button>`);if(!B.length)return'';if(B.length==3)B[2]=B[2].replace('class="btn r"','class="btn r" style="grid-column:1/-1"');return `<div class="row"${B.length==1?' style="grid-template-columns:1fr"':''}>${B.join('')}</div>`})()}</div>`).join('');
 document.getElementById('tback').onclick=()=>{hap();renderTopics()};
 document.querySelectorAll('#tp button[data-k]').forEach(b=>b.onclick=()=>{const p=T.parts[+b.dataset.k];p.isPart=1;p.label=T.t+' • '+p.t;window._qsrc=1;startQuiz(p);go('quiz')})}
let VIDS=[];
renderTopics();
/* ===== YouTube से अपने आप वीडियो: videos.json को GitHub रोबोट हर घंटे बनाता है ===== */
function autoMH(){const T=TOPICS.find(x=>x.id=='mh');if(!T)return;
 VIDS.slice().reverse().forEach(v=>{const m=v.t.match(/Modern History Part\s*(\d+)/i);if(!m)return;const n=+m[1];if(n<1||n>300)return;
  const seg=v.t.split('|').map(x=>x.replace(/#\S+/g,'').trim()).filter(x=>x&&!/Modern History Part|Old NCERT/i.test(x));
  const p=T.parts.find(x=>+((x.t.match(/^भाग\s*(\d+)/)||[])[1])==n);
  if(p){if(!p.yt)p.yt=v.id}else T.parts.push({t:'भाग '+n+': '+(seg[0]||'Modern History'),s:seg[1]||'',yt:v.id})});
 const num=x=>+((x.t.match(/^भाग\s*(\d+)/)||[])[1]||999);T.parts.sort((a,b)=>num(a)-num(b))}
function openVids(){document.getElementById('ser').style.display='none';
 document.getElementById('tp').innerHTML=`<button class="btn" style="margin-bottom:12px" id="tback">← सभी विषय</button><div class="h">📺 सारे वीडियो <small>${VIDS.length}</small></div>`+
 VIDS.map((v,k)=>`<div class="qbox" style="margin-bottom:12px;padding:12px"><div style="font:700 16px/1.35 Hind">${esc(v.t)}</div><div class="qn" style="margin:4px 0 8px">${esc(v.d)}</div><div id="vv${k}"><button class="btn r" style="width:100%" data-v="${k}">▶️ वीडियो चलाएँ</button></div></div>`).join('');
 document.getElementById('tback').onclick=()=>{hap();renderTopics()};
 document.querySelectorAll('#tp button[data-v]').forEach(b=>b.onclick=()=>{hap();const v=VIDS[+b.dataset.v];document.getElementById('vv'+b.dataset.v).innerHTML=`<div class="vid" style="max-height:60vh"><iframe src="https://www.youtube-nocookie.com/embed/${ytid(v.id)}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`})}
fetch('videos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(v=>{if(!Array.isArray(v))return;
 VIDS=v.filter(x=>x&&typeof x.id=='string'&&ytid(x.id)&&typeof x.t=='string'&&/^\d{4}-\d\d-\d\d$/.test(x.d)).slice(0,300);
 if(!VIDS.length)return;autoMH();if(!document.getElementById('tp').innerHTML)renderTopics()}).catch(()=>{});
/* ===== इंस्टॉल (PWA) ===== */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
let dp=null;const ib=document.getElementById('inst');const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;if(!standalone&&!inTG)ib.style.display='flex'});
document.getElementById('instb').onclick=async()=>{if(dp){dp.prompt();await dp.userChoice;dp=null;ib.style.display='none'}else{document.getElementById('insth').textContent=/iphone|ipad/i.test(navigator.userAgent)?'Safari में ⬆️ Share → "Add to Home Screen" दबाएँ':'ब्राउज़र मेनू ⋮ → "Install app / Add to Home screen" दबाएँ'}};
if(!standalone&&!inTG&&/iphone|ipad/i.test(navigator.userAgent))ib.style.display='flex';
if(location.hash=='#install'&&!standalone)ib.style.display='flex';
