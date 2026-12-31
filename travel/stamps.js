// สมุดตราประทับฮอกไกโด อยู่ในหน้าไดอารี่
// ตำแหน่งใช้คำนวณระยะในเครื่องนี้เท่านั้น ไม่เก็บและไม่ส่งไปไหน ที่ซิงก์มีแค่รหัสตรา วันที่ และวิธีประทับ
// พิกัดร้านจาก Overture Maps Places (ธ.ค. 2026) พิกัดโรงแรมมาจากชีตส่วนตัวผ่านลิงก์ครอบครัว
const JJKStamps=(()=>{
const KEY='jjk-stamps',GEO='jjk-stamp-geo',FIRST='2027-01-08',LAST='2027-01-22';
// [ชื่อไทย, ชื่อในตรา, สีหมึก, จุดกลาง [ละติจูด, ลองจิจูด, รัศมีกม.], ช่วงที่ไป]
const CITY=[['นากานุมะ','NAGANUMA','#2f7d4f',[[42.975,141.715,9]],'8–10'],['ชิโตเสะ','CHITOSE','#1d4f91',[[42.815,141.66,8]],'10–11, 20–21'],['ชิราโออิ','SHIRAOI','#16798a',[[42.52,141.3,16]],'11–12'],['โอนุมะ','ONUMA','#5b3f8c',[[41.99,140.665,8]],'12–13'],['ฮาโกดาเตะ','HAKODATE','#c9213a',[[41.785,140.74,8]],'13–15'],['นาโงยะ','NAGOYA','#9a5a12',[[34.86,136.82,6],[35.17,136.9,12]],'21–22']];
const PIN={'Kitchen Farm Yard':[42.9344,141.79309],'Jinkichi':[42.99814,141.72744],'Hitsuji no Tabi (ひつじの旅)':[43.00196,141.72395],'Pizzeria TONINO Hokkaido Naganuma':[42.9495,141.71682],'Restaurant Kanehiro (レストランかねひろ)':[42.95874,141.69508],'shandi nivas cafe':[42.94724,141.67287],'Oka-no-Ue Coffee / Koyamame Roastery':[42.98243,141.73736],'Iwaki (赤字丼の店 いわき)':[43.00876,141.69369],'Farm Restaurant HARVEST':[43.04504,141.73882],
'Tamafuji Chitose (玉藤)':[42.82316,141.64247],'らむ匠 (Chitose Lamb Jingisukan)':[42.82222,141.64814],'Izakaya 華乃家':[42.82279,141.64767],'Kushidori Chitose Ekimae (串鳥)':[42.82667,141.64913],'Hokuhokutei Chitose (北々亭)':[42.8362,141.66024],'RAMAI Chitose':[42.83359,141.64465],'Soup Curry GARAKU (New Chitose Airport)':[42.78753,141.6804],'Tokachi Butadon Ippin Chitose':[42.84434,141.61974],'Tonsuke':[42.83562,141.66338],'IORI':[42.83587,141.6601],'Menya Rei':[42.83716,141.65264],'Restaurant Yanagibashi':[42.82446,141.65458],'Takibi Robata Amayadori Chitose':[42.82511,141.64736],
'Rosmarino':[42.51834,141.30425],'Restaurant Cowbell (カウベル)':[42.54482,141.32787],'Amano Family Farm (天野ファミリーファーム)':[42.5803,141.32023],'Kita no Lamp-tei (北のランプ亭)':[42.47515,141.23824],'Ushi no Sato (牛の里)':[42.55302,141.35258],'Farm Restaurant Uemura Beyond':[42.56376,141.37986],'Shiraoi Beef Iwasaki (いわさき)':[42.56547,141.38555],
'Ikusagawa Barbecue':[41.97929,140.70926],'Kiraku (喜らく)':[41.98225,140.67321],'Ippoen (一芳園)':[41.99659,140.63206],'Lumber House':[41.99174,140.70039],'Station Hotel Asahiya Restaurant (旭屋)':[41.98157,140.67066],'Numa no Ya (沼の家)':[41.98167,140.67085],'Kogen Shokudo (高原食堂)':[42.03894,140.60566],
'Daimon Hitsujitei Matsukaze':[41.77217,140.73063],'Unagi Takahashi':[41.79992,140.75309],'Gotoken Sekkatei (五島軒本店)':[41.76383,140.71578],'Hakodate Beer Hall':[41.76627,140.71557],'Hasegawa Store Bay Area':[41.76557,140.71478],'Lucky Pierrot Hakodate Ekimae':[41.77192,140.72884],'Hakodate Morning Market':[41.77249,140.72554],'Uni Murakami Hakodate':[41.77193,140.72431],'Gyosanko (魚さんこ)':[41.77253,140.72919],'Hakodate Shio Ramen Shinano':[41.77257,140.72551]};
// ลายในตรา วาดในกรอบ 120x120 สีเดียวตามหมึก (P คือสีกระดาษ)
const P='var(--pp,#fdf8ea)',ART={
NAGANUMA:`<path d="M30 74V52l18-13 18 13v22z"/><path d="M42 74V60h12v14z" fill="${P}"/><path d="M42 60l12 14M54 60L42 74" stroke="currentColor" stroke-width="1.6"/><path d="M70 74V46c0-10 16-10 16 0v28z"/><path d="M70 50h16M70 58h16M70 66h16" stroke="${P}" stroke-width="2"/><path d="M27 54l21-16 21 16" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/>`,
CHITOSE:`<path d="M24 58l12-1 14 5 14-1-16-20 8-2 25 18 13-3c8-2 11 5 3 8L60 74c-10 3-18 0-24-6z"/><path d="M34 38h13M28 45h11M74 40h15" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
SHIRAOI:`<path d="M27 60h66c0 11-13 16-33 16S27 71 27 60z"/><path d="M33 66c8-4 14 4 22 0s14 4 22 0 8 0 10 0" fill="none" stroke="${P}" stroke-width="2"/><path d="M46 54c-6-7 6-11 0-19M60 54c-6-7 6-11 0-22M74 54c-6-7 6-11 0-19" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
ONUMA:`<path d="M24 66l24-26 5 4 6-10 10 13 27 19z"/><path d="M48 40l5 4 6-10 10 13-6 5-5-4-5 6-6-5z" fill="${P}"/><path d="M26 71h68M34 76h52" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
HAKODATE:`<path d="M60 30l8.5 14.5L85 48 73.7 60.5 75.5 77 60 70 44.5 77 46.3 60.5 35 48l16.5-3.5z"/><path d="M60 43l4 7.5 8 1.7-5.5 6 .8 8.3L60 63l-7.3 3.5.8-8.3-5.5-6 8-1.7z" fill="${P}"/>`,
NAGOYA:`<path d="M34 76l4-12h44l4 12z"/><path d="M40 62v-9h40v9zM47 50v-8h26v8z"/><path d="M34 54c8 0 10-4 12-7h28c2 3 4 7 12 7zM42 43c6 0 8-4 10-8h16c2 4 4 8 10 8z"/><path d="M52 35c-4-1-4-5-2-7M68 35c4-1 4-5 2-7" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M50 58h4M58 58h4M66 58h4M55 46h3M62 46h3" stroke="${P}" stroke-width="3"/>`,
bowl:`<path d="M30 56h60c0 14-12 22-30 22S30 70 30 56z"/><path d="M50 50c-5-6 5-9 0-15M62 50c-5-6 5-9 0-15" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><path d="M72 52l16-20M79 53l14-17" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`,
sushi:`<rect x="34" y="57" width="52" height="19" rx="9.5"/><path d="M28 57c4-16 18-20 32-20s28 4 32 20c-16 5-48 5-64 0z"/><path d="M45 41l-5 15M58 38l-4 20M72 40l-3 18" stroke="${P}" stroke-width="3"/>`,
meat:`<path d="M26 66h68l-7 9H33z"/><path d="M32 62c0-18 12-26 28-26s28 8 28 26z"/><path d="M42 60c2-10 7-15 12-17M56 60c0-8 3-14 7-17M70 60c0-7 1-11 3-14" stroke="${P}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
pizza:`<path d="M60 80L32 42c16-11 40-11 56 0z"/><circle cx="52" cy="50" r="4.5" fill="${P}"/><circle cx="67" cy="49" r="4.5" fill="${P}"/><circle cx="60" cy="62" r="4" fill="${P}"/>`,
cup:`<path d="M34 46h42v18c0 9-6 13-14 13H48c-8 0-14-4-14-13z"/><path d="M76 50c14-2 14 16 0 15" fill="none" stroke="currentColor" stroke-width="4"/><path d="M48 41c-4-4 4-6 0-11M61 41c-4-4 4-6 0-11" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>`,
fork:`<path d="M44 34v14a7 7 0 0 0 14 0V34M51 34v44" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M76 78V34c-10 4-11 22-8 28h8" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`,
bed:`<path d="M31 78V50M89 78V64" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="M31 62h58v9H31z"/><path d="M51 60V52h26c8 0 12 4 12 8z"/><circle cx="41" cy="55" r="5"/><path d="M79 45a10 10 0 1 1-8-14 8.5 8.5 0 0 0 8 14z"/>`};
const icon=t=>/ซูชิ|ทะเล|ข้าวหน้าปลา/.test(t)?'sushi':/เจงกิส|ย่าง|เนื้อ|ไก่|แกะ|วากิว|สเต๊ก/.test(t)?'meat':/พิซซ่า/.test(t)?'pizza':/กาแฟ|คาเฟ่|ขนม/.test(t)?'cup':/ราเม|แกง|โซบะ|อุด้ง|ซุป|สุกี้/.test(t)?'bowl':'fork';
const wavy=Array.from({length:18},(_,i)=>{const a=i*Math.PI/9,p=(r,x)=>(60+r*Math.sin(x)).toFixed(1)+' '+(60-r*Math.cos(x)).toFixed(1);return(i?'':'M'+p(53,a))+'Q'+p(61,a+Math.PI/18)+' '+p(53,a+Math.PI/9)}).join('')+'Z';
let serial=0;
// คืนรูปตราเป็น SVG มีแต่ค่าคงที่กับตัวเลขวันที่ ไม่มีข้อความจากผู้ใช้
function art(x,date,flat){
 const c=CITY.find(c=>c[0]===x.city),label=c?c[1]:'HOKKAIDO',d=date?'2027.1.'+ +date.slice(8):'',o=x.kind==='city',h=x.kind==='hotel',id='stp'+serial++,box=el('span',null,'stamp'+(d?' inked':''));
 const frame=o?'<circle cx="60" cy="60" r="56" stroke-width="3.5"/><circle cx="60" cy="60" r="39" stroke-width="1.5"/>':h?'<path d="M60 4L112 36V108a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V36z" stroke-width="3.5" stroke-linejoin="round"/>':'<path d="'+wavy+'" stroke-width="3.2"/>';
 const pic='<g transform="translate(60 '+(o?60:h?54:d?49:60)+') scale('+(o?.8:h?.82:.92)+') translate(-60 -56)">'+ART[x.art]+'</g>',tx='font-weight="600" text-anchor="middle" fill="currentColor"';
 const text=o?`<path id="${id}" d="M16.5 60a43.5 43.5 0 0 1 87 0" fill="none"/><text font-size="13" letter-spacing="2.5" ${tx}><textPath href="#${id}" startOffset="50%">${label}</textPath></text>`+(d?'':`<path id="${id}b" d="M9 60a51 51 0 0 0 102 0" fill="none"/><text font-size="9.5" letter-spacing="2" ${tx}><textPath href="#${id}b" startOffset="50%">${label==='NAGOYA'?'LAST NIGHT':'HOKKAIDO'}</textPath></text>`):h?`<text x="60" y="${d?88:98}" font-size="11.5" letter-spacing="1.5" ${tx}>${label}</text>`:'';
 const y=o?82:h?93:79,band=d?`<rect x="${o?14:h?18:22}" y="${y}" width="${o?92:h?84:76}" height="${o?19:17}" rx="2" fill="${P}" stroke="currentColor" stroke-width="2"/><text x="60" y="${y+(o?14:13)}" font-size="${o?13.5:12}" letter-spacing=".8" ${tx}>${d}</text>`:'';
 box.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" ${d?'':'stroke-dasharray="5 4"'}>${frame}</g><g fill="currentColor">${pic}</g>${text}${band}</svg>`;
 if(d){box.style.color=c?c[2]:'#12355f';if(!flat)box.style.transform='rotate('+x.tilt+'deg)'}
 return box}
const medal=(on,s)=>{const b=el('span',null,'medal');b.innerHTML=`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M18 34l-6 22 11-5 5 7 4-18zM42 34l6 22-11-5-5 7-4-18z" fill="${on?'#c9213a':'#c9cdd1'}"/><circle cx="30" cy="24" r="22" fill="${on?'#ffd23f':'#e6e8ea'}" stroke="${on?'#12355f':'#aab0b6'}" stroke-width="2.5"/><text x="30" y="31" text-anchor="middle" font-size="19" font-weight="600" fill="${on?'#12355f':'#6b7480'}">${s}</text></svg>`;return b};
// ---------- ข้อมูล ----------
const okId=i=>typeof i==='string'&&/^[chf]\|[^\u0000-\u001f]{1,100}$/.test(i),okDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>=FIRST&&d<=LAST;
const tidy=r=>r&&okId(r.id)&&okDate(r.date)?{id:r.id,date:r.date,how:r.how==='near'?'near':'self',edit:+r.edit||0,gone:r.gone?1:0}:null;
let book=(()=>{let v;try{v=JSON.parse(localStorage.getItem(KEY))}catch{}const items={};for(const r of Object.values(v?.items||{})){const t=tidy(r);if(t)items[t.id]=t}return{items,wait:Array.isArray(v?.wait)?v.wait.filter(i=>items[i]):[],spots:v?.spots&&typeof v.spots==='object'?v.spots:{}}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(book));return true}catch{return false}};
const got=id=>{const r=book.items[id];return r&&!r.gone?r:null};
const today=()=>dateKey(Date.now(),'Asia/Tokyo'),nice=d=>new Date(d+'T00:00:00Z').toLocaleDateString('th-TH',{day:'numeric',month:'short',timeZone:'UTC'});
function all(){
 const r=CITY.map(c=>({id:'c|'+c[0],kind:'city',city:c[0],name:c[0],art:c[1],sub:c[4]+' ม.ค.',pins:c[3],url:JJKSync.map(c[0]==='นาโงยะ'?'Chubu Centrair Airport':c[1],'Japan')}));
 for(const h of JJKSync.nights()){const p=book.spots[h.from],city=CITY.find(c=>h.city.startsWith(c[0]))?.[0]||'';r.push({id:'h|'+h.from,kind:'hotel',city,name:h.name||'ที่พัก'+city,art:'bed',sub:+h.from.slice(8)+'–'+ +h.to.slice(8)+' ม.ค.',from:h.from,to:h.to,url:h.url||JJKSync.map(CITY.find(c=>c[0]===city)?.[1],'Hokkaido'),pins:JJKSync.linked()&&Array.isArray(p)&&p.length===2?[[+p[0],+p[1],.3]]:null})}
 for(const f of JJKSync.foods()){const p=PIN[f.name];r.push({id:'f|'+f.name.slice(0,90),kind:'food',city:f.zone,name:f.name,type:f.type,sub:f.type,art:icon(f.type),url:f.url,pins:p?[[...p,/Airport/.test(f.name)?.4:.15]]:null})}
 const seen=new Set;return r.filter(x=>!seen.has(x.id)&&seen.add(x.id)).map((x,i)=>({...x,tilt:[-7,4,-3,7,-5,6][i%6]}))}
const count=(a,k)=>{const q=a.filter(x=>!k||x.kind===k);return[q.filter(x=>got(x.id)).length,q.length]};
const shots=x=>{const r=got(x.id),p=JJKDiary.photos(),own=p.filter(q=>q.cp==='s|'+x.id);return own.concat(r?p.filter(q=>q.cp!=='s|'+x.id&&q.date===r.date&&(x.kind!=='food'&&(!q.city||q.city===x.city))):[])};
function awards(a){
 const v=(k)=>count(a,k)[0],h=count(a,'hotel')[1],days={};for(const x of a){const r=got(x.id);if(r)(days[r.date]??=new Set).add(x.kind)}
 const pic=a.filter(x=>got(x.id)&&JJKDiary.photos().some(q=>q.cp==='s|'+x.id)).length;
 return[['1','ก้าวแรกบนหิมะ','ประทับตราดวงแรก',v(),1],['3','ครบสามหมวด','ได้ตราเมือง โรงแรม และร้านในวันเดียว',Math.max(0,...Object.values(days).map(s=>s.size)),3],['5','นักชิมประจำบ้าน','ประทับตราร้านอาหาร 5 ร้าน',v('food'),5],['6','พิชิตทุกเมือง','ประทับตราเมืองครบ 6 เมือง',v('city'),6],[String(h),'นอนครบทุกที่','ประทับตราโรงแรมครบ '+h+' ที่',v('hotel'),h],['10','นักชิมตัวจริง','ประทับตราร้านอาหาร 10 ร้าน',v('food'),10],['★','เล่าเรื่องด้วยภาพ','ถ่ายรูปคู่กับตรา 5 ดวง',pic,5]].map(([s,n,d,k,of])=>({s,n,d,v:Math.min(k,of),of,on:of>0&&k>=of}))}
function put(id,date,how,gone){const old=book.items[id];book.items[id]={id,date,how,edit:Math.max(Date.now(),(old?.edit||0)+1),gone:gone?1:0};if(!book.wait.includes(id))book.wait.push(id);const ok=save();clearTimeout(soon);soon=setTimeout(sync,600);return ok}
// ---------- ซิงก์กับชีตของครอบครัว ----------
let soon=0,busy=false,again=false,state='',last=0;
async function sync(){
 if(trip!=='japan'||!JJKSync.linked()||document.hidden)return;if(navigator.onLine===false){state='off';note();return}if(busy){again=true;return}busy=true;again=false;let changed=false;
 try{const set=book.wait.slice(0,100).map(i=>book.items[i]),j=await JJKSync.post({action:'diary',op:'stamps',set});
  if(j.diary!==1||!j.ok){const e=Error(j.error||'old');e.old=j.ok===true||/ไม่รู้จักคำสั่ง/.test(j.error||'');throw e}
  const sent=new Map(set.map(r=>[r.id,r.edit])),was=JSON.stringify([book.items,book.spots]);book.wait=book.wait.filter(i=>book.items[i].edit!==sent.get(i));
  for(const r of j.stamps||[]){const t=tidy(r),me=t&&book.items[t.id];if(t&&(!me||!book.wait.includes(t.id)||t.edit>me.edit)){book.items[t.id]=t;book.wait=book.wait.filter(i=>i!==t.id)}}
  if(j.spots&&typeof j.spots==='object')book.spots=j.spots;changed=JSON.stringify([book.items,book.spots])!==was;save();state='on';if(book.wait.length)again=true}
 catch(e){state=e.old?'old':'off';if(!e.old)console.warn('stamp sync',e.message)}
 last=Date.now();busy=false;if(changed){find();refresh()}else note();if(again&&state==='on')setTimeout(sync,800)}
const status=()=>{const w=book.wait.length,tail=w?' · มีตรา '+w+' ดวงรอส่งให้ทุกคน':' · ยังประทับตราได้';return!JJKSync.linked()?'ตราอยู่ในเครื่องนี้เท่านั้น เปิดจากลิงก์ครอบครัวเพื่อใช้สมุดเดียวกัน':state==='old'?'ตราอยู่ในเครื่องนี้ก่อน สมุดรวมยังไม่ได้เปิดใช้ในชีต':navigator.onLine===false||state==='off'?'ซิงก์ไม่ได้ตอนนี้'+tail:state==='on'?w?'กำลังส่งตราให้ทุกคน…':'สมุดเดียวกันทั้งบ้าน · ซิงก์แล้ว':'กำลังซิงก์สมุดตรา…'};
const note=()=>{const n=root?.querySelector('.stnet');if(n){n.textContent=status();n.classList.toggle('off',!(JJKSync.linked()&&state==='on'&&!book.wait.length))}};
// ---------- หาจุดใกล้ตัว ----------
let here=null,hits=[],asking=false,geo='';
const wants=()=>{try{return localStorage.getItem(GEO)==='1'}catch{return false}},during=()=>{const d=today();return d>=FIRST&&d<=LAST};
const km=(a,b,c,d)=>{const r=Math.PI/180,q=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(q))};
function find(){
 hits=[];if(!here||!during()||Date.now()-here.at>6e5)return;const d=today(),slack=Math.min(here.acc,150)/1000,a=all(),town=CITY.find(c=>c[3].some(p=>km(here.la,here.lo,p[0],p[1])<=p[2]))?.[0];
 for(const x of a){if(got(x.id))continue;if(x.pins){const q=x.pins.map(p=>[km(here.la,here.lo,p[0],p[1]),p[2]]).find(q=>q[0]<=q[1]+(x.kind==='city'?0:slack));if(q&&(x.kind!=='hotel'||x.from<=d&&d<=x.to))hits.push({x,far:q[0]})}
  else if(x.kind==='hotel'&&town&&x.city===town&&x.from<=d&&d<x.to)hits.push({x,far:null})}
 const rank=h=>h.x.kind==='city'?0:h.far==null?2:1;hits.sort((p,q)=>rank(p)-rank(q)||p.far-q.far);hits=hits.slice(0,4)}
