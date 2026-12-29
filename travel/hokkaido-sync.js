// ข้อมูลทริปฮอกไกโดจาก Google Sheet ของครอบครัว (ลิงก์และรหัสเก็บในเครื่อง ไม่อยู่ใน repo)
const JJKSync=(()=>{
const CFG='jjk-sync-config',DATA='jjk-sync-data',STATUS=['ไอเดีย','อยากไป','จองแล้ว','ไปแล้ว'];
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cfg=load(CFG),data=load(DATA),state='',busy=false,city='',word='';
function parse(text){const m=/sync=([\w-]+)/.exec(text||'');if(!m)return null;try{const [url,k]=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')).split('|');return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)&&k?{url,key:k}:null}catch{return null}}
function connect(text){const c=parse(text);if(!c)return false;if(cfg&&cfg.url!==c.url&&!confirm('เปลี่ยนไปใช้ข้อมูลจาก Google Sheet อีกไฟล์?'))return false;if(!cfg||cfg.url!==c.url){data=null;try{localStorage.removeItem(DATA)}catch{}}cfg=c;store(CFG,c);return true}
// คงรหัสไว้ใน # (ไม่ถูกส่งไปเซิร์ฟเวอร์) เพื่อให้ไอคอนบนหน้าจอโฮมที่เพิ่มจากหน้านี้เชื่อมต่อเอง
if(/sync=/.test(location.hash))connect(location.hash);
const family=()=>new URL('./?trip=japan',location.href).href+'#sync='+btoa(cfg.url+'|'+cfg.key).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function share(){const url=family();if(navigator.share){try{await navigator.share({title:'⛄ ทริปฮอกไกโด',url});return}catch(e){if(e?.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);alert('คัดลอกลิงก์แล้ว ส่งในกลุ่มครอบครัวได้เลย')}catch{prompt('คัดลอกลิงก์นี้ส่งให้ครอบครัว',url)}}
const list=k=>Array.isArray(data?.[k])?data[k]:[];
const hm=t=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(t||'');return m?m[1].padStart(2,'0')+':'+m[2]:''};
const byTime=(a,b)=>(hm(a.time)||'99').localeCompare(hm(b.time)||'99');
const map=(...p)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.filter(Boolean).join(' '));
function out(label,url){const a=link(label,/^https?:\/\//i.test(url)?url:'#');a.target='_blank';a.rel='noopener';return a}
function redraw(){if(trip!=='japan')return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)){paint();return}const y=scrollY;render();scrollTo(0,y)}
function paint(){document.querySelectorAll('.sync-state').forEach(e=>e.textContent=label())}
function label(){if(!cfg)return'ยังไม่ได้เชื่อม Google Sheet · ขอลิงก์โดยพิมพ์ "เว็บ" ในกลุ่ม LINE';const t=data?.updated?new Date(data.updated).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';return state||(t?'ข้อมูลล่าสุด '+t:'กำลังโหลด')}
async function call(body){if(!cfg||busy)return'';busy=true;state='กำลังซิงก์…';paint();let msg='';try{const r=await fetch(cfg.url,{method:'POST',body:JSON.stringify({action:'read',...body,key:cfg.key})});const j=await r.json();if(!j.ok)throw Error(j.error);msg=j.message||'';data={updated:j.updated,plan:j.plan,transport:j.transport,hotels:j.hotels,food:j.food};store(DATA,data);state=''}catch(e){state=(e instanceof TypeError||e instanceof SyntaxError?'เชื่อมต่อไม่ได้':e.message)+(data?' · แสดงข้อมูลที่บันทึกไว้ในเครื่อง':'')}busy=false;redraw();return msg||state}
async function post(body){const r=await fetch(cfg.url,{method:'POST',body:JSON.stringify({...body,key:cfg.key}),signal:AbortSignal.timeout?.(9e4)});return r.json()}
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
// เที่ยวบินตามอีเมลยืนยันตั๋ว ตรวจ 28 ธ.ค. 2026 (ไม่ใส่ชื่อหรือรหัสจอง เพราะเว็บเป็นสาธารณะ) เวลาในชีตมาก่อนถ้ามีคนแก้
const FLIGHTS=[
{id:'outbound',way:'🛫 ขาไป',date:'2027-01-07',day:'พฤ. 7 ม.ค.',code:'VZ570',air:'Thai Vietjet',from:'BKK',to:'TPE',route:'BKK สุวรรณภูมิ → TPE ไทเป',time:'23:30',arrive:'04:10',plus:' (8 ม.ค.)',zone:'UTC+07 ไทย',who:'ทุกคน 7 คน',cabin:'7 กก. ต่อคน (รวมกระเป๋าใบเล็ก) ขนาดไม่เกิน 56×36×23 ซม.',hold:'0 กก. ตั๋วไม่มีน้ำหนักโหลด',warn:'ใบจองตั๋ว 13 พ.ย. ไม่มีรายการซื้อน้ำหนักโหลด ถ้ายังไม่ได้ซื้อเพิ่ม ให้ซื้อล่วงหน้าก่อนไปสนามบิน'},
{id:'VZ570-TPE',way:'🛫 ขาไป',date:'2027-01-08',day:'ศ. 8 ม.ค.',code:'VZ570',air:'Thai Vietjet',from:'TPE',to:'CTS',route:'TPE ไทเป → CTS นิวชิโตเสะ',time:'05:50',arrive:'10:35',zone:'UTC+08 จีน',who:'ทุกคน 7 คน · เวลาใหม่ เดิม 05:40',cabin:'7 กก. ต่อคน เหมือนช่วงแรก',hold:'0 กก. ตั๋วไม่มีน้ำหนักโหลด'},
{id:'BC764',way:'🛬 ขากลับ',date:'2027-01-21',day:'พฤ. 21 ม.ค.',code:'BC764',air:'Skymark',from:'CTS',to:'NGO',route:'CTS นิวชิโตเสะ → NGO นาโงยะ',time:'15:30',arrive:'17:20',zone:'UTC+09 ญี่ปุ่น',who:'ผู้ใหญ่ 1 คนที่จองแยก',cabin:'10 กก. ต่อคน (รวมกระเป๋าใบเล็ก)',hold:'1 ใบ ไม่เกิน 20 กก.'},
{id:'NH712',way:'🛬 ขากลับ',date:'2027-01-21',day:'พฤ. 21 ม.ค.',code:'NH712',air:'ANA',from:'CTS',to:'NGO',route:'CTS นิวชิโตเสะ → NGO นาโงยะ',time:'18:35',arrive:'20:25',zone:'UTC+09 ญี่ปุ่น',who:'ผู้ใหญ่ 5 เด็ก 1 · เวลาใหม่ เดิม 17:00',cabin:'10 กก. ต่อคน (รวมกระเป๋าใบเล็ก)',hold:'คนละ 1 ใบ ไม่เกิน 23 กก.'},
{id:'XJ639',way:'🛬 ขากลับ',date:'2027-01-22',day:'ศ. 22 ม.ค.',code:'XJ639',air:'Thai AirAsia X',from:'NGO',to:'DMK',route:'NGO นาโงยะ → DMK ดอนเมือง',time:'10:30',arrive:'15:15',zone:'UTC+09 ญี่ปุ่น',who:'ทุกคน 7 คน',cabin:'7 กก. ต่อคน (รวมกระเป๋าใบเล็ก)',hold:'คนละ 20 กก.',warn:'รับกระเป๋าที่นาโงยะแล้วโหลดใหม่ จัดกระเป๋าขากลับไม่เกินใบละ 20 กก. จะผ่านทุกเที่ยว'}];
const same=(f,x)=>x.date===f.date&&x.code===f.code&&String(x.from).startsWith(f.from);
function flights(){return FLIGHTS.map(f=>{const x=list('transport').find(x=>same(f,x));return x&&hm(x.time)?{...f,time:hm(x.time),arrive:hm(x.arrive)||f.arrive}:f})}
function tickets(s){let way='';flights().forEach(f=>{if(f.way!==way){way=f.way;s.append(el('h3',way,'leghead'))}const c=el('article',null,'flight ticket');c.append(el('div',f.day+' · '+f.code+' · '+f.air,'muted'),el('div',f.route,'route'),el('div','ออก '+f.time+' → ถึง '+f.arrive+(f.plus||''),'time'),el('div','👥 '+f.who));const b=el('div',null,'bags');for(const [t,v] of [['🎒 ถือขึ้นเครื่อง',f.cabin],['🧳 โหลดใต้เครื่อง',f.hold]]){const k=el('div');k.append(el('b',t),el('span',v));b.append(k)}c.append(b);if(f.warn)c.append(el('p','⚠️ '+f.warn,'bagwarn'));s.append(c)});s.append(el('p','เวลาเป็นเวลาท้องถิ่น · ตรวจกับอีเมลตั๋ว 28 ธ.ค. 2026 · เช็กอีกครั้งก่อนเดินทาง','muted'))}
function transport(s){tickets(s);const t=list('transport').filter(x=>!FLIGHTS.some(f=>same(f,x))).sort((a,b)=>a.date.localeCompare(b.date)||byTime(a,b));if(t.length)s.append(el('h3','จาก Google Sheet'));t.forEach(x=>s.append(leg(x)))}
function hotels(s){const all=list('hotels'),row=(from,to,city)=>{const c=el('div',null,'flight');c.append(el('h3',city?'🏨 '+city:'⚠️ ยังไม่ได้สรุปที่พัก'),el('div','เช็กอิน '+nice(from)+' → เช็กเอาต์ '+nice(to)));s.append(c)};
 STAY.slice(0,-1).forEach(([from,city],i)=>{const to=STAY[i+1][0];if(!all.length||!city&&!all.some(x=>x.from<to&&x.to>from))row(from,to,city)});
 all.forEach(x=>{const c=el('div',null,'flight');c.append(el('h3',x.name),el('div','เช็กอิน '+(x.from?nice(x.from):'-')+' → เช็กเอาต์ '+(x.to?nice(x.to):'-')));if(x.address)c.append(el('p',x.address));if(x.phone)c.append(el('p','โทร '+x.phone));if(x.note)c.append(el('p',x.note,'muted'));c.append(out('🗺️ แผนที่',map(x.name,x.address)));s.append(c)})}
// ร้านรอบที่พัก [ชื่อ, เมือง, ประเภท, เมนู, หมายเหตุ, ใกล้, หมุดแผนที่, รหัสแนะนำ, คะแนน, รีวิว, นาทีโดยประมาณ, ร้านที่เลือกแล้ว [วันที่, มื้อ]] แสดงจนกว่าจะเชื่อมชีต เช็กเวลา 28 ธ.ค. 2026
const FOOD=[
['Kitchen Farm Yard','ยูนิ','ซุปแกงกะหรี่','ซุปแกงกะหรี่ไก่ใส่ผักจากไร่','รถราว 9 นาที · 11:00–18:00 ส.-อา. ถึง 19:00 · ปิดอังคาร-พุธ · ไม่รับจอง · เงินสด','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Kitchen%20Farm%20Yard%20Yuni&query_place_id=ChIJW5fI_CrFdF8ROM8UHFqPaek','A1',4.4,705,11],
['Jinkichi','นากานุมะ','เจงกิสข่าน','เนื้อแกะย่างกระทะเหล็ก / ผักและบะหมี่ในน้ำซอส','รถราว 14 นาที · ศุกร์ 11:00–18:30 เสาร์ ถึง 19:30 · ปิดจันทร์-อังคาร','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Jinkichi%20Naganuma&query_place_id=ChIJ57-4IUjOdF8Ro7mjYencCDE','A2',4.4,304,14],
['Hitsuji no Tabi (ひつじの旅)','นากานุมะ','เจงกิสข่าน','ชุดชิมเนื้อแกะ 3 แบบ','รถราว 15 นาที · อยู่ชั้น 2 นากานุมะออนเซ็น · 11:00–15:30 และ 17:00–20:00','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Hitsuji%20no%20Tabi%20Naganuma&query_place_id=ChIJ428cJEfOdF8RiRN8hS7TgO8','A3',4.2,385,15],
['Yakiniku Takehachi','นากานุมะ','ปิ้งย่าง','ยากินิกุ / เจงกิสข่าน','รถราว 18 นาที · 11:00–15:00 และ 17:00–21:00 · ปิดจันทร์','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Yakiniku%20Takehachi%20Naganuma&query_place_id=ChIJWX2Xow_OdF8RjsX8d9Td2uo','A4',4.2,334,18],
['Pizzeria TONINO Hokkaido Naganuma','นากานุมะ','พิซซ่า','พิซซ่าสไตล์นาโปลี','รถราว 5 นาที ชั้น 2 มิจิโนะเอกิมาโออิ · 11:00–16:00','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Pizzeria%20TONINO%20Naganuma&query_place_id=ChIJYe0pZarHdF8RHU7_JzZ3kPU','',4.1,155,4],
['Seicomart Kawaminami','นากานุมะ','ร้านสะดวกซื้อ','Hot Chef ข้าวหน้าหมูทอด / ไก่ทอด','รถราว 4 นาที · 06:00–21:00 · แวะซื้อมื้อค่ำก่อนเข้าโรงแรม','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Seicomart%20Kawaminami%20Naganuma&query_place_id=ChIJ_bA2kXHQdF8RsO2hpN0e_VY','',3.4,76,5],
['Restaurant Kanehiro (レストランかねひろ)','นากานุมะ','เจงกิสข่าน','เนื้อแกะย่าง','รถราว 8 นาที · 10:30–19:00 · ปิดอังคาร','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=%E3%83%AC%E3%82%B9%E3%83%88%E3%83%A9%E3%83%B3%E3%81%8B%E3%81%AD%E3%81%B2%E3%82%8D%20%E9%95%B7%E6%B2%BC&query_place_id=ChIJfTYV60XQdF8RpW-L3WUDSVA','',3.5,757,8],
['shandi nivas cafe','นากานุมะ','แกงกะหรี่อินเดีย','แกงกะหรี่อินเดีย / กาแฟคั่วเอง','รถราว 8 นาที · ถึง 16:00 · ปิดอังคาร-พุธ','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=shandi%20nivas%20cafe%20Naganuma&query_place_id=ChIJy7_hovLQdF8Ro9HFFH4Hxxw','',4.6,262,9],
['BonFam','นากานุมะ','คาเฟ่','ชุดอาหารกลางวัน / วาฟเฟิลเต้าหู้','รถราว 10 นาที · 10:30–17:00','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=BonFam%20Naganuma&query_place_id=ChIJiSrAhaHRdF8RjvZJuje7IYg','',4.4,123,11],
['Oka-no-Ue Coffee / Koyamame Roastery','นากานุมะ','คาเฟ่','กาแฟดริป / เค้ก','รถราว 10 นาที · 11:00–17:00 · ปิดพุธ · ห้อง Koyamame ชั้น 1 ต้องจองล่วงหน้า','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Oka-no-Ue%20Coffee%20Naganuma&query_place_id=ChIJeadVy9zPdF8RFEtu8OpJi3w','',4.3,350,11],
['Iwaki (赤字丼の店 いわき)','นากานุมะ','ข้าวหน้าเทมปุระ','Akajidon กุ้งเทมปุระ 5 ตัว','รถราว 12–15 นาที · มื้อกลางวัน 11:00–14:00 · ปิดอังคาร · เงินสด','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Iwaki%20Naganuma&query_place_id=ChIJX6y6vQ_OdF8RZeNy6liFVxg','',4.2,1312,18],
['Farm Restaurant HARVEST','นากานุมะ','ร้านในฟาร์ม','สเต๊กแฮมเบิร์ก / มันฝรั่ง / พายแอปเปิล','รถราว 25 นาที · 11:00–17:00 ส.-อา. ถึง 20:00 · ม.ค. ปิดพุธ-พฤหัส · วันหยุดคนเยอะ','Lanshan Hotel','https://www.google.com/maps/search/?api=1&query=Farm%20Restaurant%20HARVEST%20Naganuma&query_place_id=ChIJzwAyzRHMdF8Rs5FyQSx67No','',4.4,1005,25],
['Tamafuji Chitose (玉藤)','ชิโตเสะ','หมูทอด','หมูทอดทงคัตสึ / ไก่ทอด','ราว 1.3 กม. · 11:00–21:00 · เมนูสุก · กลุ่มใหญ่ได้ที่นั่งพื้น','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Tamafuji%20Chitose&query_place_id=ChIJy_I2z68gdV8RzVaUK6F-Ea0','B1',4.3,1045,2],
['Soup Curry SAMA Chitose','ชิโตเสะ','ซุปแกงกะหรี่','ซุปแกงกะหรี่ เลือกระดับเผ็ดได้','ราว 2.4 กม. · อาทิตย์รอบเย็น 17:00–21:30 · เมนูสุก','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=SAMA%20Chitose&query_place_id=ChIJd_U2rozfdF8RvmzUFrDK60s','B2',4.5,985,5],
['らむ匠 (Chitose Lamb Jingisukan)','ชิโตเสะ','เจงกิสข่าน','เนื้อแกะสดหลายส่วน','รถราว 3 นาที · 17:00–22:00','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=%E3%82%89%E3%82%80%E5%8C%A0%20%E5%8D%83%E6%AD%B3&query_place_id=ChIJuS8FKKkhdV8RO-bt998LZh4','B3',4.5,63,3],
['Izakaya 華乃家','ชิโตเสะ','อิซากายะ','ไข่ม้วนดาชิ / เทมปุระข้าวโพด / ปลาย่าง','รถราว 3 นาที · 16:00–22:00 · ควรจอง','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Izakaya%20%E8%8F%AF%E4%B9%83%E5%AE%B6%20Chitose&query_place_id=ChIJxZ8hj6UgdV8RpXr_tQuxVrs','B4',4.3,126,3],
['Kushidori Chitose Ekimae (串鳥)','ชิโตเสะ','ไก่ย่าง / อิซากายะ','ไก่ย่างเสียบไม้ / ข้าวอบหม้อเล็ก','ราว 1.8 กม. · อาทิตย์ 15:00–23:00 · เมนูสุก','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Kushidori%20Chitose%20Ekimae&query_place_id=ChIJq6ra_aggdV8RqggNhjz2GmQ','',3.9,747,4],
['Hokuhokutei Chitose (北々亭)','ชิโตเสะ','ซูชิสายพาน','ซูชิ','ราว 3.2 กม. · 11:00–20:45 · ของดิบเป็นหลัก · จอดฟรี · ไป 11:00 หรือหลัง 13:30 เลี่ยงคิว','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Hokuhokutei%20Chitose&query_place_id=ChIJIdyic03fdF8RWKHmfHF2P24','',4.2,2408,6,['2027-01-10','มื้อกลางวัน']],
['RAMAI Chitose','ชิโตเสะ','ซุปแกงกะหรี่','น่องไก่ตุ๋น / เต้าหู้ทอด','11:30–21:30 · เงินสดหรือ PayPay เท่านั้น · ไม่รับจอง · จอดฟรี','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=RAMAI%20Chitose','',0,0,0,['2027-01-10','มื้อเย็น']],
['Soup Curry GARAKU (New Chitose Airport)','ชิโตเสะ','ซุปแกงกะหรี่','หมูสามชั้นตุ๋นย่างถ่าน','สำรอง · อาคารในประเทศ ชั้น 3 · สาขาในเมืองปิดปรับปรุง','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Soup%20Curry%20GARAKU%20New%20Chitose%20Airport'],
['Tokachi Butadon Ippin Chitose','ชิโตเสะ','ข้าวหน้าหมูย่างถ่าน','บุตะด้ง','สำรอง · 11:00–21:00 ทุกวัน','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Tokachi%20Butadon%20Ippin%20Chitose'],
['Tonsuke','ชิโตเสะ','ข้าวหน้าหมูย่างถ่าน','บุตะด้ง','สำรอง · 11:00–15:00 และ 17:00–21:00 · ปิดจันทร์','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Tonsuke%20Chitose'],
['IORI','ชิโตเสะ','ราเมง','มิโสะราเมง','สำรอง · 11:00–15:00 และ 17:00–19:30 · ปิดอังคาร/พุธ เช็กอีกครั้ง · เงินสด','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=IORI%20ramen%20Chitose'],
['Menya Rei','ชิโตเสะ','ราเมง','ราเมงดาชิ / มิโสะเผ็ด','สำรอง · 11:00–15:00 · ปิดพุธ · เงินสด · มักมีคิว','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Menya%20Rei%20Chitose'],
['Genghis Khan Eijin Chitose','ชิโตเสะ','เจงกิสข่าน','เนื้อแกะสด / บุฟเฟต์','สำรองมื้อเย็น · 17:00–23:00 · จองล่วงหน้าได้','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Genghis%20Khan%20Eijin%20Chitose'],
['Restaurant Yanagibashi','ชิโตเสะ','ข้าวเซ็ต','ปลาซากุระมาสึทอด','สำรอง · เงินสด · กลางวันคนแน่น · เช็กเวลาเปิดก่อนไป','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=Restaurant%20Yanagibashi%20Chitose'],
['Takibi Robata Amayadori Chitose','ชิโตเสะ','อิซากายะ','โรบาตะยากิ / ไก่ทอดซังงิ','สำรองมื้อเย็น · ไปหลายคนควรจอง · เช็กเวลาเปิดก่อนไป','ที่พักชิโตเสะ','https://www.google.com/maps/search/?api=1&query=%E3%81%9F%E3%81%8D%E7%81%AB%E7%82%89%E7%AB%AF%20%E9%9B%A8%E3%82%84%E3%81%A9%E3%82%8A%20%E5%8D%83%E6%AD%B3'],
['Rosmarino','ชิราโออิ','อิตาเลียน','พาสต้า / พิซซ่า','รถราว 5 นาที · จันทร์ 11:30–15:00 และ 17:00–21:00 · ปิดอังคาร-พุธ · มีที่จอดรถ','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=Rosmarino%20Shiraoi&query_place_id=ChIJnUGqaCdvdV8R_dlPCmEnMuE','C1',4.3,376,5],
['Restaurant Cowbell (カウベル)','ชิราโออิ','ปิ้งย่างเนื้อ','เนื้อชิราโออิย่าง / ไส้กรอก','ราว 5.4 กม. · จันทร์ 11:00–19:00 · ในร้านมีควัน','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=Cowbell%20Shiraoi&query_place_id=ChIJF2Rjl1NpdV8RhDFxHj7IONk','C2',4.4,447,11],
['Amano Family Farm (天野ファミリーファーム)','ชิราโออิ','ปิ้งย่างเนื้อ','ยากินิกุเนื้อชิราโออิจากฟาร์มของร้าน','ราว 8 กม. · จันทร์ 11:00–15:00 และ 16:00–20:00','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=Amano%20Family%20Farm%20Shiraoi&query_place_id=ChIJU__ZVjVqdV8R_wc-dejkflU','C3',4.5,675,16],
['Hikaru Umi','ชิราโออิ','อาหารทะเล','ข้าวหน้าปู / หอยเชลล์ย่างเนย','รถราว 11 นาที · มื้อกลางวัน 11:00–15:00 · ปิดอังคาร · วิวทะเล','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=Hikaru%20Umi%20Shiraoi&query_place_id=ChIJ_3AURgtldV8RzB474UM9Huw','C4',4.5,302,11],
['Kita no Lamp-tei (北のランプ亭)','ชิราโออิ','ปิ้งย่างริมทะเล','เนื้อชิราโออิ / หอยและปูย่างถ่าน','ราว 5.5 กม. · จันทร์ปกติเปิดแค่กลางวัน 11:00–15:30','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=%E5%8C%97%E3%81%AE%E3%83%A9%E3%83%B3%E3%83%97%E4%BA%AD%20%E7%99%BD%E8%80%81&query_place_id=ChIJ2SXfJrBldV8RAPMFRzRJnxY','',4.4,437,11],
['Ushi no Sato (牛の里)','ชิราโออิ','ปิ้งย่างเนื้อ','ยากินิกุเนื้อชิราโออิ','ราว 7.6 กม. · มีที่จอดรถ · ไม่พบเวลาเปิดล่าสุด โทรเช็กก่อน +81 144-82-5357','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=%E7%89%9B%E3%81%AE%E9%87%8C%20%E7%99%BD%E8%80%81&query_place_id=ChIJjZ-JQfZrdV8RWn0r-abBOLM','',4.2,748,15],
['Farm Restaurant Uemura Beyond','ชิราโออิ','เนื้อวากิว','สเต๊ก / แฮมเบิร์กเนื้อชิราโออิ','ราว 10 กม. · จันทร์ 11:00–19:30','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=Uemura%20Beyond%20Shiraoi&query_place_id=ChIJQZWa6TlrdV8R8K7D9ZGyAms','',4.2,691,20],
['Shiraoi Beef Iwasaki (いわさき)','ชิราโออิ','ปิ้งย่างเนื้อ','ยากินิกุ / สุกียากี้เนื้อชิราโออิ','ราว 10.6 กม. · จันทร์ 11:00–19:30','ที่พักชิราโออิ','https://www.google.com/maps/search/?api=1&query=Shiraoi%20Beef%20Iwasaki&query_place_id=ChIJvUTHVOJrdV8RTPQmsWykNHY','',4.1,535,21],
['Ikusagawa Barbecue','โอนุมะ','ปิ้งย่าง / สเต๊ก','สเต๊กเนื้อ','รถราว 11 นาที · 11:30–20:00 · ปิดพฤหัส','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=Ikusagawa%20Barbecue%20Onuma&query_place_id=ChIJl19o-RFUnl8RPU1MHUxle4s','D1',4.6,60,11],
['Kiraku (喜らく)','โอนุมะ','อาหารญี่ปุ่นบ้านๆ','โอยาโกะด้ง / เทมปุระ / ราเมงผัก','ราว 2.9 กม. · 10:00–20:00 · เมนูสุก · ร้านเก่าแบบครอบครัว','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=%E5%96%9C%E3%82%89%E3%81%8F%20%E5%A4%A7%E6%B2%BC&query_place_id=ChIJl75TE1tUnl8RmMM2FLqswUg','D2',4.3,111,6],
['Ippoen (一芳園)','โอนุมะ','เจงกิสข่าน','แกะย่างเตาถ่าน','รถราว 2 นาที · มื้อกลางวัน 11:00–15:00 · ปิดพุธ · บ้านไม้กลางป่า','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=Ippoen%20Onuma&query_place_id=ChIJ22i7Zt5Unl8RvqyXUZpQHjk','D3',4.5,115,2],
['Lumber House','โอนุมะ','สเต๊ก','สเต๊ก / พิซซ่ามันฝรั่งเบคอน','รถราว 9 นาที · มื้อกลางวัน 11:00–14:30 · ปิดจันทร์','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=Lumber%20House%20Onuma&query_place_id=ChIJM_4m_XlUnl8RKrNUaOfdUUM','D4',4.5,242,9],
['Cafe Woods Onuma','โอนุมะ','คาเฟ่','แกงกะหรี่ปลาทอด / นมสด / ซอฟต์ครีม','ราว 2.8 กม. · 09:00–17:00 · เงินสดเท่านั้น · เมนูสุก','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=Cafe%20Woods%20Onuma&query_place_id=ChIJi1SRMCtVnl8RhLAZf6oUpWM','',4.5,126,5],
['Station Hotel Asahiya Restaurant (旭屋)','โอนุมะ','อาหารญี่ปุ่น','ข้าวห่อไข่ / ราเมงเกลือ / ยากิโซบะ','ราว 2.7 กม. ข้างสถานี · 09:00–15:00 · เมนูสุก','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=%E3%82%B9%E3%83%86%E3%83%BC%E3%82%B7%E3%83%A7%E3%83%B3%E3%83%9B%E3%83%86%E3%83%AB%E6%97%AD%E5%B1%8B%20%E5%A4%A7%E6%B2%BC&query_place_id=ChIJF6EzqGFVnl8R1RdS1SerDI4','',4.5,39,5],
['Numa no Ya (沼の家)','โอนุมะ','ขนม','ดังโงะโชยุ + ถั่วแดง / งา','ราว 2.7 กม. ข้างสถานี · 08:30–18:00 · ควรกินภายในวัน','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=%E6%B2%BC%E3%81%AE%E5%AE%B6%20%E5%A4%A7%E6%B2%BC&query_place_id=ChIJhV27jFpUnl8RQt2qFuHyD-I','',4.3,2365,5],
['Kogen Shokudo (高原食堂)','โอนุมะ','อาหารจานเดียว','ผัดผักหมูโมริ / กุ้งทอด','ราว 5.8 กม. ในเมืองโมริ · 09:00–20:00 · เงินสด · เมนูสุก','ที่พักโอนุมะ','https://www.google.com/maps/search/?api=1&query=%E9%AB%98%E5%8E%9F%E9%A3%9F%E5%A0%82%20%E9%A7%92%E3%83%B6%E5%B2%B3&query_place_id=ChIJpxMlO3Grn18R00D6VMSgdOk','',4.3,253,11],
['Yakiniku Ushiwaka Daimon (牛若)','ฮาโกดาเตะ','ปิ้งย่าง','ยากินิกุวากิว A5','รถราว 3 นาที · 16:00–23:30 · ใกล้สถานี','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Yakiniku%20Ushiwaka%20Daimon%20Hakodate&query_place_id=ChIJE2kPgmPznl8RrP101R9eiYo','E1',4.9,950,3],
['Kitajin','ฮาโกดาเตะ','บุฟเฟต์แกะย่าง','แกะย่าง / แกงกะหรี่ / ข้าวหม้อดิน','รถราว 2 นาที · 17:00–21:30 · มีห้องกั้นส่วนตัว เหมาะกับกลุ่ม','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Kitajin%20Hakodate&query_place_id=ChIJYdbR9l_znl8R3VoG4FSKSJU','E2',4.7,256,2],
['Asari Honten (阿さ利本店)','ฮาโกดาเตะ','สุกียากี้','สุกียากี้เนื้อ / โคร็อกเกะ','เดินราว 200 ม. · 11:00–14:00 และ 16:00–20:30 · ปิดพุธ · ห้องส่วนตัว ควรจอง +81 138-23-0421','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Asari%20Honten%20Hakodate&query_place_id=ChIJx1B0IATznl8RN24duWJy8WI','E3',4.4,1192,1],
['Daimon Hitsujitei Matsukaze','ฮาโกดาเตะ','เจงกิสข่าน','แกะ / กวางย่าง','รถราว 3 นาที · 17:00–23:30 · ใกล้สถานี','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Daimon%20Hitsujitei%20Matsukaze%20Hakodate&query_place_id=ChIJlWvOpZvznl8R__TMGwzJxkY','E4',4.8,370,3],
['Iidaya','ฮาโกดาเตะ','เจงกิสข่าน','แกะย่าง','รถราว 1 นาที · 16:00–21:30 · ปิดพฤหัส · ร้านเล็กมาก ต้องโทรก่อน +81 138-27-2929','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Iidaya%20Hakodate&query_place_id=ChIJCRbc9Abznl8RFNY7yDSeT4s','E5',4.7,332,1],
['Unagi Takahashi','ฮาโกดาเตะ','ปลาไหล','ข้าวหน้าปลาไหล','รถราว 10 นาที · 11:30–13:45 และ 17:00–20:00 · ปิดอังคารและศุกร์','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Unagi%20Takahashi%20Hakodate&query_place_id=ChIJ6ZzZLhX0nl8Rbk4qkwRUr8Q','E6',4.4,584,10],
['Gotoken Sekkatei (五島軒本店)','ฮาโกดาเตะ','อาหารตะวันตก','แกงกะหรี่ / สตูเนื้อ / กราแตง','ราว 400 ม. · 11:30–15:00 และ 17:00–20:30 · ปิดอังคาร · เมนูสุก','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Gotoken%20Hakodate&query_place_id=ChIJSzPIfAfznl8RIwc76hLFCFQ','',4.1,2085,1],
['Hakodate Beer Hall','ฮาโกดาเตะ','ร้านอาหาร','ปลาค็อดทอด / ไส้กรอก / ซุปแกงกะหรี่','ราว 600 ม. โซนโกดังอิฐแดง · 11:30–21:30','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Hakodate%20Beer%20Hall&query_place_id=ChIJYXuCYajznl8RnzOU4TyKo7Q','',4.1,2971,1],
['Hasegawa Store Bay Area','ฮาโกดาเตะ','ข้าวกล่อง','ยากิโทริเบนโตะ (หมูย่างเสียบไม้)','ราว 600 ม. · 07:00–22:00 · ซื้อกลับห้องได้ · เมนูสุก','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Hasegawa%20Store%20Bay%20Area&query_place_id=ChIJlXF4UKjznl8Rwc7qbtwIs8k','',4.1,830,1],
['Lucky Pierrot Hakodate Ekimae','ฮาโกดาเตะ','เบอร์เกอร์','Chinese Chicken Burger','ราว 1.2 กม. ใกล้สถานี · 08:00–22:00 · เมนูสุก','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Lucky%20Pierrot%20Hakodate%20Ekimae&query_place_id=ChIJ_____57znl8RaGQJufpTH28','',4.0,7255,2],
['Hakodate Morning Market','ฮาโกดาเตะ','ตลาด / อาหารทะเล','ข้าวหน้าทะเล','ใกล้สถานี ไปเช้า · มีทั้งของดิบและของย่าง','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Hakodate%20Morning%20Market&query_place_id=ChIJ__8_-aHznl8RZ3sWVLjqLr8','',4.0,944,2],
['Uni Murakami Hakodate','ฮาโกดาเตะ','อาหารทะเล','ข้าวหน้าไข่หอยเม่น','ใกล้สถานี · 08:30–15:00 · ปิดพุธ · ของดิบเป็นหลัก','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Uni%20Murakami%20Hakodate&query_place_id=ChIJLYj9jaHznl8RnjMijaCw4qE','',4.3,2343,2],
['Gyosanko (魚さんこ)','ฮาโกดาเตะ','อิซากายะ','หมึกย่าง / เทมปุระข้าวโพด / มันฝรั่งเนย','ราว 1.4 กม. ใกล้สถานี · 16:30–23:00 · คิวยาว จองได้ทางโทรศัพท์ +81 138-22-0008','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=%E9%AD%9A%E3%81%95%E3%82%93%E3%81%93%20%E5%87%BD%E9%A4%A8&query_place_id=ChIJ___4EZ_znl8RtCZa0y4SCdM','',4.3,1391,3],
['Hakodate Shio Ramen Shinano','ฮาโกดาเตะ','ราเมง','ชิโอะราเมง / เกี๊ยวซ่า','ราว 1.5 กม. ใกล้สถานี · 11:30–13:45 และ 17:00–22:15 · ปิดอาทิตย์ · ร้านเล็ก','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Shinano%20Ramen%20Hakodate&query_place_id=ChIJcUDWJZ_znl8Rn80C1UVZQQc','',4.1,1234,3],
['Nemuro Hanamaru Hakodate (根室花まる)','ฮาโกดาเตะ','ซูชิสายพาน','ซูชิ','ราว 1.4 กม. หน้าสถานี · 11:00–22:00 · แจกบัตรคิวตั้งแต่ 10:00 · ของดิบเป็นหลัก','ที่พักฮาโกดาเตะ','https://www.google.com/maps/search/?api=1&query=Nemuro%20Hanamaru%20Hakodate&query_place_id=ChIJJ8fnFZ_znl8RXwnhniIlQh4','',4.1,3131,3]].map(([name,city,type,menu,note,near,link,code,rate,votes,min,pick])=>({name,city,type,menu,note,near,link,code,rate,votes,min,pick}));
const ZONES=[['Lanshan Hotel','Lanshan','8–9 ม.ค.','2027-01-08'],['ที่พักชิโตเสะ','ชิโตเสะ','10 ม.ค.','2027-01-10'],['ที่พักชิราโออิ','ชิราโออิ','11 ม.ค.','2027-01-11'],['ที่พักโอนุมะ','โอนุมะ','12 ม.ค.','2027-01-12'],['ที่พักฮาโกดาเตะ','ฮาโกดาเตะ','13–14 ม.ค.','2027-01-13']];
let tab='near',zone=ZONES[0][0];
function statusPick(x){const st=select(STATUS,'สถานะ '+x.name);st.value=STATUS.includes(x.status)?x.status:'ไอเดีย';st.onchange=async()=>{st.disabled=true;const m=await call({action:'status',row:x.row,name:x.name,status:st.value});if(!/✅/.test(m)){alert(m||'กำลังซิงก์อยู่ ลองใหม่อีกครั้ง');redraw()}};return st}
function drive(link){const u=new URL(link).searchParams;return'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(u.get('query'))+'&destination_place_id='+u.get('query_place_id')}
// ร้านที่ครอบครัวเลือกแล้ว ถ้าในชีตย้ายไปวันอื่นให้ยึดชีต
function picked(x){const same=y=>y.name.toLowerCase()===x.name.toLowerCase(),p=FOOD.find(same)?.pick,own=list('food').find(same);return p&&!(own?.date&&own.date!==p[0])?p:null}
// ปุ่มรีวิว: ร้านที่มีรหัสสถานที่เปิดหน้ารีวิว Google ของร้านนั้น ถ้าไม่มีให้ค้นหารีวิวจากชื่อร้าน
function reviews(x){const seed=FOOD.find(y=>y.name.toLowerCase()===x.name.toLowerCase()),id=[x.link,seed?.link].map(u=>/[?&]query_place_id=([\w-]+)/.exec(u||'')?.[1]).find(Boolean),a=out('⭐ ดูรีวิว',id?'https://search.google.com/local/reviews?placeid='+id+'&hl=th':'https://www.google.com/search?hl=th&q='+encodeURIComponent([x.name,x.city,'รีวิว'].filter(Boolean).join(' ')));a.className='button';a.setAttribute('aria-label','ดูรีวิว '+x.name);return a}
function pickTag(x){const p=picked(x);return p?el('div','✅ เลือกแล้ว · '+new Date(p[0]+'T00:00:00Z').toLocaleDateString('th-TH',{day:'numeric',month:'short',timeZone:'UTC'})+' · '+p[1],'picked'):''}
function nearHotels(box,saved){
 const chips=el('div',null,'zones'),list2=el('div');
 function show(){chips.querySelectorAll('button').forEach(b=>{const on=b.dataset.zone===zone;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});list2.replaceChildren();
  const z=ZONES.find(q=>q[0]===zone),h=list('hotels').find(q=>q.from<=z[3]&&z[3]<q.to),mine=FOOD.filter(x=>x.near===zone);
  list2.append(el('h3','🏨 '+(h?h.name:z[1])+' · คืน '+z[2]));
  const extra=saved.filter(x=>x.near===zone&&!mine.some(y=>y.name.toLowerCase()===x.name.toLowerCase()));
  for(const [title,rows] of [['✅ เลือกแล้ว',mine.filter(picked)],['⭐ แนะนำ',mine.filter(x=>x.code&&!picked(x))],['ร้านอื่นใกล้ ๆ',mine.filter(x=>!x.code&&!picked(x)).concat(extra)]]){if(!rows.length)continue;list2.append(el('h3',title,'leghead'));rows.forEach(x=>{const own=saved.find(y=>y.name.toLowerCase()===x.name.toLowerCase()),c=el('article',null,'flight near');
   c.append(pickTag(x),el('div',[x.code,x.type].filter(Boolean).join(' · '),'muted'),el('div',x.name,'route'));if(x.rate)c.append(el('div','⭐ '+x.rate.toFixed(1)+' ('+x.votes.toLocaleString('en-US')+') · 🚗 ~'+x.min+' นาที','nearinfo'));if(x.menu)c.append(el('div','🍽️ '+x.menu));if(own?.note||x.note)c.append(el('p',own?.note||x.note,'muted'));
   const link=x.link||map(x.name,x.city),r=el('div',null,'pinrow'),a=out('📍 ดูหมุด',link);a.className='button pin';a.setAttribute('aria-label','ดูหมุด '+x.name+' ใน Google Maps');r.append(a);if(/query_place_id=/.test(link)){const g=out('🚗 นำทาง',drive(link));g.className='button';g.setAttribute('aria-label','นำทางไป '+x.name);r.append(g)}r.append(reviews(x));c.append(r);if(own?.row)c.append(statusPick(own));list2.append(c)})}
  list2.append(el('p','คะแนนและเวลาเปิดจาก Google Maps เช็ก 28 ธ.ค. 2026 · เวลาขับเป็นค่าประมาณ เผื่อเพิ่มถ้าหิมะตก · ร้านที่ไม่มีคะแนนใช้ข้อมูลที่ครอบครัวรวบรวม ยังไม่ได้เช็กซ้ำ','muted'))}
 ZONES.forEach(z=>{const b=button('',()=>{zone=z[0];show()});b.dataset.zone=z[0];b.append(el('b',z[1]),el('small',z[2]));chips.append(b)});box.append(chips,list2);show()}
function dining(view){
 const s=section('🍜 ร้านอาหารของเรา');s.id='dining';bar(s);
 const tabs=el('div',null,'foodtabs');for(const [k,v] of [['near','🏨 ร้านรอบโรงแรม'],['all','🍜 ร้านทั้งหมด']]){const b=button(v,()=>{tab=k;render();requestAnimationFrame(()=>document.getElementById('dining')?.scrollIntoView())});b.classList.toggle('active',tab===k);b.setAttribute('aria-pressed',tab===k);tabs.append(b)}s.append(tabs);
 if(tab==='near'){nearHotels(s,list('food'));view.append(s);return}
 const saved=list('food'),food=[...saved,...FOOD.filter(x=>!saved.some(y=>y.name.toLowerCase()===x.name.toLowerCase()))],box=el('div'),NEAR='🏨 ใกล้ ',cities=[...new Set(food.map(x=>x.near).filter(Boolean))].map(x=>NEAR+x).concat([...new Set(food.map(x=>x.city).filter(Boolean))]);
 if(food.length){if(!cities.includes(city))city='';const pick=select(['ทุกเมือง',...cities],'เมืองหรือที่พัก'),find=field('search','ค้นหาร้านหรือเมนู',word);pick.value=city||'ทุกเมือง';pick.onchange=()=>{city=pick.value==='ทุกเมือง'?'':pick.value;show()};find.oninput=()=>{word=find.value;show()};const f=el('div',null,'formgrid');f.append(pick,find);s.append(f)}
 function show(){box.replaceChildren();const q=word.trim().toLowerCase(),hit=food.filter(x=>(!city||x.city===city||NEAR+x.near===city)&&(!q||[x.name,x.city,x.type,x.menu,x.near].join(' ').toLowerCase().includes(q)));
  if(!hit.length)box.append(el('p',food.length?'ไม่พบร้านที่ค้นหา':'ยังไม่มีร้านในตาราง','muted'));
  hit.forEach(x=>{const c=el('div',null,'flight');c.append(pickTag(x),el('div',[x.city,x.type].filter(Boolean).join(' · '),'muted'),el('div',x.name,'route'));if(x.near)c.append(el('div','🏨 ใกล้ '+x.near));if(x.menu)c.append(el('div','เมนู: '+x.menu));if(x.note)c.append(el('p',x.note,'muted'));if(x.date)c.append(el('p','📅 '+x.date));if(x.row)c.append(statusPick(x));const go=el('div',null,'pinrow');const m=out('🗺️ แผนที่',x.link||map(x.name,x.city));m.className='button';go.append(m,reviews(x));c.append(go);box.append(c)})}
 show();s.append(el('p','เวลาเปิดเช็ก 28 ธ.ค. 2026 และอาจเปลี่ยนในวันหยุด เช่น 11 ม.ค.','muted'),box);
 if(cfg){const n=field('text','ชื่อร้าน'),ci=field('text','เมือง'),me=field('text','เมนู'),li=field('url','ลิงก์ (ถ้ามี)'),by=field('text','ชื่อคนเพิ่ม'),f=el('div',null,'formgrid'),b=button('＋ เพิ่มร้านให้ทุกคนเห็น',async()=>{if(!n.value.trim())return n.focus();b.disabled=true;const m=await call({action:'addFood',item:{name:n.value,city:ci.value,menu:me.value,link:li.value,by:by.value}});b.disabled=false;alert(m||'กำลังซิงก์อยู่ ลองใหม่อีกครั้ง')});f.append(n,ci,me,li,by,b);s.append(el('h3','เพิ่มร้าน'),f)}
 view.append(s)}
// หน้าแรกแบบ "วันนี้" ถ้ายังไม่เชื่อมชีตจะแสดงเฉพาะเที่ยวบิน เมืองที่พัก และร้านที่เลือกแล้ว
const STAY=[['2027-01-08','นากานุมะ'],['2027-01-10','ชิโตเสะ'],['2027-01-11','ชิราโออิ'],['2027-01-12','โอนุมะ'],['2027-01-13','ฮาโกดาเตะ'],['2027-01-15',''],['2027-01-20','ชิโตเสะ'],['2027-01-21','นาโงยะ (สนามบินชูบุ)'],['2027-01-22',null]];
const nice=d=>['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'][new Date(d+'T00:00:00Z').getUTCDay()]+' '+ +d.slice(8)+' ม.ค.';
const stayAt=d=>{const h=list('hotels').find(x=>x.from<=d&&d<x.to);if(h)return h.name;const s=STAY.filter(x=>x[0]<=d).pop();return s?s[1]:null};
const left=ms=>{const m=Math.max(0,Math.floor(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m/60)%24;return d?d+' วัน '+h+' ชม.':h?h+' ชม. '+m%60+' นาที':m+' นาที'};
const SPOTS=[['นากานุมะ','Lanshan Hotel','2027-01-08',77.69,21.85,'l'],['ชิโตเสะ','ที่พักชิโตเสะ','2027-01-10',73.85,33.82,'l'],['ชิราโออิ','ที่พักชิราโออิ','2027-01-11',63.46,45.27,'r'],['โอนุมะ','ที่พักโอนุมะ','2027-01-12',37.31,75.46,'r'],['ฮาโกดาเตะ','ที่พักฮาโกดาเตะ','2027-01-13',40.77,85.35,'r']];
// รวมคืนที่พักที่เดียวกันติดกันเป็นการ์ดเดียว ยึดชีตก่อน ถ้าไม่มีจึงใช้เมืองจาก STAY
function stays(){const r=[];for(let n=8;n<22;n++){const d='2027-01-'+String(n).padStart(2,'0'),city=STAY.filter(x=>x[0]<=d).pop()[1],h=list('hotels').find(x=>x.from<=d&&d<x.to),name=h?h.name:'',p=r[r.length-1];if(p&&p.city===city&&p.name===name)p.to=n+1;else r.push({city,name,from:n,to:n+1,date:d,pin:SPOTS.findIndex(x=>x[0]===city)})}return r}
let spot=null;
function snowMap(day,head,count){
 const all=stays(),n=+day.slice(8),now=all.findIndex(x=>x.from<=n&&n<x.to),wrap=el('section',null,'snowmap'),sea=el('div',null,'sea'),strip=el('div',null,'spots'),foot=el('div',null,'spotnav'),info=el('b');
 const bar=el('div',null,'maphead');bar.append(el('h2',head),el('b',count));sea.append(bar);
 let at=Math.min(spot??(now>=0?now:n>=22?all.length-1:0),all.length-1);
 const pins=SPOTS.map((x,i)=>{const mine=all.filter(q=>q.pin===i),when=mine.map(q=>q.from+'–'+q.to).join(', '),b=el('button',null,'mappin '+x[5]);b.type='button';b.style.top=x[4]+'%';if(x[5]==='l')b.style.right=100-x[3]+'%';else b.style.left=x[3]+'%';b.append(el('i',String(i+1)));const t=el('span');t.append(el('b',x[0]),' '+when);b.append(t);b.setAttribute('aria-label','จุดที่ '+(i+1)+' '+x[0]+' '+when+' ม.ค.');b.onclick=()=>{const k=all.map((q,z)=>q.pin===i?z:-1).filter(z=>z>=0);go(k[(k.indexOf(at)+1)%k.length])};sea.append(b);return b});
 all.forEach((x,i)=>{const c=el('article',null,'spot'),h=el('div',null,'spothead'),t=el('div'),none=!x.city&&!x.name,nights=x.to-x.from;h.append(el('i',x.pin>=0?String(x.pin+1):none?'?':'•'),t);
  t.append(el('small',(i===now?'คืนนี้ · ':'')+'คืน '+(nights>1?x.from+'–'+(x.to-1):x.from)+' ม.ค. · '+nights+' คืน'),el('strong',x.city||x.name||'ยังไม่ได้สรุปที่พัก'),el('p',x.city?x.name?'🏨 '+x.name:cfg?'ยังไม่มีชื่อโรงแรมในชีต':'ชื่อโรงแรมจะขึ้นเมื่อเปิดจากลิงก์ครอบครัว':none?'เลือกและยืนยันที่พักก่อนเดินทาง':''),el('p','เช็กอิน '+x.from+' ม.ค. → เช็กเอาต์ '+x.to+' ม.ค.'));
  if(none)c.classList.add('none');const r=el('div',null,'spotacts');r.append(button('ดูที่พัก',()=>walletGo('transport','hotels')));if(x.pin>=0&&x.date===SPOTS[x.pin][2])r.append(button('ร้านใกล้ที่พัก',()=>{tab='near';zone=SPOTS[x.pin][1];render();walletGo('foodie','dining')}));c.append(h,r);strip.append(c)});
 const prev=button('‹',()=>go(at-1)),next=button('›',()=>go(at+1));prev.setAttribute('aria-label','ที่พักก่อนหน้า');next.setAttribute('aria-label','ที่พักถัดไป');foot.append(prev,info,next);
 function mark(){pins.forEach((b,k)=>{const on=k===all[at].pin;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});info.textContent='ที่พัก '+(at+1)+' จาก '+all.length;prev.disabled=!at;next.disabled=at===all.length-1}
 function go(i,jump){at=spot=Math.max(0,Math.min(all.length-1,i));mark();strip.scrollTo({left:at*strip.clientWidth,behavior:jump||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 let wait;strip.onscroll=()=>{clearTimeout(wait);wait=setTimeout(()=>{if(!strip.clientWidth)return;const i=Math.round(strip.scrollLeft/strip.clientWidth);if(i!==at){at=spot=i;mark()}},90)};
 strip.tabIndex=0;strip.setAttribute('aria-label','เลื่อนดูที่พักทีละที่');wrap.append(sea,foot,strip);mark();new ResizeObserver(()=>{strip.scrollLeft=at*strip.clientWidth}).observe(strip);return wrap}
function pass(soon,now,badge,small,title){
 const c=el('section',null,'pass'),pic=el('div',null,'passpic'),b=el('div',null,'passcount'),t=el('div',null,'passbody');b.append(small[0],el('b',badge),small[1]);pic.append(b);t.append(el('strong',title));
 if(soon[0]){t.append(el('small','เที่ยวบินถัดไป · อีก '+left(soon[0].at-now)));soon.filter(x=>x.date===soon[0].date).forEach(f=>{t.append(el('div',f.code+' '+f.from+' → '+f.to,'passfly'),el('p',f.day+' ออก '+f.time+' (เวลา'+({'+07':'ไทย','+08':'ไทเป','+09':'ญี่ปุ่น'})[f.zone.slice(3,6)]+') · '+f.who.split(' · ')[0]))})}
 t.append(button('ดูตั๋วและกระเป๋า',()=>walletGo('transport','flights')));c.append(pic,t);return c}
function home(){
 document.getElementById('tripnow')?.remove();
 const grid=document.getElementById('walletgrid'),bar=document.querySelector('meta[name=theme-color]'),intro=document.querySelector('.wallet-home-intro');if(intro)intro.hidden=trip==='japan';if(bar)bar.content=trip==='japan'?'#ffd23f':'#f4e1fa';if(trip!=='japan'||!grid)return;
 const START='2027-01-07',END='2027-01-22',now=Date.now(),bkk=dateKey(now,'Asia/Bangkok'),tz=bkk<=START?'Asia/Bangkok':'Asia/Tokyo',today=dateKey(now,tz),clock=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 const before=today<START,after=today>END,day=before?START:today,box=el('div');box.id='tripnow';
 const days=Math.round((Date.parse(START)-Date.parse(today))/864e5),nth=1-days;
 if(after){const hero=el('section',null,'nowhero'),cap=el('div');cap.append(el('span','💙 ขอบคุณสำหรับทริปนี้'),el('h2','จบทริปฮอกไกโดแล้ว'));hero.append(cap);box.append(hero,button('📖 เปิดอ่านไดอารี่',()=>JJKDiary.read()),button('📸 เปิดความทรงจำ',()=>walletGo('memory')));grid.before(box);return}
 grid.before(box);
 const card=(tone,head,main,sub,...acts)=>{const c=el('section',null,'nowcard '+tone);c.append(el('small',head),el('strong',main));if(sub)c.append(el('p',sub));if(acts.length){const r=el('div',null,'pinrow');r.append(...acts);c.append(r)}box.append(c)};
 const pin=(label,url)=>{const a=out(label,url);a.className='button';return a};
 const eats=FOOD.map(x=>({x,p:picked(x)})).filter(q=>q.p&&q.p[0]===day);
 const items=list('plan').filter(x=>x.date===day).sort(byTime),next=items.find(x=>hm(x.time)>=clock)||items.find(x=>!hm(x.time));
 const toPlan=button('📅 ดูแผนวันนี้',()=>walletGo('plan','today'));
 if(!before){
  if(next)card('sky','⏰ กิจกรรมถัดไป',(hm(next.time)?hm(next.time)+' · ':'')+next.title,next.note,...(next.place?[pin('🗺️ แผนที่',map(next.place,next.city))]:[]),toPlan);
  else if(items.length)card('sky','⏰ กิจกรรมถัดไป','วันนี้ครบแล้ว พักผ่อนได้เลย ✨','',toPlan);
  else card('sky','⏰ กิจกรรมถัดไป','ยังไม่มีแผนของวันนี้',cfg?'เพิ่มแผนใน Google Sheet แล้วจะขึ้นที่นี่':'เชื่อม Google Sheet เพื่อดูแผนของครอบครัว',...(cfg?[toPlan]:[button('เชื่อมข้อมูล',()=>walletGo('settings','sync'))]));
 }
 const soon=flights().map(x=>({...x,at:Date.parse(x.date+'T'+x.time+':00'+x.zone.slice(3,6)+':00')})).filter(x=>x.at>now).sort((a,b)=>a.at-b.at);
 const far=soon[0]?.at-now>1728e5,ticket=pass(soon,now,before?String(days):String(nth),before?['อีก','วัน']:['วันที่','จาก 16'],'ฮอกไกโด 16 วัน'),chart=snowMap(day,'ฮอกไกโดของเรา',before?'อีก '+days+' วัน':'วันที่ '+nth);
 if(before){box.append(chart,ticket);return}
 if(!far&&soon[0])box.append(ticket);
 eats.forEach(({x,p})=>card('rose','🍜 '+p[1]+' · เลือกแล้ว',x.name,x.note,pin('🗺️ แผนที่',x.link),reviews(x)));
 const shot=JJKDiary.today(day);if(shot.length)card('sky','📸 จุดถ่ายรูปวันนี้',shot[0].title,shot[0].tip+(shot.length>1?' · วันนี้เหลืออีก '+shot.length+' จุด':''),button('เปิดไดอารี่',()=>walletGo('memory','diary')));
 const s=stayAt(day);
 if(day===START)card('mint','🌙 คืนนี้','นอนบนเครื่องบิน','ต่อเครื่องที่ไทเป แล้วถึงฮอกไกโดเช้าวันที่ 8');
 else if(s!=null)card(s?'mint':'warn','🌙 ที่พักคืนนี้',s||'ยังไม่ได้สรุปที่พัก',s?'':'เลือกและยืนยันที่พักก่อนเดินทาง',button('🏨 ดูที่พัก',()=>walletGo('transport','hotels')));
 box.append(chart);if(far)box.append(ticket);
}
setInterval(()=>{if(trip==='japan'&&!document.hidden&&!document.getElementById('walletdash').hidden)home()},6e4);
function settings(view){const s=section('🔗 เชื่อม Google Sheet');s.id='sync';s.append(el('p',label(),'muted sync-state'),el('p','วางลิงก์เว็บของครอบครัว (พิมพ์ "เว็บ" ในกลุ่ม LINE เพื่อรับลิงก์) ถ้าเปิดจากไอคอนบนหน้าจอโฮม ให้วางลิงก์ที่นี่อีกครั้ง'));const i=field('url','ลิงก์เว็บของครอบครัว'),f=el('div',null,'formgrid');f.append(i,button('เชื่อม',()=>{if(connect(i.value)){i.value='';i.blur();call()}else alert('ลิงก์ไม่ถูกต้อง')}));if(cfg)s.append(el('p','✅ เชื่อมแล้ว ส่งลิงก์นี้ให้ครอบครัว กดเปิดแล้วเห็นข้อมูลทั้งหมดเลย (อย่าส่งให้คนนอก)'),button('📤 ส่งลิงก์ให้ครอบครัว',share));if(cfg)f.append(button('ยกเลิกการเชื่อมในเครื่องนี้',()=>{cfg=data=null;state='';try{localStorage.removeItem(CFG);localStorage.removeItem(DATA)}catch{}render()}));s.append(f);view.append(s)}
addEventListener('load',()=>{if(cfg)call()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cfg&&Date.now()-Date.parse(data?.updated||0)>3e5)call()});
// ที่เที่ยวให้ครอบครัวเลือก: ติ๊กเก็บในเครื่อง แล้วส่งรายการไปจัดเป็นแผนในชีต
const PICKS='jjk-places',ZONE=[['นากานุมะ','8–10 ม.ค.',2],['ชิโตเสะ','10–11 ม.ค.',2],['ชิราโออิ','11–12 ม.ค.',2],['โอนุมะ','12–13 ม.ค.',2],['ฮาโกดาเตะ','13–15 ม.ค.',4],['ไอเดียคืน 15–19','ยังไม่ได้สรุปที่พัก',0]];
// [เมือง, ชื่อ, ชื่อสำหรับแผนที่, แนว, รายละเอียด, เวลา]
const PLACES=[
['นากานุมะ','จุดพักรถมาโออิ','Michi-no-Eki Maoi no Oka Park','ของฝาก','ผักผลไม้ ของกินท้องถิ่น และของฝาก แวะสั้น ๆ ได้',''],
['นากานุมะ','เล่นหิมะรอบที่พัก','Lanshan Hotel Naganuma','หิมะ','ปั้นตุ๊กตาหิมะ ไม่ต้องขับรถ เหมาะกับวันแรก ๆ',''],
['นากานุมะ','ลานสกีคิตะนากานุมะ','Kitanaganuma Ski Area','หิมะ','ลานสกีเล็กในเมือง','ยังไม่พบเวลาเปิดของฤดูนี้ เช็กก่อนไป'],
['ชิโตเสะ','พิพิธภัณฑ์สัตว์น้ำชิโตเสะ','Salmon Park Chitose Aquarium','ในร่ม','ปลาแซลมอนและปลาน้ำจืด ใกล้ร้านกลางวันวันที่ 10','ฤดูหนาว 10:00–16:00'],
['ชิโตเสะ','ทะเลสาบชิโกตสึ','Lake Shikotsu','วิว','วิวทะเลสาบกลางภูเขาหิมะ เทศกาลน้ำแข็งมีกำหนดเริ่มปลาย ม.ค. หลังช่วงที่เราอยู่',''],
['ชิโตเสะ','โดราเอมอน สกายพาร์ก ในสนามบิน','Doraemon Waku Waku Sky Park New Chitose Airport','ในร่ม','เล่นในอาคารสนามบินนิวชิโตเสะ ใกล้ร้านขนมและของฝาก','10:00–17:30'],
['ชิราโออิ','Upopoy พิพิธภัณฑ์ไอนุ','Upopoy National Ainu Museum and Park','วัฒนธรรม','พิพิธภัณฑ์และการแสดงของชาวไอนุ ริมทะเลสาบ','09:00–17:00 · 11 ม.ค. เป็นวันหยุดราชการ เช็กก่อนไป'],
['ชิราโออิ','ตกปลาบนน้ำแข็ง ทะเลสาบโปโรโตะ','Lake Poroto Shiraoi','หิมะ','ตกปลาวาคาซากิบนทะเลสาบ','เปิดเมื่อน้ำแข็งหนาพอ บางปีเริ่มกลาง ม.ค. เช็กก่อนไป'],
['ชิราโออิ','หุบเขานรกโนโบริเบ็ตสึ','Noboribetsu Jigokudani','วิว','บ่อน้ำพุร้อนและไอควัน อยู่ระหว่างทางไปโอนุมะ ทางเดินลื่น',''],
['ชิราโออิ','สวนสัตว์น้ำ Marine Park Nixe','Noboribetsu Marine Park Nixe','ในร่ม','ปราสาทสัตว์น้ำและเพนกวิน ที่โนโบริเบ็ตสึ ระหว่างทางไปโอนุมะ','09:00–17:00 เข้าได้ถึง 16:30 · อาจปิดซ่อม เช็กก่อนไป'],
['โอนุมะ','ลานหิมะโอนุมะ','Hakodate Onuma Snow Field','หิมะ','ลานเล่นหิมะของโรงแรม Prince','09:00–16:00'],
['โอนุมะ','ตกปลาบนน้ำแข็ง โอนุมะ','Onuma Quasi National Park','หิมะ','ตกปลาวาคาซากิ รอบละราว 90 นาที','ปกติต้น ม.ค.–กลาง มี.ค. · 09:00–16:00 · ขึ้นกับน้ำแข็ง'],
['โอนุมะ','เดินชมวิวสวนโอนุมะ','Onuma Park','วิว','ทะเลสาบกับภูเขาโคมากาตาเกะ เดินสั้น ๆ ถ่ายรูป',''],
['ฮาโกดาเตะ','วิวกลางคืนภูเขาฮาโกดาเตะ','Mt. Hakodate Ropeway','วิว','ขึ้นกระเช้าดูวิวเมืองตอนพระอาทิตย์ตก ลมแรงกระเช้าอาจหยุด','10:00 ถึงราว 20:30 (เที่ยวขึ้นสุดท้าย)'],
['ฮาโกดาเตะ','ตลาดเช้าฮาโกดาเตะ','Hakodate Morning Market','ของกิน','อาหารทะเลและข้าวหน้าปลา ไปช่วงเช้า','เช็กเวลาแต่ละร้านก่อนไป'],
['ฮาโกดาเตะ','โกดังอิฐแดงคาเนะโมริ','Kanemori Red Brick Warehouse','ของฝาก','ช้อปปิ้งในร่มริมอ่าว ถ่ายรูปกับหิมะ','เช็กเวลาก่อนไป'],
['ฮาโกดาเตะ','เนินฮาจิมังซากะ','Hachiman-zaka Hakodate','วิว','ถนนเนินมองลงไปเห็นท่าเรือ ทางชันและลื่น',''],
['ฮาโกดาเตะ','หอคอยโกเรียวคาคุและไฟรูปดาว','Goryokaku Tower','วิว','มองป้อมรูปดาวจากด้านบน ไฟเปิดตั้งแต่พระอาทิตย์ตกถึง 19:00','หอคอย 09:00–18:00'],
['ฮาโกดาเตะ','ลิงแช่ออนเซ็น','Hakodate Tropical Botanical Garden','ในร่ม','ลิงแช่น้ำร้อนและเรือนกระจกอุ่น ๆ','09:30–16:30'],
['ไอเดียคืน 15–19','ซัปโปโร: หอคอยและสวนโอโดริ','Sapporo TV Tower','วิว','กลางเมือง เดินต่อไปร้านอาหารและช้อปปิ้งได้','เช็กเวลาก่อนไป'],
['ไอเดียคืน 15–19','คลองโอตารุ','Otaru Canal','วิว','เดินริมคลอง ร้านแก้วและขนม',''],
['ไอเดียคืน 15–19','ทะเลสาบโทยะ','Lake Toya','วิว','ทะเลสาบและออนเซ็น อยู่ระหว่างฮาโกดาเตะกับซัปโปโร','']
];
let zoneAt='';
function places(view){
 const s=section('🎡 เลือกที่เที่ยว');s.id='places';const raw=load(PICKS),mine={on:Array.isArray(raw?.on)?raw.on:[],own:Array.isArray(raw?.own)?raw.own:[]},save=()=>store(PICKS,mine);
 const all=()=>[...PLACES.map(x=>({city:x[0],name:x[1],q:x[2],kind:x[3],info:x[4],time:x[5]})),...mine.own.map(x=>({...x,q:x.name+' '+(ZONE.some(z=>z[0]===x.city&&z[2])?x.city:'Hokkaido'),kind:'เพิ่มเอง',own:true}))];
 const id=x=>x.city+'|'+x.name,on=x=>mine.on.includes(id(x)),inPlan=x=>list('plan').some(p=>p.place&&p.place.toLowerCase()===x.q.toLowerCase());
 const tabs=el('div',null,'zones'),box=el('div'),sum=el('div',null,'placesum');
 function text(){return'ที่เที่ยวที่เลือก\n'+ZONE.map(z=>[z,all().filter(x=>x.city===z[0]&&on(x))]).filter(r=>r[1].length).map(([z,r])=>'\n'+z[0]+' ('+z[1]+')\n'+r.map(x=>'- '+x.name).join('\n')).join('\n')}
 function draw(){
  tabs.replaceChildren();box.replaceChildren();sum.replaceChildren();
  for(const z of [['','ทุกเมือง'],...ZONE.map(z=>[z[0],z[0]])]){const n=all().filter(x=>(!z[0]||x.city===z[0])&&on(x)).length,b=button(z[1],()=>{zoneAt=z[0];draw()});b.append(el('small',n?'เลือก '+n:'–'));b.classList.toggle('active',zoneAt===z[0]);b.setAttribute('aria-pressed',zoneAt===z[0]);tabs.append(b)}
  for(const z of ZONE){if(zoneAt&&zoneAt!==z[0])continue;const rows=all().filter(x=>x.city===z[0]),n=rows.filter(on).length;box.append(el('h3',z[0]+' · '+z[1]));
   if(z[2]&&n>z[2])box.append(el('p','เลือก '+n+' ที่ เวลาช่วงนี้น่าจะพอราว '+z[2]+' ที่ อาจต้องตัดบางที่ออก','bagwarn'));
   for(const x of rows){const c=el('article',null,'place'),t=el('label'),k=el('input'),w=el('span');k.type='checkbox';k.checked=on(x);c.classList.toggle('on',k.checked);k.onchange=()=>{const i=id(x);mine.on=mine.on.filter(v=>v!==i);if(k.checked)mine.on.push(i);save();const y=scrollY,keep=x.name;draw();scrollTo({top:y,behavior:'instant'});[...box.querySelectorAll('.place input')].find(e=>e.dataset.name===keep)?.focus({preventScroll:true})};k.dataset.name=x.name;
    w.append(el('b',x.name),el('small',x.kind));t.append(k,w);c.append(t);if(x.info)c.append(el('p',x.info));if(x.time)c.append(el('p','เวลา: '+x.time,'muted'));if(inPlan(x))c.append(el('p','อยู่ในแผนแล้ว','picked'));const r=el('div',null,'pinrow');r.append(out('แผนที่',map(x.q)));if(x.own)r.append(button('ลบ',()=>{if(!confirm('ลบ '+x.name+'?'))return;mine.own=mine.own.filter(o=>!(o.name===x.name&&o.city===x.city));mine.on=mine.on.filter(v=>v!==id(x));save();draw()}));c.append(r);box.append(c)}}
  const n=all().filter(on).length;sum.append(el('strong',n?'เลือกแล้ว '+n+' ที่':'ยังไม่ได้เลือก'));
  if(n){const msg=el('p','','muted');msg.setAttribute('role','status');sum.append(el('p','กดปุ่มนี้แล้ววางในแชท Claude เพื่อจัดเป็นแผนลงชีต'),button('คัดลอกรายการที่เลือก',async()=>{try{await navigator.clipboard.writeText(text());msg.textContent='คัดลอกแล้ว ไปวางในแชทได้เลย'}catch{let a=sum.querySelector('textarea');if(!a){a=el('textarea');a.readOnly=true;a.setAttribute('aria-label','รายการที่เลือก');sum.append(a)}a.value=text();a.focus();a.select();msg.textContent='กดค้างที่ข้อความเพื่อคัดลอก'}}),msg)}
 }
 const nm=field('text','ชื่อที่เที่ยว'),ci=select(ZONE.map(z=>z[0]),'เมือง'),f=el('div',null,'formgrid');nm.maxLength=60;f.append(nm,ci,button('＋ เพิ่มที่เที่ยว',()=>{const x={name:nm.value.trim(),city:ci.value};if(!x.name)return nm.focus();if(!all().some(y=>id(y)===id(x)))mine.own.push(x);if(!on(x))mine.on.push(id(x));save();nm.value='';zoneAt=x.city;draw()}));
 draw();s.append(el('p','ติ๊กที่ที่อยากไป รายการนี้เก็บเฉพาะเครื่องนี้ แผนจริงจะขึ้นเมื่อใส่ลงชีตแล้ว'),tabs,box,el('h3','เพิ่มที่เที่ยวเอง'),f,sum,el('p','เวลาเปิดเช็ก 29 ธ.ค. 2026 จากเว็บท่องเที่ยว อาจเปลี่ยนตามอากาศและวันหยุด เช็กอีกครั้งก่อนไป','muted'));view.append(s)}
return{plan:()=>list('plan'),linked:()=>!!cfg,post,day,flights,transport,hotels,dining,places,settings,home};
})();
