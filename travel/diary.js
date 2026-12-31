// ไดอารี่ทริปฮอกไกโด: จุดเช็กอินถ่ายรูป -> หน้าไดอารี่ -> อ่านเป็นเล่ม / PDF 
// รูปเก็บในเครื่อง (IndexedDB) และซิงก์กับ Drive ส่วนตัวของครอบครัวผ่านลิงก์ครอบครัว ไม่ขึ้นเว็บสาธารณะ
const JJKDiary=(()=>{
const FIRST='2027-01-07',LAST='2027-01-22',W=1080,H=1440,MAGIC='JJKDIARY1';
// [รหัส, วันที่, เมือง, ชื่อจุด, ไอเดียถ่ายรูป]
const POINTS=[
['fly','2027-01-07','ออกเดินทาง','พร้อมบิน!','ทุกคนกับกระเป๋าที่สนามบิน'],
['snow1','2027-01-08','นากานุมะ','ก้าวแรกบนหิมะ','รอยเท้าของทุกคน หรือสีหน้าตอนเจอหิมะ'],
['snowman','2027-01-09','นากานุมะ','ตุ๊กตาหิมะของบ้านเรา','ปั้นเสร็จแล้วถ่ายคู่กัน อย่าลืมตั้งชื่อ'],
['sushi','2027-01-10','ชิโตเสะ','ซูชิมื้อกลางวัน','จานที่ชอบที่สุดของแต่ละคน'],
['curry','2027-01-10','ชิโตเสะ','ซุปแกงกะหรี่ร้อน ๆ','ถ่ายตอนควันขึ้น'],
['breath','2027-01-11','ชิราโออิ','ลมหายใจเป็นควัน','หายใจออกพร้อมกัน นับสามแล้วกดถ่าย'],
['white','2027-01-12','โอนุมะ','โลกสีขาวที่โอนุมะ','คนตัวเล็ก ๆ กับหิมะกว้าง ๆ'],
['night','2027-01-13','ฮาโกดาเตะ','แสงไฟยามค่ำ','ไฟเมืองหรือไฟบนถนนหิมะ'],
['best','2027-01-14','ฮาโกดาเตะ','ของกินที่อร่อยที่สุด','ให้ทุกคนโหวตแล้วถ่ายจานที่ชนะ'],
['all','','ที่ไหนก็ได้','ครบทั้ง 7 คน','ตั้งเวลาถ่าย หรือขอให้คนแถวนั้นช่วย'],
['jump','','ที่ไหนก็ได้','กระโดดบนหิมะ','ถ่ายรัวแล้วเลือกรูปที่ลอยพร้อมกัน'],
['candid','','ที่ไหนก็ได้','ภาพเผลอประจำทริป','ห้ามบอกให้รู้ตัว'],
['gift','2027-01-20','ชิโตเสะ','ของฝากเต็มกระเป๋า','วางเรียงกันแล้วถ่ายจากด้านบน'],
['last','2027-01-21','นาโงยะ','คืนสุดท้าย','รูปหมู่ก่อนกลับบ้าน']];
let pages=[],ready=false,failed=false,root=null,db=null;
const jpDay=t=>dateKey(t,'Asia/Tokyo'),inTrip=d=>d>=FIRST&&d<=LAST;
const day=d=>new Date(d+'T00:00:00Z').toLocaleDateString('th-TH',{day:'numeric',month:'short',timeZone:'UTC'});
const sorted=()=>[...pages].sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at);
function points(){
 const r=POINTS.map(p=>({id:p[0],date:p[1],city:p[2],title:p[3],tip:p[4]})),add=(date,city,title,tip)=>{const id='p|'+title;if(title&&!r.some(x=>x.id===id))r.push({id,date,city,title,tip})};
 for(const x of JJKSync.plan())if(x.place)add(x.date||'',x.city||'ที่ไหนก็ได้',x.title,'อยู่ในแผนเที่ยวของเรา');
 try{for(const v of JSON.parse(localStorage.getItem('jjk-places'))?.on||[]){const i=String(v).indexOf('|');if(i>0)add('',String(v).slice(0,i),String(v).slice(i+1),'จากที่เที่ยวที่เลือกไว้')}}catch{}
 return r}
// ---------- ที่เก็บรูป ----------
const wrap=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
async function open(){if(db)return db;const q=indexedDB.open('jjk-diary',1);q.onupgradeneeded=()=>{q.result.createObjectStore('pages',{keyPath:'id'});q.result.createObjectStore('photos')};db=await wrap(q);db.onversionchange=()=>{db.close();db=null};db.onclose=()=>{db=null};return db}
async function write(fn){const t=(await open()).transaction(['pages','photos'],'readwrite'),done=new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error||Error('abort'))});fn(t.objectStore('pages'),t.objectStore('photos'));await done}
const photo=async id=>wrap((await open()).transaction('photos').objectStore('photos').get(id));
// ---------- ไดอารี่รวมของบ้าน ----------
const GONE='jjk-diary-gone',gone={get(){try{const v=JSON.parse(localStorage.getItem(GONE));return Array.isArray(v)?v:[]}catch{return[]}},set(v){try{localStorage.setItem(GONE,JSON.stringify(v))}catch{}}};
let cloud='',busy=false,again=false,soon=0,synced=0,total=0;const have=()=>pages.filter(x=>x.up).length;
const b64=buf=>{const a=new Uint8Array(buf);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)},unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const pending=()=>pages.filter(x=>x.up!==x.edit).length+gone.get().length;
const cloudText=()=>!JJKSync.linked()?'รูปอยู่ในเครื่องนี้เท่านั้น เปิดแอปจากลิงก์ครอบครัวเพื่อให้ทุกคนเห็นรูปกัน':cloud==='old'?'รูปอยู่ในเครื่องนี้เท่านั้น ไดอารี่รวมยังไม่ได้เปิดใช้ในชีต':cloud==='err'?'ยังซิงก์ไม่ได้ รูปอยู่ในเครื่องครบ จะลองใหม่เมื่อมีเน็ต'+(pending()?' · รอส่ง '+pending()+' รายการ':''):cloud==='full'?'พื้นที่ในเครื่องนี้ไม่พอ มีรูปแล้ว '+have()+' จาก '+total+' รูป รูปที่ส่งแล้วยังอยู่ใน Drive ของครอบครัว ลบของที่ไม่ใช้แล้วกดซิงก์อีกครั้ง':cloud==='on'?'ไดอารี่รวมของบ้าน ทุกคนเห็น แก้ และลบได้ · '+(!total?'ยังไม่มีรูป':have()<total?'เครื่องนี้มี '+have()+' จาก '+total+' รูป':'เครื่องนี้เก็บครบ '+total+' รูป')+' · ซิงก์ล่าสุด '+new Date(synced).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'}):'กำลังเชื่อมไดอารี่รวม…';
const note=t=>{const m=root?.querySelector('.dcloud');if(m)m.textContent=t||cloudText()};
const later=()=>{clearTimeout(soon);soon=setTimeout(sync,1500)};
async function drop(id){await write((a,b)=>{a.delete(id);b.delete(id)});pages=pages.filter(p=>p.id!==id)}
async function ask(body){const j=await JJKSync.post({action:'diary',...body});if(j.diary!==1){const e=Error(j.error||'old');e.old=j.ok===true;throw e}if(!j.ok)throw Error(j.error);return j}
async function sync(){
 if(!ready||trip!=='japan'||!JJKSync.linked()||document.hidden)return;if(busy){again=true;return}busy=true;again=false;let changed=false;note('กำลังซิงก์ไดอารี่…');
 const clean=p=>({id:p.id,cp:p.cp,title:p.title,city:p.city,date:p.date,note:p.note,at:p.at,edit:p.edit});
 try{
  for(const id of gone.get()){await ask({op:'del',id});gone.set(gone.get().filter(x=>x!==id))}
  const far=(await ask({op:'list'})).pages.filter(p=>p&&/^[a-z0-9-]{8,60}$/.test(p.id)),map=new Map(far.map(p=>[p.id,p])),s=(v,n)=>typeof v==='string'?v.slice(0,n):'';
  const tidy=p=>({id:p.id,cp:s(p.cp,120),title:s(p.title,60),city:s(p.city,60),date:p.date,note:s(p.note,400),at:+p.at||0,edit:+p.edit||0,up:+p.edit||0});
  const want=[];total=far.filter(p=>!p.gone).length;
  for(const p of far){const me=pages.find(x=>x.id===p.id);if(p.gone){if(me){await drop(p.id);changed=true}continue}if(typeof p.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(p.date)||!inTrip(p.date)||gone.get().includes(p.id))continue;
   if(!me)want.push(p);else if(tidy(p).edit>me.edit){const v={...me,...tidy(p)};await write(a=>a.put(v));Object.assign(me,v);changed=true}else if(tidy(p).edit===me.edit&&me.up!==me.edit){me.up=me.edit;await write(a=>a.put({...me}))}}
  const send=pages.filter(x=>{const p=map.get(x.id);return!p||x.edit>(+p.edit||0)});let n=0;
  for(const x of send){note('กำลังส่งรูป '+(++n)+' จาก '+send.length);const v=clean(x),pic=async()=>b64(await photo(x.id));let j=await ask({op:'put',page:v,...(map.has(x.id)?{}:{photo:await pic()})});if(j.need)j=await ask({op:'put',page:v,photo:await pic()});if(!pages.includes(x))continue;if(j.gone){await drop(x.id);changed=true;continue}x.up=v.edit;await write(a=>a.put({...x}))}
  for(let i=0;i<want.length;i+=3){note('กำลังรับรูป '+Math.min(i+3,want.length)+' จาก '+want.length);const part=want.slice(i,i+3),{photos}=await ask({op:'get',ids:part.map(p=>p.id)});
   for(const p of part){if(!photos?.[p.id]||pages.some(x=>x.id===p.id)||gone.get().includes(p.id))continue;const big=unb64(photos[p.id]);if(big.byteLength<4||new DataView(big).getUint16(0)!==0xffd8)continue;let thumb;try{thumb=await jpeg(shrink(await picture(new Blob([big],{type:'image/jpeg'})),320),.75)}catch{continue}const x={...tidy(p),thumb};await write((a,b)=>{a.put(x);b.put(big,x.id)});pages.push(x);changed=true}
   if(changed)draw()}
  total=far.filter(p=>!p.gone).length+send.filter(x=>!map.has(x.id)&&x.up).length;if(want.length)navigator.storage?.persist?.().catch(()=>{});cloud='on';synced=Date.now()}catch(e){cloud=e.old?'old':e.name==='QuotaExceededError'?'full':'err';if(!e.old)console.warn('diary sync',e.message)}
 busy=false;if(changed){draw();home()}else note();if(again&&cloud==='on')later()}
