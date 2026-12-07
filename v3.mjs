import fs from 'node:fs';
const base='http://127.0.0.1:9333';
const lst=await (await fetch(base+'/json/list')).json();
const pg=lst.filter(t=>t.type==='page')[0]||lst[0];
const ws=new WebSocket(pg.webSocketDebuggerUrl);
let id=0; const pending=new Map(); const errs=[];
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
 if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
 if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text);});
await new Promise(res=>ws.addEventListener('open',res));
const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,m=>m.error?rej(new Error(method+': '+JSON.stringify(m.error))):res(m.result));ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
const ev=async expr=>{const o=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(o.exceptionDetails)throw new Error(JSON.stringify(o.exceptionDetails.exception&&o.exceptionDetails.exception.description||o.exceptionDetails.text));return o.result.value;};
const shot=async f=>{const o=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(o.data,'base64'));};
const out={};
await send('Page.navigate',{url:'https://mohamedtaha21292.github.io/unit-management/?cb='+Date.now()});
await new Promise(r=>setTimeout(r,2400));
await ev(`(function(){[].slice.call(document.querySelectorAll('button')).filter(b=>b.innerText.indexOf('دخول')>=0)[0].click();return 1})()`);
await new Promise(r=>setTimeout(r,800));
out.tiles=await ev(`(function(){var t=[].slice.call(document.querySelectorAll('.stile'));return {n:t.length,grid:getComputedStyle(document.querySelector('.secgrid')).gridTemplateColumns,items:t.map(function(x){var ic=x.querySelector('.sic');return {t:x.querySelector('.st1').textContent,color:getComputedStyle(ic).color,bg:getComputedStyle(ic).backgroundColor,border:getComputedStyle(x).borderTopColor}})}})()`);
out.backPerPage={};
for(const v of ['audit','kpi','perf','inc','follow']){
  await ev(`(function(){go('${v}');render();return 1})()`);
  await new Promise(r=>setTimeout(r,250));
  const has=await ev(`!!document.querySelector('.back')`);
  const label=await ev(`(document.querySelector('.back')||{}).innerText||''`);
  await ev(`(function(){document.querySelector('.back').click();return 1})()`);
  await new Promise(r=>setTimeout(r,300));
  const after=await ev(`cur().v`);
  out.backPerPage[v]={has,label:label.trim(),after};
}
// detail page back
await ev(`(function(){go('audit','new');render();return 1})()`);
await new Promise(r=>setTimeout(r,300));
out.detailBack=await ev(`(function(){var b=document.querySelector('.back');return {has:!!b,label:(b||{}).innerText.trim(),count:document.querySelectorAll('.back').length}})()`);
await ev(`(function(){document.querySelector('.back').click();return 1})()`);
await new Promise(r=>setTimeout(r,300));
out.detailAfter=await ev(`cur().v`);
// screenshot: home scrolled to sections
await ev(`(function(){go('home');render();var el=document.querySelector('.secgrid');window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-90);return 1})()`);
await new Promise(r=>setTimeout(r,500));
await shot('/tmp/ums/shots/v3-sections.png');
// screenshot: kpi page with back button
await ev(`(function(){go('kpi');render();window.scrollTo(0,0);return 1})()`);
await new Promise(r=>setTimeout(r,500));
await shot('/tmp/ums/shots/v3-kpi.png');
out.errors=errs.slice(0,5);
console.log(JSON.stringify(out,null,1));
ws.close();