function locate(asked){
 if(asking||!navigator.geolocation||!asked&&(!wants()||!during()||document.hidden||trip!=='japan'||here&&Date.now()-here.at<12e4))return;asking=true;if(asked){geo='ask';draw()}
 navigator.geolocation.getCurrentPosition(p=>{asking=false;geo='ok';try{localStorage.setItem(GEO,'1')}catch{}const was=hits.map(h=>h.x.id).join();here={la:p.coords.latitude,lo:p.coords.longitude,acc:p.coords.accuracy||0,at:Date.now()};find();if(asked||was!==hits.map(h=>h.x.id).join())refresh()},
  e=>{asking=false;geo=e.code===1?'no':'fail';if(e.code===1)try{localStorage.removeItem(GEO)}catch{}if(asked)refresh()},{enableHighAccuracy:true,timeout:15e3,maximumAge:6e4})}
const hitText=h=>h.x.kind==='city'?['ถึง'+h.x.name+'แล้ว!','ตราเมืองนี้ยังไม่มีในสมุด']:h.x.kind==='hotel'?[h.far==null?'คืนนี้พักที่นี่ใช่ไหม':'ถึงที่พักแล้ว!',h.x.name]:['อยู่ใกล้ร้านนี้',h.x.name+' · ราว '+Math.max(10,Math.round(h.far*100)*10)+' เมตร'];
function nearCard(){
 const s=el('section',null,'stnear'),h=hits[0];
 if(h){const [t,p]=hitText(h);s.append(art(h.x),el('h3',t),el('p',p),button('ประทับตราเลย',()=>press(h.x,today(),'near')));
  if(hits.length>1){const r=el('div',null,'stalso');r.append(el('span','ใกล้ ๆ ยังมี'));for(const q of hits.slice(1))r.append(button(q.x.name,()=>press(q.x,today(),'near')));s.append(r)}return s}
 if(!during())return null;s.classList.add('plain');
 s.append(el('p',geo==='ask'?'กำลังหาตำแหน่ง…':geo==='no'?'แอปยังไม่ได้รับอนุญาตให้ใช้ตำแหน่ง แตะตราสีเทาเพื่อประทับเองได้':geo==='fail'?'หาตำแหน่งไม่ได้ตอนนี้ ลองใหม่ตรงที่โล่ง หรือแตะตราสีเทาเพื่อประทับเอง':here&&!hits.length?'ยังไม่มีจุดใหม่ใกล้ตรงนี้ ถ้าถึงแล้วแต่ปุ่มไม่ขึ้น แตะตราสีเทาเพื่อประทับเอง':'ให้แอปดูว่าอยู่ใกล้จุดไหน ตำแหน่งใช้ในเครื่องนี้เท่านั้น ไม่ส่งให้ใคร'));
 const b=button(here||geo==='fail'?'หาอีกครั้ง':'หาจุดใกล้ฉัน',()=>locate(true));b.disabled=geo==='ask';s.append(b);return s}