addEventListener('online',later);document.addEventListener('visibilitychange',()=>{if(!document.hidden)later()});
// ซิงก์เองทุกหน้าขณะเปิดแอป ไม่ต้องเข้าไดอารี่ก่อน
setInterval(()=>sync(),9e4);
async function init(){try{pages=await wrap((await open()).transaction('pages').objectStore('pages').getAll());ready=true}catch{failed=true}draw();home();sync()}
const home=()=>{if(trip==='japan'&&!document.getElementById('walletdash').hidden)JJKSync.home()};
const jpeg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b.arrayBuffer()):no(Error('image')),'image/jpeg',q));
function shrink(img,max){const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);return c}
async function picture(blob){const u=URL.createObjectURL(blob),i=new Image();i.src=u;try{await i.decode();return i}finally{setTimeout(()=>URL.revokeObjectURL(u),3e4)}}
const uid=()=>Date.now().toString(36)+'-'+[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
const oops=e=>alert(e?.name==='QuotaExceededError'?'พื้นที่ในเครื่องไม่พอ รูปนี้ยังไม่ได้บันทึก ลบของที่ไม่ใช้แล้วลองใหม่':'บันทึกไม่สำเร็จ รูปนี้ยังไม่ได้เก็บ ลองใหม่อีกครั้ง');
// ---------- กันรูปซ้ำ ----------
// ย่อรูปเป็นขาวดำ 32x32 แล้วเทียบกัน จึงจับรูปเดียวกันที่ส่งต่อทางแชทแล้วถูกบีบอัดได้ คำนวณในเครื่องเท่านั้น
const N=32,OKPAIR='jjk-diary-notdup',okPairs=()=>{try{const v=JSON.parse(localStorage.getItem(OKPAIR));return Array.isArray(v)?v:[]}catch{return[]}},pairId=(a,b)=>[a.id,b.id].sort().join('+');
const allow=(a,b)=>{try{localStorage.setItem(OKPAIR,JSON.stringify([...new Set([...okPairs(),pairId(a,b)])].slice(-500)))}catch{}};
const sigs=new Map;
function sigOf(img){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,N,N);g.drawImage(shrink(img,256),0,0,N,N);const d=g.getImageData(0,0,N,N).data,v=new Float32Array(N*N);let m=0;for(let i=0;i<v.length;i++)m+=v[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;m/=v.length;let s=0;for(const x of v)s+=(x-m)**2;return{v,s:s/v.length,r:img.naturalWidth/img.naturalHeight}}
async function sigFor(x){if(!sigs.has(x.id))try{sigs.set(x.id,sigOf(await picture(new Blob([x.thumb],{type:'image/jpeg'}))))}catch{sigs.set(x.id,null)}return sigs.get(x.id)}
function same(a,b){if(!a||!b||Math.abs(a.r/b.r-1)>.03)return false;const lim=.012*Math.max(16,Math.min(a.s,b.s))*a.v.length;let d=0;for(let i=0;i<a.v.length;i++){d+=(a.v[i]-b.v[i])**2;if(d>lim)return false}return true}
// รูปเดียวกันที่ใช้กับตราประทับกับจุดเช็กอินคนละที่ ไม่ถือว่าซ้ำ
const clash=(a,b)=>a===b||!a||!b||!(a.startsWith('s|')||b.startsWith('s|'));
async function twin(sig,cp){for(const x of sorted())if(clash(cp,x.cp)&&same(sig,await sigFor(x)))return x;return null}
let pairs=[],scanning=false,seen=new Set;
async function scan(){
 if(scanning||!ready)return;scanning=true;try{let fresh=0;
  for(const x of [...pages]){if(seen.has(x.id))continue;const s=await sigFor(x);for(const y of pages)if(y!==x&&seen.has(y.id)&&clash(x.cp,y.cp)&&same(s,sigs.get(y.id))&&!okPairs().includes(pairId(x,y))){pairs.push([x,y]);fresh++}seen.add(x.id)}
  if(fresh)draw()}finally{scanning=false}}
const openPairs=()=>{const ok=okPairs();return pairs=pairs.filter(([a,b])=>pages.includes(a)&&pages.includes(b)&&clash(a.cp,b.cp)&&!ok.includes(pairId(a,b)))};
// ทุกเครื่องต้องเลือกเก็บรูปเดียวกันเสมอ จะได้ไม่มีใครลบคนละรูปจนหายทั้งคู่: เก็บไฟล์ใหญ่กว่า ถ้าเท่ากันเก็บใบที่ลงก่อน
async function keepOne(a,b){
 const A=await photo(a.id),B=await photo(b.id);if(!A||!B||!pages.includes(a)||!pages.includes(b))return;
 const first=B.byteLength-A.byteLength||a.at-b.at||(a.id<b.id?-1:1),[x,y]=first<0?[a,b]:[b,a],note=!y.note||x.note.includes(y.note)?x.note:x.note?x.note+'\n'+y.note:y.note;
 if(note.length>400){alert('เรื่องเล่าของสองรูปรวมกันยาวเกินไป แตะรูปเพื่อย่อข้อความก่อน แล้วลองอีกครั้ง');return}
 const v={...x,note,...(x.cp?{}:{cp:y.cp,city:x.city||y.city}),title:x.title||y.title};
 if(['note','cp','title','city'].some(k=>v[k]!==x[k])){v.edit=Math.max(Date.now(),x.edit+1);await write(s=>s.put(v));Object.assign(x,v)}
 await drop(y.id);if(JJKSync.linked()){gone.set([...gone.get(),y.id]);later()}}
function dupCard(){
 const r=openPairs();if(!r.length)return null;const [a,b]=r[0],c=el('div',null,'ddup'),acts=el('div',null,'pinrow');
 const one=button('เก็บรูปเดียว',async()=>{one.disabled=both.disabled=true;try{await keepOne(a,b)}catch(e){oops(e)}draw();home()}),both=button('ไม่ซ้ำ เก็บทั้งคู่',()=>{allow(a,b);draw()});acts.append(one,both);
 c.append(el('b','น่าจะเป็นรูปเดียวกัน'+(r.length>1?' · เหลือ '+r.length+' คู่':'')),thumbs([a,b]),el('p','เก็บรูปเดียวจะเก็บใบที่ชัดกว่า และรวมเรื่องเล่าของทั้งสองใบให้','muted'),acts);return c}
// ถามก่อนลงรูปที่มีอยู่แล้ว ปิดหน้าต่าง = ไม่ลงซ้ำ
const askDup=rows=>new Promise(ok=>{const d=sheet('dedit','รูปนี้มีในไดอารี่แล้ว'),w=el('div',null,'dthumbs');let yes=false;for(const r of rows.slice(0,9)){const s=el('span'),i=el('img');i.src=URL.createObjectURL(new Blob([r.old.thumb],{type:'image/jpeg'}));i.onload=i.onerror=()=>URL.revokeObjectURL(i.src);i.alt=r.old.title||'รูปที่มีอยู่แล้ว';s.append(i,el('small',[r.old.title,day(r.old.date)].filter(Boolean).join(' · ')));w.append(s)}
 const no=button('ไม่ลงซ้ำ',()=>d.close()),go=button('ลงอยู่ดี',()=>{yes=true;d.close()});go.className='dquiet';d.append(el('h3',rows.length>1?rows.length+' รูปนี้มีในไดอารี่แล้ว':'รูปนี้มีในไดอารี่แล้ว'),w,no,go);d.addEventListener('close',()=>ok(yes))});
async function addFiles(files,p,force){
 const added=[],dups=[];let bad=0;say('กำลังบันทึกรูป…');
 for(const f of files){let img;try{img=await picture(f)}catch{bad++;continue}
  if(!force){const old=await twin(sigOf(img),p?.id||'');if(old){dups.push({f,old});continue}}
  try{const big=await jpeg(shrink(img,1600),.84),thumb=await jpeg(shrink(img,320),.75),shot=jpDay(f.lastModified||Date.now()),now=jpDay(Date.now());
   const x={id:uid(),cp:p?.id||'',title:p?.title||'',city:p&&p.city!=='ที่ไหนก็ได้'?p.city:'',date:inTrip(shot)?shot:inTrip(now)?now:p?.date||FIRST,note:'',at:Date.now(),edit:Date.now(),thumb};
   await write((a,b)=>{a.put(x);b.put(big,x.id)});pages.push(x);added.push(x);const s=sigOf(img);if(force)for(const y of pages)if(y!==x&&same(s,await sigFor(y)))allow(x,y)}catch(e){oops(e);break}}
 if(added.length)navigator.storage?.persist?.().catch(()=>{});
 draw();home();if(added.length)later();say(added.length?'บันทึกแล้ว '+added.length+' รูป':'');if(bad)alert('เปิดไม่ได้ '+bad+' ไฟล์ ใช้รูป JPG หรือ PNG');
 if(dups.length){if(await askDup(dups))return addFiles(dups.map(x=>x.f),p,true);
  for(const {old} of dups)if(p&&!old.cp&&pages.includes(old)){const v={...old,cp:p.id,title:old.title||p.title,city:old.city||(p.city!=='ที่ไหนก็ได้'?p.city:''),edit:Math.max(Date.now(),old.edit+1)};try{await write(a=>a.put(v));Object.assign(old,v);later()}catch(e){oops(e)}}
  draw();home();say((added.length?'บันทึกแล้ว '+added.length+' รูป · ':'')+'ข้ามรูปซ้ำ '+dups.length+' รูป')}
 if(added.length===1)edit(added[0])}
// ---------- หน้าจอ ----------
const say=t=>{const m=root?.querySelector('.dsay');if(m)m.textContent=t};
function picker(label,p,camera){const b=button(label,()=>{const f=el('input');f.type='file';f.accept='image/*';if(camera)f.setAttribute('capture','environment');else f.multiple=true;f.hidden=true;f.onchange=()=>{const v=[...f.files];f.remove();if(v.length)addFiles(v,p)};document.body.append(f);f.click()});b.setAttribute('aria-label',label+(p?' '+p.title:''));return b}
function thumbs(rows){const r=el('div',null,'dthumbs');for(const x of rows){const b=button('',()=>edit(x)),i=el('img'),u=URL.createObjectURL(new Blob([x.thumb],{type:'image/jpeg'}));i.src=u;i.onload=i.onerror=()=>URL.revokeObjectURL(u);i.alt=x.note||x.title||'รูปในไดอารี่';b.append(i);b.setAttribute('aria-label','แก้ไขรูป '+(x.title||day(x.date)));r.append(b)}return r}
function draw(){
 if(!root)return;JJKStamps.draw();note(busy?'กำลังซิงก์ไดอารี่…':'');root.querySelector('.dcloud').nextSibling.hidden=!JJKSync.linked();const box=root.querySelector('.dbody');box.replaceChildren();
 if(failed){box.append(el('p','เครื่องนี้เก็บรูปในแอปไม่ได้ ลองเปิดในหน้าต่างปกติ ไม่ใช่โหมดส่วนตัว','bagwarn'));return}
 if(!ready){box.append(el('p','กำลังเปิดไดอารี่…','muted'));return}
 const all=points(),got=p=>pages.filter(x=>x.cp===p.id),done=all.filter(p=>got(p).length).length;
 const top=el('div',null,'dtop'),bar=el('progress');bar.max=all.length;bar.value=done;bar.setAttribute('aria-label','ความคืบหน้า');
 top.append(el('strong','เก็บแล้ว '+done+' จาก '+all.length+' จุด'),bar,el('p',pages.length?'ในเล่มมี '+pages.length+' รูป':'ถ่ายรูปแรก แล้วเล่มจะเริ่มขึ้นที่นี่'),button('เปิดอ่านไดอารี่',()=>read()));box.append(top);const dup=dupCard();if(dup)box.append(dup);scan();
 const free=el('div',null,'pinrow');free.append(picker('เพิ่มรูปอื่น ๆ',null));box.append(free);
 const names=[...new Set(all.map(p=>p.city))];
 for(const c of names){const rows=all.filter(p=>p.city===c);box.append(el('h3',c));for(const p of rows){const mine=got(p),a=el('article',null,'dpoint'+(mine.length?' got':'')),h=el('div',null,'dhead'),t=el('div');
  t.append(el('b',p.title),el('p',mine.length?'บ้านเราเก็บจุดนี้แล้ว '+mine.length+' รูป':(p.date?day(p.date)+' · ':'')+p.tip));h.append(el('span',mine.length?'✓':'','dstamp'),t);a.append(h);if(mine.length){h.firstChild.setAttribute('role','img');h.firstChild.setAttribute('aria-label','เก็บแล้ว');a.append(thumbs(mine))}
  const r=el('div',null,'pinrow');r.append(picker('เลือกจากอัลบั้ม',p),picker('ถ่ายเลย',p,true));a.append(r);box.append(a)}}
 const ids=new Set(all.map(p=>p.id)),rest=sorted().filter(x=>!ids.has(x.cp));if(rest.length)box.append(el('h3','รูปอื่น ๆ'),thumbs(rest));
 box.append(el('h3','เก็บเล่มไว้ดูภายหลัง'),keep())}
let kept=null;
function keep(){
 if(kept){kept.set();return kept}
 const k=el('div',null,'dkeep'),out=el('div',null,'dout');out.setAttribute('aria-live','polite');
 const run=(b,make)=>async()=>{b.disabled=true;out.replaceChildren(el('p','กำลังเตรียมไฟล์…'));try{const f=await make(t=>out.firstChild.textContent=t);out.replaceChildren(el('p','ไฟล์พร้อมแล้ว · '+(f.size/1048576).toFixed(1)+' MB'),button('บันทึกหรือส่งไฟล์',()=>give(f)))}catch(e){console.error(e);out.replaceChildren(el('p','สร้างไฟล์ไม่สำเร็จ ลองปิดแอปอื่นแล้วลองใหม่'))}b.disabled=!pages.length};
 const pdf=button('สร้าง E-book (PDF)'),pack=button('ส่งรูปไปรวมเล่ม'),join=button('รวมไฟล์จากคนอื่น',()=>{const f=el('input');f.type='file';f.hidden=true;f.onchange=async()=>{const v=f.files[0];f.remove();if(!v)return;try{const [n,u]=await merge(v);later();draw();home();alert(n||u?'เพิ่ม '+n+' รูป อัปเดต '+u+' รูป':'มีรูปชุดนี้ครบแล้ว')}catch(e){draw();alert(e?.name==='QuotaExceededError'?'พื้นที่ในเครื่องไม่พอ รวมได้บางส่วน':'ไฟล์นี้ไม่ใช่ไฟล์รวมเล่มของไดอารี่ หรือไฟล์ไม่ครบ')}};document.body.append(f);f.click()});
 pdf.onclick=run(pdf,makePdf);pack.onclick=run(pack,makePack); k.append(el('p','E-book เปิดดูได้ทุกเครื่องและส่งเข้า LINE ได้'),pdf,out,el('p','ถ้าไดอารี่รวมใช้ไม่ได้ ส่งรูปเป็นไฟล์แล้วให้อีกเครื่องกดรวมไฟล์แทนได้ ไฟล์นี้ใช้เป็นไฟล์สำรองได้ด้วย'),pack,join,el('p','','bagwarn dwarn'));k.set=()=>{pdf.disabled=pack.disabled=!pages.length;k.querySelector('.dwarn').textContent=cloud==='on'?'สร้าง E-book เก็บไว้เรื่อย ๆ เผื่อมีคนลบรูปจากไดอารี่รวม':'รูปเก็บในเครื่องนี้เท่านั้น ถ้าลบแอปหรือล้างข้อมูลเว็บ รูปในไดอารี่จะหาย สร้าง E-book เก็บไว้เรื่อย ๆ'};k.set();return kept=k}
async function give(f){try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],title:'ไดอารี่ฮอกไกโด'});return}}catch(e){if(e.name==='AbortError')return}const a=el('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
function sheet(cls,label){const d=el('dialog',null,cls);d.setAttribute('aria-label',label);d.addEventListener('close',()=>{d.remove();document.documentElement.style.overflow=''});document.body.append(d);document.documentElement.style.overflow='hidden';d.showModal();return d}
async function edit(x){
 const d=sheet('dedit','แก้ไขหน้าไดอารี่'),i=el('img'),t=field('text','ชื่อหน้า',x.title),n=el('textarea'),w=field('date','วันที่',x.date);n.value=x.note;n.placeholder='เล่าเรื่องของรูปนี้';n.setAttribute('aria-label',n.placeholder);t.maxLength=60;n.maxLength=400;w.min=FIRST;w.max=LAST;i.alt=x.title||'รูปในไดอารี่';
 let dirty=false;const mark=()=>{dirty=true;clearTimeout(timer);timer=setTimeout(save,400)};let timer=0;
 async function save(){clearTimeout(timer);if(!pages.includes(x)||!dirty)return true;dirty=false;const v={...x,title:t.value.trim(),note:n.value.trim(),date:inTrip(w.value)?w.value:x.date,edit:Date.now()};try{await write(a=>a.put(v));Object.assign(x,v);return true}catch(e){dirty=true;oops(e);return false}}
 t.oninput=n.oninput=w.onchange=mark;d.addEventListener('close',async()=>{await save();URL.revokeObjectURL(i.src);draw();if(x.up!==x.edit)later()});
 const ok=button('เสร็จ',async()=>{if(await save())d.close()}),del=button('ลบรูปนี้',async()=>{if(!confirm(x.up?'ลบรูปนี้ออกจากไดอารี่ของทุกคน?':'ลบรูปนี้ออกจากไดอารี่?'))return;try{await drop(x.id);if(JJKSync.linked()){gone.set([...gone.get(),x.id]);later()}home();d.close()}catch{alert('ลบไม่สำเร็จ ลองใหม่')}});del.className='dquiet';
 d.append(i,t,n,w,ok,del);try{i.src=URL.createObjectURL(new Blob([await photo(x.id)],{type:'image/jpeg'}))}catch{}}
// ---------- วาดหน้าหนังสือ (ใช้ทั้งในแอปและ PDF) ----------
const words=typeof Intl.Segmenter==='function'?new Intl.Segmenter('th',{granularity:'word'}):null,chars=typeof Intl.Segmenter==='function'?new Intl.Segmenter('th',{granularity:'grapheme'}):null;
const cut=(s,g)=>g?[...g.segment(s)].map(x=>x.segment):[...s];
function lines(g,text,max){const r=[];for(const para of String(text).split('\n')){let l='';for(let w of cut(para,words)){if(g.measureText(l+w).width<=max){l+=w;continue}if(l.trim()){r.push(l.trim());l=''}if(g.measureText(w).width>max){for(const c of cut(w,chars)){if(g.measureText(l+c).width>max){r.push(l);l=''}l+=c}}else l=w.trimStart()}r.push(l.trim())}return r}
const font=(n,b)=>(b?'600 ':'400 ')+n+'px Kanit, sans-serif';
function stories(){let m={};try{m=localTrip().memories||{}}catch{}const c=document.createElement('canvas').getContext('2d');c.font=font(42);const r=[];for(const [d,t] of Object.entries(m)){if(!inTrip(d)||typeof t!=='string'||!t.trim())continue;const l=lines(c,t.trim(),860);for(let i=0;i<l.length;i+=16)r.push({kind:'story',date:d,at:9e15+i,rows:l.slice(i,i+16)})}return r}
async function book(){await Promise.all([document.fonts.load(font(42),'กA'),document.fonts.load(font(42,1),'กA')]).catch(()=>{});return[{kind:'cover'},...[...pages.map(p=>({kind:'photo',date:p.date,at:p.at,p})),...stories()].sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at),{kind:'end'}]}
const cover=(g,i,x,y,w,h)=>{const k=Math.max(w/i.naturalWidth,h/i.naturalHeight),a=w/k,b=h/k;g.drawImage(i,(i.naturalWidth-a)/2,(i.naturalHeight-b)/2,a,b,x,y,w,h)};
function snow(g,n){g.fillStyle='#fff';for(let i=0;i<46;i++){const a=(i*7919+n*131)%W,b=(i*5381+n*977)%H;g.beginPath();g.arc(a,b,4+i%4*2,0,7);g.fill()}}
async function asset(u){const i=new Image();i.src=u;await i.decode();return i}
async function paint(q,n,total){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.textBaseline='alphabetic';
 if(q.kind==='cover'||q.kind==='end'){
  g.fillStyle='#12355f';g.fillRect(0,0,W,H);try{cover(g,await asset(q.kind==='cover'?'../assets/hokkaido-cabins.jpg':'../assets/hokkaido-lake.jpg'),0,0,W,900)}catch{}
  g.fillStyle='#c9213a';g.fillRect(0,900,W,14);g.fillStyle='#fff';g.font=font(100,1);g.fillText(q.kind==='cover'?'ไดอารี่ฮอกไกโด':'แล้วเจอกันทริปหน้า',80,1080);g.font=font(46);g.fillStyle='#ffd23f';g.fillText('7–22 มกราคม 2027',80,1165);
  g.fillStyle='#fff';g.font=font(40);g.fillText(q.kind==='cover'?'JJK Family':'เก็บไว้ '+pages.length+' รูป',80,1300);return c}
 g.fillStyle='#e4f1f8';g.fillRect(0,0,W,H);snow(g,n);
 if(q.kind==='story'){g.fillStyle='#fff';g.beginPath();g.rect(60,60,W-120,H-180);g.fill();g.fillStyle='#c9213a';g.font=font(56,1);g.fillText('บันทึกวันที่ '+day(q.date),110,170);g.fillStyle='#17233a';g.font=font(42);q.rows.forEach((t,i)=>g.fillText(t,110,270+i*66))}
 else{const p=q.p;let i=null;try{i=await picture(new Blob([await photo(p.id)],{type:'image/jpeg'}))}catch{}
  g.font=font(40);let size=40,rows=p.note?lines(g,p.note,900):[];if(rows.length>5){size=32;g.font=font(32);rows=lines(g,p.note,900)}rows=rows.slice(0,12);const lh=size*1.55,textH=(p.title?84:0)+(p.city?56:0)+rows.length*lh,maxH=H-60-90-60-textH-60,maxW=W-120;
  if(i){const k=Math.min((maxW-40)/i.naturalWidth,(maxH-40)/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k,x=(W-w)/2,y=80+Math.max(0,(maxH-40-h)/2);g.save();g.shadowColor='#12355f40';g.shadowBlur=24;g.shadowOffsetY=8;g.fillStyle='#fff';g.fillRect(x-20,y-20,w+40,h+40);g.restore();g.drawImage(i,x,y,w,h);
   g.fillStyle='#c9213a';g.beginPath();g.arc(x+w-34,y+h-34,78,0,7);g.fill();g.fillStyle='#fff';g.textAlign='center';g.font=font(60,1);g.fillText(String(+p.date.slice(8)),x+w-34,y+h-22);g.font=font(30);g.fillText('ม.ค.',x+w-34,y+h+16);g.textAlign='left'}
  else{g.fillStyle='#12355f';g.font=font(40);g.fillText('เปิดรูปนี้ไม่ได้',90,400)}
  let y=60+maxH+84;if(p.title){g.fillStyle='#12355f';let s=60;do g.font=font(s,1);while(g.measureText(p.title).width>900&&(s-=4)>30);g.fillText(p.title,90,y);y+=62}if(p.city){g.fillStyle='#a81a30';g.font=font(36);g.fillText(p.city,90,y);y+=62}g.fillStyle='#17233a';g.font=font(size);for(const t of rows){g.fillText(t,90,y);y+=lh}}
 g.fillStyle='#4a566b';g.font=font(30);g.textAlign='center';g.fillText(n+' / '+(total-2),W/2,H-40);g.textAlign='left';return c}
const label=q=>q.kind==='cover'?'ปกไดอารี่ฮอกไกโด':q.kind==='end'?'หน้าสุดท้าย':q.kind==='story'?'บันทึกวันที่ '+day(q.date)+' '+q.rows.join(' '):[q.p.title,q.p.city,day(q.p.date),q.p.note].filter(Boolean).join(' · ');
async function read(){
 const d=sheet('dbook','ไดอารี่ฮอกไกโด'),stage=el('div',null,'dstage'),nav=el('div',null,'dnav'),info=el('b'),bk=await book();let at=0,busy=false;
 const make=async i=>{const c=await paint(bk[i],i,bk.length);c.setAttribute('role','img');c.setAttribute('aria-label',label(bk[i]));return c};
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 async function go(to){if(busy||to<0||to>=bk.length)return;busy=true;try{const old=stage.lastChild,fresh=await make(to),fwd=to>at;if(!d.open)return;if(old&&!calm){const flat='rotateY(0deg)',up='rotateY(-105deg)';if(fwd)stage.prepend(fresh);else stage.append(fresh);const top=fwd?old:fresh;await top.animate([{transform:fwd?flat:up},{transform:fwd?up:flat}],{duration:480,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'}).finished.catch(()=>{});old.remove();fresh.getAnimations().forEach(a=>a.cancel())}else stage.replaceChildren(fresh);at=to;mark()}finally{busy=false}}
 const prev=button('‹',()=>go(at-1)),next=button('›',()=>go(at+1));prev.setAttribute('aria-label','หน้าก่อน');next.setAttribute('aria-label','หน้าถัดไป');
 const mark=()=>{info.textContent=at===0?'ปก':at===bk.length-1?'จบเล่ม':at+' จาก '+(bk.length-2);prev.disabled=!at;next.disabled=at===bk.length-1};
 let sx=0,sy=0;stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});stage.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-sx,y=e.changedTouches[0].clientY-sy;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y))go(at+(x<0?1:-1))});
 d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(at+1);if(e.key==='ArrowLeft')go(at-1)});
 nav.append(prev,info,next);d.append(button('ปิดเล่ม',()=>d.close()),stage,nav);mark();go(0)}
