// JJK Family Travel — Scriptable iPhone/iPad Home Screen Widget
// Install the free Scriptable app, paste this script and set Widget Parameter:
// china, japan, or all
const trips=[
{id:"china",name:"China Winter Trip",emoji:"🐼",start:"2026-12-16",end:"2026-12-24",color:"#f7c8df"},
{id:"japan",name:"Hokkaido Winter Trip",emoji:"⛄",start:"2027-01-07",end:"2027-01-22",color:"#d5e6ff"}];
const param=String(args.widgetParameter||"all").trim().toLowerCase();
const selected=trips.filter(t=>param==="all"||param===t.id);
const items=selected.length?selected:trips;
const widget=new ListWidget();
widget.backgroundColor=new Color("#fff1f9");
widget.setPadding(14,14,14,14);
const heading=widget.addText("🌈 JJK FAMILY TRAVEL");
heading.font=Font.boldSystemFont(12);heading.textColor=new Color("#a34587");
widget.addSpacer(7);
function daysUntil(date){const today=new Date();const target=new Date(date+"T00:00:00+07:00");const th=new Date(today.toLocaleString("en-US",{timeZone:"Asia/Bangkok"}));const midnight=new Date(th.getFullYear(),th.getMonth(),th.getDate());return Math.ceil((target.getTime()-midnight.getTime())/86400000)}
for(const t of items){const d=daysUntil(t.start);const row=widget.addStack();row.layoutHorizontally();row.centerAlignContent();const label=row.addText(t.emoji+" "+(t.id==="china"?"China":"Hokkaido"));label.font=Font.semiboldSystemFont(13);label.textColor=new Color("#624681");row.addSpacer();const countdown=row.addText(d>0?d+" วัน":d===0?"วันนี้!":daysUntil(t.end)>=0?"เที่ยวอยู่ ✨":"จบทริปแล้ว");countdown.font=Font.boldSystemFont(14);countdown.textColor=new Color("#ce4f93");widget.addSpacer(6)}
widget.addSpacer();const foot=widget.addText("แตะเพื่อเปิดแผนเที่ยว ✈️");foot.font=Font.systemFont(10);foot.textColor=new Color("#826a9a");
widget.url="https://jaroonultimate-wq.github.io/jjk-family-travel/?trip="+(param==="china"||param==="japan"?param:"all");
widget.refreshAfterDate=new Date(Date.now()+60*60*1000);
Script.setWidget(widget);if(!config.runsInWidget)await widget.presentMedium();Script.complete();