// การ์ดในหน้าแรก ขึ้นเฉพาะตอนอยู่ใกล้จุดที่ยังไม่มีตรา
const home=()=>{find();return hits.length?nearCard():null};
// ---------- หน้าจอ ----------
let root=null,zone='',more=false,view='book';
function slot(x){const r=got(x.id),b=button('',()=>open(x)),s=el('small',r?nice(r.date):x.sub);b.className='stslot'+(r?' on':'');b.append(art(x,r?.date),el('b',x.name),s);b.setAttribute('aria-label',x.name+(r?' ประทับแล้ว '+nice(r.date):' ยังไม่ได้ประทับ'));return b}
const head=(t,a)=>{const h=el('div',null,'stsec');h.append(el('h3',t),el('span',a.join(' / ')));return h};
function draw(){
 if(!root)return;const keep=root.querySelector('.stchips')?.scrollLeft||0,a=all(),W=awards(a),[n,m]=count(a),net=el('p','','stnet'),page=el('div',null,'stbook');net.setAttribute('role','status');
 root.replaceChildren();
 const top=el('div',null,'sthead'),big=el('div');
 if(view==='medals'){big.append(el('b',String(W.filter(w=>w.on).length)),el('small',' / '+W.length));top.append(el('h3','เหรียญของบ้านเรา'),big);page.append(top,el('p','นับจากตราของทุกคนรวมกัน','stsum'));
  for(const w of W){const r=el('div',null,'staward'+(w.on?' on':'')),t=el('div');t.append(el('b',w.n),el('small',w.d));r.append(medal(w.on,w.s),t,el('em',w.on?'ได้แล้ว':w.v+' / '+w.of));page.append(r)}
  const b=button('กลับไปที่สมุดตรา',()=>{view='book';draw();root.scrollIntoView()});b.className='stmore';page.append(b);root.append(page);return}
 const near=nearCard();if(near)root.append(near);root.append(net);note();
 big.append(el('b',String(n)),el('small',' / '+m+' ดวง'));const bar=el('div',null,'stbar'),fill=el('i');fill.style.width=(n?Math.max(2,n/m*100):0)+'%';bar.append(fill);const title=el('h3','สมุดตราประทับ');title.append(el('br'),'ฮอกไกโด');top.append(title,big);
 page.append(top,bar,el('p','เมือง '+count(a,'city').join('/')+' · โรงแรม '+count(a,'hotel').join('/')+' · ร้านอาหาร '+count(a,'food').join('/'),'stsum'));
 const next=W.filter(w=>!w.on).sort((p,q)=>q.v/q.of-p.v/p.of)[0],g=button('',()=>{view='medals';draw();root.scrollIntoView()}),gt=el('span');g.className='stgoal';gt.append(el('b',next?next.n:'ได้ครบทุกเหรียญ'),el('small',next?'อีก '+(next.of-next.v)+' ก็ได้เหรียญนี้':'เก่งมาก!'));g.append(medal(!next,next?next.s:'★'),gt,el('em','ดูเหรียญ ›'));page.append(g);
 const grid=(rows,small)=>{const d=el('div',null,'stgrid'+(small?' s':''));d.append(...rows.map(slot));return d};
 page.append(head('เมือง',count(a,'city')),grid(a.filter(x=>x.kind==='city')),head('โรงแรม',count(a,'hotel')),grid(a.filter(x=>x.kind==='hotel'),1));
 if(!a.some(x=>x.kind==='hotel'&&x.from<'2027-01-20'&&x.to>'2027-01-15'))page.append(el('p','คืน 15–19 ม.ค. จะเพิ่มตราเมื่อเลือกที่พักแล้ว','stsum'));
 const food=a.filter(x=>x.kind==='food'),zones=[...new Set(food.map(x=>x.city))];if(!zones.includes(zone))zone=(during()?JJKSync.nights().find(h=>h.from<=today()&&today()<h.to)?.city:'')||'';if(!zones.includes(zone))zone=zones[0];
 const chips=el('div',null,'stchips');for(const z of zones){const q=food.filter(x=>x.city===z),b=button(z+' '+q.filter(x=>got(x.id)).length+'/'+q.length,()=>{zone=z;more=false;draw()});b.setAttribute('aria-pressed',z===zone);chips.append(b)}
 const rows=food.filter(x=>x.city===zone).sort((p,q)=>(got(q.id)?1:0)-(got(p.id)?1:0));page.append(head('ร้านอาหาร',count(a,'food')),chips,grid(more?rows:rows.slice(0,6),1));
 if(rows.length>6){const b=button(more?'ย่อรายการ':'ดูอีก '+(rows.length-6)+' ร้าน',()=>{more=!more;draw()});b.className='stmore';page.append(b)}
 root.append(page,el('p','พิกัดร้าน: Overture Maps · ตำแหน่งของคุณไม่ถูกบันทึกหรือส่งออกจากเครื่องนี้','stsum'));chips.scrollLeft=keep}
