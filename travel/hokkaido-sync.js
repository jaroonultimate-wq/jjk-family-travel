// ข้อมูลทริปฮอกไกโดจาก Google Sheet ของครอบครัว (ลิงก์และรหัสเก็บในเครื่อง ไม่อยู่ใน repo)
const JJKSync=(()=>{
const CFG='jjk-sync-config',DATA='jjk-sync-data',STATUS=['ไอเดีย','อยากไป','จองแล้ว','ไปแล้ว'];
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cfg=load(CFG),data=load(DATA),state='',busy=false,city='',word='';
function parse(text){const m=/sync=([\w-]+)/.exec(text||'');if(!m)return null;try{const [url,k]=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')).split('|');return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)&&k?{url,key:k}:null}catch{return null}}
function connect(text){const c=parse(text);if(!c)return false;if(cfg&&cfg.url!==c.url&&!confirm('เปลี่ยนไปใช้ข้อมูลจาก Google Sheet อีกไฟล์?'))return false;if(!cfg||cfg.url!==c.url){data=null;try{localStorage.removeItem(DATA)}catch{}}cfg=c;store(CFG,c);return true}
if(/sync=/.test(location.hash)){connect(location.hash);history.replaceState(null,'',location.pathname+location.search)}
const list=k=>Array.isArray(data?.[k])?data[k]:[];
const hm=t=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(t||'');return m?m[1].padStart(2,'0')+':'+m[2]:''};
const byTime=(a,b)=>(hm(a.time)||'99').localeCompare(hm(b.time)||'99');
const map=(...p)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.filter(Boolean).join(' '));
function out(label,url){const a=link(label,/^https?:\/\//i.test(url)?url:'#');a.target='_blank';a.rel='noopener';return a}
function redraw(){if(trip!=='japan')return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)){paint();return}const y=scrollY;render();scrollTo(0,y)}
function paint(){document.querySelectorAll('.sync-state').forEach(e=>e.textContent=label())}
function label(){if(!cfg)return'ยังไม่ได้เชื่อม Google Sheet · ขอลิงก์โดยพิมพ์ "เว็บ" ในกลุ่ม LINE';const t=data?.updated?new Date(data.updated).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';return state||(t?'ข้อมูลล่าสุด '+t:'กำลังโหลด')}
async function call(body){if(!cfg||busy)return'';busy=true;state='กำลังซิงก์…';paint();let msg='';try{const r=await fetch(cfg.url,{method:'POST',body:JSON.stringify({action:'read',...body,key:cfg.key})});const j=await r.json();if(!j.ok)throw Error(j.error);msg=j.message||'';data={updated:j.updated,plan:j.plan,transport:j.transport,hotels:j.hotels,food:j.food};store(DATA,data);state=''}catch(e){state=(e instanceof TypeError||e instanceof SyntaxError?'เชื่อมต่อไม่ได้':e.message)+(data?' · แสดงข้อมูลที่บันทึกไว้ในเครื่อง':'')}busy=false;redraw();return msg||state}
function bar(s){const b=el('div',null,'flight');b.append(el('p',label(),'muted sync-state'));if(cfg)b.append(button('🔄 ซิงก์ตอนนี้',()=>call()));else b.append(button('เชื่อมข้อมูล',()=>walletGo('settings','sync')));s.append(b)}
function day(body,date){
 const tr=list('transport').filter(x=>x.date===date).sort(byTime),pl=list('plan').filter(x=>x.date===date).sort(byTime),fo=list('food').filter(x=>x.date===date),ho=list('hotels').filter(x=>x.from===date||x.to===date);
 bar(body);
 if(!tr.length&&!pl.length&&!fo.length&&!ho.length)body.append(el('p','⛄ วันนี้ยังไม่มีแผนใน Google Sheet'));
 tr.forEach(x=>body.append(leg(x)));
 pl.forEach(x=>{const c=el('div',null,'flight');c.append(el('div',hm(x.time)||'ไม่ระบุเวลา','muted'),el('div',x.title,'route'));if(x.note)c.append(el('p',x.note));if(x.place)c.append(out('🗺️ '+x.place,map(x.place,x.city)));body.append(c)});
 fo.forEach(x=>{const c=el('div',null,'flight');c.append(el('div','🍜 '+x.name,'route'),el('div',[x.status,x.menu].filter(Boolean).join(' · '),'muted'),out('🗺️ แผนที่',x.link||map(x.name,x.city)));body.append(c)});
 ho.forEach(x=>body.append(el('p','🏨 '+(x.from===date?'เช็กอิน ':'เช็กเอาต์ ')+x.name)));
}
function leg(x){const c=el('div',null,'flight');c.append(el('div',x.date+' · '+x.code,'muted'),el('div',x.from+' → '+x.to,'route'),el('div',hm(x.time)?'ออก '+hm(x.time)+(x.zone?' (เวลา'+x.zone+')':'')+(hm(x.arrive)?' · ถึง '+hm(x.arrive):''):'ยังไม่ระบุเวลา','time'));if(x.note)c.append(el('p',x.note,'muted'));return c}
function transport(s){const t=list('transport').slice().sort((a,b)=>a.date.localeCompare(b.date)||byTime(a,b));if(t.length)s.append(el('h3','จาก Google Sheet'));t.forEach(x=>s.append(leg(x)))}
function hotels(s){list('hotels').forEach(x=>{const c=el('div',null,'flight');c.append(el('h3',x.name),el('div','เช็กอิน '+(x.from||'-')+' → เช็กเอาต์ '+(x.to||'-')));if(x.address)c.append(el('p',x.address));if(x.phone)c.append(el('p','โทร '+x.phone));if(x.note)c.append(el('p',x.note,'muted'));c.append(out('🗺️ แผนที่',map(x.name,x.address)));s.append(c)})}
function dining(view){
 const s=section('🍜 ร้านอาหารของเรา');s.id='dining';bar(s);
 const saved=list('food'),food=[...saved,...[{name:'Restaurant Kanehiro (レストランかねひろ)',city:'Naganuma',near:'Lanshan Hotel',type:'Jingisukan / อาหารฮอกไกโด',menu:'จิงกิสข่าน เนื้อแกะย่าง',note:'🚗 ขับรถประมาณ 5 นาทีจาก Lanshan Hotel · เวลาทำการควรตรวจสอบก่อนเดินทาง',link:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('レストランかねひろ 長沼')},{name:'Pizzeria TONINO Hokkaido Naganuma',city:'Naganuma',near:'Lanshan Hotel',type:'Italian / Pizza',menu:'พิซซ่าสไตล์นาโปลี',note:'🚗 ขับรถประมาณ 5–6 นาทีจาก Lanshan Hotel · ตรวจสอบเวลาเปิดช่วงฤดูหนาวก่อนเดินทาง',link:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Pizzeria TONINO Naganuma')}].filter(x=>!saved.some(y=>y.name.toLowerCase()===x.name.toLowerCase()))],box=el('div'),NEAR='🏨 ใกล้ ',cities=[...new Set(food.map(x=>x.near).filter(Boolean))].map(x=>NEAR+x).concat([...new Set(food.map(x=>x.city).filter(Boolean))]);
 if(food.length){if(!cities.includes(city))city='';const pick=select(['ทุกเมือง',...cities],'เมืองหรือที่พัก'),find=field('search','ค้นหาร้านหรือเมนู',word);pick.value=city||'ทุกเมือง';pick.onchange=()=>{city=pick.value==='ทุกเมือง'?'':pick.value;show()};find.oninput=()=>{word=find.value;show()};const f=el('div',null,'formgrid');f.append(pick,find);s.append(f)}
 function show(){box.replaceChildren();const q=word.trim().toLowerCase(),hit=food.filter(x=>(!city||x.city===city||NEAR+x.near===city)&&(!q||[x.name,x.city,x.type,x.menu,x.near].join(' ').toLowerCase().includes(q)));
  if(!hit.length)box.append(el('p',food.length?'ไม่พบร้านที่ค้นหา':'ยังไม่มีร้านในตาราง','muted'));
  hit.forEach(x=>{const c=el('div',null,'flight');c.append(el('div',[x.city,x.type].filter(Boolean).join(' · '),'muted'),el('div',x.name,'route'));if(x.near)c.append(el('div','🏨 ใกล้ '+x.near));if(x.menu)c.append(el('div','เมนู: '+x.menu));if(x.note)c.append(el('p',x.note,'muted'));if(x.date)c.append(el('p','📅 '+x.date));if(x.row){const st=select(STATUS,'สถานะ '+x.name);st.value=STATUS.includes(x.status)?x.status:'ไอเดีย';st.onchange=async()=>{st.disabled=true;const m=await call({action:'status',row:x.row,name:x.name,status:st.value});if(!/✅/.test(m)){alert(m||'กำลังซิงก์อยู่ ลองใหม่อีกครั้ง');redraw()}};c.append(st)}c.append(out('🗺️ แผนที่',x.link||map(x.name,x.city)));box.append(c)})}
 show();s.append(box);
 if(cfg){const n=field('text','ชื่อร้าน'),ci=field('text','เมือง'),me=field('text','เมนู'),li=field('url','ลิงก์ (ถ้ามี)'),by=field('text','ชื่อคนเพิ่ม'),f=el('div',null,'formgrid'),b=button('＋ เพิ่มร้านให้ทุกคนเห็น',async()=>{if(!n.value.trim())return n.focus();b.disabled=true;const m=await call({action:'addFood',item:{name:n.value,city:ci.value,menu:me.value,link:li.value,by:by.value}});b.disabled=false;alert(m||'กำลังซิงก์อยู่ ลองใหม่อีกครั้ง')});f.append(n,ci,me,li,by,b);s.append(el('h3','เพิ่มร้าน'),f)}
 view.append(s)}
function settings(view){const s=section('🔗 เชื่อม Google Sheet');s.id='sync';s.append(el('p',label(),'muted sync-state'),el('p','วางลิงก์เว็บของครอบครัว (พิมพ์ "เว็บ" ในกลุ่ม LINE เพื่อรับลิงก์) ถ้าเปิดจากไอคอนบนหน้าจอโฮม ให้วางลิงก์ที่นี่อีกครั้ง'));const i=field('url','ลิงก์เว็บของครอบครัว'),f=el('div',null,'formgrid');f.append(i,button('เชื่อม',()=>{if(connect(i.value)){i.value='';i.blur();call()}else alert('ลิงก์ไม่ถูกต้อง')}));if(cfg)f.append(button('ยกเลิกการเชื่อมในเครื่องนี้',()=>{cfg=data=null;state='';try{localStorage.removeItem(CFG);localStorage.removeItem(DATA)}catch{}render()}));s.append(f);view.append(s)}
addEventListener('load',()=>{if(cfg)call()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cfg&&Date.now()-Date.parse(data?.updated||0)>3e5)call()});
return{day,transport,hotels,dining,settings};
})();
