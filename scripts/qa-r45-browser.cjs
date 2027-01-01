'use strict';
const {chromium}=require('playwright');const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),publicDir=path.join(root,'public');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8'};
const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(publicDir,'catalog.js'),'utf8'),c);const products=c.window.SUNRISE_PRODUCTS;
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost');let f=path.resolve(publicDir,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(publicDir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return};res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const errors=[];let count=0;
try{
 for(const scheme of ['light','dark'])for(const w of [320,390,768,1024,1440,1920]){
  const page=await browser.newPage({viewport:{width:w,height:900},deviceScaleFactor:1,colorScheme:scheme});page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))errors.push(r.status()+' '+r.url())});
  const routes=[['/','환경영향평가·공간정보'],['/about','그룹 소개'],['/philosophy','이념과 원칙'],['/future','미래 방향'],['/help','이용 안내'],['/development','개발 현황'],['/programs','제품·솔루션'],['/programs/pc','PC·웹 소프트웨어'],['/programs/qgis','QGIS 플러그인'],['/programs/mcp','MCP'],...products.map(p=>[p.route,p.name])];
  const check=async(r,title)=>{await page.goto(url+'/#'+r);await page.waitForFunction(t=>document.querySelector('main h1')?.textContent.includes(t),title);const v=await page.evaluate(()=>({theme:document.documentElement.dataset.theme,headerOverflow:document.querySelector('.header-inner').scrollWidth>document.querySelector('.header-inner').clientWidth+1,width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,legacy:!!document.querySelector('main a[href*="sunrise-group.ko-pg.workers.dev"]'),bad:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}));assert.equal(v.theme,scheme);assert(!v.headerOverflow,'header overflow '+w);assert(v.scroll<=v.width+1,r+' width '+w+' '+JSON.stringify(v));assert(!v.legacy,r);assert(!v.bad.length,r+' '+JSON.stringify(v.bad));count++};
  for(const [r,t] of routes)await check(r,t);
  await check('/programs','제품·솔루션');assert.equal(await page.locator('.product-row').count(),28);
  await page.locator('#product-query').fill('Shorts');assert.equal(await page.locator('.product-row').count(),0);
  await page.locator('#product-query').fill('OnMap');assert.equal(await page.locator('.product-row').count(),3);
  await page.getByRole('button',{name:'초기화'}).click();assert.equal(await page.locator('.product-row').count(),28);
  await page.locator('#product-stage').selectOption('개발 보류');assert.equal(await page.locator('.product-row').count(),3);
  await page.locator('#product-stage').selectOption('최종 검증');assert.equal(await page.locator('.product-row').count(),1);
  for(const id of ['adobe-helper','shorts-ai','gis-downloader'])await check('/projects/'+id,'페이지를 찾을 수 없습니다');
  await check('/','환경영향평가·공간정보');
  for(const p of products.filter(p=>p.preview)){
   const tab=page.locator('#tab-'+p.id);await tab.click();const preview=page.locator('#feature-panel img[data-preview]');assert.equal(await preview.getAttribute('src'),p.preview.src);await preview.evaluate(i=>i.decode());assert.match(await page.locator('#feature-panel .shot-caption').innerText(),/실제 실행 화면이 아닙니다/);
  }
  await page.getByRole('tab',{name:'EIASS',exact:true}).click();assert.match(await page.locator('#feature-panel').innerText(),/Sunrise EIASS/);
  if(w<=760){await page.getByRole('button',{name:'메뉴 열기'}).click();assert(await page.locator('#mobile-menu').isVisible());await page.locator('#mobile-menu a[href="#/programs/mcp"]').click();await page.waitForFunction(()=>document.querySelector('main h1')?.textContent==='MCP');assert.equal(await page.locator('.product-row').count(),2)}
  else{await page.getByRole('button',{name:'제품·솔루션 하위 메뉴'}).click();assert(await page.locator('#mega-products').isVisible());await page.locator('#mega-products a[href="#/programs/mcp"]').click();await page.waitForFunction(()=>document.querySelector('main h1')?.textContent==='MCP');assert.equal(await page.locator('.product-row').count(),2)}
  await page.getByRole('button',{name:'제품 검색 열기'}).click();await page.locator('#global-search').fill('OnMap Web');await page.locator('#header-search').getByRole('button',{name:'검색',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#product-count')?.textContent==='총 1개 제품');assert.equal(await page.locator('.product-row').count(),1);
  await page.goto(url+'/?utm_source=qa&keep=1#/projects/onmap-web');await page.waitForFunction(()=>document.querySelector('main h1')?.textContent==='Sunrise OnMap Web');assert(!page.url().includes('utm_source'));assert(page.url().includes('keep=1'));assert.equal(await page.getByRole('link',{name:'서비스 바로가기',exact:false}).getAttribute('href'),'https://sunrise-onmap.ko-pg.workers.dev/');
  for(const p of products.filter(p=>p.preview)){await check(p.route,p.name);assert.equal(await page.locator('#screens h2').innerText(),'기능 미리보기');assert.equal(await page.locator('#screens img').getAttribute('src'),p.preview.src);await page.locator('#screens img').evaluate(i=>i.decode())}
  if(scheme==='dark'){
   await check('/programs','제품·솔루션');
   const ratios=await page.evaluate(()=>{
    const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
    const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    return ['.nav-group>a','.utility','.inner-banner h1','.inner-banner p','.subnav a.current','.subnav a:not(.current)','.field label','.field input','.field select','.product-row .name','.product-row .meta','.product-row .status','.product-row .status.stopped','.product-row .status-meta','.product-row .more','.count-line strong','.footer-main>div:not(:first-child) a'].map(sel=>{const el=document.querySelector(sel);if(!el)return [sel,99];const style=getComputedStyle(el);let a=el,bg;while(a){const b=getComputedStyle(a).backgroundColor;if(b!=='rgba(0, 0, 0, 0)'&&b!=='transparent'){bg=b;break}a=a.parentElement}const l=[lum(rgb(style.color)),lum(rgb(bg||'rgb(16, 27, 24)'))].sort((a,b)=>b-a);return [sel,(l[0]+.05)/(l[1]+.05)]})
   });for(const [sel,r] of ratios)assert(r>=4.5,sel+' contrast '+r);
  }
  const selected=page.locator('#group-theme');
  await selected.selectOption(scheme==='dark'?'light':'dark');await page.waitForFunction(s=>document.documentElement.dataset.theme===s,scheme==='dark'?'light':'dark');
  await page.reload();assert.equal(await selected.inputValue(),scheme==='dark'?'light':'dark');assert.equal(await page.locator('html').getAttribute('data-theme'),scheme==='dark'?'light':'dark');
  await page.emulateMedia({colorScheme:scheme==='dark'?'light':'dark'});assert.equal(await page.locator('html').getAttribute('data-theme'),scheme==='dark'?'light':'dark');
  await selected.selectOption('system');await page.emulateMedia({colorScheme:scheme});await page.waitForFunction(s=>document.documentElement.dataset.theme===s,scheme);
  if(process.env.QA_SCREENSHOT_DIR&&[390,1440].includes(w)){fs.mkdirSync(process.env.QA_SCREENSHOT_DIR,{recursive:true});await page.goto(url+'/#/');await page.waitForSelector('.hero');await page.screenshot({path:path.join(process.env.QA_SCREENSHOT_DIR,'home-'+scheme+'-'+w+'.png'),fullPage:true});}
  await page.close();console.log('PASS',scheme,'width',w,'all 38 routes + 3 removed routes, filters, menu, product tab, search, UTM, official OnMap URL');
 }
 assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS',count,'route/width checks; 0 browser errors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
