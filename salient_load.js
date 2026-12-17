/* रोज़ की फ़ाइल अपने आप ढूँढता है: data_YYYY-MM-DD.js (सुधार हो तो data_YYYY-MM-DDb.js)। हर रोज़ की फ़ाइल में पूरा डेटा रहता है।
   सबसे नई मिली फ़ाइल चलती है; कोई न मिले तो BASE, फिर data.js। */
(()=>{
const FIRST='2026-12-18',BASE='data%20(2).js',OK=/^data_\d{4}-\d\d-\d\db?\.js$/;
const day=o=>new Date(Date.now()+19800000-o*86400000).toISOString().slice(0,10);
const add=src=>new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=()=>r(true);s.onerror=()=>r(false);document.body.appendChild(s)});
const has=f=>fetch(f,{method:'HEAD'}).then(r=>r.ok?f:'');
const ready=()=>{try{return DAYS.length>0}catch(e){return false}};
async function list(){const out=[];
 try{for(let o=0;o<3650&&day(o)>=FIRST;o+=7){const f=[];for(let k=o;k<o+7&&day(k)>=FIRST;k++)f.push('data_'+day(k)+'b.js','data_'+day(k)+'.js');
  const hit=(await Promise.all(f.map(has))).filter(Boolean);if(hit.length){out.push(...hit);break}}}catch(e){}
 try{const m=localStorage.getItem('lastdata');if(OK.test(m)&&!out.includes(m))out.push(m)}catch(e){}
 return out}
(async()=>{for(const f of [...await list(),BASE,'data.js']){await add(f);if(ready()){if(OK.test(f))try{localStorage.setItem('lastdata',f)}catch(e){}break}}
 await add('app.js')})()
})();
