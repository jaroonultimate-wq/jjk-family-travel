// JJK Smart Widget for Scriptable
// Widget parameter: both, china, japan
const base="https://jaroonultimate-wq.github.io/jjk-family-travel/";
const mode=["china","japan","both"].includes(args.widgetParameter)?args.widgetParameter:"both";
const w=new ListWidget();w.setPadding(12,12,12,12);const gradient=new LinearGradient();gradient.colors=[new Color("#E5E1FA"),new Color("#FFF0F5"),new Color("#DDEFFC")];gradient.locations=[0,.55,1];w.backgroundGradient=gradient;
const small=config.widgetFamily==="small",large=config.widgetFamily==="large"||config.widgetFamily==="extraLarge";
const data=[{id:"china",title:"China Winter Trip",date:"16 ธ.ค. 2026",start:"2026-12-16",end:"2026-12-24",icon:"🐼",flag:"🇨🇳",task:"ตรวจเอกสารและตั๋วเดินทาง"},{id:"japan",title:"Hokkaido Winter Trip",date:"7 ม.ค. 2027",start:"2027-01-07",end:"2027-01-22",icon:"⛄",flag:"🇯🇵",task:"จัดเสื้อกันหนาวรายคน"}];
function txt(s,t,n,c,b=false){const x=s.addText(t);x.font=b?Font.boldSystemFont(n):Font.systemFont(n);x.textColor=new Color(c);x.minimumScaleFactor=.6;x.lineLimit=1;return x}
function day(){const f=new DateFormatter();f.dateFormat="yyyy-MM-dd";f.timeZone="Asia/Bangkok";return f.string(new Date())}
function diff(a,b){return Math.round((Date.parse(a+"T00:00:00Z")-Date.parse(b+"T00:00:00Z"))/86400000)}
txt(w,"📷 JJK Family Travel ✈️",small?12:16,"#8D477D",true);w.addSpacer(6);
let selected=data.filter(d=>mode==="both"||d.id===mode);if(small&&selected.length===2)selected=[selected.find(d=>day()<=d.end)||selected[1]];
const group=w.addStack();if(small)group.layoutVertically();else group.layoutHorizontally();
for(let i=0;i<selected.length;i++){const d=selected[i];if(i)group.addSpacer(7);const card=group.addStack();card.layoutVertically();card.cornerRadius=18;card.backgroundColor=new Color(d.id==="china"?"#FDE7EF":"#E2EDFF");card.borderWidth=2;card.borderColor=Color.white();card.setPadding(8,8,8,8);card.url=base+"travel/?trip="+d.id+"#today";txt(card,d.flag+" "+d.title,small?11:13,"#353052",true);txt(card,d.date,10,"#625878");const line=card.addStack();line.centerAlignContent();txt(line,d.icon,small?28:35,"#63537E");line.addSpacer(4);const col=line.addStack();col.layoutVertically();let n=diff(d.start,day());txt(col,n>0?"เหลืออีก":day()<=d.end?"กำลังเที่ยว":"จบทริปแล้ว",10,"#A34570",true);if(n>0)txt(col,n+" วัน",small?27:30,"#B83F70",true);if(!small){card.addSpacer(4);const q=card.addStack();q.layoutVertically();q.backgroundColor=new Color("#FFFAF5");q.cornerRadius=10;q.setPadding(5,5,5,5);q.url=base+"travel/?trip="+d.id+(d.id==="japan"?"#japan-clothes":"#trip-checklist");txt(q,"🧳 เตรียมตัว",11,"#8D477D",true);txt(q,d.task,10,"#353052");}}
if(large){w.addSpacer(8);const nav=w.addStack();for(const [label,hash] of [["📅 โปรแกรม","today"],["🏨 ที่พัก","hotels"],["🧳 เช็กลิสต์","trip-checklist"],["🔔 ประกาศ","notice"]]){const b=nav.addStack();b.url=base+"travel/?trip="+(mode==="japan"?"japan":"china")+"#"+hash;txt(b,label,11,"#63537E",true);nav.addSpacer(5)}}
w.url=base+"travel/?trip="+(mode==="japan"?"japan":"china");w.refreshAfterDate=new Date(Date.now()+3600000);Script.setWidget(w);if(!config.runsInWidget)await w.presentMedium();Script.complete();
