// ฉากตามอากาศจริงตอนนี้: หิมะตกจริง = หิมะตกในแอป, ไม่ตก = หิมะเกาะปุ่มและไอคอน (เฉพาะทริปฮอกไกโด)
const JJKSnow=(()=>{
const KEY='jjk-snow-now',OFF='jjk-snow-off',FRESH=9e5,STALE=54e5;
const AREA=[['2027-01-08','นากานุมะ',43.01,141.70],['2027-01-10','ชิโตเสะ',42.82,141.65],['2027-01-11','ชิราโออิ',42.55,141.36],['2027-01-12','โอนุมะ',41.98,140.67],['2027-01-13','ฮาโกดาเตะ',41.77,140.73],['2027-01-15','ซัปโปโร',43.06,141.35],['2027-01-20','ชิโตเสะ',42.82,141.65],['2027-01-21','นาโงยะ',35.18,136.91],['2027-01-23','ซัปโปโร',43.06,141.35]];
const area=()=>{const d=dateKey(Date.now(),'Asia/Tokyo');return AREA.filter(a=>a[0]<=d).pop()||AREA[5]};
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let now=get(KEY),busy=false,tried=0,raf=0,last=0,flakes=[],level=0;
const valid=()=>{const a=area();return now&&now.city===a[1]&&Date.now()-now.at<STALE&&now.at<=Date.now()+6e4?now:null};
// รหัสอากาศ WMO: 71–77 และ 85–86 คือหิมะ
const force=w=>!w?0:[75,86].includes(w.code)||w.snow>=1?3:[73,85].includes(w.code)?2:[71,77].includes(w.code)||w.snow>0?1:0;
const words=c=>c<=1?'ฟ้าโปร่ง':c===2?'มีเมฆบางส่วน':c===3?'เมฆมาก':c===45||c===48?'มีหมอก':c>=51&&c<=67||c>=80&&c<=82?'ฝนตก':c>=95?'พายุฝนฟ้าคะนอง':'ไม่มีหิมะตก';
async function load(){
 const a=area(),w=valid();if(busy||trip!=='japan'||w&&Date.now()-w.at<FRESH||Date.now()-tried<6e4)return;busy=true;tried=Date.now();
 try{const u=new URL('https://api.open-meteo.com/v1/forecast');u.search=new URLSearchParams({latitude:a[2],longitude:a[3],current:'temperature_2m,snowfall,weather_code',timezone:'Asia/Tokyo'});
  const r=await fetch(u,{signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw Error();const c=(await r.json()).current;if(!Number.isFinite(c?.weather_code)||!Number.isFinite(c.temperature_2m))throw Error();
  now={city:a[1],at:Date.now(),code:c.weather_code,temp:c.temperature_2m,snow:Number(c.snowfall)||0};put(KEY,now)}catch{}
 busy=false;scene()}
const sky=document.createElement('canvas');sky.id='snowsky';sky.setAttribute('aria-hidden','true');document.body.prepend(sky);
const chip=document.createElement('div');chip.id='snowchip';
function size(){const d=Math.min(devicePixelRatio||1,2);sky.width=innerWidth*d;sky.height=innerHeight*d;sky.getContext('2d').setTransform(d,0,0,d,0,0)}
const flake=y=>({x:Math.random()*innerWidth,y,r:1.6+Math.random()*3.2,p:Math.random()*6.3});
function frame(t){raf=requestAnimationFrame(frame);if(t-last<32)return;const k=Math.min((t-last)/16.7,4);last=t;const g=sky.getContext('2d');g.clearRect(0,0,innerWidth,innerHeight);
 for(const f of flakes){f.p+=.018*k;f.y+=(.45+f.r*.28)*(.8+level*.2)*k;f.x+=Math.sin(f.p)*.45*k;if(f.y>innerHeight+6)Object.assign(f,flake(-6));g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fillStyle='#fff';g.globalAlpha=.95;g.fill();g.globalAlpha=.35;g.lineWidth=.7;g.strokeStyle='#5f9fc4';g.stroke()}}
function stop(){cancelAnimationFrame(raf);raf=0}
function scene(){
 const on=trip==='japan',w=on?valid():null,off=!!get(OFF);level=force(w);const fall=level>0&&!off&&!calm.matches;
 document.body.classList.toggle('snowfall',fall);document.body.classList.toggle('frost',on&&!fall);
 stop();sky.hidden=!fall;if(fall&&!document.hidden){size();const n=Math.round([0,46,80,120][level]*Math.min(innerWidth/390,2));flakes=Array.from({length:n},()=>flake(Math.random()*innerHeight));last=performance.now();raf=requestAnimationFrame(frame)}
 chip.hidden=!on;chip.replaceChildren();const s=document.createElement('span');s.textContent=!w?'ยังไม่มีข้อมูลอากาศตอนนี้':level?w.city+' หิมะกำลังตก'+(level===3?'หนัก':'')+' '+Math.round(w.temp)+'°C':w.city+' '+words(w.code)+' '+Math.round(w.temp)+'°C';chip.append(s);
 if(level&&!calm.matches){const b=document.createElement('button');b.type='button';b.textContent=off?'เปิดหิมะตก':'หยุดหิมะตก';b.onclick=()=>{put(OFF,off?0:1);scene();chip.querySelector('button')?.focus()};chip.append(b)}
 document.getElementById('walletdash').prepend(chip);caps();JJKPlay.paint()}
// กองหิมะบนไอคอน: [เริ่ม, จบ, ความสูง] ตามรูปทรงของไอคอนแต่ละแบบ
const TOP={today:[2.5,21.5,5],hotels:[8.5,20.5,9],'trip-checklist':[4.5,19.5,4],split:[2.5,21.5,6],emergency:[8.5,15.5,3],more:[3.5,10.5,4,13.5,20.5,4],'japan-clothes':[7.5,16.5,3],places:[7.5,16.5,3.4],memory:[7.5,16.5,4],passport:[3.5,20.5,3],dining:[3,11,3.4,15,19,3.4],flights:[13,22.5,3.2],settings:[8,16,4]};
const pile=(a,b,y)=>{const w=b-a,x=k=>(a+w*k).toFixed(1),h=Math.min(2.6,w*.24);return`M${a} ${y+.6}C${a} ${y-h*.7} ${x(.18)} ${y-h} ${x(.3)} ${y-h*.8}C${x(.42)} ${y-h*1.5} ${x(.62)} ${y-h*1.4} ${x(.7)} ${y-h*.8}C${x(.85)} ${y-h} ${b} ${y-h*.6} ${b} ${y+.6}C${b} ${y+2} ${x(.86)} ${y+2} ${x(.8)} ${y+1}C${x(.72)} ${y+3} ${x(.58)} ${y+3} ${x(.52)} ${y+1.1}C${x(.42)} ${y+2.3} ${x(.32)} ${y+2.2} ${x(.26)} ${y+1}C${x(.18)} ${y+2.4} ${a} ${y+2.2} ${a} ${y+.6}z`};
function caps(){document.querySelectorAll('.jjk-icon').forEach(s=>{if(s.querySelector('.cap'))return;const k=s.dataset.icon,t=TOP[k];if(k!=='home'&&!t)return;const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('class','cap');p.setAttribute('d',k==='home'?'M2.2 9.6 10.8 2.6Q12 1.4 13.2 2.6L21.8 9.6Q22.4 11.6 20.4 11.2 19 12.4 18 10 16.8 10.6 15.8 8.4 14 9 12 6.4 10 9 8.2 8.4 7.2 10.6 6 10 5 12.4 3.6 11.2 1.6 11.6 2.2 9.6z':pile(...t.slice(0,3))+(t[3]?pile(...t.slice(3)):''));s.append(p)})}
const tick=()=>{load();const w=valid();if(level&&!w)scene()};
new MutationObserver(caps).observe(document.getElementById('walletgrid'),{childList:true,subtree:true});
addEventListener('resize',()=>{if(raf)size()});calm.addEventListener?.('change',scene);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else{scene();tick()}});
setInterval(()=>{if(!document.hidden)tick()},6e4);
addEventListener('load',()=>{scene();tick()});
return{where:area,now:valid,scene,refresh:()=>{scene();tick()}};
})();
