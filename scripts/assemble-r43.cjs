'use strict';
// R43 MCP catalogue: independently owned overlay on the verified R42 baseline.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'public', 'index.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'source/r43/mcp.json'), 'utf8'));
const forbidden = /github(?:usercontent)?\.com|git clone|git@|Peter-msk|Sunrise[-_]MCP|EIASS_MCP|api\.github|https?:\/\/|(?:token|api[_-]?key)\s*[:=]/i;
assert.equal(data.programName, 'Sunrise EIASS MCP');
assert.ok(!forbidden.test(JSON.stringify(data)), 'MCP metadata must be publication-safe');
const verified = data.verified === true &&
  typeof data.version === 'string' && data.version.trim() &&
  typeof data.language === 'string' && data.language.trim() &&
  typeof data.description === 'string' && data.description.trim() &&
  Array.isArray(data.features) && data.features.length &&
  data.features.every(x => typeof x === 'string' && x.trim());
if (process.argv.includes('--release')) assert.ok(verified, 'MCP verified product information is required for production deployment');
require('./assemble-r42.cjs');
let html = fs.readFileSync(file, 'utf8');
const catalogue = '/programs/mcp', detail = '/projects/eiass-mcp';
const esc = v => String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const name=esc(data.programName), version=verified?esc(data.version):'확인 중', language=verified?esc(data.language):'확인 중';
const description=verified?esc(data.description):'Sunrise EIASS MCP의 상세 제품 정보를 확인하고 있습니다.';
const status=verified?'제품 정보':'상세 정보 준비 중';
function once(s, from, to, label) {
  assert.equal(s.split(from).length, 2, 'R43 unique marker: '+label);
  return s.replace(from,()=>to);
}
function template(route, edit) {
  const marker='<template data-route="'+route+'">';
  const start=html.indexOf(marker), end=html.indexOf('</template>',start);
  assert.ok(start>=0&&end>start, 'R43 missing route '+route);
  const old=html.slice(start,end+11), next=edit(old);
  assert.ok(next.startsWith(marker)&&next.endsWith('</template>'), 'R43 invalid template '+route);
  html=html.slice(0,start)+next+html.slice(end+11);
}
assert.equal((html.match(/<template data-route=/g)||[]).length,37);
const desktop=html.match(/<div\b[^>]*\bid="program-submenu"[^>]*>[\s\S]*?<\/div>/);
assert.ok(desktop&&desktop[0].includes('#/programs/qgis'));
html=once(html,desktop[0],desktop[0].replace('</div>','<a href="#'+catalogue+'"><strong>MCP</strong><small>AI 도구 연동</small></a></div>'),'desktop program submenu');
const mobile='<a class="r05-mobile-child" href="#/programs/qgis">QGIS 플러그인</a>';
html=once(html,mobile,mobile+'<a class="r05-mobile-child" href="#'+catalogue+'">MCP</a>','mobile program submenu');
const footer=html.match(/<nav aria-label="하단 메뉴">[\s\S]*?<\/nav>/);
assert.ok(footer&&footer[0].includes('#/programs/qgis'));
html=once(html,footer[0],footer[0].replace('</nav>','<a href="#'+catalogue+'">MCP</a></nav>'),'footer program menu');
template('/programs', t=>{
  t=once(t,'<h1>프로그램과 QGIS 플러그인</h1>','<h1>프로그램 · QGIS 플러그인 · MCP</h1>','overview title');
  t=once(t,'두 가지 개발 분야','세 가지 개발 분야','overview count');
  t=t.replace('독립 실행 프로그램과 웹 서비스, QGIS 공간분석 플러그인을 제공합니다.','독립 실행 프로그램과 웹 서비스, QGIS 공간분석 플러그인, MCP 도구를 소개합니다.');
  const gis=t.match(/<a class="r05-portal r30-portal-gis"[^>]*>[\s\S]*?<\/a>/);
  assert.ok(gis, 'R43 QGIS overview card');
  const mcp='<a class="r05-portal r43-mcp-portal" href="#'+catalogue+'"><div><small>AI 도구 연동</small><h3>MCP</h3><p>Model Context Protocol 기반 도구 소개</p><b>1개 제품 →</b></div></a>';
  return once(t,gis[0],gis[0]+mcp,'overview MCP card');
});
for(const route of ['/programs/pc','/programs/qgis']) template(route,t=>{
  const marker=t.match(/<a\b[^>]*href="#\/programs\/qgis"[^>]*>QGIS 플러그인 <span>9<\/span><\/a>/);
  assert.ok(marker,'R43 missing category tab '+route);
  return once(t,marker[0],marker[0]+'<a href="#'+catalogue+'">MCP <span>1</span></a>','MCP category tab '+route);
});
const tabs='<nav class="r43-mcp-tabs" aria-label="프로그램 분류"><a href="#/programs/pc">PC 프로그램 <span>19</span></a><a href="#/programs/qgis">QGIS 플러그인 <span>9</span></a><a href="#'+catalogue+'" aria-current="page">MCP <span>1</span></a></nav>';
const list='<template data-route="'+catalogue+'"><main class="sg3-page r43-mcp-page" id="main"><section class="inner-hero"><div class="sg3-hero-copy"><a href="#/programs">← 전체 프로그램</a><p class="eyebrow"><span></span>AI 도구 연동</p><h1>MCP</h1><p>Model Context Protocol 기반 도구를 소개합니다.</p></div></section><section class="section program-catalog">'+tabs+'<div class="section-heading"><div><p class="section-kicker">MCP 제품</p><h2>등록 제품 1개</h2></div></div><div class="catalog-lines"><a class="catalog-line r05-product-card r08-text-row" href="#'+detail+'"><div class="catalog-line-name"><small>MCP</small><h3>'+name+'</h3></div><p>'+description+'</p><div class="catalog-line-meta"><b>'+version+'</b><small>'+status+'</small></div><span aria-hidden="true" class="catalog-arrow">↗</span></a></div></section></main></template>';
const features=verified?'<ul class="feature-list">'+data.features.map((f,i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(f)+'</li>').join('')+'</ul>':'<p>확인된 기능 정보만 공개할 예정입니다.</p>';
const page='<template data-route="'+detail+'"><main class="sg3-page sg3-product r43-mcp-detail" id="main"><section class="inner-hero"><div class="sg3-hero-copy"><a href="#'+catalogue+'">← MCP 목록</a><p class="eyebrow"><span></span>MCP · AI 도구 연동</p><h1>'+name+'</h1><p>'+description+'</p></div></section><section class="section project-quick r19-specs" id="specifications"><div><span>프로그램명</span><strong>'+name+'</strong></div><div><span>버전</span><strong>'+version+'</strong></div><div><span>개발 언어</span><strong>'+language+'</strong></div><div><span>이용 형태</span><strong>Model Context Protocol (MCP)</strong></div></section><section class="section r43-mcp-features" id="features"><p class="section-kicker">기능 설명</p><h2>주요 기능</h2>'+features+'</section></main></template>';
assert.ok(!forbidden.test(list+page),'MCP page contains forbidden repository or external URL');
assert.doesNotMatch(list+page,/<(?:img|canvas|iframe|video|figure)\b|data-scene=|download=/i);
const runtime=html.match(/<script src="\/assets\/r38\/portal-main-[a-f0-9]{64}\.js"><\/script>/);
assert.ok(runtime);
html=once(html,runtime[0],list+page+runtime[0],'MCP route insertion');
const css='<style id="sunrise-r43-mcp">.r43-mcp-portal{grid-column:1/-1;border-top-color:#496d91!important}.r43-mcp-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px}.r43-mcp-tabs a{border:1px solid currentColor;border-radius:6px;padding:9px 14px;text-decoration:none}.r43-mcp-tabs a[aria-current=page]{font-weight:700}.r43-mcp-tabs a:focus-visible{outline:2px solid currentColor;outline-offset:3px}.r43-mcp-page .catalog-lines,.r43-mcp-detail .r43-mcp-features{min-width:0;overflow-wrap:anywhere}.r43-mcp-detail .sg3-hero-copy{max-width:100%}.r43-mcp-detail .project-quick{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}</style>';
html=once(html,'</head>',css+'</head>','MCP local stylesheet');
assert.equal((html.match(/<template data-route=/g)||[]).length,39);
for(const route of [catalogue,detail]) assert.equal(html.split('<template data-route="'+route+'">').length,2);
assert.equal((html.match(/<a class="catalog-line[^"]*" href="#\/projects\//g)||[]).length,29);
const temp=file+'.r43.tmp';
try{fs.writeFileSync(temp,html,'utf8');fs.renameSync(temp,file);}finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}
console.log('R43 MCP catalogue candidate: 39 routes; PC 19, QGIS 9, MCP 1; verified content: '+Boolean(verified));
