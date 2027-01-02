// รอบทดสอบแอป: นับว่าใช้หน้าไหน กดอะไร และพังตรงไหน ไม่เก็บชื่อ ตำแหน่ง หรือสิ่งที่พิมพ์ ปิดได้ในเครื่องตัวเอง
const JJKUse=(()=>{
const KEY='jjk-use',load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}},rid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>(b%36).toString(36)).join('');
const s=Object.assign({id:rid(8),off:false,seen:false,q:{},notes:[],out:null},load()),save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
// ชื่อปุ่มเก็บเฉพาะหน้าที่ไม่มีข้อมูลส่วนตัว หน้าอื่นนับแค่ว่ามีการกด
const OPEN=new Set(['home','today','places','ski','dining','flights','hotels','weather','phrases','emergency','globes','plane','stamps','trip-checklist','smartpack','japan-clothes']);
const live=()=>typeof trip!=='undefined'&&trip==='japan'&&JJKSync.linked(),on=()=>live()&&!s.off;
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo'}).format(new Date()),here=()=>walletPage==='home'?'home':walletTarget||walletPage;
let at='',since=0,wait=0,sending=false,draft='',kind='🐞 ปัญหา',said='';
function add(page,what,n=1,sec=0){if(!on())return;const k=JSON.stringify([day(),page,what]),v=s.q[k]||[0,0];if(!s.q[k]&&Object.keys(s.q).length>=600)return;s.q[k]=[v[0]+n,v[1]+sec];save()}
function rest(){if(at&&since){const t=Math.round((Date.now()-since)/1000);if(t>0)add(at,'เปิดหน้า',0,Math.min(t,1800))}since=document.hidden?0:Date.now()}
function move(){if(!live())return;home();const p=here();if(p===at)return;rest();at=p;add(p,'เปิดหน้า')}
const safe=t=>String(t||'').replace(/(https?|blob|data):[^\s)]*/g,u=>u.split(/[?#]/)[0].split('/').pop()).replace(/\s+/g,' ').slice(0,120);
async function send(){if(!live()||sending||Date.now()<wait||navigator.onLine===false)return;
 if(!s.out){const rows=Object.entries(s.q).slice(0,200);if(!rows.length&&!s.notes.length)return;s.out={batch:rid(10),rows:rows.map(([k,v])=>[...JSON.parse(k),...v]),notes:s.notes.slice(0,20)};rows.forEach(([k])=>delete s.q[k]);s.notes=s.notes.slice(20);save()}
 sending=true;try{const j=await JJKSync.post({action:'diary',op:'usage',device:s.id,...s.out});if(j.ok&&j.diary===1){const n=s.out.notes.length;s.out=null;save();if(n)tell('ส่งความเห็นแล้ว ขอบคุณ 💙')}else wait=Date.now()+36e5}catch{wait=Date.now()+6e4}sending=false}
function tell(t){said=t;const e=document.querySelector('#feedback [role=status]');if(e)e.textContent=t}
function quit(v){s.off=v;s.seen=true;if(v){s.q={};if(s.out)s.out.rows=[];if(s.out&&!s.out.notes.length)s.out=null}save();home()}
// แถบบนหน้าแรก: บอกให้รู้ก่อนว่ามีการนับ แล้วเหลือแค่ปุ่มแจ้งปัญหา
function home(){const dash=document.getElementById('walletdash');if(!dash)return;let b=document.getElementById('usehome');if(!b){b=el('div');b.id='usehome';dash.append(b)}b.hidden=!live();if(b.hidden||b.dataset.seen===String(s.seen))return;b.dataset.seen=s.seen;b.replaceChildren();
 if(!s.seen){const c=el('section',null,'usenote'),r=el('div',null,'pinrow');r.append(button('รับทราบ',()=>quit(false)),button('ไม่ร่วมนับ',()=>quit(true)));c.append(el('strong','🧪 ทริปนี้เป็นรอบทดสอบแอป'),el('p','แอปจะนับว่าใช้หน้าไหน กดปุ่มอะไร และพังตรงไหน เพื่อเอาไปพัฒนาต่อ ไม่เก็บชื่อ ตำแหน่ง หรือสิ่งที่พิมพ์'),r);b.append(c)}
 b.append(button('💬 แจ้งปัญหา / เสนอไอเดีย',()=>walletGo('settings','feedback')))}
function panel(view){if(!JJKSync.linked())return;const c=section('💬 ความเห็นเรื่องแอป');c.id='feedback';const k=el('div',null,'grabkind'),t=el('textarea'),m=el('p',said,'muted'),names=[['','ทั้งแอป / ไม่แน่ใจ'],['home','หน้าแรก'],...walletGroups.map(g=>[g[0],g[2]])],p=select(names.map(x=>x[1]),'เกี่ยวกับส่วนไหน');
 for(const v of ['🐞 ปัญหา','💡 อยากให้มี','👍 ชอบ','👎 ไม่ได้ใช้']){const b=button(v,()=>{kind=v;k.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});b.setAttribute('aria-pressed',kind===v);k.append(b)}
 t.rows=4;t.maxLength=1000;t.placeholder='เล่าสั้น ๆ เช่น หาปุ่มแผนที่ไม่เจอ';t.setAttribute('aria-label','ความเห็น');t.value=draft;t.oninput=()=>draft=t.value;m.setAttribute('role','status');
 const go=button('ส่งความเห็น',()=>{const text=t.value.trim();if(!text){tell('พิมพ์ความเห็นก่อน');t.focus();return}s.notes.push({id:rid(10),type:kind.slice(kind.indexOf(' ')+1),page:p.value,text});save();draft=t.value='';tell('เก็บไว้แล้ว จะส่งเมื่อมีเน็ต');t.blur();send()}),sw=el('label',null,'useswitch'),i=el('input');go.className='grabsave';i.type='checkbox';i.checked=!s.off;i.onchange=()=>quit(!i.checked);sw.append(i,el('span','ให้เครื่องนี้ช่วยนับการใช้งาน'));
 c.append(el('p','ส่งได้ทุกเรื่อง จะเอาไปทำแอปต่อหลังจบทริป ไม่ต้องบอกชื่อ'),k,p,t,go,m,sw,el('p','นับแค่หน้าและปุ่มที่ใช้ เวลาที่เปิด รุ่นเครื่องคร่าว ๆ และข้อผิดพลาด ไม่เก็บชื่อ ตำแหน่ง หรือสิ่งที่พิมพ์','muted'));view.append(c)}
addEventListener('load',()=>{const base=walletApply;walletApply=function(){base();move()};move();const u=navigator.userAgent,d=/iPhone|iPad/.test(u)?'iPhone/iPad':/Android/.test(u)?'Android':'คอมพิวเตอร์';add('เครื่อง',d+(matchMedia('(display-mode: standalone)').matches||navigator.standalone?' · ไอคอนหน้าจอ':' · เบราว์เซอร์')+(navigator.onLine===false?' · ไม่มีเน็ต':''));setTimeout(send,15e3);setInterval(()=>{if(!document.hidden){rest();send()}},18e4)});
document.addEventListener('click',e=>{if(!on()||!e.isTrusted)return;const b=e.target.closest?.('button,a,input[type=checkbox]');if(!b||b.closest('#usehome .usenote,#feedback'))return;const p=b.closest('#walletbar')?'แถบล่าง':here(),label=p==='แถบล่าง'||OPEN.has(p)?safe(b.type==='checkbox'?'ติ๊ก':b.textContent.trim()).slice(0,40):'';add(p,label?'กด '+label:'กดปุ่ม')},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){rest();since=0;send()}else since=Date.now()});addEventListener('online',()=>{wait=0;send()});
addEventListener('error',e=>add(here(),'ผิดพลาด: '+safe(e.message)+(e.filename?' @'+safe(e.filename)+':'+e.lineno:'')));addEventListener('unhandledrejection',e=>add(here(),'ผิดพลาด: '+safe(e.reason?.message||e.reason)));
return{panel,send,state:()=>s}})();
