// การเปลี่ยนหน้าในแอปฮอกไกโด: แตะปุ่มแล้วปุ่มขยายเป็นหัวเรื่อง, แถบล่างเลื่อนซ้ายขวาตามตำแหน่ง, ย้อนกลับแล้วอยู่ที่เดิม
(()=>{
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)'),base=walletGo,baseMore=walletMore,bar=$('walletbar');
const pill=document.createElement('i');pill.className='barpill';pill.setAttribute('aria-hidden','true');bar.prepend(pill);
const spotOn=()=>{const b=bar.querySelector('button.active');pill.hidden=!b;if(b){pill.style.width=b.offsetWidth+'px';pill.style.height=b.offsetHeight+'px';pill.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)'}};
const ids=p=>(walletGroups.find(g=>g[0]===p)?.[4]||[]).filter(k=>$(k));
const norm=(p,t)=>{const a=ids(p);return a.length?[p,a.includes(t)?t:a[0]]:['home','']};
const tabs=['home','plan','transport','foodie'],order=p=>{const i=tabs.indexOf(p);return i<0?4:i};
const seen=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.bottom>8&&r.top<bar.getBoundingClientRect().top};
const heading=t=>t&&$(t)?.querySelector('h2');
const tiles=()=>[...$('walletdash').querySelectorAll('button')];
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
 const old=k2==='open'?tile:k2==='close'&&from?.key===now.join('/')?heading(now[1]):null,me=live={done:false};goal=key;root.dataset.move=k2;let fresh=null;
 if(seen(old))old.style.viewTransitionName='spot';
 me.vt=document.startViewTransition(()=>{if(old)old.style.viewTransitionName='';swap();$(to[1])?.classList.remove('jjk-enter');
  fresh=k2==='open'?heading(to[1]):k2==='close'&&old?tiles()[from.i]:null;if(old&&seen(fresh))fresh.style.viewTransitionName='spot'});
 me.vt.ready.catch(()=>{});me.vt.updateCallbackDone.catch(()=>{});
 me.vt.finished.catch(()=>{}).finally(()=>{if(old)old.style.viewTransitionName='';if(fresh)fresh.style.viewTransitionName='';if(live===me){live=null;delete root.dataset.move}});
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
