'use strict';
const products=window.SUNRISE_PRODUCTS;
const byId=Object.fromEntries(products.map(p=>[p.id,p]));
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route=p=>'#'+p;
const groups={pc:'PC·웹 소프트웨어',qgis:'QGIS 플러그인',mcp:'MCP'};
const permitted=new Set(['https://sunrise-pdf-editor.ko-pg.workers.dev/','https://sunrise-pdf-pro-web.ko-pg.workers.dev/local/','https://sunriseeiahub.com/','https://sunrise-onmap.ko-pg.workers.dev/']);
const service=p=>permitted.has(p.url)?'<a class="button" href="'+esc(p.url)+'" target="_blank" rel="noopener">서비스 바로가기 ↗</a>':'';
const detailLink=p=>'<a class="button outline" href="'+route(p.route)+'">제품 상세 보기</a>';
const principles=[
 ['실무에서 출발','실제 업무에서 마주하는 불편을 관찰하고 필요한 기능을 개발합니다.'],
 ['쉽고 명확하게','사용자가 기능을 쉽게 찾고, 다음 작업을 이해할 수 있도록 설계합니다.'],
 ['자료를 안전하게','업무 자료를 다루는 과정에서 안정성과 자료 보호를 중요하게 생각합니다.'],
 ['검증하고 개선','개발과 실제 사용 환경의 검증을 구분하고 지속적으로 개선합니다.']
];
function principleRows(items){return '<div class="principles">'+items.map(([t,d])=>'<div class="principle"><strong>'+esc(t)+'</strong><p>'+esc(d)+'</p></div>').join('')+'</div>'}
function banner(title,desc){return '<section class="inner-banner"><div class="shell"><div class="crumb"><a href="#/">홈</a><span>›</span><span>'+esc(title)+'</span></div><h1>'+esc(title)+'</h1>'+ (desc?'<p>'+esc(desc)+'</p>':'')+'</div></section>'}
function subnav(links,active){return '<nav class="subnav" aria-label="관련 메뉴"><div class="shell">'+links.map(([p,t])=>'<a href="#'+p+'"'+(p===active?' class="current" aria-current="page"':'')+'>'+esc(t)+'</a>').join('')+'</div></nav>'}
function home(){
 const tabs=['eia-hub','eiass','pdf-editor','pdf-editor-web','pdf-pro-web','onmap-web'];
 return '<section class="hero"><img class="hero-photo" src="assets/river-aerial.jpg" alt="숲과 들판 사이로 흐르는 하천의 항공사진" fetchpriority="high"><div class="shell"><div class="hero-content"><h1>환경영향평가·공간정보<br>업무 소프트웨어</h1><p>Sunrise Group은 환경영향평가, 공간정보 분석과 문서 작업에 필요한 실무 소프트웨어를 개발합니다.</p><div class="hero-actions"><a class="button light" href="#/programs">제품·솔루션</a><a class="button ghost" href="#/about">그룹 소개</a></div></div></div><span class="hero-credit">하천 항공사진 · USFWS</span></section>'+
 '<section class="home-business shell" id="solutions"><div class="section-title"><h2>주요 사업 분야</h2><a class="text-link" href="#/programs">전체 제품 보기</a></div><div class="sector-grid">'+[
 ['환경영향평가','환경 관련 정보 검색과 자료 검토, 환경영향평가 업무를 위한 도구.','/programs?family='+encodeURIComponent('환경영향평가')],
 ['공간정보·GIS','공간정보 분석, 조사지점 설계, 지도 및 온맵 도면 작업을 지원하는 도구.','/programs?family='+encodeURIComponent('공간정보·GIS')],
 ['문서·업무 도구','PDF 문서 편집과 변환, 파일 관리 및 업무 생산성 향상을 위한 소프트웨어.','/programs/pc']
 ].map(([t,d,r])=>'<a class="sector" href="#'+r+'"><h3>'+t+'</h3><p>'+d+'</p><span class="text-link">자세히 보기</span></a>').join('')+'</div><p class="catalog-note">AI 도구 연동이 필요한 경우 <a class="text-link" href="#/programs/mcp">MCP 제품</a>을 확인하세요.</p></section>'+
 '<section class="feature-area"><div class="shell"><div class="section-title"><div><h2>주요 제품</h2><p>환경영향평가 업무와 문서 작업에 활용하는 제품을 소개합니다.</p></div><a class="text-link" href="#/programs">전체 제품</a></div><div class="feature-tabs" role="tablist" aria-label="주요 제품">'+tabs.map((id,i)=>'<button type="button" role="tab" id="tab-'+id+'" data-feature="'+id+'" aria-selected="'+(i===0)+'" aria-controls="feature-panel" tabindex="'+(i===0?0:-1)+'">'+esc(byId[id].name.replace(/^Sunrise /,''))+'</button>').join('')+'</div><div id="feature-panel" role="tabpanel" aria-labelledby="tab-eia-hub">'+feature(byId[tabs[0]])+'</div></div></section>'+
 '<section class="company-band shell" id="purpose"><div><h2>실무에서 시작하는 변화</h2><p class="subtext">일의 흐름을 이해하고, 누구나 쉽게 사용할 수 있는 도구를 만듭니다.</p><a class="text-link" href="#/about">Sunrise Group 소개</a></div>'+principleRows(principles.slice(0,3))+'</section>'+
 '<section class="notice-strip"><div class="shell"><div><strong>개발 현황</strong><p>제품별 배포 상태와 검증 단계, 개발 버전을 확인할 수 있습니다.</p></div><a class="button outline" href="#/development">개발 현황 보기</a></div></section>'
}
function productVisual(p){const v=p.preview||p.screenshot;if(!v)return '';return '<img '+(p.preview?'data-preview ':'')+'src="'+esc(v.src)+'" alt="'+esc(v.alt||p.name+' 실제 실행 화면')+'">'}
function feature(p){const v=p.preview||p.screenshot;return '<div class="featured-layout"><div><div class="featured-shot">'+productVisual(p)+'</div><p class="shot-caption">'+esc(v.caption)+'</p></div><div class="feature-content"><div class="product-heading"><img src="'+esc(p.icon)+'" alt="" loading="lazy"><h3>'+esc(p.name)+'</h3></div><p>'+esc(p.description)+'</p><div class="feature-facts"><span>'+esc(p.type)+'</span><strong>'+esc(p.status)+'</strong></div><div class="button-row">'+service(p)+detailLink(p)+'</div></div></div>'}
const productNav=[['/programs','전체 제품'],['/programs/pc',groups.pc],['/programs/qgis',groups.qgis],['/programs/mcp',groups.mcp]];
function catalog(path,params){
 const group=path.split('/')[2]||'';
 const base=products.filter(p=>!group||p.group===group);
 const families=[...new Set(base.map(p=>p.family))];
 const types=[...new Set(base.map(p=>p.type))];
 const filter=params.get('family')?'family:'+params.get('family'):params.get('type')==='web'?'type:웹 서비스':'all';
 const desc=group==='qgis'?'QGIS 환경에서 공간분석 및 지도 제작에 활용하는 플러그인입니다.':group==='mcp'?'AI 도구에서 환경영향평가 정보를 활용하기 위한 MCP 제품입니다.':'환경영향평가, 공간정보, 문서 및 업무 관련 소프트웨어를 확인하세요.';
 return banner(group?groups[group]:'제품·솔루션',desc)+subnav(productNav,path)+
 '<section class="catalog-section shell"><form class="toolbar" id="product-filters" role="search"><div class="field"><label for="product-query">제품 검색</label><input type="search" id="product-query" placeholder="제품명 또는 기능" value="'+esc(params.get('q')||'')+'"></div><div class="field"><label for="product-category">업무 분야 / 유형</label><select id="product-category"><option value="all">전체 분야</option><optgroup label="업무 분야">'+families.map(f=>'<option value="family:'+esc(f)+'"'+(filter==='family:'+f?' selected':'')+'>'+esc(f)+'</option>').join('')+'</optgroup><optgroup label="제품 유형">'+types.map(t=>'<option value="type:'+esc(t)+'"'+(filter==='type:'+t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</optgroup></select></div><div class="field"><label for="product-stage">개발·배포 상태</label><select id="product-stage"><option value="all">전체 상태</option>'+[...new Set(base.map(p=>p.stage))].map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></div><button class="button outline" type="reset">초기화</button></form><div class="count-line" aria-live="polite"><strong id="product-count"></strong><span>제품명 · 기능 · 상태</span></div><ul id="product-list" class="product-list"></ul><p class="catalog-note">제품 개발·배포 현황 기준일: 2027.01.01. 정식 배포, 최종 검증, 개발 중지 및 개발 보류를 구분합니다.</p></section>';
}
function rows(items){
 return items.length?items.map(p=>'<li class="product-row"><img class="icon" src="'+esc(p.icon)+'" alt="" loading="lazy"><div class="product-name"><a class="name" href="#'+p.route+'">'+esc(p.name)+'</a><span class="meta">'+esc(p.type)+' · '+esc(p.family)+'</span></div><p class="desc">'+esc(p.description)+'</p><div class="status'+(['개발 중지','개발 보류'].includes(p.stage)?' stopped':'')+'">'+esc(p.status)+'<span class="status-meta">'+esc(p.version||p.stage)+'</span></div><a class="more" href="#'+p.route+'">상세 보기</a></li>').join(''):'<li class="empty-state">검색 조건과 일치하는 제품이 없습니다.</li>';
}
function wireCatalog(path){
 const form=$('#product-filters'), input=$('#product-query'), cat=$('#product-category'), stage=$('#product-stage');
 const group=path.split('/')[2]||'';
 const base=products.filter(p=>!group||p.group===group);
 function update(){
 const q=input.value.trim().toLocaleLowerCase(), category=cat.value;
 const result=base.filter(p=>(!q||[p.name,p.description,p.family,p.type,...p.features].join(' ').toLocaleLowerCase().includes(q))&&(category==='all'||(category.startsWith('family:')?p.family===category.slice(7):p.type===category.slice(5)))&&(stage.value==='all'||p.stage===stage.value));
 $('#product-count').textContent='총 '+result.length+'개 제품';
 $('#product-list').innerHTML=rows(result);
 }
 form.addEventListener('submit',e=>{e.preventDefault();update()});
 input.addEventListener('input',update);cat.addEventListener('change',update);stage.addEventListener('change',update);
 form.addEventListener('reset',e=>{e.preventDefault();input.value='';cat.value='all';stage.value='all';update()});update()
}
function productPage(p){
 const facts=[['제품 유형',p.type],['개발·배포 상태',p.status],['버전',p.version],['개발 언어',p.language],...(p.specRows||[])];
 const seen=new Set(),v=p.preview||p.screenshot;
 return '<section class="detail-banner"><div class="shell detail-top"><div class="crumb"><a href="#/">홈</a><span>›</span><a href="#/programs">제품·솔루션</a><span>›</span><a href="#/programs/'+p.group+'">'+esc(groups[p.group])+'</a></div><div class="detail-header"><img src="'+esc(p.icon)+'" alt=""><div><p class="type">'+esc(p.family)+' · '+esc(p.type)+'</p><h1>'+esc(p.name)+'</h1></div></div><p class="lead">'+esc(p.lead||p.description)+'</p><div class="detail-actions">'+service(p)+'<a class="button outline" href="#/programs/'+p.group+'">제품 목록</a></div></div></section><div class="detail-content shell"><article class="detail-main">'+
 (['개발 중지','개발 보류'].includes(p.stage)?'<p class="notice-box">현재 제품은 '+esc(p.status)+' 상태입니다. 신규 개발 또는 배포 일정은 확정되지 않았습니다.</p>':'')+
 '<section id="overview"><h2>제품 소개</h2><p>'+esc(p.summary||p.description)+'</p></section>'+
 (v?'<section id="screens"><h2>'+(p.preview?'기능 미리보기':'실행 화면')+'</h2><div class="detail-image">'+productVisual(p)+'</div><p class="shot-caption">'+esc(v.caption)+'</p></section>':'')+
 '<section id="features"><h2>주요 기능</h2><ul class="feature-list">'+p.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></section>'+
 (p.workflow.length?'<section id="workflow"><h2>사용 흐름</h2><ol class="workflow">'+p.workflow.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></section>':'')+
 ([p.notice,p.runtime,p.note].some(Boolean)?'<section id="notes"><h2>이용 및 검증 안내</h2><div class="notice-box">'+[p.notice,p.runtime,p.note].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></section>':'')+
 '</article><aside class="side-info" id="specifications"><h2>제품 정보</h2><dl>'+facts.filter(([k,v])=>{if(!v||seen.has(k))return false;seen.add(k);return true}).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="subinfo">2027.01.01 기준. 상세 개발 현황은 제품 상태를 확인해 주세요.</p><div class="subinfo"><a class="text-link" href="#/development">개발 현황</a></div></aside></div>';
}
const aboutLinks=[['/about','그룹 소개'],['/philosophy','이념과 원칙'],['/future','미래 방향']];
function about(path){
 if(path==='/philosophy')return banner('이념과 원칙','Sunrise Group이 소프트웨어를 개발할 때 중요하게 생각하는 원칙입니다.')+subnav(aboutLinks,path)+'<article class="article-section shell"><h2>개발 원칙</h2>'+principleRows(principles)+'</article>';
 if(path==='/future')return banner('미래 방향','필요한 업무를 연결하고 반복을 줄이며, 검증을 통해 소프트웨어를 개선합니다.')+subnav(aboutLinks,path)+'<article class="article-section shell"><h2>업무의 흐름을 연결하는 개발</h2>'+principleRows([['흩어진 업무를 연결','자료 검색과 검토, 공간정보와 문서 등 서로 다른 과정에서 필요한 기능을 연결합니다.'],['반복을 줄이는 방법','실제 업무의 반복 작업을 살펴보고 효율적인 도구를 개발합니다.'],['검증을 통한 개선','개발된 기능을 검증하고 사용 환경에 맞게 개선해 나갑니다.']])+'</article>';
 return banner('그룹 소개','일의 흐름을 이해하고, 누구나 쉽게 사용할 수 있는 도구를 만듭니다.')+subnav(aboutLinks,path)+'<article class="article-section shell"><h2>실무에서 시작하는 변화</h2><p>Sunrise Group은 반복되는 작업을 줄이고 필요한 정보를 더 쉽게 활용할 수 있도록 소프트웨어를 개발하는 프로젝트입니다. 화면 캡처와 PDF 문서 작업부터 환경영향평가, 파일 관리까지 실제 업무에서 마주하는 불편을 살펴봅니다.</p><p>사용하는 사람의 작업 순서를 이해하고 필요한 기능을 명확하게 전달하는 데 집중합니다. 작업을 시작하는 순간부터 결과를 확인할 때까지 흐름을 연결해, 사용자가 본래의 업무와 판단에 집중할 수 있도록 돕고자 합니다.</p>'+principleRows(principles)+'<div class="detail-actions"><a class="button" href="#/programs">제품·솔루션</a><a class="button outline" href="#/philosophy">이념과 원칙</a></div></article>';
}
function development(){return banner('개발 현황','제품별 개발, 배포 및 검증 상태를 확인하세요. 2027.01.01 기준입니다.')+'<div class="shell development">'+Object.entries(groups).map(([g,title])=>'<section class="dev-group" id="'+g+'-status"><h2>'+title+'</h2>'+products.filter(p=>p.group===g).map(p=>'<div class="dev-row"><a href="#'+p.route+'">'+esc(p.name)+'</a><span>'+esc(p.status)+'</span><span class="dev-version">'+esc(p.version||'버전 정보 미확인')+' <small>'+esc(p.stage)+'</small></span></div>').join('')+'</section>').join('')+'<p class="notice-box">개발 완료 표시는 실제 이용 환경에서의 검증 완료와 같지 않습니다. 제품 상세 페이지의 검증·이용 안내를 함께 확인하세요.</p></div>'}
function help(){const faq=[
 ['Windows 프로그램은 어떻게 시작하나요?','제품·솔루션에서 원하는 프로그램의 상세 정보와 현재 개발·배포 상태를 확인해 주세요. 홈페이지에서 직접 설치 파일 및 소스 저장소를 제공하지 않습니다.'],
 ['Sunrise Drawing Editor의 기능과 버전은 어디에서 확인하나요?','Sunrise Drawing Editor 상세 페이지의 주요 기능, 제품 정보와 검증 안내를 확인해 주세요.'],
 ['웹 서비스와 Windows 프로그램은 무엇이 다른가요?','웹 서비스는 브라우저를 통해 이용하며 Windows 프로그램은 해당 실행 환경에서 사용하는 도구입니다. 제품별 제공 기능과 상태를 확인해 주세요.'],
 ['제품 소개의 기능 미리보기와 실행 화면은 무엇인가요?','웹 서비스의 기능 미리보기는 주요 기능을 표현한 소개 이미지로 실제 실행 화면은 아닙니다. PC 제품의 실행 화면은 촬영 시점의 실제 화면이므로 촬영 날짜·버전과 최신 제품 버전을 구분해 확인해 주세요.'],
 ['Sunrise EIASS는 인터넷 연결이 필요한가요?','온라인 환경 데이터 검색 등 외부 서비스와 연동되는 기능에는 인터넷 연결이 필요할 수 있습니다. 제품별 이용 안내를 확인해 주세요.'],
 ['Sunrise PDF PRO에서 한글 문서를 변환할 수 있나요?','Sunrise PDF PRO 상세 페이지에서 HWP·HWPX 문서 변환 기능, 환경 및 검증 상태를 확인해 주세요.'],
 ['QGIS 플러그인은 어떻게 사용할 수 있나요?','QGIS 플러그인 상세 페이지에서 기능과 QGIS 환경에 따른 검증 상태를 확인해 주세요. 개발 완료와 실기 검증 완료는 서로 구분됩니다.']
 ];return banner('이용 안내','제품 선택과 이용에 필요한 기본 안내입니다.')+'<section class="faq shell"><h2>자주 묻는 질문</h2>'+faq.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</section>'}
function parseHash(){
 let raw=location.hash.slice(1)||'/';
 raw=raw.replace(/%23/gi,'#');
 const [a,anchor='']=raw.split('#',2);
 const qi=a.indexOf('?');
 let path=qi>=0?a.slice(0,qi):a; try{path=decodeURIComponent(path)}catch{}
 return {path:path||'/',params:new URLSearchParams(qi>=0?a.slice(qi+1):''),anchor}
}
const main=$('#main');
let initial=true;
function render(){
 const {path,params,anchor}=parseHash();
 let title='Sunrise Group';
 if(path==='/'){main.innerHTML=home();title='Sunrise Group | 환경·공간정보 및 업무 소프트웨어'}
 else if(productNav.some(([p])=>p===path)){main.innerHTML=catalog(path,params);wireCatalog(path);title=(groups[path.split('/')[2]]||'제품·솔루션')+' | Sunrise Group'}
 else if(path.startsWith('/projects/')&&products.some(p=>p.route===path)){const p=byId[path.split('/')[2]];main.innerHTML=productPage(p);title=p.name+' | Sunrise Group'}
 else if(aboutLinks.some(([p])=>p===path)){main.innerHTML=about(path);title=aboutLinks.find(([p])=>p===path)[1]+' | Sunrise Group'}
 else if(path==='/development'){main.innerHTML=development();title='개발 현황 | Sunrise Group'}
 else if(path==='/help'){main.innerHTML=help();title='이용 안내 | Sunrise Group'}
 else{main.innerHTML=banner('페이지를 찾을 수 없습니다','입력한 주소를 확인해 주세요.')+'<section class="shell notfound"><a class="button" href="#/">홈으로 돌아가기</a></section>'}
 document.title=title;
 const nav=path.startsWith('/programs')||path.startsWith('/projects')?'programs':['/about','/future','/philosophy'].includes(path)?'about':path.slice(1);
 document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===nav);if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.querySelectorAll('.mobile-menu a').forEach(a=>{const current=a.getAttribute('href')==='#'+path+(params.get('type')==='web'?'?type=web':'');if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 closeMenus();
 if(anchor){requestAnimationFrame(()=>{const target=document.getElementById(anchor);if(target)target.scrollIntoView({block:'start'});else resetScroll()})}else resetScroll();
 if(!initial&&!anchor){main.focus({preventScroll:true});resetScroll()}
 initial=false;
}
function resetScroll(){const el=document.documentElement,prior=el.style.scrollBehavior;el.style.scrollBehavior='auto';window.scrollTo(0,0);el.style.scrollBehavior=prior}
function closeMenus(){
 document.querySelectorAll('.mega,.mobile-menu,.search-panel').forEach(x=>x.hidden=true);
 document.querySelectorAll('.expand,.menu-toggle,.search-toggle').forEach(x=>x.setAttribute('aria-expanded','false'));
}
function toggle(btn,id){
 const panel=document.getElementById(id),open=panel.hidden;closeMenus();panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));if(open&&id==='header-search')$('#global-search').focus()
}
document.querySelectorAll('.expand,.menu-toggle').forEach(btn=>btn.addEventListener('click',()=>toggle(btn,btn.getAttribute('aria-controls'))));
$('.search-toggle').setAttribute('aria-expanded','false');$('.search-toggle').setAttribute('aria-controls','header-search');$('.search-toggle').addEventListener('click',e=>toggle(e.currentTarget,'header-search'));
$('#global-search').form.addEventListener('submit',e=>{e.preventDefault();const q=$('#global-search').value.trim();if(q){const next='#/programs?q='+encodeURIComponent(q);if(location.hash===next){closeMenus();render()}else location.hash=next}});
document.addEventListener('click',e=>{if(!e.target.closest('#site-header'))closeMenus();if(e.target.closest('#site-header a'))closeMenus();const tab=e.target.closest('[data-feature]');if(tab)selectFeature(tab)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=document.querySelector('#site-header [aria-expanded="true"]');closeMenus();active?.focus()}const tab=e.target.closest('[data-feature]');if(tab&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();const tabs=[...document.querySelectorAll('[data-feature]')],i=tabs.indexOf(tab),cols=getComputedStyle(tab.parentElement).display==='grid'?getComputedStyle(tab.parentElement).gridTemplateColumns.split(' ').length:1,step=e.key==='ArrowDown'?cols:e.key==='ArrowUp'?-cols:e.key==='ArrowRight'?1:-1,n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+step+tabs.length)%tabs.length;selectFeature(tabs[n]);tabs[n].focus()}});
function selectFeature(tab){document.querySelectorAll('[data-feature]').forEach(t=>{t.setAttribute('aria-selected',String(t===tab));t.tabIndex=t===tab?0:-1});const panel=$('#feature-panel');panel.setAttribute('aria-labelledby',tab.id);panel.innerHTML=feature(byId[tab.dataset.feature])}
$('.skip-link').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView()});
window.addEventListener('hashchange',render);
render();
