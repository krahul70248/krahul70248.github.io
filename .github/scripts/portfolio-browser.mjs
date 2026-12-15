// Real-browser smoke checks. Run with Playwright and its Chromium installed.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';

const root=fileURLToPath(new URL('../../', import.meta.url));
const allowed=new Set(['index.html','brief.html','style.css','app.js','favicon.svg','social.png']);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
let server,browser,origin;
before(async()=>{
 server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(!allowed.has(path)){res.writeHead(404).end();return}
  try{res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(await readFile(resolve(root,path)))}catch{res.end()}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true});
});
after(async()=>{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve))});
for(const width of [320,360,390,768,1024,1440]){
 test('responsive navigation and recruiter brief at '+width+'px',async()=>{
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:'light',reducedMotion:'reduce'});
  try{
   // The public screenshot is not necessary for layout or client behavior.
   await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
   const page=await context.newPage(),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.goto(origin,{waitUntil:'domcontentloaded'});
   const measure=()=>page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
   let size=await measure();assert.ok(size.scroll<=size.viewport+1,JSON.stringify(size));
   assert.ok(await page.locator('body').evaluate(el=>el.classList.contains('light')));
   await page.keyboard.press('Tab');
   assert.equal(await page.evaluate(()=>document.activeElement.className),'skip');
   await page.keyboard.press('Enter');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
   const nav=await page.locator('.header nav a').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height}}));
   assert.equal(nav.length,6);
   assert.ok(nav.every(r=>r.left>=0&&r.right<=width+1));
   if(width<=850)assert.ok(nav.every(r=>r.height>=44));
   await page.locator('nav a[href="#about"]').click();
   const pos=await page.locator('#about').evaluate(el=>el.getBoundingClientRect().top);
   const sticky=await page.locator('.header').evaluate(el=>getComputedStyle(el).position==='sticky'?el.getBoundingClientRect().bottom:0);
   assert.ok(pos>=sticky-2,'anchor obscured by navigation');
   await page.locator('[data-filter="ai"]').click();
   assert.equal(await page.locator('.project:visible').count(),2);
   await page.locator('[data-filter="tools"]').click();
   assert.equal(await page.locator('.project:visible').count(),3);
   await page.locator('[data-filter="all"]').click();
   assert.equal(await page.locator('.project:visible').count(),9);
   await page.locator('#theme').click();
   assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('light')),false);
   await page.reload({waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('light')),false);
   await page.goto(origin+'/brief.html',{waitUntil:'domcontentloaded'});
   size=await measure();assert.ok(size.scroll<=size.viewport+1,JSON.stringify(size));
   assert.ok(await page.getByRole('button',{name:'Print / save PDF'}).isVisible());
   assert.deepEqual(errors,[]);
  }finally{await context.close()}
 });
}
test('theme toggles when browser storage is unavailable',async()=>{
 const context=await browser.newContext({colorScheme:'dark'});
 try{
  await context.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}}));
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const page=await context.newPage();await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.locator('#theme').click();
  assert.ok(await page.locator('body').evaluate(el=>el.classList.contains('light')));
 }finally{await context.close()}
});
