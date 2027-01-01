'use strict';
const {chromium}=require('playwright');const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),publicDir=path.join(root,'public');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8'};
const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(publicDir,'catalog.js'),'utf8'),c);const products=c.window.SUNRISE_PRODUCTS;
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost');let f=path.resolve(publicDir,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(publicDir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return};res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const errors=[];let count=0;
try{
 for(const w of [320,390,768,1024,1440,1920]){
  const page=await browser.newPage({viewport:{width:w,height:900},deviceScaleFactor:1});page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))errors.push(r.status()+' '+r.url())});
  const routes=[['/','환경영향평가·공간정보'],['/about','그룹 소개'],['/philosophy','이념과 원칙'],['/future','미래 방향'],['/help','이용 안내'],['/development','개발 현황'],['/programs','제품·솔루션'],['/programs/pc','PC·웹 소프트웨어'],['/programs/qgis','QGIS 플러그인'],['/programs/mcp','MCP'],...products.map(p=>[p.route,p.name])];
  const check=async(r,title)=>{await page.goto(url+'/#'+r);await page.waitForFunction(t=>document.querySelector('main h1')?.textContent.includes(t),title);const v=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,legacy:!!document.querySelector('main a[href*="sunrise-group.ko-pg.workers.dev"]'),bad:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)}));assert(v.scroll<=v.width+1,r+' width '+w+' '+JSON.stringify(v));assert(!v.legacy,r);assert(!v.bad.length,r+' '+JSON.stringify(v.bad));count++};
  for(const [r,t] of routes)await check(r,t);
  await check('/programs','제품·솔루션');assert.equal(await page.locator('.product-row').count(),28);
  await page.locator('#product-query').fill('Shorts');assert.equal(await page.locator('.product-row').count(),0);
  await page.locator('#product-query').fill('OnMap');assert.equal(await page.locator('.product-row').count(),3);
  await page.getByRole('button',{name:'초기화'}).click();assert.equal(await page.locator('.product-row').count(),28);
  await page.locator('#product-stage').selectOption('개발 보류');assert.equal(await page.locator('.product-row').count(),3);
  await page.locator('#product-stage').selectOption('최종 검증');assert.equal(await page.locator('.product-row').count(),1);
  for(const id of ['adobe-helper','shorts-ai','gis-downloader'])await check('/projects/'+id,'페이지를 찾을 수 없습니다');
  await check('/','환경영향평가·공간정보');
  await page.getByRole('tab',{name:'EIASS',exact:true}).click();assert.match(await page.locator('#feature-panel').innerText(),/Sunrise EIASS/);
  if(w<=760){await page.getByRole('button',{name:'메뉴 열기'}).click();assert(await page.locator('#mobile-menu').isVisible());await page.locator('#mobile-menu a[href="#/programs/mcp"]').click();await page.waitForFunction(()=>document.querySelector('main h1')?.textContent==='MCP');assert.equal(await page.locator('.product-row').count(),2)}
  else{await page.getByRole('button',{name:'제품·솔루션 하위 메뉴'}).click();assert(await page.locator('#mega-products').isVisible());await page.locator('#mega-products a[href="#/programs/mcp"]').click();await page.waitForFunction(()=>document.querySelector('main h1')?.textContent==='MCP');assert.equal(await page.locator('.product-row').count(),2)}
  await page.getByRole('button',{name:'제품 검색 열기'}).click();await page.locator('#global-search').fill('OnMap Web');await page.locator('#header-search').getByRole('button',{name:'검색',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#product-count')?.textContent==='총 1개 제품');assert.equal(await page.locator('.product-row').count(),1);
  await page.goto(url+'/?utm_source=qa&keep=1#/projects/onmap-web');await page.waitForFunction(()=>document.querySelector('main h1')?.textContent==='Sunrise OnMap Web');assert(!page.url().includes('utm_source'));assert(page.url().includes('keep=1'));assert.equal(await page.getByRole('link',{name:'서비스 바로가기',exact:false}).getAttribute('href'),'https://sunrise-onmap.ko-pg.workers.dev/');
  if(process.env.QA_SCREENSHOT_DIR&&[390,1440].includes(w)){fs.mkdirSync(process.env.QA_SCREENSHOT_DIR,{recursive:true});await page.goto(url+'/#/');await page.waitForSelector('.hero');await page.screenshot({path:path.join(process.env.QA_SCREENSHOT_DIR,'home-'+w+'.png'),fullPage:true});}
  await page.close();console.log('PASS width',w,'all 38 routes + 3 removed routes, filters, menu, product tab, search, UTM, official OnMap URL');
 }
 assert.equal(errors.length,0,JSON.stringify(errors));console.log('PASS',count,'route/width checks; 0 browser errors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
