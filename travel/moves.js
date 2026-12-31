// การเปลี่ยนหน้าในแอปฮอกไกโด: แตะปุ่มแล้วปุ่มขยายเต็มจอเป็นหน้าใหม่ หิมะบนปุ่มฟุ้ง, แถบล่างเลื่อนซ้ายขวาตามตำแหน่ง, ย้อนกลับแล้วอยู่ที่เดิม
(()=>{
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)'),base=walletGo,baseMore=walletMore,bar=$('walletbar');
const pill=document.createElement('i');pill.className='barpill';pill.setAttribute('aria-hidden','true');bar.prepend(pill);
const spotOn=()=>{const b=bar.querySelector('button.active');pill.hidden=!b;if(b){pill.style.width=b.offsetWidth+'px';pill.style.height=b.offsetHeight+'px';pill.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)'}};
const ids=p=>(walletGroups.find(g=>g[0]===p)?.[4]||[]).filter(k=>$(k));
const norm=(p,t)=>{const a=ids(p);return a.length?[p,a.includes(t)?t:a[0]]:['home','']};
const tabs=['home','plan','transport','foodie'],order=p=>{const i=tabs.indexOf(p);return i<0?4:i};
const seen=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.bottom>8&&r.top<bar.getBoundingClientRect().top};
const tiles=()=>[...$('walletdash').querySelectorAll('button')];
const EASE='cubic-bezier(.32,.72,.1,1)',TIME=440;
// เก็บไว้ล้างหลังจบ ไม่งั้นค่าของรอบก่อนจะค้างไปทับรอบถัดไป
let acts=[];const act=(part,frames,o={})=>acts.push(root.animate(frames,{pseudoElement:'::view-transition-'+part,duration:TIME,easing:EASE,fill:'both',...o})),clear=()=>{acts.forEach(a=>a.cancel());acts=[]};
// ปุ่ม (หรือครึ่งล่างของจอ ถ้าไม่ได้เริ่มจากปุ่ม) ขยายเต็มจอ และเล่นกลับด้านตอนปิด
function zoom(open,r,color){
 const w=innerWidth,h=innerHeight,full='inset(0px 0px 0px 0px round 0px)',box=r?`inset(${r.top}px ${w-r.right}px ${h-r.bottom}px ${r.left}px round 26px)`:`inset(${h}px 0px 0px 0px round 26px)`;
 const direction=open?'normal':'reverse',easing=open?EASE:'cubic-bezier(.9,0,.68,.28)',o={direction,easing},near=open?'new(root)':'old(root)',far=open?'old(root)':'new(root)';
 act(near,[{clipPath:box},{clipPath:full}],o);
 act(far,[{transform:'scale(1)',opacity:1,transformOrigin:r?`${r.left+r.width/2}px ${r.top+r.height/2}px`:'50% 0'},{transform:'scale(.93)',opacity:.7,transformOrigin:r?`${r.left+r.width/2}px ${r.top+r.height/2}px`:'50% 0'}],o);
 if(!r)return;
 act('group(spot)',[{transform:`translate(${r.left}px,${r.top}px)`,width:r.width+'px',height:r.height+'px',borderRadius:'26px',backgroundColor:color},{transform:'translate(0px,0px)',width:w+'px',height:h+'px',borderRadius:'0px',backgroundColor:color}],o);
 act('image-pair(spot)',[{opacity:1},{opacity:0,offset:.4},{opacity:0}],{direction,easing:'linear'});
 act('group(spot)',[{opacity:1},{opacity:1,offset:.16},{opacity:0,offset:.4},{opacity:0}],{direction,easing:'linear'});
}
// หิมะบนปุ่มฟุ้งออกตอนแตะ
function puff(r){
 const b=document.createElement('div');b.id='puff';b.setAttribute('aria-hidden','true');
 for(let i=0;i<16;i++){const f=document.createElement('i'),d=5+Math.random()*8,x=r.left+r.width*Math.random(),y=r.top+Math.random()*14,dx=(x-r.left-r.width/2)*(.5+Math.random()),up=30+Math.random()*60;f.style.cssText=`left:${x}px;top:${y}px;width:${d}px;height:${d}px`;b.append(f);
  f.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.6}px,${-up}px)`,opacity:1,offset:.4,easing:'ease-in'},{transform:`translate(${dx}px,${50+Math.random()*70}px)`,opacity:0}],{duration:560+Math.random()*180,easing:'cubic-bezier(.1,.7,.4,1)',fill:'both'})}
 document.body.append(b);setTimeout(()=>b.remove(),760)}
// การ์ดในหน้าใหม่ทยอยขึ้นทีละใบ
function cascade(n,wait,fade){if(!n)return;[...n.children].filter(e=>!e.hidden).slice(0,7).forEach((e,i)=>e.animate([{opacity:fade?0:1,transform:`translateY(${fade?18:12+i*12}px)`},{opacity:1,transform:'none'}],{duration:320,delay:wait+i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
let goal='',live=null,homeY=0,from=null;
function kind(a,b){if(a[0]===b[0])return ids(a[0]).indexOf(b[1])>ids(a[0]).indexOf(a[1])?'next':'prev';if(a[0]==='home')return'open';if(b[0]==='home')return'close';return order(b[0])>=order(a[0])?'next':'prev'}
function go(page,target='',push=true,after){
 const to=norm(page,target),now=[walletPage,walletTarget],key=to.join('/'),e=window.event;
 // ปุ่มย้อนกลับของเบราว์เซอร์ส่งสัญญาณมาสองครั้ง ให้ทำครั้งเดียว
 if(!push&&key===(live?goal:now.join('/')))return;
 const user=e&&['click','popstate','hashchange'].includes(e.type)&&!e.hasUAVisualTransition,same=key===now.join('/');
 const hit=e?.type==='click'?e.target.closest?.('button,a'):null,viaBar=!!hit&&bar.contains(hit),tile=hit&&$('walletdash').contains(hit)?hit:null;
 if(now[0]==='home'&&to[0]!=='home'&&!live){homeY=scrollY;from=tile?{key,i:tiles().indexOf(tile)}:null}
 const swap=()=>{live&&(live.done=true);base(page,target,push);if(to[0]==='home'&&!viaBar&&!after&&!same)scrollTo({top:homeY,behavior:'instant'});after?.();spotOn()};
 if(trip!=='japan'||!user||same||calm.matches||document.hidden){live?.vt?.skipTransition();swap();return}
 const k=kind(now,to),k2=viaBar&&(k==='open'||k==='close')?(k==='open'?'next':'prev'):k;
 if(!document.startViewTransition){swap();const n=to[0]==='home'?$('walletdash'):$(to[1]);n?.classList.remove('jjk-enter');const x={next:'26px,0',prev:'-26px,0',open:'0,22px',close:'0,-14px'}[k2];n?.animate([{opacity:0,transform:'translate('+x+')'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});return}
 live?.vt.skipTransition();
 const opening=k2==='open',closing=k2==='close',old=opening&&seen(tile)?tile:null,me=live={done:false};goal=key;root.dataset.move=k2;let fresh=null,rect=null,color='';
 const mark=n=>{rect=n.getBoundingClientRect();color=getComputedStyle(n).backgroundColor;n.style.viewTransitionName='spot'};
 if(old)mark(old);
 me.vt=document.startViewTransition(()=>{if(old)old.style.viewTransitionName='';swap();$(to[1])?.classList.remove('jjk-enter');
  if(closing&&from?.key===now.join('/')){const n=tiles()[from.i];if(seen(n)){fresh=n;mark(n)}}
  if(old&&document.body.classList.contains('frost'))puff(rect);
  if(!closing)cascade($(to[1]),opening?110:40,opening)});
 me.vt.ready.then(()=>{clear();if(live===me&&(opening||closing))zoom(opening,rect,color)}).catch(()=>{});me.vt.updateCallbackDone.catch(()=>{});
 me.vt.finished.catch(()=>{}).finally(()=>{if(old)old.style.viewTransitionName='';if(fresh)fresh.style.viewTransitionName='';if(live===me){live=null;clear();delete root.dataset.move}});
}
// แตะเร็วระหว่างภาพกำลังเลื่อน เบราว์เซอร์จะส่งการแตะไปที่ทั้งหน้า จึงจบภาพทันทีแล้วส่งต่อให้ปุ่มที่แตะจริง
let cut=0;
addEventListener('pointerdown',()=>{if(live){cut=Date.now();live.vt.skipTransition()}},true);
addEventListener('click',e=>{if(e.target!==root||!e.isTrusted||Date.now()-cut>800)return;cut=0;document.elementFromPoint(e.clientX,e.clientY)?.closest('button,a,summary,label')?.click()},true);
for(const n of['pageswap','pagereveal'])addEventListener(n,e=>{const v=e.viewTransition;if(v){v.ready.catch(()=>{});v.finished.catch(()=>{})}});
walletGo=go;
walletMore=()=>{if(walletPage==='home'&&!live)return baseMore();go('home','',true,()=>$('walletmore').scrollIntoView({block:'start',behavior:'instant'}))};
if('scrollRestoration'in history)history.scrollRestoration='manual';
addEventListener('resize',spotOn);document.fonts?.ready.then(spotOn);
new MutationObserver(spotOn).observe(bar,{subtree:true,attributes:true,attributeFilter:['class']});spotOn();
})();
