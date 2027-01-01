'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'source/r45'),out=path.join(root,'public'),ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(src,'catalog.js'),'utf8'),ctx);
const p=ctx.window.SUNRISE_PRODUCTS,by=Object.fromEntries(p.map(x=>[x.id,x]));
const gone=['adobe-helper','shorts-ai','gis-downloader'],release=['capture','pdf-editor','cleaner','eiass','file-manager','drawing-editor','image'];
assert.equal(p.length,28);assert.equal(new Set(p.map(x=>x.route)).size,28);
for(const [g,n] of Object.entries({pc:17,qgis:9,mcp:2}))assert.equal(p.filter(x=>x.group===g).length,n);
for(const id of gone){assert(!by[id]);assert(!fs.existsSync(path.join(root,'source/r44/assets',id+'.png')));assert(!fs.existsSync(path.join(out,'assets',id+'.png')))}
for(const id of release){assert.equal(by[id].status,'정식 배포');assert.equal(by[id].stage,'운영·배포')}
assert.equal(by['pdf-pro'].status,'최종 검증 중');assert.match(by['pdf-pro'].version,/v3\.0\.0 R153/);
for(const id of ['finder','eia-manager'])assert.equal(by[id].stage,'개발 중지');
for(const id of ['gis','aermod','eiass-mobile']){assert.equal(by[id].stage,'개발 보류');assert.match(by[id].description,/개발 보류|개발은 보류/);assert(!/개발 중지|개발은 중지|작업을 진행 중/.test([by[id].description,by[id].lead,by[id].summary,...by[id].features,...by[id].workflow,by[id].notice].join(' ')),id+' incorrect status wording')}
assert(!/최종 공개 버전/.test(JSON.stringify(by.finder)));
assert.equal(by['onmap-web'].url,'https://sunrise-onmap.ko-pg.workers.dev/');
assert.equal(by['report-automation-mcp'].group,'mcp');assert.match(by['report-automation-mcp'].notice,/MCP 서버 등록·연동은 별도 확인/);
assert.equal(p.filter(x=>x.url).length,4);
assert.equal(p.filter(x=>x.screenshot).length,6);
for(const x of p){assert(x.name&&x.description&&x.features.length);for(const f of [x.icon,x.screenshot?.src,x.preview?.src].filter(Boolean)){const orig=fs.existsSync(path.join(src,f))?path.join(src,f):path.join(root,'source/r44',f);assert(fs.existsSync(orig),f);assert(fs.readFileSync(orig).equals(fs.readFileSync(path.join(out,f))))}}
const original={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'source/r44/catalog.js'),'utf8'),original);
const webIds=['eia-hub','pdf-editor-web','pdf-pro-web','onmap-web'];
assert.deepEqual(Array.from(p.filter(x=>x.preview).map(x=>x.id)).sort(),webIds.sort());
for(const x of p){const prev=original.window.SUNRISE_PRODUCTS.find(y=>y.id===x.id);const {preview,screenshot,...remaining}=x;const {screenshot:oldshot,...before}=prev;assert.equal(JSON.stringify(remaining),JSON.stringify(before),'Product metadata changed '+x.id);if(x.preview){assert(!x.screenshot);assert.match(x.preview.caption,/실제 실행 화면이 아닙니다/);assert(x.preview.alt);assert(!x.preview.src.includes('actual'))}else assert.equal(JSON.stringify(screenshot),JSON.stringify(oldshot))}
assert(!fs.existsSync(path.join(out,'assets/sunrise-eia-hub-actual.webp')));
assert(fs.readFileSync(path.join(root,'source/r44/style.css')).equals(fs.readFileSync(path.join(out,'style.css'))),'R44 light CSS changed');
const main=fs.readFileSync(path.join(root,'source/r46/app.js'),'utf8'),cat=fs.readFileSync(path.join(src,'catalog.js'),'utf8');
assert(!/기존 제품 페이지 확인|sunrise-group\.ko-pg\.workers\.dev\/#|검수본/.test(main));
assert(!/Shorts AI|GIS Downloader|Adobe Helper/.test(cat));
assert.match(fs.readFileSync(path.join(out,'index.html'),'utf8'),/sunrise-release" content="R46"/);
assert(fs.readFileSync(path.join(src,'catalog.js')).equals(fs.readFileSync(path.join(out,'catalog.js'))));
assert(fs.readFileSync(path.join(src,'theme.js')).equals(fs.readFileSync(path.join(out,'theme.js'))));
assert(fs.readFileSync(path.join(src,'dark.css')).equals(fs.readFileSync(path.join(out,'dark.css'))));
assert.match(fs.readFileSync(path.join(out,'mobile.css'),'utf8'),/--mobile-checkpoint:R46/);
assert(!fs.readdirSync(src).some(f=>f.endsWith('.html')),'No generated HTML tracked');
console.log('PASS R46: 28 products, 38 routes, release states, removed products, 4 official service links, 6 real screenshots, 4 representative previews, no legacy-page links.');
