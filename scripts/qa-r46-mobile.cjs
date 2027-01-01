'use strict';
// Run against a local build or the actual production URL. No product service is opened.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm'),assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'..'),pub=path.join(root,'public');
const localCtx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(pub,'catalog.js'),'utf8'),localCtx);
const products=localCtx.window.SUNRISE_PRODUCTS;
const routes=[['/','환경영향평가·공간정보'],['/about','그룹 소개'],['/philosophy','이념과 원칙'],['/future','미래 방향'],['/programs','제품·솔루션'],['/programs/pc','PC·웹 소프트웨어'],['/programs/qgis','QGIS 플러그인'],['/programs/mcp','MCP'],['/development','개발 현황'],['/help','이용 안내'],...products.map(p=>[p.route,p.name])];
const profiles=[['320',320,700],['360',360,800],['390',390,844],['430',430,932],['667-landscape',667,375],['768-tablet',768,1024],['844-landscape',844,390]];
const auditOnly=process.env.QA_AUDIT_ONLY==='1',expected=process.env.QA_RELEASE||'R46',target=process.env.QA_TARGET,output=process.env.QA_DIR||path.join(root,'qa-output');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.resolve(pub,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(pub+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))});
const failures=[],issues=new Map(),results=[];
const record=(kind,info,scope)=>{const key=kind+' | '+info;const prev=issues.get(key)||{kind,info,count:0,example:scope};prev.count++;issues.set(key,prev)};
const check=(ok,description,scope)=>{if(!ok){failures.push({description,scope});if(auditOnly)record('functional',description,scope)}};
const captureRoutes=new Set(['/','/programs','/projects/onmap-web','/development','/help']);
const waitRelease=async(page,url)=>{
  const deadline=Date.now()+150000;
  do{await page.goto(url+'/?qa_release='+expected+'#/',{waitUntil:'domcontentloaded',timeout:30000});const r=await page.locator('meta[name="sunrise-release"]').getAttribute('content').catch(()=>null);if(r===expected){await page.locator('main h1').waitFor({timeout:10000});return}if(!target)throw Error('Expected '+expected+', found '+r);await new Promise(r=>setTimeout(r,5000))}while(Date.now()<deadline);
  throw Error('Production did not converge to '+expected);
};
async function inspect(page){
 return page.evaluate(()=>{
  const bgColor=c=>{const x=c?.match(/[\d.]+/g)?.map(Number);return x?.length>=3?[x[0],x[1],x[2],x.length>3?x[3]:1]:[0,0,0,0]};
  const blend=(fg,bg)=>[0,1,2].map(i=>fg[i]*fg[3]+bg[i]*(1-fg[3])).concat(1);
  const back=e=>{const layers=[];for(let n=e;n;n=n.parentElement){const c=bgColor(getComputedStyle(n).backgroundColor);if(c[3]>0)layers.push(c);if(c[3]===1)break}return layers.reverse().reduce((a,b)=>blend(b,a),[255,255,255,1])};
  const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{const t=[lum(a),lum(b)].sort((a,b)=>b-a);return (t[0]+.05)/(t[1]+.05)};
  const visible=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>0&&b.width>0&&b.height>0&&!e.closest('[hidden]')};
  const id=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().replace(/\s+/g,'.'):'');
  const contrast=[],borders=[],tiny=[],overflow=[];
  const vw=document.documentElement.clientWidth;
  for(const e of document.querySelectorAll('body *')){
   if(!visible(e)||e.matches('.skip-link')||e.closest('svg,script,style,noscript'))continue;
   const s=getComputedStyle(e),b=e.getBoundingClientRect(),txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
   if(txt&&!['OPTION','OPTGROUP'].includes(e.tagName)){
    const bg=back(e),color=blend(bgColor(s.color),bg);
    const font=parseFloat(s.fontSize),min=(font>=24||(font>=18.67&&parseInt(s.fontWeight)>=700))?3:4.5,r=ratio(color,bg);
    if(r+0.01<min)contrast.push({element:id(e),ratio:+r.toFixed(2),min,color:s.color,bg:bg.slice(0,3).map(Math.round).join(',')});
    if(font<12&&!e.matches('.hero-credit'))tiny.push({element:id(e),size:font});
   }
   if(e.matches('input,select')&&!e.closest('.theme-control')&&e.getAttribute('placeholder')){
    const ph=getComputedStyle(e,'::placeholder');const b=back(e),r=ratio(blend(bgColor(ph.color),b),b);
    if(r<4.5)contrast.push({element:id(e)+'::placeholder',ratio:+r.toFixed(2),min:4.5,color:ph.color,bg:b.slice(0,3).map(Math.round).join(',')});
   }
   if(e.matches('.theme-control,.field input,.field select,.search-panel input,.product-row .more')){
    const bg=back(e.parentElement),r=ratio(blend(bgColor(s.borderLeftColor),bg),bg);
    if(r<3)borders.push({element:id(e),ratio:+r.toFixed(2),color:s.borderLeftColor});
   }
   if((b.right>vw+2||b.left< -2)&&!e.closest('.feature-tabs,.subnav .shell')&&s.position!=='absolute')overflow.push(id(e));
  }
  const essential=[...document.querySelectorAll('.theme-control,.search-toggle,.menu-toggle,.feature-tabs button,.product-row .more,.mobile-menu a,.toolbar input,.toolbar select,.toolbar .button,.search-panel input,.search-panel .button,.subnav a')].filter(visible).filter(e=>!e.closest('.primary-nav'));
  const touch=essential.filter(e=>{const b=e.getBoundingClientRect();return b.width<43.5||b.height<43.5}).map(e=>({element:id(e),w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height)}));
  const theme=document.querySelector('#group-theme'),tc=theme&&getComputedStyle(theme),tabButtons=[...document.querySelectorAll('.feature-tabs button')];
  return {release:document.querySelector('meta[name="sunrise-release"]')?.content,mode:document.documentElement.dataset.themeMode,theme:document.documentElement.dataset.theme,mobileCSS:getComputedStyle(document.documentElement).getPropertyValue('--mobile-checkpoint').trim(),
   viewport:vw,scrollWidth:document.documentElement.scrollWidth,headerOverflow:document.querySelector('.header-inner').scrollWidth>document.querySelector('.header-inner').clientWidth+1,
   contrast,borders,tiny,overflow,touch,themeVisible:tc&&Number(tc.opacity)>0&&tc.display!=='none',themeWidth:theme?.getBoundingClientRect().width,
   allTabsVisible:tabButtons.every(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=vw+1}),previewCount:document.querySelectorAll('img[data-preview]').length};
 });
}
async function imageCheck(page){
 return page.evaluate(async()=>{const a=[...document.images].filter(i=>getComputedStyle(i).display!=='none');for(const i of a)i.loading='eager';await Promise.all(a.map(i=>Promise.race([i.decode().catch(()=>null),new Promise(r=>setTimeout(r,3500))])));return a.filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src'))});
}
async function save(page,name){if(process.env.QA_CAPTURE!=='0'){await page.screenshot({path:path.join(output,name+'.png'),fullPage:['home','detail'].some(t=>name.endsWith(t))})}}
(async()=>{
 fs.mkdirSync(output,{recursive:true});if(!target)await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=target||'http://127.0.0.1:'+server.address().port;
 const engines=process.env.QA_ENGINES?.split(',')||['chromium','webkit'];
 const selected=process.env.QA_PROFILES?profiles.filter(p=>process.env.QA_PROFILES.split(',').includes(p[0])):profiles;
 for(const engine of engines){
  const browser=await ({chromium,webkit}[engine]).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{})});
  try{
   for(const [profile,w,h] of selected)for(const scheme of ['light','dark']){
    const scope=engine+'/'+profile+'/'+scheme,ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,colorScheme:scheme,reducedMotion:'reduce'});
    const page=await ctx.newPage();const browserErrors=[],badResponses=[];
    page.on('pageerror',e=>browserErrors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))badResponses.push(r.status()+' '+r.url())});
    await waitRelease(page,url);let count=0;
    const verify=async(label)=>{const x=await inspect(page);const s=scope+'/'+label;check(x.release===expected,'release mismatch',s);if(expected==='R46')check(x.mobileCSS==='R46','R46 stylesheet missing',s);check(x.theme===scheme,'resolved appearance mismatch',s);check(x.scrollWidth<=x.viewport+1&&!x.headerOverflow,'page/header horizontal overflow',s);
     for(const y of x.contrast)record('text contrast',y.element+' '+y.ratio+':1 (min '+y.min+')',s);
     for(const y of x.borders)record('control border contrast',y.element+' '+y.ratio+':1',s);
     for(const y of x.tiny)record('small text',y.element+' '+y.size+'px',s);
     for(const y of x.touch)record('small touch target',y.element+' '+y.w+'x'+y.h,s);
     for(const y of x.overflow)record('element overflow',y,s);
     if(!x.themeVisible)record('theme choice hidden','only an icon is visible',s);
     if(!x.allTabsVisible)record('feature tabs clipped','not every product tab is visible',s);
     const bad=await imageCheck(page);check(!bad.length,'missing images: '+bad.join(','),s);count++;
    };
    const prefix=engine+'-'+profile+'-'+scheme;
    for(const [r,title] of routes){await page.goto(url+'/?qa_release='+expected+'#'+r,{waitUntil:'domcontentloaded'});await page.waitForFunction(t=>document.querySelector('main h1')?.textContent.includes(t),title,{timeout:10000});await verify(r);
     if((profile==='390'||profile==='320')&&engine==='chromium'&&captureRoutes.has(r)){const tag=r==='/'?'home':r==='/projects/onmap-web'?'detail':r.slice(1);await save(page,prefix+'-'+tag)}
    }
    await page.goto(url+'/?qa_release='+expected+'#/');await page.locator('.hero').waitFor();
    for(const p of products.filter(x=>x.preview)){await page.locator('#tab-'+p.id).click();const img=page.locator('#feature-panel img[data-preview]');check(await img.getAttribute('src')===p.preview.src,'preview mismatch',scope+'/'+p.id);check(await img.evaluate(i=>i.decode().then(()=>i.naturalWidth>0).catch(()=>false)),'preview decode failed',scope+'/'+p.id)}
    await page.locator('#tab-eia-hub').click();await verify('featured tabs');
    if(w<=760){await page.getByRole('button',{name:'메뉴 열기'}).click();check(await page.locator('#mobile-menu').isVisible(),'mobile menu not visible',scope);await verify('mobile menu');if(profile==='390'&&engine==='chromium')await save(page,prefix+'-menu');await page.getByRole('button',{name:'메뉴 열기'}).click()}
    await page.getByRole('button',{name:'제품 검색 열기'}).click();check(await page.locator('#header-search').isVisible(),'search panel not visible',scope);await verify('search panel');if(profile==='390'&&engine==='chromium')await save(page,prefix+'-search');await page.locator('#global-search').fill('OnMap Web');await page.locator('#header-search button').click();await page.locator('.product-row').first().waitFor();check(await page.locator('.product-row').count()===1,'search result mismatch',scope);
    await page.goto(url+'/?qa_release='+expected+'#/help');await page.locator('details summary').first().click();check(await page.locator('details').first().evaluate(e=>e.open),'FAQ failed',scope);await verify('FAQ open');
    const sel=page.locator('#group-theme'),opposite=scheme==='dark'?'light':'dark';
    await sel.selectOption(opposite);check(await page.locator('html').getAttribute('data-theme')===opposite,'manual change failed',scope);
    await page.reload();await page.locator('main h1').waitFor();check(await sel.inputValue()===opposite,'preference persistence failed',scope);
    await page.emulateMedia({colorScheme:scheme});check(await page.locator('html').getAttribute('data-theme')===opposite,'explicit override lost',scope);
    await sel.selectOption('system');await page.waitForFunction(s=>document.documentElement.dataset.theme===s,scheme);await page.emulateMedia({colorScheme:opposite});await page.waitForFunction(s=>document.documentElement.dataset.theme===s,opposite);await page.emulateMedia({colorScheme:scheme});await page.waitForFunction(s=>document.documentElement.dataset.theme===s,scheme);
    check(!browserErrors.length,'browser errors '+browserErrors.join(' | '),scope);check(!badResponses.length,'HTTP errors '+badResponses.join(' | '),scope);
    results.push({engine,profile,scheme,routes:routes.length,checks:count,browserErrors:browserErrors.length,httpErrors:badResponses.length});console.log('PASS ROUTES',scope,routes.length,'+',count-routes.length,'interactive screens');await ctx.close();
   }
  }finally{await browser.close()}
 }
 const summary={target:target||'local build',expected,auditOnly,routeChecks:results.reduce((n,r)=>n+r.routes,0),screenChecks:results.reduce((n,r)=>n+r.checks,0),results,issues:[...issues.values()],failures};
 fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2));console.log('QA SUMMARY '+JSON.stringify({routeChecks:summary.routeChecks,screenChecks:summary.screenChecks,issues:summary.issues,failures:summary.failures}));
 if(!auditOnly)assert.equal(issues.size+failures.length,0,'mobile audit found issues; see summary.json');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
