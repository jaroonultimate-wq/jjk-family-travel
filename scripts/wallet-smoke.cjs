const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 for(const device of [{width:390,height:844},{width:820,height:1180},{width:412,height:915}]){
 const context=await browser.newContext({viewport:device,serviceWorkers:'block'});
 await context.route('**/api.open-meteo.com/**',r=>r.fulfill({json:{daily:{time:['2026-12-16'],temperature_2m_min:[-5],temperature_2m_max:[3],apparent_temperature_min:[-8],wind_speed_10m_max:[12],snowfall_sum:[0]}}}));
 for(const [path,trip] of [['travel/?trip=china','china'],['travel/?trip=japan','japan'],['friends/','china']]){
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8765/'+path;
 await page.goto(base);await page.waitForSelector('#walletgrid button');
 assert.equal(await page.locator('#walletbar button').count(),5); assert.equal(await page.locator('#walletgrid .moregrid button').count(),await page.evaluate(()=>walletGroups.filter(g=>!['plan','transport','foodie'].includes(g[0])&&g[4].some(id=>document.getElementById(id))).length)); assert(await page.locator('#walletgrid .quickgrid button').count()>=4);
 const groups=await page.evaluate(()=>walletGroups.map(g=>({page:g[0],ids:g[4].filter(id=>document.getElementById(id))})).filter(g=>g.ids.length));
 for(const g of groups){
 await page.evaluate(p=>walletGo(p),g.page);
 for(const id of g.ids){await page.evaluate(([p,t])=>walletGo(p,t),[g.page,id]);assert(await page.locator('#'+id).isVisible(),path+' hidden '+id);for(const other of g.ids.filter(x=>x!==id))assert(!(await page.locator('#'+other).isVisible()),path+' unexpected visible '+other); }
 await page.evaluate(()=>walletGo('home'));
 }
 for(const id of ['today','hotels','trip-checklist','notice','weather']){
 await page.goto(base+'#'+id);await page.waitForSelector('#'+id,{state:'visible'});
 }
 await page.goto(base+'#trip-checklist');
 const check=page.locator('#trip-checklist input[type=checkbox]').first();await check.waitFor();const before=await check.isChecked();await check.setChecked(!before);await page.reload();assert.equal(await check.isChecked(),!before);await check.setChecked(before);
 await page.goto(base+'#wallet-home');await page.waitForSelector('#walletdash',{state:'visible'});
 assert.deepEqual(errors,[],path+' runtime errors');
 console.log('PASS',path,device.width,groups.length,'groups');
 await page.close();
 }
 await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