function refresh(){draw();JJKFun.globes();if(trip==='japan'&&!document.getElementById('walletdash').hidden)JJKSync.home()}
function open(x){
 const d=JJKDiary.sheet('stcard',x.name);let change=false,pick='';
 const kind={city:'เมือง',hotel:'โรงแรม',food:'ร้านอาหาร'}[x.kind],t=today(),map=()=>{const a=JJKSync.out('ดูแผนที่',x.url);a.className='stq';return a};
 function fillIn(){
  const r=got(x.id),shut=button('×',()=>d.close()),big=el('div',null,'stbig'),acts=el('div',null,'stacts');shut.className='stx';shut.setAttribute('aria-label','ปิด');big.append(art({...x,tilt:-5},r?.date));
  d.replaceChildren(shut,big,el('h3',x.name),el('p',[kind,x.kind==='city'?'':x.city,x.type].filter(Boolean).join(' · '),'stsum'));
  if(r&&!change){const i=el('div',null,'stinfo');for(const [k,v] of [['ประทับเมื่อ',nice(r.date)+' 2027'],['วิธี',r.how==='near'?'อยู่ใกล้จุดนี้':'ประทับเอง']]){const p=el('p');p.append(el('span',k),el('b',v));i.append(p)}
   d.append(i,el('b','รูปในไดอารี่'));const ph=shots(x),w=el('div',null,'stphotos');if(ph.length)w.append(JJKDiary.thumbs(ph.slice(0,9)));else w.append(el('p','ยังไม่มีรูปของตรานี้','stsum'));d.append(w);
   const add=JJKDiary.picker('เพิ่มรูป',{id:'s|'+x.id,title:x.name.slice(0,60),city:x.city,date:r.date});add.className='stp';const old=add.onclick;add.onclick=e=>{d.close();old.call(add,e)};
   const e=button('แก้วันที่',()=>{change=true;pick=r.date;fillIn()}),del=button('ลบตรานี้',()=>{if(!confirm(JJKSync.linked()?'ลบตรานี้ออกจากสมุดของทุกคน?':'ลบตรานี้ออกจากสมุด?'))return;put(x.id,r.date,r.how,true);find();refresh();d.close()});e.className='stw';del.className='stdel';acts.append(add,map(),e,del);d.append(acts);shut.focus();return}
  if(t<FIRST){d.append(el('p','เริ่มเก็บตราได้ตั้งแต่ 8 ม.ค. ตอนนี้ลองประทับดูก่อนได้ ยังไม่บันทึกลงสมุด','stsum'));const b=button('ลองประทับดู',()=>{d.close();press(x,x.from||{'ชิโตเสะ':'2027-01-10','ชิราโออิ':'2027-01-11','โอนุมะ':'2027-01-12','ฮาโกดาเตะ':'2027-01-13','นาโงยะ':'2027-01-21'}[x.city]||FIRST,'try')});b.className='stp';acts.append(b,map());d.append(acts);return}
  const end=t<LAST?t:LAST;if(!pick)pick=x.from&&x.from<=end?x.from:end;
  d.append(el('b',change?'เปลี่ยนเป็นวันที่':'ไปมาแล้ว? เลือกวันที่'));const row=el('div',null,'stdates');
  for(let n=8;n<=+end.slice(8);n++){const v='2027-01-'+String(n).padStart(2,'0'),b=button(String(n),()=>{pick=v;row.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b))});b.append(el('small','ม.ค.'));b.setAttribute('aria-pressed',v===pick);row.append(b)}
  const go=button(change?'บันทึกวันที่':'ประทับตราเอง',()=>{if(change){put(x.id,pick,r.how);change=false;refresh();fillIn()}else{d.close();press(x,pick,'self')}});go.className='stp';const no=button(change?'ยกเลิก':'ไว้ทีหลัง',()=>{if(change){change=false;fillIn()}else d.close()});no.className='stw';acts.append(go,map(),no);d.append(row,acts);const on=row.querySelector('[aria-pressed=true]');if(on)row.scrollLeft=on.offsetLeft-row.clientWidth/2+27}
 fillIn();d.addEventListener('click',e=>{if(e.target===d)d.close()})}
