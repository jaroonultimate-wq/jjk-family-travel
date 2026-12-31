// ฉากฟ้าตามเวลาจริงที่ฮอกไกโด มาสคอตหิมะ และแผนที่ขูดหิมะ (เฉพาะทริปฮอกไกโด)
const JJKPlay=(()=>{
const FIRST='2027-01-08',LAST='2027-01-22',read=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch{return v}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const calm=matchMedia('(prefers-reduced-motion: reduce)'),rad=Math.PI/180;
// มุมพระอาทิตย์เหนือขอบฟ้า (องศา) และฝั่งเช้าหรือบ่าย คำนวณในเครื่อง ใช้ตอนไม่มีเน็ตได้
function sun(ms,la,lo){const n=ms/864e5+2440587.5-2451545,L=280.46+.9856474*n,g=(357.528+.9856003*n)*rad,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,e=23.439*rad,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),h=(((18.697374558+24.06570982441908*n)*15+lo)*rad-ra),H=Math.atan2(Math.sin(h),Math.cos(h));return{alt:Math.asin(Math.sin(la*rad)*Math.sin(dec)+Math.cos(la*rad)*Math.cos(dec)*Math.cos(H))/rad,am:H<0}}
function edges(day,la,lo){const t0=Date.parse(day+'T00:00:00+09:00');let up=0,down=0,was=sun(t0,la,lo).alt;for(let i=1;i<1440;i++){const a=sun(t0+i*6e4,la,lo).alt;if(was<-.833&&a>=-.833)up=t0+i*6e4;if(was>=-.833&&a<-.833)down=t0+i*6e4;was=a}return{up,down}}
const clock=t=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(t),phaseOf=s=>s.alt>8?'day':s.alt>-6?s.am?'dawn':'dusk':'night';
const NAME={dawn:'เช้า',day:'กลางวัน',dusk:'เย็น',night:'กลางคืน'},PAGE={dawn:'#ffd9c7',day:'#ffd23f',dusk:'#ffb27a',night:'#0b1f3d'};
// ---------- ฉากฟ้า ----------
let sky=null,peek='',peekEnd=0,phase='',sunDay='',sunAt=null;
const stars=Array.from({length:42},(_,i)=>`<circle cx="${(Math.sin(i*12.9898)*43758.5453%1+1)%1*390|0}" cy="${(Math.sin(i*78.233)*24634.6345%1+1)%1*112|0}" r="${(.7+i%3*.45).toFixed(1)}" style="animation-delay:-${i%7*.6}s"/>`).join('');
const house=(x,y,w,h,c)=>`<path d="M${x} ${y}v${-h}l${w/2} ${-w*.42} ${w/2} ${w*.42}v${h}z" fill="${c}"/><path d="M${x-3} ${y-h+1}l${w/2+3} ${-w*.46-2} ${w/2+3} ${w*.46+2}-3 1.500-${w/2} ${-w*.34}-${w/2} ${w*.34}z" fill="#fff"/><g class="win">${[0,1].map(i=>`<rect x="${x+w*.2+i*w*.36}" y="${y-h+5}" width="${w*.22}" height="${w*.24}" rx="1"/>`).join('')}</g>`;
function scene(){
 if(!sky){sky=document.createElement('section');sky.id='skyscene';sky.innerHTML=`<svg viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="stars" fill="#fff">${stars}</g><g class="moon"><circle cx="0" cy="0" r="17" fill="#fff6d6"/><circle cx="-5" cy="-4" r="3.500" fill="#ecdfb4"/><circle cx="5" cy="5" r="2.500" fill="#ecdfb4"/></g><g class="sol"><circle r="30" fill="#fff" opacity=".28"/><circle r="19" fill="#ffd23f"/></g><g class="cloud" fill="#fff"><path transform="translate(-26 44)" d="M40 62a14 14 0 0 1 25-8 17 17 0 0 1 31 6 10 10 0 0 1 2 20H44a9 9 0 0 1-4-18z"/><path transform="translate(-62 56)" d="M205 42a11 11 0 0 1 20-6 13 13 0 0 1 24 5 8 8 0 0 1 1 15h-42a7 7 0 0 1-3-14z"/></g><path class="far" d="M-10 170 52 104 84 136 132 78 190 142 232 108 296 160 344 122 400 168V210H-10z"/><path d="M52 104 38 119l9 3 7-6 8 7 6-3zM132 78l-20 24 11 4 9-8 11 10 7-5zM232 108l-17 14 9 3 8-6 9 8 7-4z" fill="#fff" opacity=".85"/><path class="hill" d="M-10 164C60 140 120 158 180 156S320 138 400 158V210H-10z"/>${house(18,172,26,17,'#b5394a')}${house(52,176,32,20,'#2b5c93')}${house(92,173,24,24,'#c98a3a')}${house(124,178,30,16,'#7c4a86')}<g><path d="M172 178V138h12v40z" fill="#3b4f6b"/><path d="M168 139l10-12 10 12z" fill="#fff"/><g class="win"><circle cx="178" cy="147" r="3.500"/></g></g><g fill="#2f6f63"><path d="M4 180l9-20 9 20zM160 184l7-17 7 17zM206 182l9-22 9 22z"/></g><path d="M-10 178C70 168 130 186 210 178S330 172 400 180V210H-10z" fill="#fff"/><g class="glow">${[30,68,104,139,178].map(x=>`<ellipse cx="${x}" cy="184" rx="17" ry="4"/>`).join('')}</g></svg><div class="skytext"></div><div class="yukiwrap"></div>`;
  const b=button('',()=>{const o=['dawn','day','dusk','night'];peek=o[(o.indexOf(phase)+1)%4];peekEnd=Date.now()+8000;paint();setTimeout(()=>{if(peek&&Date.now()>=peekEnd-50){peek='';paint()}},8000)});b.className='skypeek';b.setAttribute('aria-label','ลองดูฟ้าช่วงอื่น');sky.append(b)}
 paint();return sky}
function paint(){
 const on=trip==='japan';if(!on){phase='';delete document.body.dataset.sky;document.body.style.removeProperty('--page');return}
 if(typeof JJKSnow==='undefined')return; // หน้าถูกวาดครั้งแรกก่อน snow.js โหลด แล้ว snow.js จะเรียกซ้ำเอง
 const [,city,la,lo]=JJKSnow.where(),now=Date.now(),day=dateKey(now,'Asia/Tokyo'),s=sun(now,la,lo),w=JJKSnow.now();phase=peek||phaseOf(s);
 document.body.dataset.sky=phase;document.body.style.setProperty('--page',PAGE[phase]);const bar=document.querySelector('meta[name=theme-color]');if(bar)bar.content=PAGE[phase];
 if(!sky)return;if(sunDay!==day+city){sunDay=day+city;sunAt=edges(day,la,lo)}
 const {up,down}=sunAt,k=Math.max(0,Math.min(1,(now-up)/(down-up))),p=peek?{dawn:.08,day:.5,dusk:.93,night:.5}[peek]:k,g=q=>sky.querySelector(q);
 g('.sol').setAttribute('transform',`translate(${(24+p*250).toFixed(1)} ${(138-Math.sin(p*Math.PI)*36).toFixed(1)})`);g('.moon').setAttribute('transform','translate(300 46)');
 sky.classList.toggle('cloudy',!!w&&w.code>=2);sky.classList.toggle('thick',!!w&&w.code>=3);
 const t=g('.skytext'),next=now<up?'พระอาทิตย์ขึ้น '+clock(up):now<down?'พระอาทิตย์ตก '+clock(down):'พระอาทิตย์ตกแล้ว '+clock(down);t.replaceChildren(el('small',peek?'ลองดูฟ้าช่วง':city+'ตอนนี้'),el('b',peek?NAME[phase]:clock(now)+' · '+NAME[phase]),el('span',next));yuki()}
// ---------- มาสคอต "น้องหิมะ" ----------
// ของแต่งตัว: [รหัส, ช่องที่ใส่, ชื่อ] เรียงตามเหรียญในสมุดตรา
const GIFT=[['stripe','neck','ผ้าพันคอลายทาง'],['goggles','face','แว่นสกี'],['ramen','hand','ชามราเม็ง'],['flag','hand','ธงนักสำรวจ'],['nightcap','head','หมวกนอน'],['chef','head','หมวกเชฟ'],['camera','hand','กล้องถ่ายรูป']];
const PART={
coat:'<path d="M33 92c-6 12-6 28 0 36 14 8 40 8 54 0 6-8 6-24 0-36z" fill="#1d4f91"/><path d="M60 92v41" stroke="#12355f" stroke-width="2.500"/><circle cx="66" cy="106" r="2.500" fill="#ffd23f"/><circle cx="66" cy="118" r="2.500" fill="#ffd23f"/>',
scarf:'<path d="M36 86c14 9 34 9 48 0l3 9c-16 10-38 10-54 0z" fill="#c9213a"/><path d="M76 94l11 3-3 22-11-2z" fill="#c9213a"/><path d="M73 113l11 2-.6 4-11-2z" fill="#fff"/>',
light:'<path d="M37 87c14 8 32 8 46 0l2 6c-14 9-36 9-50 0z" fill="#ffd23f"/>',
stripe:'<path d="M36 86c14 9 34 9 48 0l3 9c-16 10-38 10-54 0z" fill="#ffd23f"/><path d="M43 90l-2 9M53 93l-1 9M64 93l1 9M75 90l3 8" stroke="#12355f" stroke-width="4"/><path d="M76 94l11 3-3 24-11-2z" fill="#ffd23f"/><path d="M75 103l11 2M74 111l11 2" stroke="#12355f" stroke-width="4"/>',
beanie:'<path d="M31 48c0-28 58-28 58 0z" fill="#1d4f91"/><rect x="27" y="43" width="66" height="11" rx="5.500" fill="#fff" stroke="#cfe2ee"/><circle cx="60" cy="23" r="8" fill="#ffd23f"/>',
muffs:'<path d="M30 60C28 22 92 22 90 60" fill="none" stroke="#12355f" stroke-width="5"/><circle cx="29" cy="63" r="10" fill="#c9213a"/><circle cx="91" cy="63" r="10" fill="#c9213a"/><circle cx="29" cy="63" r="5" fill="#ff9aa8"/><circle cx="91" cy="63" r="5" fill="#ff9aa8"/>',
nightcap:'<path d="M31 48C33 18 72 12 99 34c-3 5-9 5-13 3 2 4 3 8 3 11z" fill="#5b3f8c"/><rect x="27" y="43" width="66" height="10" rx="5" fill="#e4d8f5"/><circle cx="101" cy="37" r="7" fill="#fff" stroke="#cfe2ee"/>',
chef:'<path d="M36 46c-16-6-10-28 6-24 4-14 32-14 36 0 16-4 22 18 6 24z" fill="#fff" stroke="#b9d3e2" stroke-width="2"/><rect x="35" y="42" width="50" height="10" rx="3" fill="#fff" stroke="#b9d3e2" stroke-width="2"/>',
goggles:'<path d="M28 60h64" stroke="#12355f" stroke-width="5"/><rect x="35" y="49" width="50" height="23" rx="11" fill="#ffd23f" stroke="#12355f" stroke-width="3.500"/><path d="M44 66l8-12M54 67l8-12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
ramen:'<path d="M80 102h32c0 11-6 16-16 16s-16-5-16-16z" fill="#c9213a"/><path d="M83 102c3-6 23-6 26 0z" fill="#ffe08a"/><path d="M90 94c-3-4 3-6 0-10M100 94c-3-4 3-6 0-10" fill="none" stroke="#8fb9cf" stroke-width="2.500" stroke-linecap="round"/>',
flag:'<path d="M96 124V62" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/><path d="M97 63h21l-6 9 6 9H97z" fill="#c9213a"/><circle cx="105" cy="72" r="3.500" fill="#fff"/>',
camera:'<rect x="78" y="96" width="34" height="23" rx="5" fill="#33455f"/><rect x="86" y="91" width="12" height="7" rx="2" fill="#33455f"/><circle cx="95" cy="108" r="8" fill="#cfe6f3" stroke="#fff" stroke-width="2"/><circle cx="95" cy="108" r="3.500" fill="#12355f"/>',
umbrella:'<path d="M98 112V44" stroke="#7a5230" stroke-width="3.500"/><path d="M58 46c4-34 76-34 80 0-7-6-13-6-20 0-7-6-13-6-20 0-7-6-13-6-20 0-7-6-13-6-20 0z" fill="#c9213a"/>'};
const store=()=>{const v=read('jjk-mascot',{});return{wear:v?.wear&&typeof v.wear==='object'?v.wear:{},seen:Array.isArray(v?.seen)?v.seen:[]}},owned=()=>JJKStamps.medals().map((m,i)=>({m,id:GIFT[i][0],slot:GIFT[i][1],name:GIFT[i][2],on:m.on}));
function outfit(){const w=JJKSnow.now(),t=w?w.temp:-3,rain=w&&(w.code>=51&&w.code<=67||w.code>=80&&w.code<=82||w.code>=95),v={coat:t<=-8,neck:t<=2?'scarf':'light',head:t<=-8?'muffs':t<=2?'beanie':'',hand:rain?'umbrella':'',face:''},own=owned(),pick=store().wear;for(const g of own)if(g.on&&pick[g.slot]===g.id)v[g.slot]=g.id;return v}
function figure(o,sleep){const p=k=>k?PART[k]:'';return`<svg viewBox="0 0 144 142" aria-hidden="true"><ellipse cx="60" cy="135" rx="34" ry="5" fill="#12355f" opacity=".16"/><circle cx="60" cy="104" r="30" fill="#fff" stroke="#b9dcec" stroke-width="2.500"/>${o.coat?PART.coat:''}<circle cx="60" cy="60" r="32" fill="#fff" stroke="#b9dcec" stroke-width="2.500"/><path d="M57 29c-2-9 5-11 9-15 1 7-1 12-5 15z" fill="#9fd0e8"/><ellipse cx="42" cy="71" rx="6" ry="4" fill="#ffc2cb"/><ellipse cx="78" cy="71" rx="6" ry="4" fill="#ffc2cb"/>${sleep?'<path d="M43 62c3 4 8 4 11 0M66 62c3 4 8 4 11 0" fill="none" stroke="#17233a" stroke-width="3" stroke-linecap="round"/>':'<g class="eyes"><ellipse cx="48" cy="61" rx="4" ry="5.500" fill="#17233a"/><ellipse cx="72" cy="61" rx="4" ry="5.500" fill="#17233a"/><circle cx="49.500" cy="59" r="1.500" fill="#fff"/><circle cx="73.500" cy="59" r="1.500" fill="#fff"/></g>'}<path d="M57 66h7l-3.500 5z" fill="#ff9a3c"/><path d="M54 75c3 4 9 4 12 0" fill="none" stroke="#17233a" stroke-width="2.500" stroke-linecap="round"/>${p(o.neck)}${p(o.face)}${p(o.head)}<circle cx="30" cy="103" r="8" fill="#fff" stroke="#b9dcec" stroke-width="2.500"/>${p(o.hand)}<circle cx="90" cy="105" r="8" fill="#fff" stroke="#b9dcec" stroke-width="2.500"/></svg>`}
let line=0,sig='';
const fresh=()=>{const s=store().seen;return owned().filter(g=>g.on&&!s.includes(g.id))};
function talk(){
 const w=JJKSnow.now(),r=[],n=fresh(),d=dateKey(Date.now(),'Asia/Tokyo'),go=Math.round((Date.parse('2027-01-07')-Date.parse(dateKey(Date.now(),'Asia/Bangkok')))/864e5);
 if(n.length)return['ได้ '+n[0].name+' ใหม่! แตะปุ่มแต่งตัวเลย'];
 if(go>0)r.push('อีก '+go+' วันเจอกันนะ!');
 if(w){if(w.snow>0||[71,73,75,77,85,86].includes(w.code))r.push('หิมะตกอยู่! ใส่รองเท้ากันลื่นด้วยนะ');r.push(w.temp<=-8?'หนาวมาก '+Math.round(w.temp)+'° ใส่ให้ครบทุกชั้น':w.temp<=0?Math.round(w.temp)+'° อย่าลืมถุงมือกับหมวก':'วันนี้ '+Math.round(w.temp)+'° พื้นอาจเปียก ระวังลื่น')}
 if(phase==='night')r.push(d>=FIRST&&d<=LAST?'ชาร์จมือถือก่อนนอนด้วยนะ':'ฝันถึงหิมะกันเถอะ');if(phase==='dusk')r.push('ฟ้ามืดเร็ว ขับรถช้า ๆ นะ');if(phase==='dawn')r.push('อรุณสวัสดิ์! กินข้าวเช้าหรือยัง');
 const [a,b]=JJKStamps.progress();r.push(a?'เก็บตราแล้ว '+a+' จาก '+b+' ดวง เก่งมาก!':'เก็บตราครบ แล้วฉันจะได้ชุดใหม่');return r}
function yuki(jump){
 const box=sky.querySelector('.yukiwrap'),o=outfit(),t=talk(),say=t[line%t.length],k=JSON.stringify([o,phase,say]);if(k===sig&&box.firstChild&&!jump)return;sig=k;
 const b=button('',()=>{line++;yuki(true)}),dress=button('แต่งตัว',()=>closet());b.className='yuki'+(o.coat?' cold':'');b.innerHTML=figure(o,phase==='night');b.setAttribute('aria-label','น้องหิมะบอกว่า '+say);dress.className='yukidress';if(fresh().length)dress.classList.add('new');
 box.replaceChildren(el('p',say),b,dress);if(jump&&!calm.matches)b.firstChild.animate([{transform:'none'},{transform:'translateY(-16px) scale(.97,1.05)'},{transform:'translateY(0) scale(1.06,.93)'},{transform:'none'}],{duration:460,easing:'ease-out'})}
function closet(){
 const d=JJKDiary.sheet('stcard yukicard','แต่งตัวน้องหิมะ'),v=store();v.seen=[...new Set([...v.seen,...owned().filter(g=>g.on).map(g=>g.id)])];put('jjk-mascot',v);
 const show=()=>{const s=store(),own=owned(),x=button('×',()=>d.close()),big=el('div',null,'yukibig'),grid=el('div',null,'yukigrid');x.className='stx';x.setAttribute('aria-label','ปิด');big.innerHTML=figure(outfit());
  for(const g of own){const on=g.on&&s.wear[g.slot]===g.id,b=button('',()=>{const q=store();if(q.wear[g.slot]===g.id)delete q.wear[g.slot];else q.wear[g.slot]=g.id;put('jjk-mascot',q);show();paint()}),i=el('span');i.innerHTML='<svg viewBox="20 8 122 126" aria-hidden="true">'+PART[g.id]+'</svg>';b.disabled=!g.on;b.setAttribute('aria-pressed',on);b.append(i,el('b',g.name),el('small',g.on?on?'ใส่อยู่':'แตะเพื่อใส่':g.m.d+' · '+g.m.v+'/'+g.m.of));grid.append(b)}
  requestAnimationFrame(()=>grid.querySelectorAll('svg').forEach(s=>{const b=s.getBBox();s.setAttribute('viewBox',[b.x-4,b.y-4,b.width+8,b.height+8].join(' '))}));
  d.replaceChildren(x,big,el('h3','แต่งตัวน้องหิมะ'),el('p','ชุดพื้นฐานเปลี่ยนเองตามอากาศ ของพิเศษได้จากเหรียญในสมุดตราประทับ','stsum'),grid)};
 show();paint();d.addEventListener('click',e=>{if(e.target===d)d.close()})}
// ---------- แผนที่ขูดหิมะ ----------
// ภาพประจำเมือง ใช้ทั้งใต้หิมะบนแผนที่และในลูกแก้ว กรอบ 100x80
const T=(x,y,k=1)=>`<path d="M${x} ${y}l${7*k} ${-18*k} ${7*k} ${18*k}z" fill="#2f7d5b"/><path d="M${x+3.6*k} ${y-9*k}l${3.4*k} ${-9*k} ${3.4*k} ${9*k}z" fill="#fff"/>`;
const VIEW={
'นากานุมะ':T(6,72)+T(80,74,1.1)+'<path d="M24 72V46l19-14 19 14v26z" fill="#c9213a"/><path d="M19 48l24-19 24 19-4 3-20-15-20 15z" fill="#fff"/><path d="M36 72V56h14v16z" fill="#fff"/><path d="M36 56l14 16M50 56L36 72" stroke="#c9213a" stroke-width="2"/><path d="M66 72V40h13v32z" fill="#9fb4c4"/><path d="M66 40c0-9 13-9 13 0z" fill="#fff"/>',
'ชิโตเสะ':'<path d="M70 72V38h10v34z" fill="#9fb4c4"/><path d="M64 38l3-11h16l3 11z" fill="#1d4f91"/><path d="M66 27h18l-3-5H69z" fill="#fff"/><path d="M6 72V60h50v12z" fill="#cfe0ea"/><path d="M4 60c14-9 40-9 54 0z" fill="#fff"/><path d="M14 40l9-1 9 4 12-1-13-15 6-1 19 13 10-2c6-1 8 4 2 6L40 53c-7 2-13 0-18-4z" fill="#c9213a"/>',
'ชิราโออิ':'<path d="M10 72V52l18-12 18 12v20z" fill="#8a5a34"/><path d="M5 54l23-17 23 17-4 3-19-13-19 13z" fill="#fff"/><path d="M22 72V58h12v14z" fill="#ffd23f"/><ellipse cx="70" cy="68" rx="24" ry="9" fill="#9fb4c4"/><ellipse cx="70" cy="66" rx="19" ry="6" fill="#58b8c9"/><path d="M62 58c-5-6 4-9 0-16M71 56c-5-6 4-9 0-17M80 58c-5-6 4-9 0-16" fill="none" stroke="#8fc6d8" stroke-width="3.500" stroke-linecap="round"/>',
'โอนุมะ':'<path d="M4 64l32-40 6 6 8-11 13 17 33 28z" fill="#5f7fa6"/><path d="M36 24l6 6 8-11 13 17-8 5-6-5-7 8-6-6-9 5z" fill="#fff"/><path d="M4 64h92v10H4z" fill="#8fd0ea"/><path d="M14 69h18M46 70h24M78 68h10" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>'+T(6,70,.8)+T(80,71,.9),
'ฮาโกดาเตะ':'<path d="M2 60c20-24 42-34 60-16 12 4 24 10 36 18v12H2z" fill="#7d97b5"/><path d="M8 74V54l13-9 13 9v20zM36 74V54l13-9 13 9v20zM64 74V54l13-9 13 9v20z" fill="#b5392f"/><path d="M5 55l16-12 14 10 14-10 14 10 14-10 16 12-3 3-13-9-14 9-14-9-14 9-13-9-13 9z" fill="#fff"/><path d="M17 74V62h8v12zM45 74V62h8v12zM73 74V62h8v12z" fill="#ffd23f"/>',
'นาโงยะ':'<path d="M22 74l6-14h44l6 14z" fill="#9fb4c4"/><path d="M30 60V48h40v12zM37 46V36h26v10z" fill="#fff" stroke="#c7d6e0"/><path d="M22 50c9 0 13-4 15-8h26c2 4 6 8 15 8zM30 37c7 0 10-5 12-9h16c2 4 5 9 12 9z" fill="#2f6f63"/><path d="M42 27c-4-1-4-5-2-8M58 27c4-1 4-5 2-8" fill="none" stroke="#e0a800" stroke-width="3.500" stroke-linecap="round"/><path d="M40 52h4M48 52h4M56 52h4M45 39h4M52 39h4" stroke="#33455f" stroke-width="4"/>'};
// [เมือง, จุดบนแผนที่เป็น %, ภาพเมืองอยู่ตรงไหน, วันที่ไปถึง]
const TOWN=[['นากานุมะ',77.69,21.85,89,25,'2027-01-08'],['ชิโตเสะ',73.85,33.82,88,42,'2027-01-10'],['ชิราโออิ',63.46,45.27,54,56,'2027-01-11'],['โอนุมะ',37.31,75.46,24,72,'2027-01-12'],['ฮาโกดาเตะ',40.77,85.35,28,90,'2027-01-13']],R=19,Q=720;
let cv=null,cells=null,done=new Set(read('jjk-scratch',[]).filter?.(c=>TOWN.some(t=>t[0]===c))||[]),trial=false,active=false,host=null,texture=null;
const near=(x,y)=>{let b=null,m=R;for(const t of TOWN)for(const [u,v] of [[t[1],t[2]],[t[3],t[4]]]){const d=Math.hypot(x-u,y-v);if(d<m){m=d;b=t[0]}}return b};
const reached=t=>{const d=dateKey(Date.now(),'Asia/Tokyo');return trial||d>=t[5]||!!JJKStamps.date('c|'+t[0])};
function dab(x,y,r){const g=cv.getContext('2d'),a=x*Q/100,b=y*Q/100,k=r*Q/100,q=g.createRadialGradient(a,b,k*.55,a,b,k);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.beginPath();g.arc(a,b,k,0,7);g.fill();g.globalCompositeOperation='source-over'}
const clearTown=c=>{for(const q of cells)if(q.c===c){q.on=true;dab(q.x,q.y,4.5)}};
function lay(){
 if(!cv){cv=document.createElement('canvas');cv.width=cv.height=Q;cv.className='mapsnow';cv.setAttribute('aria-hidden','true')}
 if(!texture){texture=document.createElement('canvas');texture.width=texture.height=Q;const g=texture.getContext('2d');g.fillStyle='#f4fafd';g.globalAlpha=.95;g.fillRect(0,0,Q,Q);g.globalAlpha=1;for(let i=0;i<520;i++){const x=(i*389)%Q,y=(i*271+i*i)%Q,r=2+i%7;g.fillStyle=i%3?'#ffffffb0':'#c9e2efa0';g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
 cells=[];for(let x=2;x<100;x+=4)for(let y=2;y<100;y+=4){const c=near(x,y);if(c)cells.push({x,y,c,on:false})}
 const g=cv.getContext('2d');g.clearRect(0,0,Q,Q);if(TOWN.every(t=>done.has(t[0])))return;g.drawImage(texture,0,0);for(const c of done)clearTown(c)}
function finish(c){
 clearTown(c);const all=TOWN.every(t=>t[0]===c||done.has(t[0]));if(!trial){done.add(c);put('jjk-scratch',[...done]);if(all)lay()}
 const art=host.querySelector(`[data-town="${c}"]`);if(art&&!calm.matches)art.animate([{transform:'translate(-50%,-50%) scale(.3) rotate(-14deg)'},{transform:'translate(-50%,-50%) scale(1.25) rotate(5deg)'},{transform:'translate(-50%,-50%)'}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1.2)'});navigator.vibrate?.(25);hint(all&&!trial?'หิมะออกหมดทั้งแผนที่แล้ว!':'เจอ'+c+'แล้ว!');zones()}
function hint(t){const h=host?.querySelector('.maphint');if(h)h.textContent=t}
function wipe(z,t){
 let last=null;const at=e=>{const r=host.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
 const rub=(x,y)=>{const c=near(x,y);const T0=c&&TOWN.find(q=>q[0]===c);if(!T0||!reached(T0)||!cells.some(q=>q.c===c&&!q.on))return;dab(x,y,6);let n=0,m=0;for(const q of cells)if(q.c===c){if(Math.hypot(q.x-x,q.y-y)<5.5)q.on=true;m++;if(q.on)n++}if(n/m>.62){active=false;last=null;finish(c)}};
 z.onpointerdown=e=>{e.preventDefault();active=true;try{z.setPointerCapture(e.pointerId)}catch{}last=at(e);rub(...last)};
 z.onpointermove=e=>{if(!last)return;const p=at(e),n=Math.ceil(Math.hypot(p[0]-last[0],p[1]-last[1])/3)||1,a=last;last=p;for(let i=1;i<=n&&active;i++)rub(a[0]+(p[0]-a[0])*i/n,a[1]+(p[1]-a[1])*i/n)};
 z.onpointerup=z.onpointercancel=z.onlostpointercapture=()=>{last=null;active=false}}
function zones(){
 if(!host)return;host.querySelectorAll('.mapzone').forEach(z=>z.remove());const pins=host.querySelector('.mappin');
 for(const t of TOWN){const ok=reached(t),art=host.querySelector(`[data-town="${t[0]}"]`);if(art)art.hidden=!ok;const clear=!cells.some(q=>q.c===t[0]&&!q.on);if(!ok||clear)continue;const z=el('div',null,'mapzone');const x=(t[1]+t[3])/2,y=(t[2]+t[4])/2;z.style.left=x+'%';z.style.top=y+'%';wipe(z,t);host.insertBefore(z,pins)}}
function snow(sea){
 host=sea;const d=dateKey(Date.now(),'Asia/Tokyo'),pre=d<FIRST;if(!pre)trial=false;const pins=sea.querySelector('.mappin');if(!cv)lay();
 for(const t of TOWN){const a=el('span',null,'maptown');a.dataset.town=t[0];a.style.left=t[3]+'%';a.style.top=t[4]+'%';a.innerHTML='<svg viewBox="0 0 100 80" aria-hidden="true">'+VIEW[t[0]]+'</svg>';sea.insertBefore(a,pins)}
 sea.insertBefore(cv,pins);zones();const open=TOWN.filter(t=>reached(t)&&!done.has(t[0]));
 if(pre){const b=button(trial?'เอาหิมะกลับมา':'ลองปัดหิมะ',()=>{trial=!trial;lay();zones();b.textContent=trial?'เอาหิมะกลับมา':'ลองปัดหิมะ';hint(trial?'ใช้นิ้วปัดรอบ ๆ หมุด':'ถึงเมืองไหน ค่อยปัดหิมะเมืองนั้น')});b.className='maptry';sea.append(el('span',trial?'ใช้นิ้วปัดรอบ ๆ หมุด':'ถึงเมืองไหน ค่อยปัดหิมะเมืองนั้น','maphint'),b)}
 else sea.append(el('span',open.length?'ใช้นิ้วปัดหิมะที่'+open[open.length-1][0]:done.size===TOWN.length?'เปิดครบทุกเมืองแล้ว':'ถึงเมืองถัดไป ค่อยมาปัดต่อ','maphint'))}
setInterval(()=>{if(!document.hidden)paint()},3e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()});
return{scene,paint,snow,sun,phaseOf,VIEW,wiping:()=>active};
})();