// ---------- ไฟล์ ----------
async function makePdf(tell){
 const bk=await book(),enc=new TextEncoder(),parts=[],off=[];let n=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);n+=b.byteLength},obj=(i,s)=>{off[i]=n;put(i+' 0 obj\n'+s+'\nendobj\n')};
 put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Count '+bk.length+'/Kids['+bk.map((_,i)=>3+i*3+' 0 R').join(' ')+']>>');
 for(let i=0;i<bk.length;i++){tell('กำลังทำหน้า '+(i+1)+' จาก '+bk.length);const c=await paint(bk[i],i,bk.length),im=new Uint8Array(await jpeg(c,.86)),o=3+i*3,s='q 540 0 0 720 0 0 cm /I Do Q';c.width=c.height=0;
  obj(o,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 540 720]/Resources<</XObject<</I '+(o+1)+' 0 R>>>>/Contents '+(o+2)+' 0 R>>');off[o+1]=n;put((o+1)+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+W+'/Height '+H+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+im.length+'>>\nstream\n');put(im);put('\nendstream\nendobj\n');obj(o+2,'<</Length '+s.length+'>>\nstream\n'+s+'\nendstream');await new Promise(r=>setTimeout(r))}
 const x=n,size=3+bk.length*3;put('xref\n0 '+size+'\n0000000000 65535 f \n'+Array.from({length:size-1},(_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size '+size+'/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');
 return new File(parts,'hokkaido-diary.pdf',{type:'application/pdf'})}
async function makePack(){const meta=[],body=[];for(const p of sorted()){const b=await photo(p.id);if(!b)continue;const {thumb,...m}=p;meta.push({...m,size:b.byteLength,tsize:thumb.byteLength});body.push(new Blob([b]),new Blob([thumb]))}const j=new TextEncoder().encode(JSON.stringify(meta)),l=new Uint8Array(4);new DataView(l.buffer).setUint32(0,j.length);return new File([MAGIC,l,j,...body],'hokkaido-diary.jjk',{type:'application/octet-stream'})}
async function merge(f){
 const h=await f.slice(0,13).arrayBuffer();if(h.byteLength<13||new TextDecoder().decode(h.slice(0,9))!==MAGIC)throw Error('magic');const len=new DataView(h).getUint32(9);if(len>5e6)throw Error('meta');
 const meta=JSON.parse(await f.slice(13,13+len).text());if(!Array.isArray(meta)||meta.length>5000)throw Error('meta');let o=13+len,added=0,upd=0;const s=(v,m)=>typeof v==='string'?v.slice(0,m):'';
 for(const m of meta)if(!Number.isInteger(m?.size)||!Number.isInteger(m.tsize)||m.size<4||m.tsize<4||!/^[a-z0-9-]{8,60}$/.test(m.id)||!/^\d{4}-\d\d-\d\d$/.test(m.date)||!inTrip(m.date))throw Error('page');
 if(meta.reduce((a,m)=>a+m.size+m.tsize,o)!==f.size)throw Error('short');
 for(const m of meta){const big=await f.slice(o,o+m.size).arrayBuffer(),thumb=await f.slice(o+m.size,o+m.size+m.tsize).arrayBuffer();o+=m.size+m.tsize;if([big,thumb].some(b=>new DataView(b).getUint16(0)!==0xffd8))throw Error('jpeg');
  const old=pages.find(p=>p.id===m.id);if(old&&old.edit>=(+m.edit||0))continue;const x={id:m.id,cp:s(m.cp,120),title:s(m.title,60),city:s(m.city,60),date:m.date,note:s(m.note,400),at:+m.at||Date.now(),edit:+m.edit||0,thumb};
  await write((a,b)=>{a.put(x);b.put(big,x.id)});if(old){Object.assign(old,x);upd++}else{pages.push(x);added++}}
 return[added,upd]}
function panel(view){
 if(!root){root=section('📖 ไดอารี่ฮอกไกโด');root.id='diary';const m=el('p','','muted dsay');m.setAttribute('role','status');root.append(el('p','ไล่เก็บรูปตามจุดเช็กอิน แล้วเขียนเรื่องสั้น ๆ แอปจะเรียงเป็นเล่มให้ตามวัน'),el('p','ถ่ายด้วยแอปกล้องแล้วเลือกจากอัลบั้ม จะได้มีรูปต้นฉบับเก็บในเครื่องด้วย','muted'),el('p','','dcloud'),button('ซิงก์ไดอารี่ตอนนี้',()=>sync()),m,el('div',null,'dbody'));root.querySelector('.dcloud').setAttribute('role','status');
  const h=root.firstChild,shots=el('div',null,'dshots');h.remove();shots.append(...root.childNodes);const seg=el('div',null,'dseg');seg.setAttribute('role','tablist');for(const [k,t] of [['shots','รูปและจุดเช็กอิน'],['stamps','สมุดตราประทับ']]){const b=button(t,()=>pick(k));b.dataset.k=k;b.setAttribute('role','tab');seg.append(b)}root.append(h,seg,shots,JJKStamps.panel())}
 else JJKStamps.panel();
 view.append(root);draw();pick(part)}
let part='shots';
function pick(k){part=k;if(!root)return;root.querySelector('.dshots').hidden=k!=='shots';root.querySelector('#stamps').hidden=k!=='stamps';root.querySelectorAll('.dseg button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k))}
// จุดของวันนี้ที่ยังไม่ได้ถ่าย ใช้ในหน้าแรก
const today=d=>ready?points().filter(p=>p.date===d&&!pages.some(x=>x.cp===p.id)):[];
addEventListener('load',init);
return{panel,today,read,photos:()=>pages,picker,thumbs,sheet,tab:pick};
})();