function press(x,date,how){
 const trying=how==='try';if(!trying&&got(x.id))return;const was=awards(all());let kept=true;if(!trying){kept=put(x.id,date,how);find()}
 const a=all(),win=trying?null:awards(a).find((w,i)=>w.on&&!was[i].on),d=JJKDiary.sheet('stpress','ประทับตรา '+x.name),pad=el('div',null,'stpad'),ink=el('div',null,'stink'),tool=el('div',null,'sttool'),msg=el('div',null,'stmsg'),wrap=el('div');
 tool.innerHTML='<svg viewBox="0 0 164 170" aria-hidden="true"><path d="M64 96c4-22-14-30-14-54a32 32 0 0 1 64 0c0 24-18 32-14 54z" fill="#c9213a"/><path d="M58 40a24 24 0 0 1 14-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/><rect x="22" y="94" width="120" height="50" rx="14" fill="#12355f"/><rect x="10" y="138" width="144" height="26" rx="9" fill="#1d4f91"/></svg>';
 ink.append(art(x,date,true));pad.append(ink,tool);msg.append(el('h3',x.name),el('p',trying?'นี่คือการลองประทับ ยังไม่บันทึกลงสมุด':nice(date)+' 2027 · ดวงที่ '+count(a)[0]+' จาก '+count(a)[1]));
 if(!kept)msg.append(el('p','พื้นที่ในเครื่องไม่พอ ตรานี้อาจหายเมื่อปิดแอป','bagwarn'));
 if(win){const b=el('div',null,'stwin'),t=el('div','ได้เหรียญใหม่');t.append(el('b',win.n));b.append(medal(true,win.s),t);msg.append(b)}
 if(x.kind==='city'&&!trying)msg.append(el('p','ได้ลูกแก้วหิมะ'+x.city+'แล้ว ดูได้ในมุมสนุก'));
 const acts=el('div',null,'stacts'),done=button(trying?'ปิด':'ดูในสมุด',()=>{d.close();if(!trying)show()});done.className='stp';acts.append(done);
 if(!trying){const c=JJKDiary.picker('เพิ่มรูปคู่ตรา',{id:'s|'+x.id,title:x.name.slice(0,60),city:x.city,date}),old=c.onclick;c.className='stw';c.onclick=e=>{d.close();old.call(c,e)};acts.append(c)}
 msg.append(acts);wrap.append(pad,msg);d.append(wrap);d.addEventListener('close',refresh);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){tool.remove();return}
 const o={fill:'both'};
 tool.animate([{transform:'translateY(-420px) rotate(8deg)',easing:'cubic-bezier(.5,0,.9,.5)'},{transform:'translateY(-40px) rotate(4deg)',offset:.3,easing:'ease-in'},{transform:'translateY(6px)',offset:.4},{transform:'translateY(6px)',offset:.58,easing:'cubic-bezier(.3,0,.2,1)'},{transform:'translateY(-620px) rotate(-10deg)'}],{duration:1150,...o});
 ink.animate([{opacity:0},{opacity:1}],{duration:30,delay:460,...o});
 pad.animate([{transform:'none'},{transform:'translate(0,9px)'},{transform:'translate(-5px,-3px)'},{transform:'translate(3px,1px)'},{transform:'none'}],{duration:260,delay:460});
 for(let i=0;i<24;i++){const f=el('i',null,'stflake'),r=4+Math.random()*9,q=Math.random()*6.283,X=Math.cos(q),Y=Math.sin(q);f.style.width=f.style.height=r+'px';pad.append(f);f.animate([{transform:`translate(${X*95}px,${Y*95}px)`,opacity:0},{opacity:1,offset:.02},{transform:`translate(${X*(150+Math.random()*70)}px,${Y*(130+Math.random()*60)+50}px)`,opacity:0}],{duration:700+Math.random()*400,delay:470,easing:'cubic-bezier(.1,.7,.4,1)',...o})}
 msg.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:320,delay:950,easing:'ease-out',...o});navigator.vibrate?.(30)}
function panel(){if(!root){root=el('div');root.id='stamps';const f=el('div');f.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="stink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 5.15" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></svg>';document.body.append(f.firstChild)}find();draw();return root}
function show(){view='book';JJKDiary.tab('stamps');walletGo('memory','diary')}
const wake=()=>{if(document.hidden)return;locate(false);if(Date.now()-last>1e4)sync()};
addEventListener('load',()=>{sync();locate(false)});document.addEventListener('visibilitychange',wake);addEventListener('online',()=>sync());addEventListener('offline',()=>note());
setInterval(()=>{if(document.hidden||trip!=='japan')return;locate(false);if(root?.offsetParent||book.wait.length)sync()},9e4);
return{panel,home,draw,show,date:id=>got(id)?.date,medals:()=>awards(all()),progress:()=>count(all())};
})();
